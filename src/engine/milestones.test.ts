import { describe, expect, it } from 'vitest';
import { canBuy } from './shop';
import { decodeSave, encodeSave } from './save';
import { newGame } from './state';
import { tick } from './tick';
import { isUnlocked, markSeen } from './unlocks';
import { WORKS } from './works';
import { D } from './decimal';
import { BALANCE } from './data/balance';

const L = WORKS.sonnet18.text.length;

/** A Monkey that types `positions` more characters without Missing during the next tick. */
function typeTo(s: ReturnType<typeof newGame>, position: number) {
  s.levels.intelligence = 300;
  const m = s.monkeys[0];
  const before = m.position;
  return tick(s, (position - before) / BALANCE.baseTypingSpeed + 1e-9);
}

describe('Milestones', () => {
  it('Sonnet 18 paces the unlocks: Assists 10%, Letter Mastery 25%, Golden Banana 50%', () => {
    const byUnlock = Object.fromEntries(WORKS.sonnet18.milestones.flatMap((m) => m.unlocks.map((u) => [u, m.fraction])));
    expect(byUnlock).toMatchObject({ assists: 0.1, letterMastery: 0.25, golden: 0.5 });
  });

  it('passing a threshold grants its reward once, announces it and reveals its systems', () => {
    const s = newGame(1);
    const milestone = WORKS.sonnet18.milestones.find((m) => m.unlocks.includes('assists'))!;
    expect(isUnlocked(s, 'assists')).toBe(false);

    const events = typeTo(s, Math.ceil(L * milestone.fraction));
    expect(events).toContainEqual({ type: 'milestone', workId: 'sonnet18', milestoneId: milestone.id });
    expect(events).toContainEqual({ type: 'unlock', system: 'assists' });
    expect(s.unlocks.assists).toBe('new');
    expect(s.works.sonnet18!.milestones).toEqual([milestone.id]);
    const afterReward = s.currencies.bananas;
    expect(afterReward.toNumber()).toBeGreaterThanOrEqual(milestone.reward.bananas);

    // Falling back and passing the threshold again grants nothing more.
    s.monkeys[0].position = 0;
    const again = typeTo(s, Math.ceil(L * milestone.fraction));
    expect(again.filter((e) => e.type === 'milestone')).toEqual([]);
  });

  it('a newly unlocked system is "new" until first opened', () => {
    const s = newGame(1);
    typeTo(s, Math.ceil(L * 0.1));
    markSeen(s, 'assists');
    expect(s.unlocks.assists).toBe('seen');
    expect(isUnlocked(s, 'assists')).toBe(true);
  });

  it('locked shop items cannot be bought', () => {
    const s = newGame(1);
    s.currencies.bananas = D(1e9);
    expect(canBuy(s, 'ghosting')).toEqual({ ok: false, reason: 'locked' });
  });

  it('unlocks can also come from a Completion or a Folio upgrade', () => {
    const s = newGame(1);
    s.monkeys[0].position = L - 3;
    typeTo(s, L);
    expect(s.works.sonnet18!.completed).toBe(true);
    expect(isUnlocked(s, 'publish')).toBe(true);

    const z = newGame(1);
    z.folio.bureaucracy1 = true;
    tick(z, 0.1);
    expect(isUnlocked(z, 'zookeepers')).toBe(true);
  });

  it('Milestone and unlock state survives save/load', () => {
    const s = newGame(1);
    typeTo(s, Math.ceil(L * 0.3));
    const r = decodeSave(encodeSave(s, 0)).state;
    expect(r.works.sonnet18!.milestones).toEqual(s.works.sonnet18!.milestones);
    expect(r.unlocks).toEqual(s.unlocks);
  });
});
