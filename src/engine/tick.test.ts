import { describe, expect, it } from 'vitest';
import { newGame } from './state';
import { tick } from './tick';
import { BALANCE } from './data/balance';
import { mean, referenceRun } from './testing/reference';

/** Intelligence high enough that the error rate is ~1e-14: effectively never Misses. */
const GENIUS = 300;

describe('tick: one Monkey typing Sonnet 18', () => {
  it('a Monkey that never Misses advances one Position and earns one Banana per Keystroke', () => {
    const state = newGame(1);
    state.levels.intelligence = GENIUS;
    tick(state, 10); // base Typing Speed keystrokes per second, for 10 seconds
    const expected = BALANCE.baseTypingSpeed * 10;
    expect(state.monkeys[0].position).toBe(expected);
    expect(state.currencies.bananas.toNumber()).toBeCloseTo(expected, 5);
    expect(state.works.sonnet18!.record).toBe(expected);
  });
});

describe('tick: statistical sampling', () => {
  it('is deterministic for a given seed', () => {
    const run = () => {
      const s = newGame(42);
      s.levels.intelligence = 15;
      for (let i = 0; i < 50; i++) tick(s, 0.1);
      return [s.monkeys[0].position, s.works.sonnet18!.record, s.currencies.bananas.toString(), [...s.rng]];
    };
    expect(run()).toEqual(run());
  });

  it('a Miss sends the Monkey back to the start of the Work', () => {
    const s = newGame(7);
    // Intelligence 0: almost every Keystroke is a Miss, so the Position stays tiny.
    tick(s, 100);
    expect(s.monkeys[0].position).toBeLessThan(5);
    expect(s.works.sonnet18!.record).toBeLessThan(10);
  });

  it('matches a per-Keystroke reference model in Banana income and Record', () => {
    const seconds = 300;
    const intelligence = 18;
    const sampled = { record: [] as number[], bananas: [] as number[] };
    const reference = { record: [] as number[], hits: [] as number[] };
    for (let seed = 1; seed <= 150; seed++) {
      const s = newGame(seed);
      s.levels.intelligence = intelligence;
      for (let t = 0; t < seconds * 10; t++) tick(s, 0.1);
      sampled.record.push(s.works.sonnet18!.record);
      sampled.bananas.push(s.currencies.bananas.toNumber());

      const p = 1 - 0.9 ** intelligence + 0.9 ** intelligence / 35;
      const ref = referenceRun({
        hitChance: () => p,
        length: 10_000,
        keystrokes: seconds * BALANCE.baseTypingSpeed,
        seed: newGame(seed + 1000).rng,
      });
      reference.record.push(ref.record);
      reference.hits.push(ref.hits);
    }
    expect(mean(sampled.bananas) / mean(reference.hits)).toBeCloseTo(1, 1);
    expect(mean(sampled.record) / mean(reference.record)).toBeCloseTo(1, 1);
  });
});
