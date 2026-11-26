import { describe, expect, it } from 'vitest';
import { BALANCE } from './data/balance';
import { comboRate, wordBonusValue } from './stats';
import { newGame } from './state';
import { tick } from './tick';
import { mean, referenceRun } from './testing/reference';
import { WORKS } from './works';

const GENIUS = 300;

function genius() {
  const s = newGame(1);
  s.levels.intelligence = GENIUS;
  return s;
}

describe('Combo Multiplier and Word Bonus', () => {
  it('a perfect run pays 1 × Combo Multiplier per Hit plus length² Word Bonuses', () => {
    const s = genius();
    // 20 Keystrokes type "shall i compare thee": Hits at Combo 0..19, words "shall", "i", "compare" end.
    tick(s, 20 / BALANCE.baseTypingSpeed);
    const a = comboRate(s);
    const wb = wordBonusValue(s);
    expect(s.monkeys[0].combo).toBe(20);
    expect(s.currencies.bananas.toNumber()).toBeCloseTo(20 + a * 190 + wb * (25 + 1 + 49), 6);
  });

  it('pays the Word Bonus for the last word on the final punctuation', () => {
    const s = genius();
    const L = WORKS.sonnet18.text.length;
    s.monkeys[0].position = L - 5; // "thee."
    s.works.sonnet18!.milestones = WORKS.sonnet18.milestones.map((m) => m.id); // no Milestone rewards here
    tick(s, 5 / BALANCE.baseTypingSpeed);
    const a = comboRate(s);
    expect(s.currencies.bananas.toNumber()).toBeCloseTo(5 + a * 10 + wordBonusValue(s) * 16, 6);
  });

  it('the Combo Multiplier upgrade makes it grow more steeply', () => {
    const s = genius();
    const before = comboRate(s);
    s.levels.comboMultiplier = 2;
    expect(comboRate(s)).toBeGreaterThan(before);
    const wb = wordBonusValue(s);
    s.levels.wordBonus = 1;
    expect(wordBonusValue(s)).toBeGreaterThan(wb);
  });

  it('a Miss resets the Combo, matching the per-Keystroke reference income', () => {
    const intelligence = 16;
    const seconds = 200;
    const sampled: number[] = [];
    const reference: number[] = [];
    for (let seed = 1; seed <= 120; seed++) {
      const s = newGame(seed);
      s.levels.intelligence = intelligence;
      s.levels.comboMultiplier = 5;
      for (let i = 0; i < seconds * 10; i++) tick(s, 0.1);
      sampled.push(s.currencies.bananas.toNumber());

      const p = 1 - BALANCE.intelligenceErrorFactor ** intelligence * (34 / 35);
      const text = WORKS.sonnet18.text;
      reference.push(
        referenceRun({
          hitChance: () => p,
          length: text.length,
          keystrokes: seconds * BALANCE.baseTypingSpeed,
          seed: newGame(seed + 5000).rng,
          payout: { text, comboRate: comboRate(s), wordBonus: wordBonusValue(s) },
        }).bananas,
      );
    }
    expect(mean(sampled) / mean(reference)).toBeCloseTo(1, 1);
  });
});
