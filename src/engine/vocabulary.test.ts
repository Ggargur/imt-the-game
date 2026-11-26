import { describe, expect, it } from 'vitest';
import { getProfile } from './profile';
import { publish } from './publish';
import { newGame, type GameState } from './state';
import { tick } from './tick';
import { isKnown, knownThreshold, VOCABULARY } from './vocabulary';
import { WORKS } from './works';
import { BALANCE } from './data/balance';

const s18 = WORKS.sonnet18.text;

function learning(): GameState {
  const s = newGame(1);
  s.unlocks.vocabulary = 'seen';
  s.levels.intelligence = 300;
  return s;
}

/** Types the whole Work `times` times with a perfect Monkey. */
function typeWork(s: GameState, times: number) {
  const events = [];
  const L = WORKS[s.workId].text.length;
  for (let i = 0; i < times; i++) events.push(...tick(s, L / BALANCE.baseTypingSpeed));
  return events;
}

describe('Known Word thresholds', () => {
  it('are lower for short words and higher for long ones', () => {
    expect(knownThreshold('i')).toBeLessThan(knownThreshold('thee'));
    expect(knownThreshold('thee')).toBeLessThan(knownThreshold('temperate'));
    expect(knownThreshold('thee')).toBe(VOCABULARY.completionsPerLetter * 4);
  });
});

describe('learning words', () => {
  it('counts each word a Monkey finishes, and announces new Known Words', () => {
    const s = learning();
    typeWork(s, 1);
    expect(s.vocabulary.shall).toBe(3); // "shall i compare", "shall not fade", "nor shall death"
    expect(s.vocabulary.thee).toBe(2);
    const events = typeWork(s, Math.ceil(knownThreshold('thee') / 2));
    expect(isKnown(s, 'thee')).toBe(true);
    expect(events).toContainEqual({ type: 'knownWord', word: 'thee' });
    expect(isKnown(s, 'temperate')).toBe(false);
  });

  it('counts nothing before the Vocabulary unlocks', () => {
    const s = learning();
    delete s.unlocks.vocabulary;
    typeWork(s, 1);
    expect(s.vocabulary).toEqual({});
  });
});

describe('Known Word bonus', () => {
  it('raises Intelligence on that word’s characters only', () => {
    const s = newGame(1);
    s.levels.intelligence = 10;
    const thee = s18.indexOf('thee');
    const compare = s18.indexOf('compare');
    const before = getProfile(s, 'sonnet18').hitChance;
    const [theeBefore, compareBefore] = [before[thee + 1], before[compare + 1]];
    s.vocabulary.thee = knownThreshold('thee');
    s.knownWords.push('thee');
    const after = getProfile(s, 'sonnet18').hitChance;
    expect(after[thee + 1]).toBeGreaterThan(theeBefore);
    expect(after[compare + 1]).toBe(compareBefore);
    expect(after[thee + 4]).toBe(before[thee + 4]); // the space after the word is not part of it
  });

  it('is shared across Works', () => {
    const s = learning();
    typeWork(s, Math.ceil(knownThreshold('to') / 2));
    expect(isKnown(s, 'to')).toBe(true);
    s.workId = 'sonnet116';
    s.works.sonnet116 = { record: 0, completed: false, milestones: [], publishCount: 0 };
    const to = WORKS.sonnet116.text.indexOf(' to ') + 1;
    const plain = newGame(1);
    plain.levels.intelligence = 300;
    expect(getProfile(s, 'sonnet116').hitChance[to]).toBeGreaterThanOrEqual(getProfile(plain, 'sonnet116').hitChance[to]);
    s.levels.intelligence = 5;
    plain.levels.intelligence = 5;
    expect(getProfile(s, 'sonnet116').hitChance[to]).toBeGreaterThan(getProfile(plain, 'sonnet116').hitChance[to]);
  });

  it('resets on Publish unless kept', () => {
    const s = learning();
    typeWork(s, Math.ceil(knownThreshold('i') / 2));
    expect(s.knownWords.length).toBeGreaterThan(0);
    publish(s, 'sonnet116');
    expect(s.knownWords).toEqual([]);
    expect(s.vocabulary).toEqual({});
  });
});
