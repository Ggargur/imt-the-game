/** Serializable state of the sfc32 generator: four unsigned 32-bit words. */
export type RngState = [number, number, number, number];

export function seedRng(seed: number): RngState {
  // splitmix32 expands one seed into four well-mixed words.
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
  const state: RngState = [next(), next(), next(), next()];
  const rng = new Rng(state);
  for (let i = 0; i < 12; i++) rng.next();
  return state;
}

/** Seeded sfc32 generator that advances the given state array in place. */
export class Rng {
  constructor(readonly state: RngState) {}

  /** Uniform float in [0, 1). */
  next(): number {
    const s = this.state;
    let [a, b, c, d] = s;
    const t = (((a + b) >>> 0) + d) >>> 0;
    d = (d + 1) >>> 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) >>> 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) >>> 0;
    s[0] = a >>> 0;
    s[1] = b;
    s[2] = c;
    s[3] = d;
    return t / 4294967296;
  }

  /** Uniform float in (0, 1], safe for logarithms. */
  nextOpen(): number {
    return 1 - this.next();
  }

  /** Standard exponential draw. */
  exponential(): number {
    return -Math.log(this.nextOpen());
  }

  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** Picks an index with probability proportional to its weight. */
  weighted(weights: readonly number[]): number {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = this.next() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r < 0) return i;
    }
    return weights.length - 1;
  }
}
