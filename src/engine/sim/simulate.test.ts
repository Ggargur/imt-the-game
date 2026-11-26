import { describe, expect, it } from 'vitest';
import { simulate } from './simulate';
import { STRATEGIES } from './strategies';

describe('balance simulator', () => {
  it('is deterministic for a given seed', () => {
    const run = () => simulate({ seed: 7, strategy: STRATEGIES.cheapest, maxSeconds: 1200, works: ['sonnet18'] });
    const a = run();
    const b = run();
    expect(a.works[0].milestones).toEqual(b.works[0].milestones);
    expect(a.purchases).toEqual(b.purchases);
  });

  it('reports Milestone times, purchases and income samples', () => {
    const r = simulate({ seed: 1, strategy: STRATEGIES.cheapest, maxSeconds: 1800, works: ['sonnet18'], playerCps: 3 });
    expect(r.works[0].workId).toBe('sonnet18');
    expect(r.works[0].milestones.length).toBeGreaterThan(0);
    expect(r.purchases.length).toBeGreaterThan(0);
    expect(r.income.length).toBeGreaterThan(0);
  });
});
