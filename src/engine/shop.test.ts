import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { buy, canBuy, cost, SHOP } from './shop';
import { deskCount, newGame } from './state';
import { hitChance } from './stats';
import { tick, typingSpeed } from './tick';
import { BALANCE } from './data/balance';

function rich(seed = 1) {
  const s = newGame(seed);
  s.currencies.bananas = D(1e30);
  return s;
}

describe('shop costs', () => {
  it('follow base × rate^level', () => {
    const s = newGame(1);
    const { base, rate } = SHOP.typingSpeed;
    expect(cost(s, 'typingSpeed').toNumber()).toBeCloseTo(base);
    s.levels.typingSpeed = 3;
    expect(cost(s, 'typingSpeed').toNumber()).toBeCloseTo(base * rate ** 3);
  });

  it('price each extra Monkey by how many are owned, and Desks on a steeper curve', () => {
    const s = rich();
    s.levels.desk = 5;
    const first = cost(s, 'monkey');
    buy(s, 'monkey');
    expect(cost(s, 'monkey').toNumber()).toBeCloseTo(first.toNumber() * SHOP.monkey.rate);
    expect(SHOP.desk.rate).toBeGreaterThan(SHOP.monkey.rate);
  });

  it('spending deducts the cost and raises the level', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1000);
    const price = cost(s, 'intelligence');
    expect(buy(s, 'intelligence')).toBe(true);
    expect(s.levels.intelligence).toBe(1);
    expect(s.currencies.bananas.toNumber()).toBeCloseTo(1000 - price.toNumber());
  });

  it('refuses unaffordable purchases', () => {
    const s = newGame(1);
    expect(canBuy(s, 'typingSpeed')).toEqual({ ok: false, reason: 'unaffordable' });
    expect(buy(s, 'typingSpeed')).toBe(false);
    expect(s.levels.typingSpeed ?? 0).toBe(0);
  });
});

describe('Desk cap', () => {
  it('a Monkey cannot be bought while every Desk is full', () => {
    const s = rich();
    expect(deskCount(s)).toBe(1);
    expect(canBuy(s, 'monkey')).toEqual({ ok: false, reason: 'desksFull' });
    buy(s, 'desk');
    expect(deskCount(s)).toBe(2);
    expect(buy(s, 'monkey')).toBe(true);
    expect(s.monkeys).toHaveLength(2);
    expect(canBuy(s, 'monkey')).toEqual({ ok: false, reason: 'desksFull' });
  });
});

describe('Intelligence', () => {
  it('starts at pure chance: one key in the Keyset', () => {
    expect(hitChance(newGame(1), 'a')).toBeCloseTo(1 / 35);
  });

  it('each level cuts the error rate multiplicatively', () => {
    const s = newGame(1);
    s.levels.intelligence = 1;
    const f = BALANCE.intelligenceErrorFactor;
    expect(1 - hitChance(s, 'a')).toBeCloseTo((34 / 35) * f);
    s.levels.intelligence = 2;
    expect(1 - hitChance(s, 'a')).toBeCloseTo((34 / 35) * f ** 2);
  });

  it('approaches but never reaches a certain Hit', () => {
    const s = newGame(1);
    s.levels.intelligence = 100_000;
    expect(hitChance(s, 'a')).toBeLessThan(1);
    expect(hitChance(s, 'a')).toBeGreaterThan(0.999999);
  });
});

describe('Typing Speed', () => {
  it('multiplies Keystrokes per second by 1.15 per level', () => {
    const s = newGame(1);
    const base = typingSpeed(s);
    s.levels.typingSpeed = 2;
    expect(typingSpeed(s)).toBeCloseTo(base * 1.15 ** 2);
  });
});

describe('several Monkeys', () => {
  it('each type independently with their own Position', () => {
    const s = rich(9);
    s.levels.desk = 3;
    buy(s, 'monkey');
    buy(s, 'monkey');
    s.levels.intelligence = 20;
    tick(s, 3);
    const positions = s.monkeys.map((m) => m.position);
    expect(new Set(positions).size).toBeGreaterThan(1);
  });
});
