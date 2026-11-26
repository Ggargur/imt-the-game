import { BALANCE } from './data/balance';
import type { TypingProfile } from './profile';
import type { GameState } from './state';
import { bananaMultiplier, comboRate, wordBonusValue } from './stats';

/** Banana rules shared by Monkeys and Player Typing. */
export interface Payout {
  comboRate: number;
  wordBonus: number;
  multiplier: number;
}

export function payoutFor(state: GameState): Payout {
  return { comboRate: comboRate(state), wordBonus: wordBonusValue(state), multiplier: bananaMultiplier(state) };
}

/**
 * Bananas for typing positions [a, b) in one unbroken run starting at `combo`,
 * in closed form: n Hits at Combos c..c+n-1 pay n + rate × (n·c + n(n-1)/2).
 */
export function runBananas(profile: TypingProfile, a: number, b: number, combo: number, payout: Payout): number {
  const n = profile.paid[b] - profile.paid[a];
  const hits = BALANCE.hitValue * (n + payout.comboRate * (n * combo + (n * (n - 1)) / 2));
  const words = payout.wordBonus * (profile.wordBonus[b] - profile.wordBonus[a]);
  return (hits + words) * payout.multiplier;
}
