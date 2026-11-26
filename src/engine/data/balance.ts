/** Tunable numbers shared across the engine. The balance simulator tunes these. */
export const BALANCE = {
  /** Keystrokes per second for a Monkey with no upgrades. */
  baseTypingSpeed: 2,
  /** Banana value of one Hit before multipliers. */
  hitValue: 1,
  /** Each Intelligence level multiplies the error rate by this factor. */
  intelligenceErrorFactor: 0.9,
  /** Error rates never fall below this, so a Hit is never certain. */
  minErrorFactor: 1e-9,
  /** Typing Speed multiplier per level. */
  typingSpeedPerLevel: 1.15,
  /** Combo Multiplier growth per Combo: multiplier = 1 + rate × Combo. */
  comboRateBase: 0.01,
  comboRatePerLevel: 0.01,
  /** Word Bonus per length² of the finished word. */
  wordBonusBase: 0.5,
  wordBonusPerLevel: 0.5,
  /** Each Letter Mastery level multiplies that letter's error rate by this factor. */
  letterMasteryErrorFactor: 0.85,
  /** Ghosting chance per level, and its cap. */
  ghostingPerLevel: 0.05,
  ghostingCap: 0.5,
  /** Autocorrect chance per level, and its cap. */
  autocorrectPerLevel: 0.06,
  autocorrectCap: 0.6,
};
