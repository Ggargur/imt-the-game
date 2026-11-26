import { describe, expect, it } from 'vitest';
import { typeKey } from './player';
import { newGame } from './state';
import { comboRate, wordBonusValue } from './stats';
import { WORKS } from './works';

const text = WORKS.sonnet18.text;
const typeAll = (s: ReturnType<typeof newGame>, keys: string) => [...keys].map((k) => typeKey(s, k).result);

describe('Player Typing', () => {
  it('a correct key is a Hit that pays like a Monkey’s', () => {
    const s = newGame(1);
    expect(typeKey(s, 's').result).toBe('hit');
    expect(s.player.position).toBe(1);
    expect(s.player.combo).toBe(1);
    expect(s.currencies.bananas.toNumber()).toBe(1);
  });

  it('finishing a word pays the Word Bonus with the Combo Multiplier', () => {
    const s = newGame(1);
    typeAll(s, 'shall ');
    expect(s.currencies.bananas.toNumber()).toBeCloseTo(6 + comboRate(s) * 15 + wordBonusValue(s) * 25, 9);
  });

  it('ignores case and types line breaks as spaces', () => {
    const s = newGame(1);
    expect(typeAll(s, 'SHALL\n')).toEqual(['hit', 'hit', 'hit', 'hit', 'hit', 'hit']);
  });

  it('ignores keys outside the Keyset', () => {
    const s = newGame(1);
    expect(typeKey(s, 'Shift').result).toBe('ignored');
    expect(typeKey(s, '7').result).toBe('ignored');
    expect(s.player.position).toBe(0);
  });

  it('a Miss resets the player’s Combo and Position', () => {
    const s = newGame(1);
    typeAll(s, 'shall i com');
    expect(typeKey(s, 'x').result).toBe('miss');
    expect(s.player).toMatchObject({ position: 0, combo: 0 });
  });

  it('Muscle Memory softens the player’s Misses too', () => {
    const s = newGame(1);
    s.levels.muscleMemory = 4;
    typeAll(s, 'shall i com');
    typeKey(s, 'x');
    expect(s.player).toMatchObject({ position: text.indexOf('compare'), combo: 0 });
  });

  it('skips Auto-typed characters like a Monkey', () => {
    const s = newGame(1);
    s.levels.autoSpace = 1;
    typeAll(s, 'shalli');
    expect(s.player.position).toBe(text.indexOf('compare'));
    expect(typeKey(s, ' ').result).toBe('ignored');
  });

  it('never changes the Record and cannot complete the Work', () => {
    const s = newGame(1);
    const results = typeAll(s, text);
    expect(results.every((r) => r === 'hit')).toBe(true);
    expect(s.works.sonnet18).toMatchObject({ record: 0, completed: false });
    expect(s.player.position).toBe(0);
  });

  it('counts the player’s Hits for Teaching', () => {
    const s = newGame(1);
    typeAll(s, 'shalx');
    expect(s.player.hits).toBe(4);
  });
});
