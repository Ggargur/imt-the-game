import { level, type GameState } from './state';
import { isAutoTyped, keyOutcome, statsSignature } from './stats';
import { wordSpans } from './works/words';
import { VOCABULARY } from './vocabulary';
import { DEFAULT_BREED, type BreedId } from './breeds';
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
  /** Where a Miss at each position sends the Monkey (Muscle Memory). */
  fallback: Int32Array;
}

/** Muscle Memory levels 1-4 fall back to the start of these units. */
export const MUSCLE_MEMORY_UNITS = ['scene', 'speech', 'line', 'word'] as const;

const fallbackCache = new Map<string, Int32Array>();

/** Fallback table for a Work at a Muscle Memory level: each position maps to its unit's start. */
function fallbackTable(workId: WorkId, mmLevel: number): Int32Array {
  const key = `${workId}|${mmLevel}`;
  let table = fallbackCache.get(key);
  if (table) return table;
  const { text, sections } = WORKS[workId];
  table = new Int32Array(text.length + 1);
  if (mmLevel > 0) {
    const starts = sections[MUSCLE_MEMORY_UNITS[Math.min(mmLevel, 4) - 1]];
    let k = 0;
    for (let i = 0; i <= text.length; i++) {
      while (k + 1 < starts.length && starts[k + 1] <= i) k++;
      table[i] = starts[k] <= i ? starts[k] : 0;
    }
  }
  fallbackCache.set(key, table);
  return table;
}

/** Where a Miss at `position` sends a Monkey, given its Muscle Memory. */
export function fallbackPosition(state: GameState, workId: WorkId, position: number): number {
  return fallbackTable(workId, level(state, 'muscleMemory'))[position];
}

const cache = new Map<string, TypingProfile>();
const CACHE_LIMIT = 32;

/** Everything a profile depends on; profiles are rebuilt only when it changes. */
function signature(state: GameState, workId: WorkId, breed: BreedId): string {
  return `${workId}|${breed}|${statsSignature(state)}`;
}

/** The typing profile for a Work and Breed under the current upgrades, cached. */
export function getProfile(state: GameState, workId: WorkId, breed: BreedId = DEFAULT_BREED): TypingProfile {
  const key = signature(state, workId, breed);
  let profile = cache.get(key);
  if (!profile) {
    if (cache.size >= CACHE_LIMIT) cache.clear();
    profile = buildProfile(state, workId, breed);
    cache.set(key, profile);
  }
  return profile;
}

export function buildProfile(state: GameState, workId: WorkId, breed: BreedId = DEFAULT_BREED): TypingProfile {
  const { text } = WORKS[workId];
  const L = text.length;
  const hazard = new Float64Array(L + 1);
  const cost = new Float64Array(L + 1);
  const stepCost = new Float64Array(L);
  const paid = new Int32Array(L + 1);
  const hits = new Float64Array(L);
  const finished = new Float64Array(L);
  // Per-position error multipliers: the Work's difficulty, eased on Known Words.
  const wordHelp = new Float64Array(L).fill(WORKS[workId].difficulty);
  const known = new Set(state.knownWords);
  for (const span of wordSpans(text)) {
    finished[span.finishAt] = (span.end - span.start) ** 2;
    if (known.has(span.word)) {
      wordHelp.fill(WORKS[workId].difficulty * VOCABULARY.knownWordErrorFactor, span.start, span.end);
    }
  }
  const wordBonus = new Float64Array(L + 1);
  for (let i = 0; i < L; i++) {
    // Ghosted Misses cost Keystrokes but resolve nothing: a position ends in a
    // Hit or a real Miss, after 1 / (hit + miss) Keystrokes on average.
    const auto = isAutoTyped(state, text[i]);
    const { hit, miss } = keyOutcome(state, text[i], wordHelp[i], breed);
    hits[i] = hit;
    stepCost[i] = auto ? 0 : 1 / (hit + miss);
    hazard[i + 1] = hazard[i] - (auto ? 0 : Math.log(hit / (hit + miss)));
    cost[i + 1] = cost[i] + stepCost[i];
    paid[i + 1] = paid[i] + (auto ? 0 : 1);
    wordBonus[i + 1] = wordBonus[i] + finished[i];
  }
  return {
    length: L,
    hazard,
    cost,
    stepCost,
    paid,
    hitChance: hits,
    wordBonus,
    fallback: fallbackTable(workId, level(state, 'muscleMemory')),
  };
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
