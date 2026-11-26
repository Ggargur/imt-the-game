import { firstAbove, getProfile, type TypingProfile } from './profile';
import { Rng } from './rng';
import type { GameEvent } from './events';
import type { GameState, MonkeyState } from './state';
import { refreshUnlocks } from './unlocks';
import { stepRandomEvents } from './randomEvents';
import { decayTeaching } from './folio';
import { recordFinishedWords } from './vocabulary';
import { stepZookeepers } from './zookeepers';
import { WORKS } from './works';
import { payoutFor, runBananas, type Payout } from './payout';
import { errorFactor, keyset, typingSpeed } from './stats';
import { accidentChance, pendingAccidents, processAchievements } from './achievements';

export { typingSpeed };

/** Runs sampled per Monkey per tick before the rest of the budget is extrapolated. */
const MAX_RUNS_PER_TICK = 500;

interface RunTotals {
  bananas: number;
  furthest: number;
  completed: boolean;
}

/**
 * Spends a Monkey's Keystroke budget by sampling whole runs: one exponential
 * draw against the hazard prefix sums gives where the next Miss lands.
 */
/** What the tick wants to hear about while a Monkey types. */
interface TypingHooks {
  /** Positions [a, b) were typed in one unbroken run. */
  onTyped: (a: number, b: number) => void;
  /** A real Miss at `position`. */
  onMiss: (position: number) => void;
  /** The Combo went from `before` to `after`. */
  onCombo: (before: number, after: number) => void;
}

function typeMonkey(
  monkey: MonkeyState,
  budget: number,
  profile: TypingProfile,
  payout: Payout,
  rng: Rng,
  hooks: TypingHooks,
): RunTotals {
  const { hazard, cost, stepCost, paid, length: L } = profile;
  const totals: RunTotals = { bananas: 0, furthest: monkey.position, completed: false };
  const credit = (a: number, b: number) => {
    hooks.onTyped(a, b);
    totals.bananas += runBananas(profile, a, b, monkey.combo, payout);
    const before = monkey.combo;
    monkey.combo += paid[b] - paid[a];
    hooks.onCombo(before, monkey.combo);
    totals.furthest = Math.max(totals.furthest, b);
    if (b === L) totals.completed = true;
  };
  let remaining = budget;
  let runs = 0;
  while (remaining > 0) {
    if (++runs > MAX_RUNS_PER_TICK) {
      // Very fast typing with frequent Misses: extrapolate the income of the
      // runs sampled so far instead of sampling thousands more.
      const spent = budget - remaining;
      if (spent > 0) totals.bananas += (totals.bananas / spent) * remaining;
      remaining = 0;
      break;
    }
    const a = monkey.position;
    // The first position whose cumulative hazard exceeds the draw is the Miss.
    const missAt = firstAbove(hazard, hazard[a] + rng.exponential(), a + 1, L) - 1;
    const reachCost = cost[missAt] - cost[a];
    const missCost = missAt < L ? stepCost[missAt] : 0;
    if (reachCost + missCost > remaining) {
      // Budget runs out first: advance as far as it pays for (memoryless redraw next tick).
      const b = Math.min(missAt, firstAbove(cost, cost[a] + remaining, a, L) - 1);
      credit(a, b);
      remaining -= cost[b] - cost[a];
      monkey.position = b;
      break;
    }
    credit(a, missAt);
    remaining -= reachCost + missCost;
    if (missAt < L) {
      hooks.onMiss(missAt);
      monkey.combo = 0;
    }
    monkey.position = missAt < L ? profile.fallback[missAt] : 0;
  }
  monkey.carry = remaining;
  return totals;
}

/** Combo values that fire a `combo` event when a Monkey reaches them. */
const COMBO_EVENTS = [100, 300];

/** One cheap draw per pending "by accident" Achievement against the tick's random presses. */
function checkAccidents(state: GameState, randomPresses: number, events: GameEvent[]): void {
  const pending = pendingAccidents(state);
  if (!pending.length || randomPresses <= 0) return;
  const aux = new Rng(state.auxRng);
  const n = keyset(state).length;
  for (const def of pending) {
    if (aux.next() < accidentChance(randomPresses, n, def.accident!, def.boost ?? 1)) {
      events.push({ type: 'accident', word: def.accident! });
    }
  }
}

/** Grants every Milestone of the current Work that the Record has now passed. */
function checkMilestones(state: GameState, events: GameEvent[]): void {
  const work = WORKS[state.workId];
  const progress = state.works[state.workId]!;
  for (const m of work.milestones) {
    if (progress.milestones.includes(m.id) || progress.record < Math.ceil(m.fraction * work.text.length)) continue;
    progress.milestones.push(m.id);
    state.currencies.bananas = state.currencies.bananas.add(m.reward.bananas);
    events.push({ type: 'milestone', workId: work.id, milestoneId: m.id });
  }
}

export interface TickOptions {
  /** Fast-forwarding time spent away: no clickable Events spawn. */
  offline?: boolean;
}

/** Seconds over which the income estimate is smoothed. */
const INCOME_SMOOTHING = 10;

/** Advances the game by `dt` seconds and reports what happened. */
export function tick(state: GameState, dt: number, options: TickOptions = {}): GameEvent[] {
  const events: GameEvent[] = [];
  // Player actions since the last tick, kept only for Achievement checks.
  const actions = state.outbox;
  state.outbox = [];
  let earned = 0;
  let randomPresses = 0;
  const rng = new Rng(state.rng);
  const progress = state.works[state.workId]!;
  const payout = payoutFor(state);
  const text = WORKS[state.workId].text;
  const hooks: TypingHooks = {
    onTyped: (a, b) => recordFinishedWords(state, text, a, b, events),
    onMiss: (position) => {
      if (position === text.length - 1) events.push({ type: 'missLast', workId: state.workId });
    },
    onCombo: (before, after) => {
      for (const threshold of COMBO_EVENTS) {
        if (before < threshold && after >= threshold) events.push({ type: 'combo', combo: threshold });
      }
    },
  };
  for (const monkey of state.monkeys) {
    const profile = getProfile(state, state.workId, monkey.breed);
    const budget = typingSpeed(state, monkey.breed) * dt + monkey.carry;
    const totals = typeMonkey(monkey, budget, profile, payout, rng, hooks);
    randomPresses += (budget - monkey.carry) * errorFactor(state, 'a', monkey.breed);
    state.currencies.bananas = state.currencies.bananas.add(totals.bananas);
    earned += totals.bananas;
    progress.record = Math.max(progress.record, totals.furthest);
    if (totals.completed && !state.runCompleted) {
      progress.completed = true;
      state.runCompleted = true;
      events.push({ type: 'completion', workId: state.workId, monkeyId: monkey.id });
    }
  }
  const k = Math.min(1, dt / INCOME_SMOOTHING);
  state.incomePerSecond += (earned / dt - state.incomePerSecond) * k;
  checkMilestones(state, events);
  refreshUnlocks(state, events);
  state.time += dt;
  state.runTime += dt;
  decayTeaching(state, dt);
  stepZookeepers(state, dt);
  stepRandomEvents(state, rng, options.offline ?? false, events);
  checkAccidents(state, randomPresses, events);
  events.push(...processAchievements(state, [...actions, ...events]));
  return events;
}
