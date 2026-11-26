import { FULL_KEYSET, isLetter } from '../keyset';

/** Start positions of each section unit, from coarsest to finest. */
export interface Sections {
  scene: number[];
  speech: number[];
  line: number[];
  word: number[];
}

export interface NormalizedText {
  text: string;
  sections: Sections;
}

function normalizeLine(line: string): string {
  return [...line.toLowerCase().replace(/[‘’`]/g, "'").replace(/[—–]/g, ' ')]
    .map((ch) => (/\s/.test(ch) ? ' ' : ch))
    .filter((ch) => FULL_KEYSET.includes(ch))
    .join('')
    .replace(/ +/g, ' ')
    .trim();
}

/** A word starts at a letter not preceded by a letter or an intra-word apostrophe. */
export function wordStarts(text: string): number[] {
  const starts: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (!isLetter(text[i])) continue;
    const prev = text[i - 1];
    const intraWordApostrophe = prev === "'" && isLetter(text[i - 2] ?? '');
    if (i === 0 || (!isLetter(prev) && !intraWordApostrophe)) starts.push(i);
  }
  return starts;
}

/**
 * Normalizes a Work's public-domain source into the Keyset: lowercase, line
 * breaks become spaces, and only Keyset characters remain. Lines starting
 * with `@` are headers (e.g. `@form sonnet`). Section boundaries are derived
 * from the source layout: blank lines separate speeches, and a sonnet's
 * speeches are its quatrains and closing couplet.
 */
export function normalizeWork(raw: string): NormalizedText {
  const headers = new Map<string, string>();
  const lines: { text: string; paragraph: number }[] = [];
  let paragraph = 0;
  let pendingBreak = false;
  for (const rawLine of raw.split(/\r?\n/)) {
    const header = rawLine.match(/^@(\w+)\s+(.*)$/);
    if (header) {
      headers.set(header[1], header[2].trim());
      continue;
    }
    const text = normalizeLine(rawLine);
    if (!text) {
      pendingBreak = lines.length > 0;
      continue;
    }
    if (pendingBreak) paragraph++;
    pendingBreak = false;
    lines.push({ text, paragraph });
  }

  const lineStarts: number[] = [];
  let text = '';
  for (const line of lines) {
    if (text) text += ' ';
    lineStarts.push(text.length);
    text += line.text;
  }

  const speech =
    headers.get('form') === 'sonnet'
      ? lineStarts.filter((_, i) => i % 4 === 0)
      : lineStarts.filter((_, i) => i === 0 || lines[i].paragraph !== lines[i - 1].paragraph);

  return {
    text,
    sections: { scene: [0], speech, line: lineStarts, word: wordStarts(text) },
  };
}
