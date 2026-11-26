import { BALANCE } from './data/balance';
import { adjacentKeys, categoryOf, FULL_KEYSET, isLetter, PUNCTUATION, SPACE } from './keyset';
import { level, type GameState } from './state';
import { buffMultiplier } from './randomEvents';
import { effectAmount, effectFactor, teachingLevel, TEACHING } from './folio';
import { BREEDS, DEFAULT_BREED, type BreedId } from './breeds';
import { achievementMultiplier } from './achievements';

/** Whether `ch` is Auto-typed: passed for free, never pressed. */
export function isAutoTyped(state: GameState, ch: string): boolean {
  const category = categoryOf(ch);
  if (category === 'punctuation') return level(state, 'autoPunctuation') > 0;
  if (category === 'space') return level(state, 'autoSpace') > 0;
  return false;
}

/** Keys a Monkey can press right now: the full Keyset minus Auto-typed characters. */
export function keyset(state: GameState): string {
  let keys = FULL_KEYSET;
  if (level(state, 'autoPunctuation') > 0) keys = [...keys].filter((k) => !PUNCTUATION.includes(k)).join('');
  if (level(state, 'autoSpace') > 0) keys = keys.replace(SPACE, '');
  return keys;
}

/** Keystrokes per second for a Monkey of the given Breed. */
export function typingSpeed(state: GameState, breed: BreedId = DEFAULT_BREED): number {
  return BALANCE.baseTypingSpeed * Math.pow(BALANCE.typingSpeedPerLevel, level(state, 'typingSpeed')) * BREEDS[breed].speed;
}

/**
 * Fraction of the time a Monkey does NOT deliberately press the right key
 * when `ch` is next: 1 means pure chance.
 */
export function errorFactor(state: GameState, ch: string, breed: BreedId = DEFAULT_BREED): number {
  const intelligence = level(state, 'intelligence') + effectAmount(state, 'startIntelligence');
  let f = Math.pow(BALANCE.intelligenceErrorFactor, intelligence);
  f *= Math.pow(TEACHING.errorFactorPerLevel, teachingLevel(state));
  f *= BREEDS[breed].errorFactor;
  if (isLetter(ch)) f *= Math.pow(BALANCE.letterMasteryErrorFactor, level(state, `letter:${ch}`));
  return Math.max(BALANCE.minErrorFactor, f);
}

/** Per-key chance of a deliberate or lucky Hit given an error factor and Keyset size. */
export function hitChanceFor(errorFactor: number, keysetSize: number): number {
  return 1 - errorFactor * (1 - 1 / keysetSize);
}

/** Chance a Miss is not registered by the keyboard (Breed bonuses go past the cap). */
export function ghostChance(state: GameState, breed: BreedId = DEFAULT_BREED): number {
  return Math.min(BALANCE.ghostingCap, BALANCE.ghostingPerLevel * level(state, 'ghosting')) + BREEDS[breed].ghosting;
}

/** Chance a Miss on a key adjacent to the correct one is corrected into a Hit. */
export function autocorrectChance(state: GameState): number {
  return Math.min(BALANCE.autocorrectCap, BALANCE.autocorrectPerLevel * level(state, 'autocorrect'));
}

/** What one Keystroke does when `ch` is next: a Hit, an unregistered (ghosted) Miss, or a real Miss. */
export interface KeyOutcome {
  hit: number;
  ghost: number;
  miss: number;
}

/**
 * Outcome probabilities of one Keystroke when `ch` is next. `extraErrorFactor`
 * applies position-specific help, such as typing a Known Word.
 */
export function keyOutcome(state: GameState, ch: string, extraErrorFactor = 1, breed: BreedId = DEFAULT_BREED): KeyOutcome {
  if (isAutoTyped(state, ch)) return { hit: 1, ghost: 0, miss: 0 };
  const keys = keyset(state);
  const n = keys.length;
  const e = Math.max(BALANCE.minErrorFactor, errorFactor(state, ch, breed) * extraErrorFactor);
  const adjacent = adjacentKeys(ch, keys).length;
  const hit = hitChanceFor(e, n) + e * (adjacent / n) * autocorrectChance(state);
  const missed = 1 - hit;
  const ghost = missed * ghostChance(state, breed);
  return { hit, ghost, miss: missed - ghost };
}

/** The effective per-key Hit chance when `ch` is the next character. */
export function hitChance(state: GameState, ch: string): number {
  return keyOutcome(state, ch).hit;
}

/** Chance a Keystroke does not end the Combo (a Hit or a ghosted Miss). */
export function survivalChance(state: GameState, ch: string): number {
  return 1 - keyOutcome(state, ch).miss;
}

/** Combo Multiplier slope: a Hit at Combo c pays 1 + rate × c. */
export function comboRate(state: GameState): number {
  return BALANCE.comboRateBase + BALANCE.comboRatePerLevel * level(state, 'comboMultiplier');
}

/** Bananas per length² of a finished word, before global multipliers. */
export function wordBonusValue(state: GameState): number {
  const perLevel = BALANCE.wordBonusPerLevel / BALANCE.wordBonusBase;
  return BALANCE.wordBonusBase * (1 + level(state, 'wordBonus') * perLevel) * effectFactor(state, 'wordBonus');
}

/** Global multiplier applied to every Banana earned. */
export function bananaMultiplier(state: GameState): number {
  return buffMultiplier(state) * effectFactor(state, 'bananaMultiplier') * achievementMultiplier(state);
}

/** Everything per-position typing data depends on; typing profiles are cached by it. */
export function statsSignature(state: GameState): string {
  const vocabulary = `v${state.vocabularyEpoch}.${state.knownWords.length}`;
  return `${JSON.stringify(state.levels)}|${Object.keys(state.folio).join(',')}|t${teachingLevel(state)}|${vocabulary}`;
}
