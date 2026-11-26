import type { GameEvent } from './events';
import type { GameState } from './state';
import { isUnlocked } from './unlocks';
import { wordSpans, type WordSpan } from './works/words';

export const VOCABULARY = {
  /** Completions needed per character of the word to make it a Known Word. */
  completionsPerLetter: 5,
  /** Error-rate factor while typing a Known Word. */
  knownWordErrorFactor: 0.5,
};

/** Completions a word needs to become a Known Word: lower for short words. */
export function knownThreshold(word: string): number {
  return VOCABULARY.completionsPerLetter * word.length;
}

export function isKnown(state: GameState, word: string): boolean {
  return (state.vocabulary[word] ?? 0) >= knownThreshold(word);
}

/** Index of the first span finishing at or after `pos`. */
function firstFinishingAt(spans: WordSpan[], pos: number): number {
  let lo = 0;
  let hi = spans.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (spans[mid].finishAt < pos) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Counts the words a Monkey finished while typing positions [a, b) of `text`. */
export function recordFinishedWords(state: GameState, text: string, a: number, b: number, events: GameEvent[]): void {
  if (b <= a || !isUnlocked(state, 'vocabulary')) return;
  const spans = wordSpans(text);
  for (let i = firstFinishingAt(spans, a); i < spans.length && spans[i].finishAt < b; i++) {
    const word = spans[i].word;
    const count = (state.vocabulary[word] ?? 0) + 1;
    state.vocabulary[word] = count;
    if (count === knownThreshold(word)) {
      state.knownWords.push(word);
      events.push({ type: 'knownWord', word });
    }
  }
}

/** Clears the Vocabulary (on Publish without the keeping upgrade). */
export function resetVocabulary(state: GameState): void {
  state.vocabulary = {};
  state.knownWords = [];
  state.vocabularyEpoch++;
}

/** Words closest to becoming Known, for the Vocabulary panel. */
export function nextKnownWords(state: GameState, limit: number): { word: string; count: number; needed: number }[] {
  return Object.entries(state.vocabulary)
    .filter(([word]) => !isKnown(state, word))
    .map(([word, count]) => ({ word, count, needed: knownThreshold(word) }))
    .sort((a, b) => b.count / b.needed - a.count / a.needed)
    .slice(0, limit);
}
