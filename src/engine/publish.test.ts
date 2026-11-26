import { describe, expect, it } from 'vitest';
import { D } from './decimal';
import { FOLIO_BALANCE, canPublish, folioReward, publish } from './publish';
import { decodeSave, encodeSave } from './save';
import { newGame, type GameState } from './state';
import { tick } from './tick';
import { WORKS } from './works';

const L18 = WORKS.sonnet18.text.length;

/** A game whose Monkey has just completed Sonnet 18 after `seconds` of play. */
function completed(seconds = FOLIO_BALANCE.targetSeconds.sonnet18): GameState {
  const s = newGame(3);
  s.levels.intelligence = 300;
  s.monkeys[0].position = L18 - 4;
  tick(s, 3);
  s.runTime = seconds;
  return s;
}

describe('Folio reward', () => {
  const base = FOLIO_BALANCE.perHundredChars * (L18 / 100);

  it('scales with the Work’s length at the target pace', () => {
    expect(folioReward(completed())).toBe(Math.floor(base));
  });

  it('pays more for a faster Completion and less for a slower one, within bounds', () => {
    const target = FOLIO_BALANCE.targetSeconds.sonnet18;
    expect(folioReward(completed(target / 4))).toBe(Math.floor(base * 2));
    expect(folioReward(completed(target * 4))).toBe(Math.floor(base * 0.5));
    expect(folioReward(completed(target * 100))).toBe(Math.floor(base * FOLIO_BALANCE.minSpeedFactor));
    expect(folioReward(completed(1))).toBe(Math.floor(base * FOLIO_BALANCE.maxSpeedFactor));
  });

  it('a replay of a Published Work pays a reduced reward', () => {
    const s = completed();
    s.works.sonnet18!.publishCount = 1;
    expect(folioReward(s)).toBe(Math.floor(base * FOLIO_BALANCE.replayFactor));
  });
});

describe('Publish', () => {
  it('is only offered after a Monkey completes the Work this run', () => {
    const s = newGame(1);
    expect(canPublish(s)).toBe(false);
    expect(completed().runCompleted).toBe(true);
    expect(canPublish(completed())).toBe(true);
  });

  it('resets Bananas, Monkeys, Desks and Banana upgrades', () => {
    const s = completed();
    s.currencies.bananas = D(1e9);
    s.levels = { desk: 5, typingSpeed: 9, 'letter:e': 4, ghosting: 2, 'wholesale:monkey': 1 };
    s.monkeys.push({ ...s.monkeys[0], id: 7 });
    s.player.position = 30;
    publish(s, 'sonnet116');
    expect(s.currencies.bananas.toNumber()).toBe(0);
    expect(s.monkeys).toHaveLength(1);
    expect(s.monkeys[0]).toMatchObject({ position: 0, combo: 0 });
    expect(s.levels).toEqual({});
    expect(s.player.position).toBe(0);
    expect(s.runTime).toBe(0);
    expect(s.runCompleted).toBe(false);
  });

  it('keeps Folios, Work unlocks, Milestones already seen and system unlocks', () => {
    const s = completed();
    s.currencies.folios = D(5);
    const gain = folioReward(s);
    const milestones = [...s.works.sonnet18!.milestones];
    const unlocks = { ...s.unlocks };
    publish(s, 'sonnet116');
    expect(s.currencies.folios.toNumber()).toBe(5 + gain);
    expect(s.works.sonnet18).toMatchObject({ completed: true, publishCount: 1, milestones, record: 0 });
    expect(s.works.sonnet116).toBeDefined();
    expect(s.unlocks).toMatchObject(unlocks);
    expect(s.workId).toBe('sonnet116');
  });

  it('lets the player pick any unlocked Work, but not a locked one', () => {
    expect(() => publish(completed(), 'nope' as never)).toThrow();
    const s = completed();
    publish(s, 'sonnet18');
    expect(s.workId).toBe('sonnet18');
    expect(s.works.sonnet116).toBeDefined();
  });

  it('the full loop survives save/load', () => {
    const s = completed();
    publish(s, 'sonnet116');
    const r = decodeSave(encodeSave(s, 0)).state;
    expect(r.workId).toBe('sonnet116');
    expect(r.works).toEqual(s.works);
    expect(r.currencies.folios.eq(s.currencies.folios)).toBe(true);
  });
});

describe('Sonnet 116', () => {
  it('comes through the same normalization pipeline with its own Milestones', () => {
    const w = WORKS.sonnet116;
    expect(w.text.startsWith('let me not to the marriage of true minds admit impediments.')).toBe(true);
    expect(w.text).toMatch(/^[a-z .,;:!?'-]+$/);
    expect(w.sections.speech).toHaveLength(4);
    expect(w.milestones.length).toBeGreaterThan(0);
  });
});
