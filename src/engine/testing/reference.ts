import { Rng } from '../rng';

/**
 * Brute-force reference: rolls every Keystroke individually. Tests compare the
 * statistical engine against it.
 */
export interface ReferenceOptions {
  /** Hit chance for each position of the Work. */
  hitChance: (position: number) => number;
  length: number;
  keystrokes: number;
  seed: number[];
  /** Chance a Miss is not registered. */
  ghost?: (position: number) => number;
  /** Where a Miss at `position` sends the Monkey. */
  fallback?: (position: number) => number;
  /** Positions passed for free (Auto-type). */
  auto?: (position: number) => boolean;
  /** When given, pays Bananas per Hit with the Combo Multiplier and Word Bonus rules. */
  payout?: { text: string; comboRate: number; wordBonus: number };
}

const letter = (c: string | undefined) => c !== undefined && c >= 'a' && c <= 'z';

/** Length of the word that the character at `pos` ends, or 0 if it ends none. */
function endedWordLength(text: string, pos: number): number {
  const inWord = (i: number) => letter(text[i]) || (text[i] === "'" && letter(text[i - 1]) && letter(text[i + 1]));
  let end: number;
  if (!inWord(pos) && inWord(pos - 1)) end = pos;
  else if (pos === text.length - 1 && inWord(pos)) end = pos + 1;
  else return 0;
  let start = end;
  while (start > 0 && inWord(start - 1)) start--;
  return end - start;
}

export function referenceRun(opts: ReferenceOptions) {
  const rng = new Rng([...opts.seed] as [number, number, number, number]);
  let position = 0;
  let record = 0;
  let hits = 0;
  let misses = 0;
  let combo = 0;
  let bananas = 0;
  for (let k = 0; k < opts.keystrokes; k++) {
    while (position < opts.length && opts.auto?.(position)) position++;
    if (position >= opts.length) position = 0;
    if (rng.next() < opts.hitChance(position)) {
      hits++;
      if (opts.payout) {
        const { text, comboRate, wordBonus } = opts.payout;
        bananas += 1 + comboRate * combo;
        bananas += wordBonus * endedWordLength(text, position) ** 2;
      }
      combo++;
      position++;
      record = Math.max(record, position);
    } else if (!(opts.ghost && rng.next() < opts.ghost(position))) {
      misses++;
      combo = 0;
      position = opts.fallback ? opts.fallback(position) : 0;
    }
  }
  return { record, hits, misses, bananas };
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
