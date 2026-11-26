/** Punctuation keys a Monkey can press. */
export const PUNCTUATION = ".,;:!?'-";
export const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
export const SPACE = ' ';
/** The full Keyset before any Auto-type removes keys. */
export const FULL_KEYSET = LETTERS + SPACE + PUNCTUATION;

export type CharCategory = 'letter' | 'space' | 'punctuation';

export function categoryOf(ch: string): CharCategory {
  if (ch === SPACE) return 'space';
  if (PUNCTUATION.includes(ch)) return 'punctuation';
  return 'letter';
}

export function isLetter(ch: string): boolean {
  return ch.length === 1 && ch >= 'a' && ch <= 'z';
}

/** Fixed QWERTY layout used for Autocorrect adjacency (space bar sits under c..m). */
const ROWS = ['1234567890-', "qwertyuiop", "asdfghjkl;'", 'zxcvbnm,.', '!?:'];
// Each row's horizontal offset in key widths, roughly matching a real keyboard.
const OFFSETS = [0, 0.5, 0.75, 1.25, 8.25];

const coords = new Map<string, [number, number]>();
ROWS.forEach((row, r) => [...row].forEach((ch, c) => coords.set(ch, [r, c + OFFSETS[r]])));

function computeAdjacency(): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const ch of FULL_KEYSET) adj.set(ch, new Set());
  const keys = [...coords.keys()].filter((k) => FULL_KEYSET.includes(k));
  for (const a of keys) {
    const [ra, ca] = coords.get(a)!;
    for (const b of keys) {
      if (a === b) continue;
      const [rb, cb] = coords.get(b)!;
      if (Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1) adj.get(a)!.add(b);
    }
  }
  // The space bar neighbours the bottom letter row.
  for (const ch of 'cvbnm') {
    adj.get(ch)!.add(SPACE);
    adj.get(SPACE)!.add(ch);
  }
  return adj;
}

const ADJACENCY = computeAdjacency();

/** Keys next to `ch` on the QWERTY layout, restricted to the given Keyset. */
export function adjacentKeys(ch: string, keyset: string = FULL_KEYSET): string[] {
  return [...(ADJACENCY.get(ch) ?? [])].filter((k) => keyset.includes(k));
}
