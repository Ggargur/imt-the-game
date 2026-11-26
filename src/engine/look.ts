/** Cosmetic appearance of a Monkey, derived only from its identity so it is stable across reloads. */
export interface MonkeyLook {
  breed: BreedId;
  fur: string;
  face: string;
  /** Gorillas: heavy brow ridge. */
  brow: boolean;
  /** Capuchins: dark cap of fur on the crown. */
  cap: boolean;
  accessory: 'none' | 'hat' | 'glasses' | 'bowtie' | 'flower' | 'beret' | 'quill';
  /** -1..1 head tilt. */
  tilt: number;
  earSize: number;
}

import type { BreedId } from './breeds';

/** Each Breed has its own palette and silhouette; individuals vary within it. */
const BREED_STYLE: Record<BreedId, { furs: string[]; faces: string[]; earScale: number; brow: boolean; cap: boolean }> = {
  chimpanzee: { furs: ['#8b5a2b', '#6f4422', '#a0703f', '#5a3a1e', '#7a5a3a', '#94623a'], faces: ['#e8c39e', '#dcb48c', '#f0cfaa', '#d9a982'], earScale: 1, brow: false, cap: false },
  capuchin: { furs: ['#3b2a1e', '#4a3526', '#2e2219'], faces: ['#f3e2c4', '#efd9b3', '#f7ead2'], earScale: 0.75, brow: false, cap: true },
  orangutan: { furs: ['#c4621d', '#b5561a', '#d07332', '#a94e17'], faces: ['#8a5a3a', '#7d5236', '#95654a'], earScale: 0.6, brow: false, cap: false },
  gorilla: { furs: ['#2f2f33', '#3a3a40', '#26262a'], faces: ['#55545c', '#4b4a52', '#605f68'], earScale: 0.7, brow: true, cap: false },
};
const ACCESSORIES: MonkeyLook['accessory'][] = ['none', 'none', 'hat', 'glasses', 'bowtie', 'flower', 'beret', 'quill'];

/** 32-bit integer hash (lowbias32). */
export function hash32(x: number): number {
  x = x >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

export function monkeyLook(id: number, breed: BreedId = 'chimpanzee'): MonkeyLook {
  const h = hash32(id + 1);
  const style = BREED_STYLE[breed];
  return {
    breed,
    fur: style.furs[h % style.furs.length],
    face: style.faces[(h >>> 4) % style.faces.length],
    brow: style.brow,
    cap: style.cap,
    accessory: ACCESSORIES[(h >>> 8) % ACCESSORIES.length],
    tilt: (((h >>> 12) % 21) - 10) / 10,
    earSize: (0.85 + ((h >>> 20) % 7) / 20) * style.earScale,
  };
}
