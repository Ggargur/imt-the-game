import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { newGame, type GameState } from './state';
import { tick } from './tick';
import { isZookeeperUnlocked, setZookeeper, ZOOKEEPER_INTERVAL } from './zookeepers';

function bureaucrat(): GameState {
  const s = newGame(1);
  s.folio.bureaucracy1 = true;
  s.folio.bureaucracy2 = true;
  s.folio.bureaucracy3 = true;
  s.currencies.bananas = D(1e9);
  return s;
}

describe('Zookeepers', () => {
  it('are unlocked by their Folio node', () => {
    const s = newGame(1);
    expect(isZookeeperUnlocked(s, 'monkey')).toBe(false);
    s.folio.bureaucracy1 = true;
    expect(isZookeeperUnlocked(s, 'monkey')).toBe(true);
    expect(isZookeeperUnlocked(s, 'desk')).toBe(false);
    s.folio.bureaucracy3 = true;
    expect(isZookeeperUnlocked(s, 'typingSpeed')).toBe(true);
    expect(isZookeeperUnlocked(s, 'intelligence')).toBe(true);
  });

  it('buy their item whenever affordable, once per interval rather than every tick', () => {
    const s = bureaucrat();
    setZookeeper(s, 'typingSpeed', true);
    tick(s, 0.1);
    expect(s.levels.typingSpeed ?? 0).toBeLessThanOrEqual(1);
    for (let i = 0; i < (ZOOKEEPER_INTERVAL * 10) * 5; i++) tick(s, 0.1);
    expect(s.levels.typingSpeed).toBeGreaterThanOrEqual(5);
    expect(s.levels.typingSpeed).toBeLessThanOrEqual(6);
  });

  it('do nothing when switched off, unaffordable or not unlocked', () => {
    const off = bureaucrat();
    for (let i = 0; i < 100; i++) tick(off, 0.1);
    expect(off.levels).toEqual({});

    const poor = bureaucrat();
    poor.currencies.bananas = D(0);
    setZookeeper(poor, 'desk', true);
    for (let i = 0; i < 100; i++) tick(poor, 0.1);
    expect(poor.levels.desk ?? 0).toBe(0);

    const locked = newGame(1);
    locked.currencies.bananas = D(1e9);
    expect(setZookeeper(locked, 'desk', true)).toBe(false);
  });

  it('the Monkey Zookeeper fills free Desks with the chosen Breed', () => {
    const s = bureaucrat();
    s.unlocks.breeds = 'seen';
    s.levels.desk = 3;
    s.zookeepers.breed = 'orangutan';
    setZookeeper(s, 'monkey', true);
    for (let i = 0; i < 100; i++) tick(s, 0.1);
    expect(s.monkeys).toHaveLength(4);
    expect(s.monkeys.slice(1).every((m) => m.breed === 'orangutan')).toBe(true);
  });

  it('also act during offline progress', () => {
    const s = bureaucrat();
    setZookeeper(s, 'intelligence', true);
    for (let i = 0; i < 30; i++) tick(s, 1, { offline: true });
    expect(s.levels.intelligence).toBeGreaterThan(10);
  });
});
