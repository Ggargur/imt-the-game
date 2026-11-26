import { describe, expect, it } from 'vitest';
import { BREEDS } from './breeds';
import { D } from './decimal';
import { buyMonkey, canBuyMonkey, cost, monkeyCost, releaseMonkey } from './shop';
import { newGame, type GameState } from './state';
import { ghostChance, keyOutcome, typingSpeed } from './stats';
import { tick } from './tick';

function zoo(): GameState {
  const s = newGame(1);
  s.unlocks.breeds = 'seen';
  s.currencies.bananas = D(1e12);
  s.levels.desk = 10;
  return s;
}

describe('Breed stats', () => {
  it('apply per Monkey on top of global upgrades', () => {
    const s = zoo();
    s.levels.typingSpeed = 3;
    s.levels.intelligence = 4;
    s.levels.ghosting = 2;
    const global = typingSpeed(s);
    expect(typingSpeed(s, 'capuchin')).toBeCloseTo(global * BREEDS.capuchin.speed);
    expect(typingSpeed(s, 'orangutan')).toBeCloseTo(global * BREEDS.orangutan.speed);
    const miss = (b: keyof typeof BREEDS) => 1 - keyOutcome(s, 'e', 1, b).hit;
    expect(miss('orangutan')).toBeCloseTo(miss('chimpanzee') * BREEDS.orangutan.errorFactor, 12);
    expect(ghostChance(s, 'gorilla')).toBeCloseTo(ghostChance(s) + BREEDS.gorilla.ghosting, 12);
  });

  it('shape how each Monkey types in the engine', () => {
    const s = zoo();
    s.levels.intelligence = 300;
    buyMonkey(s, 'capuchin');
    tick(s, 2);
    const [chimp, capuchin] = s.monkeys;
    expect(chimp.breed).toBe('chimpanzee');
    expect(capuchin.position / chimp.position).toBeCloseTo(BREEDS.capuchin.speed, 6);
  });
});

describe('buying a Breed', () => {
  it('costs the Monkey price times the Breed’s cost factor', () => {
    const s = zoo();
    expect(monkeyCost(s, 'orangutan').toNumber()).toBeCloseTo(cost(s, 'monkey').toNumber() * BREEDS.orangutan.cost);
  });

  it('only Chimpanzees are available until Breeds unlock', () => {
    const s = zoo();
    delete s.unlocks.breeds;
    expect(canBuyMonkey(s, 'gorilla')).toEqual({ ok: false, reason: 'locked' });
    expect(canBuyMonkey(s, 'chimpanzee')).toEqual({ ok: true });
  });
});

describe('Release', () => {
  it('removes the Monkey, frees its Desk and refunds half of what was paid', () => {
    const s = zoo();
    const price = monkeyCost(s, 'gorilla');
    buyMonkey(s, 'gorilla');
    const gorilla = s.monkeys[1];
    expect(gorilla.paid.eq(price)).toBe(true);
    const before = s.currencies.bananas;
    expect(releaseMonkey(s, gorilla.id)).toBe(true);
    expect(s.monkeys.map((m) => m.id)).not.toContain(gorilla.id);
    expect(s.currencies.bananas.sub(before).toNumber()).toBeCloseTo(price.toNumber() / 2, 6);
  });

  it('never releases the last Monkey', () => {
    const s = zoo();
    expect(releaseMonkey(s, s.monkeys[0].id)).toBe(false);
    expect(s.monkeys).toHaveLength(1);
  });
});
