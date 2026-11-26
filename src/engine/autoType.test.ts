import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { buy, canBuy } from './shop';
import { newGame } from './state';
import { comboRate, hitChance, keyset, wordBonusValue } from './stats';
import { tick } from './tick';
import { BALANCE } from './data/balance';
import { WORKS } from './works';

describe('Auto-type', () => {
  it('Auto-punctuation then Auto-space shrink the Keyset from 35 to 27 to 26 keys', () => {
    const s = newGame(1);
    expect(keyset(s)).toHaveLength(35);
    s.levels.autoPunctuation = 1;
    expect(keyset(s)).toHaveLength(27);
    s.levels.autoSpace = 1;
    expect(keyset(s)).toHaveLength(26);
  });

  it('a smaller Keyset raises the chance that a random press is a Hit', () => {
    const s = newGame(1);
    expect(hitChance(s, 'e')).toBeCloseTo(1 / 35);
    s.levels.autoPunctuation = 1;
    s.levels.autoSpace = 1;
    expect(hitChance(s, 'e')).toBeCloseTo(1 / 26);
  });

  it('are one-time purchases in order, unlocked with the Assists', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1e30);
    expect(canBuy(s, 'autoPunctuation')).toEqual({ ok: false, reason: 'locked' });
    s.unlocks.assists = 'seen';
    expect(canBuy(s, 'autoSpace')).toEqual({ ok: false, reason: 'requires' });
    expect(buy(s, 'autoPunctuation')).toBe(true);
    expect(canBuy(s, 'autoPunctuation')).toEqual({ ok: false, reason: 'maxed' });
    expect(buy(s, 'autoSpace')).toBe(true);
  });

  it('passes Auto-typed positions without Keystrokes, paying only Word Bonuses for them', () => {
    const s = newGame(1);
    s.levels.intelligence = 300;
    s.levels.autoPunctuation = 1;
    s.levels.autoSpace = 1;
    // 20 Keystrokes type the 20 letters of "shall i compare thee to a"; the spaces come free.
    tick(s, 20 / BALANCE.baseTypingSpeed);
    expect(s.monkeys[0].position).toBe(WORKS.sonnet18.text.indexOf('summer'));
    expect(s.monkeys[0].combo).toBe(20);
    const wordBonuses = 25 + 1 + 49 + 16 + 4 + 1;
    expect(s.currencies.bananas.toNumber()).toBeCloseTo(20 + comboRate(s) * 190 + wordBonusValue(s) * wordBonuses, 6);
  });
});
