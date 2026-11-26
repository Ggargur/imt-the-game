import { BALANCE } from './data/balance';
import { FULL_KEYSET } from './keyset';
import { level, type GameState } from './state';
import { WORKS, type WorkId } from './works';

/**
 * Per-position typing data for one Work and one set of Monkey stats,
 * stored as prefix sums so a whole run can be sampled with binary searches.
 */
export interface TypingProfile {
  length: number;
  /** hazard[i] = sum over positions < i of -ln(chance that position is passed). */
  hazard: Float64Array;
  /** cost[i] = expected Keystrokes to pass every position < i. */
  cost: Float64Array;
  /** Expected Keystrokes spent at each position before it resolves. */
  stepCost: Float64Array;
  /** paid[i] = number of Banana-earning Hits among positions < i. */
  paid: Int32Array;
  /** Per-key Hit chance at each position. */
  hitChance: Float64Array;
}

export function hitChanceFor(errorFactor: number, keysetSize: number): number {
  const mind = 1 - errorFactor;
  return mind + (1 - mind) / keysetSize;
}

export function buildProfile(state: GameState, workId: WorkId): TypingProfile {
  const { text } = WORKS[workId];
  const L = text.length;
  const hazard = new Float64Array(L + 1);
  const cost = new Float64Array(L + 1);
  const stepCost = new Float64Array(L);
  const paid = new Int32Array(L + 1);
  const hitChance = new Float64Array(L);
  const errorFactor = Math.pow(BALANCE.intelligenceErrorFactor, level(state, 'intelligence'));
  const N = FULL_KEYSET.length;
  for (let i = 0; i < L; i++) {
    const hit = hitChanceFor(errorFactor, N);
    hitChance[i] = hit;
    stepCost[i] = 1;
    hazard[i + 1] = hazard[i] - Math.log(hit);
    cost[i + 1] = cost[i] + stepCost[i];
    paid[i + 1] = paid[i] + 1;
  }
  return { length: L, hazard, cost, stepCost, paid, hitChance };
}

/** Smallest index i in [lo, hi] with arr[i] > value, or hi + 1 if none. */
export function firstAbove(arr: ArrayLike<number>, value: number, lo: number, hi: number): number {
  let a = lo;
  let b = hi + 1;
  while (a < b) {
    const m = (a + b) >>> 1;
    if (arr[m] > value) b = m;
    else a = m + 1;
  }
  return a;
}
