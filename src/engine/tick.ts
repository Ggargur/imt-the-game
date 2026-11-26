import { BALANCE } from './data/balance';
import { firstAbove, buildProfile, type TypingProfile } from './profile';
import { Rng } from './rng';
import { level, type GameState, type MonkeyState } from './state';

export function typingSpeed(state: GameState): number {
  return BALANCE.baseTypingSpeed * Math.pow(1.15, level(state, 'typingSpeed'));
}

interface RunTotals {
  bananas: number;
  furthest: number;
}

/**
 * Spends a Monkey's Keystroke budget by sampling whole runs: one exponential
 * draw against the hazard prefix sums gives where the next Miss lands.
 */
function typeMonkey(monkey: MonkeyState, budget: number, profile: TypingProfile, rng: Rng): RunTotals {
  const { hazard, cost, stepCost, paid, length: L } = profile;
  const totals: RunTotals = { bananas: 0, furthest: monkey.position };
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
      totals.bananas += (paid[b] - paid[a]) * BALANCE.hitValue;
      remaining -= cost[b] - cost[a];
      monkey.position = b;
      totals.furthest = Math.max(totals.furthest, b);
      break;
    }
    totals.bananas += (paid[missAt] - paid[a]) * BALANCE.hitValue;
    totals.furthest = Math.max(totals.furthest, missAt);
    remaining -= reachCost + missCost;
    monkey.position = missAt < L ? 0 : 0;
  }
  monkey.carry = remaining;
  return totals;
}

/** Advances the game by `dt` seconds. */
export function tick(state: GameState, dt: number): void {
  const rng = new Rng(state.rng);
  const profile = buildProfile(state, state.workId);
  const progress = state.works[state.workId]!;
  const speed = typingSpeed(state);
  for (const monkey of state.monkeys) {
    const totals = typeMonkey(monkey, speed * dt + monkey.carry, profile, rng);
    state.currencies.bananas = state.currencies.bananas.add(totals.bananas);
    progress.record = Math.max(progress.record, totals.furthest);
  }
  state.time += dt;
}
