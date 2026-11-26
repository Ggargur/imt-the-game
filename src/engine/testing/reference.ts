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
}

export function referenceRun(opts: ReferenceOptions) {
  const rng = new Rng([...opts.seed] as [number, number, number, number]);
  let position = 0;
  let record = 0;
  let hits = 0;
  let misses = 0;
  for (let k = 0; k < opts.keystrokes; k++) {
    while (position < opts.length && opts.auto?.(position)) position++;
    if (position >= opts.length) position = 0;
    if (rng.next() < opts.hitChance(position)) {
      hits++;
      position++;
      record = Math.max(record, position);
    } else if (!(opts.ghost && rng.next() < opts.ghost(position))) {
      misses++;
      position = opts.fallback ? opts.fallback(position) : 0;
    }
  }
  return { record, hits, misses };
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
