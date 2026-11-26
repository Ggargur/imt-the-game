import { describe, expect, it } from 'vitest';
import { growthMultiplier } from './costs';
import { D } from './decimal';
import { buyNode, canBuyNode, FOLIO_NODES, offlineCapHours, teachingBonusActive } from './folio';
import { typeKey } from './player';
import { publish } from './publish';
import { decodeSave, encodeSave } from './save';
import { deskCount, newGame, type GameState } from './state';
import { bananaMultiplier, errorFactor, wordBonusValue } from './stats';
import { tick } from './tick';
import { isUnlocked } from './unlocks';
import { WORKS } from './works';

function withFolios(folios = 1000): GameState {
  const s = newGame(1);
  s.unlocks.folio = 'seen';
  s.currencies.folios = D(folios);
  return s;
}

function own(s: GameState, ...ids: string[]) {
  for (const id of ids) s.folio[id] = true;
}

/** Completes the current Work so the run can be Published. */
function readyToPublish(s: GameState) {
  s.runCompleted = true;
  s.works.sonnet18!.completed = true;
}

describe('Folio tree rules', () => {
  it('every node has a branch, a cost and known prerequisites', () => {
    const ids = new Set(Object.keys(FOLIO_NODES));
    for (const node of Object.values(FOLIO_NODES)) {
      expect(['simian', 'literary', 'patronage', 'bureaucracy']).toContain(node.branch);
      expect(node.cost).toBeGreaterThan(0);
      for (const r of node.requires) expect(ids.has(r)).toBe(true);
    }
  });

  it('a node needs its prerequisites, enough Folios, and the tree unlocked', () => {
    const s = withFolios(1000);
    expect(canBuyNode(s, 'literary2')).toEqual({ ok: false, reason: 'requires' });
    expect(buyNode(s, 'literary1')).toBe(true);
    expect(s.currencies.folios.toNumber()).toBe(1000 - FOLIO_NODES.literary1.cost);
    expect(canBuyNode(s, 'literary1')).toEqual({ ok: false, reason: 'owned' });
    expect(canBuyNode(s, 'literary2')).toEqual({ ok: true });

    const poor = withFolios(0);
    expect(canBuyNode(poor, 'simian1')).toEqual({ ok: false, reason: 'unaffordable' });
    const locked = newGame(1);
    locked.currencies.folios = D(1000);
    expect(canBuyNode(locked, 'simian1')).toEqual({ ok: false, reason: 'locked' });
  });
});

describe('Folio effects', () => {
  it('Simian: starting Desks and starting Intelligence', () => {
    const s = newGame(1);
    const desks = deskCount(s);
    const error = errorFactor(s, 'e');
    own(s, 'simian1', 'simian2');
    expect(deskCount(s)).toBeGreaterThan(desks);
    expect(errorFactor(s, 'e')).toBeLessThan(error);
    expect(s.levels.intelligence ?? 0).toBe(0); // free levels, not bought ones
  });

  it('Literary: Word Bonus, and keeping Letter Mastery and Vocabulary through Publish', () => {
    const s = newGame(1);
    const wb = wordBonusValue(s);
    own(s, 'literary1');
    expect(wordBonusValue(s)).toBeGreaterThan(wb);

    own(s, 'literary2', 'literary3');
    s.levels = { 'letter:e': 3, typingSpeed: 4 };
    s.vocabulary = { thee: 12 };
    readyToPublish(s);
    publish(s, 'sonnet116');
    expect(s.levels).toEqual({ 'letter:e': 3 });
    expect(s.vocabulary).toEqual({ thee: 12 });

    const plain = newGame(1);
    plain.levels = { 'letter:e': 3 };
    plain.vocabulary = { thee: 12 };
    readyToPublish(plain);
    publish(plain, 'sonnet116');
    expect(plain.levels).toEqual({});
    expect(plain.vocabulary).toEqual({});
  });

  it('Literary Teaching: recent Player Typing Hits raise Monkey Intelligence for a while', () => {
    const s = newGame(1);
    own(s, 'literary1', 'literary4');
    const before = errorFactor(s, 'e');
    for (const ch of WORKS.sonnet18.text.slice(0, 40)) typeKey(s, ch);
    expect(teachingBonusActive(s)).toBe(true);
    expect(errorFactor(s, 'e')).toBeLessThan(before);
    for (let i = 0; i < 3000; i++) tick(s, 0.1);
    expect(teachingBonusActive(s)).toBe(false);
    expect(errorFactor(s, 'e')).toBeCloseTo(before, 12);

    const untaught = newGame(1);
    for (const ch of WORKS.sonnet18.text.slice(0, 40)) typeKey(untaught, ch);
    expect(teachingBonusActive(untaught)).toBe(false);
  });

  it('Patronage: Banana multiplier, global cost-growth reduction and a longer offline cap', () => {
    const s = newGame(1);
    expect(offlineCapHours(s)).toBe(8);
    own(s, 'patronage1');
    expect(bananaMultiplier(s)).toBe(2);
    const growth = growthMultiplier(s, 'monkey');
    own(s, 'patronage2');
    expect(growthMultiplier(s, 'monkey')).toBeLessThan(growth);
    expect(growthMultiplier(s, 'letters')).toBeLessThan(1);
    own(s, 'patronage3');
    expect(offlineCapHours(s)).toBe(12);
    own(s, 'patronage4');
    expect(offlineCapHours(s)).toBe(24);
  });

  it('Patronage stacks with Wholesale through the shared modifier', () => {
    const s = newGame(1);
    s.levels['wholesale:monkey'] = 2;
    const wholesaleOnly = growthMultiplier(s, 'monkey');
    own(s, 'patronage1', 'patronage2');
    expect(growthMultiplier(s, 'monkey')).toBeCloseTo(wholesaleOnly * FOLIO_NODES.patronage2.effect.factor!, 12);
  });

  it('Bureaucracy: unlocks Zookeepers', () => {
    const s = newGame(1);
    own(s, 'bureaucracy1');
    tick(s, 0.1);
    expect(isUnlocked(s, 'zookeepers')).toBe(true);
  });
});

describe('Folio upgrades are permanent', () => {
  it('persist through Publish and save/load', () => {
    const s = withFolios();
    buyNode(s, 'patronage1');
    readyToPublish(s);
    publish(s, 'sonnet116');
    expect(s.folio.patronage1).toBe(true);
    expect(decodeSave(encodeSave(s, 0)).state.folio).toEqual({ patronage1: true });
  });
});
