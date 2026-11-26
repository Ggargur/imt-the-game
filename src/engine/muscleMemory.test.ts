import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { fallbackPosition } from './profile';
import { buy, canBuy } from './shop';
import { newGame } from './state';
import { tick } from './tick';
import { mean, referenceRun } from './testing/reference';
import { WORKS } from './works';
import { keyOutcome } from './stats';
import { BALANCE } from './data/balance';

const text = WORKS.sonnet18.text;
const at = (fragment: string) => text.indexOf(fragment);

describe('Muscle Memory fallback', () => {
  // A Miss on the "d" of "darling" (line 3, first quatrain).
  const miss = at('darling') + 1;

  it.each([
    [0, 0],
    [1, 0], // Scene: a sonnet is a single scene
    [2, 0], // Speech: still in the first quatrain
    [3, at('rough winds')], // Line
    [4, at('darling')], // Word
  ])('level %i sends a Miss back to %i', (level, expected) => {
    const s = newGame(1);
    s.levels.muscleMemory = level;
    expect(fallbackPosition(s, 'sonnet18', miss)).toBe(expected);
  });

  it('a Speech fallback lands on the start of the current quatrain', () => {
    const s = newGame(1);
    s.levels.muscleMemory = 2;
    expect(fallbackPosition(s, 'sonnet18', at('heaven') + 2)).toBe(at('sometime too hot'));
  });

  it('a Miss right on a section boundary stays at that boundary', () => {
    const s = newGame(1);
    s.levels.muscleMemory = 4;
    expect(fallbackPosition(s, 'sonnet18', at('darling'))).toBe(at('darling'));
    s.levels.muscleMemory = 3;
    expect(fallbackPosition(s, 'sonnet18', at('rough winds'))).toBe(at('rough winds'));
  });

  it('a Miss on the space after a word falls back to that word', () => {
    const s = newGame(1);
    s.levels.muscleMemory = 4;
    expect(fallbackPosition(s, 'sonnet18', at('darling') + 7)).toBe(at('darling'));
  });
});

describe('Muscle Memory purchases', () => {
  it('are one-time, each needing the previous level, up to Word', () => {
    const s = newGame(1);
    s.unlocks.assists = 'seen';
    s.currencies.bananas = D(1e30);
    for (let i = 0; i < 4; i++) expect(buy(s, 'muscleMemory')).toBe(true);
    expect(s.levels.muscleMemory).toBe(4);
    expect(canBuy(s, 'muscleMemory')).toEqual({ ok: false, reason: 'maxed' });
  });
});

describe('typing with Muscle Memory', () => {
  it('resets the Combo but not the Position, and Record stays the furthest Position', () => {
    const seconds = 150;
    const sampled: number[] = [];
    const reference: number[] = [];
    let sawProtectedPosition = false;
    for (let seed = 1; seed <= 100; seed++) {
      const s = newGame(seed);
      s.levels.intelligence = 14;
      s.levels.muscleMemory = 4;
      for (let i = 0; i < seconds * 10; i++) {
        tick(s, 0.1);
        const m = s.monkeys[0];
        if (m.position > m.combo) sawProtectedPosition = true;
        expect(s.works.sonnet18!.record).toBeGreaterThanOrEqual(m.position);
      }
      sampled.push(s.works.sonnet18!.record);
      reference.push(
        referenceRun({
          hitChance: (p) => keyOutcome(s, text[p]).hit,
          fallback: (p) => fallbackPosition(s, 'sonnet18', p),
          length: text.length,
          keystrokes: seconds * BALANCE.baseTypingSpeed,
          seed: newGame(seed + 3000).rng,
        }).record,
      );
    }
    expect(sawProtectedPosition).toBe(true);
    expect(mean(sampled) / mean(reference)).toBeCloseTo(1, 1);
  });
});
