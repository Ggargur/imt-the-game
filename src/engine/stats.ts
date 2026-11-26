import { BALANCE } from './data/balance';
import { FULL_KEYSET } from './keyset';
import { level, type GameState } from './state';

/** Keys a Monkey can press right now. */
export function keyset(_state: GameState): string {
  return FULL_KEYSET;
}

/** Keystrokes per second for every Monkey. */
export function typingSpeed(state: GameState): number {
  return BALANCE.baseTypingSpeed * Math.pow(BALANCE.typingSpeedPerLevel, level(state, 'typingSpeed'));
}

/**
 * Fraction of the time a Monkey does NOT deliberately press the right key
 * when `ch` is next: 1 means pure chance.
 */
export function errorFactor(state: GameState, _ch: string): number {
  const f = Math.pow(BALANCE.intelligenceErrorFactor, level(state, 'intelligence'));
  return Math.max(BALANCE.minErrorFactor, f);
}

/** Per-key chance of a deliberate or lucky Hit given an error factor and Keyset size. */
export function hitChanceFor(errorFactor: number, keysetSize: number): number {
  return 1 - errorFactor * (1 - 1 / keysetSize);
}

/** The effective per-key Hit chance when `ch` is the next character. */
export function hitChance(state: GameState, ch: string): number {
  return hitChanceFor(errorFactor(state, ch), keyset(state).length);
}

/** Combo Multiplier slope: a Hit at Combo c pays 1 + rate × c. */
export function comboRate(state: GameState): number {
  return BALANCE.comboRateBase + BALANCE.comboRatePerLevel * level(state, 'comboMultiplier');
}

/** Bananas per length² of a finished word, before global multipliers. */
export function wordBonusValue(state: GameState): number {
  return BALANCE.wordBonusBase * (1 + level(state, 'wordBonus') * (BALANCE.wordBonusPerLevel / BALANCE.wordBonusBase));
}

/** Global multiplier applied to every Banana earned. */
export function bananaMultiplier(_state: GameState): number {
  return 1;
}
