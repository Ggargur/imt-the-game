import { BALANCE } from './data/balance';
import { firstAbove, getProfile, type TypingProfile } from './profile';
import { Rng } from './rng';
import type { GameState, MonkeyState } from './state';
import { bananaMultiplier, comboRate, typingSpeed, wordBonusValue } from './stats';

export { typingSpeed };

/** Banana rules shared by Monkeys and Player Typing. */
export interface Payout {
  comboRate: number;
  wordBonus: number;
  multiplier: number;
}

export function payoutFor(state: GameState): Payout {
  return { comboRate: comboRate(state), wordBonus: wordBonusValue(state), multiplier: bananaMultiplier(state) };
}

/**
 * Bananas for typing positions [a, b) in one unbroken run starting at `combo`,
 * in closed form: n Hits at Combos c..c+n-1 pay n + rate × (n·c + n(n-1)/2).
 */
export function runBananas(profile: TypingProfile, a: number, b: number, combo: number, payout: Payout): number {
  const n = profile.paid[b] - profile.paid[a];
  const hits = BALANCE.hitValue * (n + payout.comboRate * (n * combo + (n * (n - 1)) / 2));
  const words = payout.wordBonus * (profile.wordBonus[b] - profile.wordBonus[a]);
  return (hits + words) * payout.multiplier;
}

interface RunTotals {
  bananas: number;
  furthest: number;
}

/**
 * Spends a Monkey's Keystroke budget by sampling whole runs: one exponential
 * draw against the hazard prefix sums gives where the next Miss lands.
 */
function typeMonkey(monkey: MonkeyState, budget: number, profile: TypingProfile, payout: Payout, rng: Rng): RunTotals {
  const { hazard, cost, stepCost, paid, length: L } = profile;
  const totals: RunTotals = { bananas: 0, furthest: monkey.position };
  const credit = (a: number, b: number) => {
    totals.bananas += runBananas(profile, a, b, monkey.combo, payout);
    monkey.combo += paid[b] - paid[a];
    totals.furthest = Math.max(totals.furthest, b);
  };
  let remaining = budget;
  while (remaining > 0) {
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
    if (missAt < L) monkey.combo = 0;
    monkey.position = 0;
  }
  monkey.carry = remaining;
  return totals;
}

/** Advances the game by `dt` seconds. */
export function tick(state: GameState, dt: number): void {
  const rng = new Rng(state.rng);
  const profile = getProfile(state, state.workId);
  const progress = state.works[state.workId]!;
  const speed = typingSpeed(state);
  const payout = payoutFor(state);
  for (const monkey of state.monkeys) {
    const totals = typeMonkey(monkey, speed * dt + monkey.carry, profile, payout, rng);
    state.currencies.bananas = state.currencies.bananas.add(totals.bananas);
    progress.record = Math.max(progress.record, totals.furthest);
  }
  state.time += dt;
}
