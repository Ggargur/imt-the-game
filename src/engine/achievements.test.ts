import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, accidentChance, achievementMultiplier } from './achievements';
import { D } from './decimal';
import { publish } from './publish';
import { decodeSave, encodeSave } from './save';
import { buy, buyMonkey, releaseMonkey } from './shop';
import { newGame, type GameState } from './state';
import { bananaMultiplier } from './stats';
import { tick } from './tick';
import { WORKS } from './works';
import { BALANCE } from './data/balance';

const L18 = WORKS.sonnet18.text.length;

function typeTo(s: GameState, position: number) {
  s.levels.intelligence = 300;
  return tick(s, (position - s.monkeys[0].position) / BALANCE.baseTypingSpeed + 1e-9);
}

describe('Achievements', () => {
  it('there are about twenty, some hidden', () => {
    const defs = Object.values(ACHIEVEMENTS);
    expect(defs.length).toBeGreaterThanOrEqual(18);
    expect(defs.some((a) => a.hidden)).toBe(true);
  });

  it('unlock from engine events, announce themselves, and are earned once', () => {
    const s = newGame(1);
    const events = typeTo(s, Math.ceil(L18 * 0.1));
    expect(s.achievements.firstMilestone).toBe(true);
    expect(events).toContainEqual({ type: 'achievement', id: 'firstMilestone' });
    const again = typeTo(s, Math.ceil(L18 * 0.12));
    expect(again.filter((e) => e.type === 'achievement' && e.id === 'firstMilestone')).toEqual([]);
  });

  it('each one grants a small permanent Banana multiplier', () => {
    const s = newGame(1);
    expect(achievementMultiplier(s)).toBe(1);
    s.achievements.firstMilestone = true;
    s.achievements.release = true;
    expect(achievementMultiplier(s)).toBeCloseTo(1.04);
    expect(bananaMultiplier(s)).toBeCloseTo(1.04);
  });

  it('player actions count too, checked on the next tick', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1e9);
    s.levels.desk = 2;
    buyMonkey(s, 'chimpanzee');
    releaseMonkey(s, s.monkeys[1].id);
    tick(s, 0.1);
    expect(s.achievements.release).toBe(true);
    s.unlocks.assists = 'seen';
    buy(s, 'autoPunctuation');
    buy(s, 'autoSpace');
    tick(s, 0.1);
    expect(s.achievements.autoPilot).toBe(true);
  });

  it('notices a Miss on the last character', () => {
    let found = false;
    for (let seed = 1; seed < 20 && !found; seed++) {
      const s = newGame(seed);
      s.monkeys[0].position = L18 - 1; // Intelligence 0: a Miss is very likely
      tick(s, 0.5);
      found = !!s.achievements.missLast;
    }
    expect(found).toBe(true);
  });

  it('"by accident" uses a cheap probabilistic check on random presses', () => {
    expect(accidentChance(0, 35, 'banana', 1)).toBe(0);
    const p = accidentChance(1000, 35, 'banana', 1);
    expect(p).toBeCloseTo(1000 / 35 ** 6, 12);
    expect(accidentChance(1000, 26, 'banana', 1)).toBeGreaterThan(p);
    const s = newGame(4);
    ACHIEVEMENTS.banana.boost = 1e15;
    tick(s, 1);
    ACHIEVEMENTS.banana.boost = 3000;
    expect(s.achievements.banana).toBe(true);
  });

  it('persist through Publish and save/load', () => {
    const s = newGame(1);
    s.achievements.release = true;
    s.runCompleted = true;
    s.works.sonnet18!.completed = true;
    publish(s, 'sonnet116');
    tick(s, 0.1);
    expect(s.achievements.release).toBe(true);
    expect(s.achievements.firstPublish).toBe(true);
    expect(decodeSave(encodeSave(s, 0)).state.achievements).toEqual(s.achievements);
  });
});
