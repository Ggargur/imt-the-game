import { describe, expect, it } from 'vitest';
import { normalizeWork } from './normalize';

describe('normalizeWork', () => {
  it('lowercases, turns line breaks into spaces and keeps only Keyset characters', () => {
    const { text } = normalizeWork('Shall I compare thee\nto a Summer’s day?\n');
    expect(text).toBe("shall i compare thee to a summer's day?");
  });
});

describe('normalizeWork sections', () => {
  // 14 lines of "ab c": line k starts at 5k, its words at 5k and 5k + 3.
  const sonnet = '@form sonnet\n' + Array.from({ length: 14 }, () => 'Ab c,').join('\n');

  it('treats a sonnet as one scene whose speeches are its quatrains and couplet', () => {
    const { sections } = normalizeWork(sonnet);
    expect(sections.scene).toEqual([0]);
    expect(sections.speech).toEqual([0, 24, 48, 72]);
  });

  it('records the start of every line and word', () => {
    const { text, sections } = normalizeWork(sonnet);
    expect(text.slice(0, 12)).toBe('ab c, ab c, ');
    expect(sections.line.slice(0, 3)).toEqual([0, 6, 12]);
    expect(sections.word.slice(0, 4)).toEqual([0, 3, 6, 9]);
  });

  it('splits prose into speeches at blank lines', () => {
    const { text, sections } = normalizeWork('One two.\n\nThree four.');
    expect(text).toBe('one two. three four.');
    expect(sections.scene).toEqual([0]);
    expect(sections.speech).toEqual([0, 9]);
    expect(sections.line).toEqual([0, 9]);
    expect(sections.word).toEqual([0, 4, 9, 15]);
  });

  it('keeps apostrophes inside words', () => {
    const { sections } = normalizeWork("thou ow'st it");
    expect(sections.word).toEqual([0, 5, 11]);
  });
});
