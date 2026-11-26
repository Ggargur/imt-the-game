import { describe, expect, it } from 'vitest';
import { offlineSecondsToSimulate, OfflineRun } from './offline';
import { newGame, type GameState } from './state';
import { tick } from './tick';
import { mean } from './testing/reference';

const HOUR = 3600;

describe('offline time', () => {
  it('is nothing when offline progress is off', () => {
    expect(offlineSecondsToSimulate(newGame(1), { enabled: false, savedAt: 0, now: 5 * HOUR * 1000 })).toBe(0);
  });

  it('is the time since the last save, capped at 8 hours (raised by Patronage)', () => {
    const s = newGame(1);
    const opts = (hours: number) => ({ enabled: true, savedAt: 1_000, now: 1_000 + hours * HOUR * 1000 });
    expect(offlineSecondsToSimulate(s, opts(2))).toBeCloseTo(2 * HOUR);
    expect(offlineSecondsToSimulate(s, opts(30))).toBe(8 * HOUR);
    s.folio.patronage3 = true;
    expect(offlineSecondsToSimulate(s, opts(30))).toBe(12 * HOUR);
  });

  it('is nothing for a brand-new game or a clock that went backwards', () => {
    expect(offlineSecondsToSimulate(newGame(1), { enabled: true, savedAt: 0, now: 1e12 })).toBe(0);
    expect(offlineSecondsToSimulate(newGame(1), { enabled: true, savedAt: 5000, now: 1000 })).toBe(0);
  });
});

function midGame(seed: number): GameState {
  const s = newGame(seed);
  s.levels = { intelligence: 16, typingSpeed: 8, desk: 4, ghosting: 3, muscleMemory: 3 };
  s.unlocks.assists = 'seen';
  for (let i = 0; i < 4; i++) s.monkeys.push({ ...s.monkeys[0], id: i + 1 });
  return s;
}

describe('accelerated simulation', () => {
  it('finishes hours of game time in steps and reports a summary', () => {
    const s = midGame(1);
    const run = new OfflineRun(s, 8 * HOUR);
    let steps = 0;
    while (!run.step(50)) steps++;
    expect(steps).toBeGreaterThan(1); // it yields between chunks
    expect(run.summary.seconds).toBe(8 * HOUR);
    expect(run.summary.bananas.gt(0)).toBe(true);
    expect(run.summary.recordGained).toBeGreaterThan(0);
    expect(s.time).toBeCloseTo(8 * HOUR, 3);
  });

  it('matches normal ticks statistically', () => {
    const seconds = 600;
    const normal = { bananas: [] as number[], record: [] as number[] };
    const fast = { bananas: [] as number[], record: [] as number[] };
    for (let seed = 1; seed <= 60; seed++) {
      const a = midGame(seed);
      for (let i = 0; i < seconds * 10; i++) tick(a, 0.1);
      normal.bananas.push(a.currencies.bananas.toNumber());
      normal.record.push(a.works.sonnet18!.record);

      const b = midGame(seed + 500);
      const run = new OfflineRun(b, seconds);
      while (!run.step(1000));
      fast.bananas.push(b.currencies.bananas.toNumber());
      fast.record.push(b.works.sonnet18!.record);
    }
    expect(mean(fast.bananas) / mean(normal.bananas)).toBeCloseTo(1, 1);
    expect(mean(fast.record) / mean(normal.record)).toBeCloseTo(1, 1);
  });

  it('records Milestones reached while away', () => {
    const s = newGame(2);
    s.levels.intelligence = 40;
    const run = new OfflineRun(s, 600);
    while (!run.step(100));
    expect(run.summary.milestones.length).toBeGreaterThan(0);
  });
});
