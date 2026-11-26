import { isLetter } from '../keyset';

export interface WordSpan {
  /** The word itself, e.g. "summer's". */
  word: string;
  start: number;
  /** Index just past the word's last character. */
  end: number;
  /** Position whose Hit finishes the word: the following space/punctuation, or the last letter at the end of the Work. */
  finishAt: number;
}

const inWord = (text: string, i: number) =>
  isLetter(text[i] ?? '') || (text[i] === "'" && isLetter(text[i - 1] ?? '') && isLetter(text[i + 1] ?? ''));

const cache = new Map<string, WordSpan[]>();

/** Every word of a normalized text, in order. */
export function wordSpans(text: string): WordSpan[] {
  let spans = cache.get(text);
  if (spans) return spans;
  spans = [];
  let i = 0;
  while (i < text.length) {
    if (!isLetter(text[i])) {
      i++;
      continue;
    }
    const start = i;
    while (i < text.length && inWord(text, i)) i++;
    spans.push({ word: text.slice(start, i), start, end: i, finishAt: i < text.length ? i : i - 1 });
  }
  cache.set(text, spans);
  return spans;
}
