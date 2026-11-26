import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { decodeSave, encodeSave, loadOrNewGame, migrate, SAVE_VERSION } from './save';
import { newGame } from './state';
import { tick } from './tick';

function played() {
  const s = newGame(5);
  s.levels.intelligence = 12;
  for (let i = 0; i < 100; i++) tick(s, 0.1);
  return s;
}

describe('save codec', () => {
  it('restores Bananas, Monkeys, Record and RNG state', () => {
    const s = played();
    const restored = decodeSave(encodeSave(s, 1000)).state;
    expect(restored.currencies.bananas.eq(s.currencies.bananas)).toBe(true);
    expect(restored.monkeys).toEqual(s.monkeys);
    expect(restored.works).toEqual(s.works);
    expect(restored.rng).toEqual(s.rng);
    // The restored game continues exactly like the original.
    tick(s, 1);
    tick(restored, 1);
    expect(restored.currencies.bananas.eq(s.currencies.bananas)).toBe(true);
  });

  it('reports when the save was written', () => {
    expect(decodeSave(encodeSave(newGame(1), 1234)).savedAt).toBe(1234);
  });

  it('round-trips big numbers without losing precision', () => {
    const s = newGame(1);
    s.currencies.bananas = D('1.2345678912345e308').mul(D('1e5000'));
    s.currencies.folios = D(0.1).add(0.2);
    const restored = decodeSave(encodeSave(s, 0)).state;
    expect(restored.currencies.bananas.eq(s.currencies.bananas)).toBe(true);
    expect(restored.currencies.folios.toNumber()).toBe(0.1 + 0.2);
  });

  it('stores currencies generically, so new currencies need no format change', () => {
    const s = newGame(1);
    s.currencies.canon = D(42);
    expect(decodeSave(encodeSave(s, 0)).state.currencies.canon.toNumber()).toBe(42);
  });

  it('migrates old versions on load', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(1);
    // v0 kept Bananas as a top-level number before currencies were keyed.
    const v0 = { ...JSON.parse(JSON.stringify(newGame(1))), bananas: 77 };
    delete v0.currencies;
    const migrated = migrate(0, v0) as { currencies: Record<string, unknown>; bananas?: unknown };
    expect(migrated.bananas).toBeUndefined();
    const raw = btoa(JSON.stringify({ v: 0, savedAt: 0, data: v0 }));
    expect(decodeSave(raw).state.currencies.bananas.toNumber()).toBe(77);
  });

  it('rejects a bad string with an error', () => {
    expect(() => decodeSave('not a save')).toThrow();
    expect(() => decodeSave(btoa('{"v":1,"data":{"monkeys":"nope"}}'))).toThrow();
    expect(() => decodeSave(btoa(JSON.stringify({ v: 999, data: {} })))).toThrow();
  });

  it('starts a new game for a corrupt or missing save', () => {
    expect(loadOrNewGame(null, 3).state.monkeys).toHaveLength(1);
    expect(loadOrNewGame('garbage%%%', 3).state.currencies.bananas.toNumber()).toBe(0);
  });
});
