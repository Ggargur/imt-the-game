import { describe, expect, it } from 'vitest';
import { adjacentKeys, FULL_KEYSET } from './keyset';
import { D } from './decimal';
import { buy, canBuy } from './shop';
import { newGame } from './state';
import { autocorrectChance, comboRate, ghostChance, keyOutcome, wordBonusValue } from './stats';
import { tick } from './tick';
import { mean, referenceRun } from './testing/reference';
import { WORKS } from './works';
import { BALANCE } from './data/balance';

describe('QWERTY adjacency', () => {
  it('finds the keys around a letter', () => {
    expect(adjacentKeys('a').sort()).toEqual(['q', 's', 'w', 'z'].sort());
    expect(adjacentKeys('g')).toEqual(expect.arrayContaining(['t', 'y', 'f', 'h', 'v', 'b']));
  });

  it('includes punctuation keys and the space bar', () => {
    expect(adjacentKeys(',')).toEqual(expect.arrayContaining(['m', 'k', 'l', '.']));
    expect(adjacentKeys(' ')).toEqual(expect.arrayContaining(['c', 'v', 'b', 'n', 'm']));
    expect(adjacentKeys('m')).toContain(' ');
  });

  it('only offers keys still in the Keyset', () => {
    expect(adjacentKeys('m', FULL_KEYSET.replace(' ', ''))).not.toContain(' ');
  });
});

describe('Assist caps', () => {
  it('Ghosting stops at 50% and Autocorrect at its cap', () => {
    const s = newGame(1);
    s.levels.ghosting = 1000;
    s.levels.autocorrect = 1000;
    expect(ghostChance(s)).toBe(0.5);
    expect(autocorrectChance(s)).toBeLessThanOrEqual(0.6);
  });

  it('both are repeatable upgrades that max out', () => {
    const s = newGame(1);
    s.unlocks.assists = 'seen';
    s.currencies.bananas = D('1e100');
    for (let i = 0; i < 100; i++) {
      buy(s, 'ghosting');
      buy(s, 'autocorrect');
    }
    expect(canBuy(s, 'ghosting')).toEqual({ ok: false, reason: 'maxed' });
    expect(canBuy(s, 'autocorrect')).toEqual({ ok: false, reason: 'maxed' });
    expect(ghostChance(s)).toBe(0.5);
  });
});

describe('per-key outcomes', () => {
  it('Autocorrect turns Misses on adjacent keys into Hits', () => {
    const s = newGame(1);
    const before = keyOutcome(s, 'a');
    s.levels.autocorrect = 5;
    const after = keyOutcome(s, 'a');
    // 'a' has 4 neighbours among 35 keys, each struck by a random press with chance 1/35.
    expect(after.hit - before.hit).toBeCloseTo((34 / 35) * 0 + (4 / 35) * autocorrectChance(s), 10);
  });

  it('Ghosting leaves a share of Misses unregistered', () => {
    const s = newGame(1);
    s.levels.ghosting = 4;
    const o = keyOutcome(s, 'a');
    expect(o.ghost / (o.ghost + o.miss)).toBeCloseTo(ghostChance(s), 10);
    expect(o.hit + o.ghost + o.miss).toBeCloseTo(1, 12);
  });
});

describe('sampling with Assists', () => {
  it('matches the per-Keystroke model (fixed seeds)', () => {
    const seconds = 200;
    const text = WORKS.sonnet18.text;
    const sampled = { record: [] as number[], bananas: [] as number[] };
    const reference = { record: [] as number[], bananas: [] as number[] };
    for (let seed = 1; seed <= 120; seed++) {
      const s = newGame(seed);
      s.levels.intelligence = 12;
      s.levels.ghosting = 6;
      s.levels.autocorrect = 6;
      s.works.sonnet18!.milestones = WORKS.sonnet18.milestones.map((m) => m.id);
      for (let i = 0; i < seconds * 10; i++) tick(s, 0.1);
      sampled.record.push(s.works.sonnet18!.record);
      sampled.bananas.push(s.currencies.bananas.toNumber());

      const ref = referenceRun({
        hitChance: (p) => keyOutcome(s, text[p]).hit,
        ghost: (p) => {
          const o = keyOutcome(s, text[p]);
          return o.ghost / (o.ghost + o.miss);
        },
        length: text.length,
        keystrokes: seconds * BALANCE.baseTypingSpeed,
        seed: newGame(seed + 9000).rng,
        payout: { text, comboRate: comboRate(s), wordBonus: wordBonusValue(s) },
      });
      reference.record.push(ref.record);
      reference.bananas.push(ref.bananas);
    }
    expect(mean(sampled.record) / mean(reference.record)).toBeCloseTo(1, 1);
    expect(mean(sampled.bananas) / mean(reference.bananas)).toBeCloseTo(1, 1);
  });
});
