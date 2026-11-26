import { describe, expect, it } from 'vitest';
import { clickEvent, EVENT_DEFS } from './randomEvents';
import { newGame, type GameState } from './state';
import { bananaMultiplier } from './stats';
import { achievementMultiplier } from './achievements';
import { tick } from './tick';

const golden = EVENT_DEFS.golden;

function unlocked(seed = 1): GameState {
  const s = newGame(seed);
  s.unlocks.golden = 'seen';
  return s;
}

function runFor(s: GameState, seconds: number, offline = false) {
  const events = [];
  for (let t = 0; t < seconds * 10; t++) events.push(...tick(s, 0.1, { offline }));
  return events;
}

describe('Golden Banana', () => {
  it('never appears before it unlocks', () => {
    const s = newGame(1);
    runFor(s, golden.maxInterval * 2);
    expect(s.randomEvents.active).toBeNull();
  });

  it('appears within the tunable interval and disappears if not clicked', () => {
    const s = unlocked();
    while (!s.randomEvents.active && s.time < golden.maxInterval + 1) tick(s, 0.1);
    expect(s.randomEvents.active?.defId).toBe('golden');
    expect(s.time).toBeGreaterThanOrEqual(golden.minInterval);
    runFor(s, golden.lifetime + 0.2);
    expect(s.randomEvents.active).toBeNull();
  });

  it('never spawns during offline progress', () => {
    const s = unlocked();
    runFor(s, golden.maxInterval * 3, true);
    expect(s.randomEvents.active).toBeNull();
  });

  it('a click grants a lump of Bananas scaled to income, or a temporary multiplier, and announces it', () => {
    const outcomes = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = unlocked(seed);
      while (!s.randomEvents.active) tick(s, 0.1);
      s.incomePerSecond = 100;
      const before = s.currencies.bananas;
      const [event] = clickEvent(s);
      expect(event.type).toBe('eventOutcome');
      if (event.type !== 'eventOutcome') continue;
      outcomes.add(event.outcome);
      expect(s.randomEvents.active).toBeNull();
      if (event.outcome === 'lump') {
        expect(s.currencies.bananas.sub(before).toNumber()).toBeCloseTo(event.bananas!, 6);
        expect(event.bananas).toBeGreaterThanOrEqual(100 * 60);
      } else {
        // Factor out Achievements (clicking one earns "Midas Touch").
        const buffOnly = () => bananaMultiplier(s) / achievementMultiplier(s);
        expect(buffOnly()).toBeCloseTo(event.multiplier!, 12);
        runFor(s, event.duration! + 0.2);
        expect(buffOnly()).toBeCloseTo(1, 12);
      }
    }
    expect(outcomes).toEqual(new Set(['lump', 'frenzy']));
  });

  it('clicking when nothing is on screen does nothing', () => {
    expect(clickEvent(unlocked())).toEqual([]);
  });
});
