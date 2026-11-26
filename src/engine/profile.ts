import type { GameState } from './state';
import { keyOutcome } from './stats';
import { wordSpans } from './works/words';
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
  /** wordBonus[i] = sum of length² over words finished at positions < i. */
  wordBonus: Float64Array;
}

const cache = new Map<string, TypingProfile>();
const CACHE_LIMIT = 32;

/** Everything a profile depends on; profiles are rebuilt only when it changes. */
function signature(state: GameState, workId: WorkId): string {
  return `${workId}|${JSON.stringify(state.levels)}`;
}

/** The typing profile for a Work under the current upgrades, cached. */
export function getProfile(state: GameState, workId: WorkId): TypingProfile {
  const key = signature(state, workId);
  let profile = cache.get(key);
  if (!profile) {
    if (cache.size >= CACHE_LIMIT) cache.clear();
    profile = buildProfile(state, workId);
    cache.set(key, profile);
  }
  return profile;
}

export function buildProfile(state: GameState, workId: WorkId): TypingProfile {
  const { text } = WORKS[workId];
  const L = text.length;
  const hazard = new Float64Array(L + 1);
  const cost = new Float64Array(L + 1);
  const stepCost = new Float64Array(L);
  const paid = new Int32Array(L + 1);
  const hits = new Float64Array(L);
  const finished = new Float64Array(L);
  for (const span of wordSpans(text)) finished[span.finishAt] = (span.end - span.start) ** 2;
  const wordBonus = new Float64Array(L + 1);
  for (let i = 0; i < L; i++) {
    // Ghosted Misses cost Keystrokes but resolve nothing: a position ends in a
    // Hit or a real Miss, after 1 / (hit + miss) Keystrokes on average.
    const { hit, miss } = keyOutcome(state, text[i]);
    hits[i] = hit;
    stepCost[i] = 1 / (hit + miss);
    hazard[i + 1] = hazard[i] - Math.log(hit / (hit + miss));
    cost[i + 1] = cost[i] + stepCost[i];
    paid[i + 1] = paid[i] + 1;
    wordBonus[i + 1] = wordBonus[i] + finished[i];
  }
  return { length: L, hazard, cost, stepCost, paid, hitChance: hits, wordBonus };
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
