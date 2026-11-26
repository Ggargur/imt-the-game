import { describe, expect, it } from 'vitest';
import { BALANCE } from './data/balance';
import { D } from './decimal';
import { buy, cost, getItem } from './shop';
import { growthMultiplier } from './costs';
import { newGame } from './state';

describe('Wholesale', () => {
  it('slows one family’s cost growth: base × (1 + (rate − 1) × 0.9^w)^level', () => {
    const s = newGame(1);
    s.levels.typingSpeed = 10;
    const { base, rate } = getItem('typingSpeed');
    s.levels['wholesale:typingSpeed'] = 2;
    const growth = (rate - 1) * 0.81;
    expect(cost(s, 'typingSpeed').toNumber()).toBeCloseTo(base * (1 + growth) ** 10, 6);
    // Other families are untouched.
    s.levels.intelligence = 10;
    expect(cost(s, 'intelligence').toNumber()).toBeCloseTo(getItem('intelligence').base * getItem('intelligence').rate ** 10, 6);
  });

  it('has a floor, so costs keep growing', () => {
    const s = newGame(1);
    s.levels['wholesale:desk'] = 1000;
    expect(growthMultiplier(s, 'desk')).toBe(BALANCE.costGrowthFloor);
    s.levels.desk = 5;
    const c5 = cost(s, 'desk');
    s.levels.desk = 6;
    expect(cost(s, 'desk').gt(c5)).toBe(true);
  });

  it('is bought with Bananas once Wholesale unlocks, and caps where the floor is reached', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1e40);
    expect(buy(s, 'wholesale:monkey')).toBe(false);
    s.unlocks.wholesale = 'new';
    let bought = 0;
    while (buy(s, 'wholesale:monkey')) bought++;
    expect(BALANCE.wholesaleFactor ** bought).toBeLessThanOrEqual(BALANCE.costGrowthFloor + 0.05);
    expect(bought).toBe(getItem('wholesale:monkey').maxLevel);
  });

  it('Letter Mastery has one Wholesale for its whole family', () => {
    const s = newGame(1);
    s.levels['letter:e'] = 5;
    s.levels['letter:q'] = 5;
    const before = cost(s, 'letter:q');
    s.levels['wholesale:letters'] = 3;
    expect(cost(s, 'letter:e').lt(before)).toBe(true);
    expect(cost(s, 'letter:q').eq(cost(s, 'letter:e'))).toBe(true);
  });
});
