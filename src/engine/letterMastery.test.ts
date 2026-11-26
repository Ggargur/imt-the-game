import { describe, expect, it } from 'vitest';
import { BALANCE } from './data/balance';
import { D } from './decimal';
import { buy, canBuy, cost, SHOP_ITEMS } from './shop';
import { newGame } from './state';
import { errorFactor, keyOutcome } from './stats';
import { tick } from './tick';
import { mean, referenceRun } from './testing/reference';
import { letterFrequencies, WORKS } from './works';

describe('Letter Mastery', () => {
  it('cuts one letter’s error rate multiplicatively and stacks with Intelligence', () => {
    const s = newGame(1);
    s.levels.intelligence = 2;
    s.levels['letter:e'] = 3;
    const f = BALANCE.intelligenceErrorFactor;
    expect(errorFactor(s, 'e')).toBeCloseTo(f ** 2 * BALANCE.letterMasteryErrorFactor ** 3, 12);
    expect(errorFactor(s, 'z')).toBeCloseTo(f ** 2, 12);
  });

  it('every letter has its own upgrade on the same cost curve', () => {
    const s = newGame(1);
    s.levels['letter:e'] = 4;
    s.levels['letter:z'] = 4;
    expect(cost(s, 'letter:e').eq(cost(s, 'letter:z'))).toBe(true);
    expect(SHOP_ITEMS.filter((i) => i.id.startsWith('letter:'))).toHaveLength(26);
  });

  it('only letters can be mastered', () => {
    expect(SHOP_ITEMS.some((i) => i.id === 'letter: ' || i.id === 'letter:.')).toBe(false);
  });

  it('unlocks at the Letter Mastery Milestone', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1e9);
    expect(canBuy(s, 'letter:e')).toEqual({ ok: false, reason: 'locked' });
    s.unlocks.letterMastery = 'new';
    expect(buy(s, 'letter:e')).toBe(true);
    expect(s.levels['letter:e']).toBe(1);
  });

  it('reports how often each letter appears in the Work', () => {
    const freq = letterFrequencies('sonnet18');
    expect(freq.z).toBe(0);
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
    expect(top).toBe('e');
    expect(freq.d).toBe([...WORKS.sonnet18.text].filter((c) => c === 'd').length);
  });

  it('sampling follows per-position Hit chances when letters differ', () => {
    const text = WORKS.sonnet18.text;
    const seconds = 150;
    const sampled: number[] = [];
    const reference: number[] = [];
    for (let seed = 1; seed <= 100; seed++) {
      const s = newGame(seed);
      s.levels.intelligence = 10;
      s.levels['letter:e'] = 25;
      s.levels['letter:t'] = 25;
      s.levels['letter:h'] = 15;
      for (let i = 0; i < seconds * 10; i++) tick(s, 0.1);
      sampled.push(s.works.sonnet18!.record);
      reference.push(
        referenceRun({
          hitChance: (p) => keyOutcome(s, text[p]).hit,
          length: text.length,
          keystrokes: seconds * BALANCE.baseTypingSpeed,
          seed: newGame(seed + 7000).rng,
        }).record,
      );
    }
    expect(mean(sampled) / mean(reference)).toBeCloseTo(1, 1);
  });
});
