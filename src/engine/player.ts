import { FULL_KEYSET } from './keyset';
import { payoutFor, runBananas } from './payout';
import { getProfile } from './profile';
import type { GameState } from './state';
import { isAutoTyped } from './stats';
import { WORKS } from './works';

export interface PlayerState {
  position: number;
  combo: number;
  /** Total Hits the player has typed. */
  hits: number;
  /** Recent Hits, fading over time: the signal Teaching feeds on. */
  teaching: number;
}

export const newPlayerState = (): PlayerState => ({ position: 0, combo: 0, hits: 0, teaching: 0 });

export type TypeResult = 'hit' | 'miss' | 'ignored';

/** Normalizes a pressed key into the Keyset: case is ignored and Enter types a space. */
function normalizeKey(key: string): string | null {
  if (key === 'Enter' || key === '\n' || key === '\r') return ' ';
  if (key.length !== 1) return null;
  const ch = key.toLowerCase();
  return FULL_KEYSET.includes(ch) ? ch : null;
}

/** First position at or after `from` that needs a key press. */
function skipAuto(state: GameState, text: string, from: number): number {
  let p = from;
  while (p < text.length && isAutoTyped(state, text[p])) p++;
  return p;
}

/**
 * The player types one key. Hits pay Bananas by the Monkey rules; a Miss resets
 * the player's Combo and Position (Muscle Memory included). Player Typing never
 * touches the Record and cannot complete the Work.
 */
export function typeKey(state: GameState, key: string): { result: TypeResult } {
  const ch = normalizeKey(key);
  if (ch === null || isAutoTyped(state, ch)) return { result: 'ignored' };
  const text = WORKS[state.workId].text;
  const profile = getProfile(state, state.workId);
  const player = state.player;
  const pos = skipAuto(state, text, player.position);

  if (text[pos] !== ch) {
    player.combo = 0;
    player.position = profile.fallback[pos];
    return { result: 'miss' };
  }

  // The Hit, plus any Auto-typed characters right after it (free, but they can finish a word).
  const end = skipAuto(state, text, pos + 1);
  const bananas = runBananas(profile, pos, end, player.combo, payoutFor(state));
  state.currencies.bananas = state.currencies.bananas.add(bananas);
  const comboBefore = player.combo;
  player.combo += profile.paid[end] - profile.paid[pos];
  if (Math.floor(player.combo / 10) > Math.floor(comboBefore / 10)) {
    state.outbox.push({ type: 'playerCombo', combo: player.combo });
  }
  player.hits++;
  player.teaching++;
  player.position = end >= text.length ? skipAuto(state, text, 0) : end;
  return { result: 'hit' };
}
