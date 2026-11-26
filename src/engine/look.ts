/** Cosmetic appearance of a Monkey, derived only from its identity so it is stable across reloads. */
export interface MonkeyLook {
  fur: string;
  face: string;
  accessory: 'none' | 'hat' | 'glasses' | 'bowtie' | 'flower' | 'beret' | 'quill';
  /** -1..1 head tilt. */
  tilt: number;
  earSize: number;
}

const FURS = ['#8b5a2b', '#6f4422', '#a0703f', '#5a3a1e', '#7a5a3a', '#94623a', '#4f3524', '#b07a4a'];
const FACES = ['#e8c39e', '#dcb48c', '#f0cfaa', '#d9a982'];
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

export function monkeyLook(id: number): MonkeyLook {
  const h = hash32(id + 1);
  return {
    fur: FURS[h % FURS.length],
    face: FACES[(h >>> 4) % FACES.length],
    accessory: ACCESSORIES[(h >>> 8) % ACCESSORIES.length],
    tilt: (((h >>> 12) % 21) - 10) / 10,
    earSize: 0.85 + ((h >>> 20) % 7) / 20,
  };
}
