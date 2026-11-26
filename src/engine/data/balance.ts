/** Tunable numbers shared across the engine. The balance simulator tunes these. */
export const BALANCE = {
  /** Keystrokes per second for a Monkey with no upgrades. */
  baseTypingSpeed: 4,
  /** Banana value of one Hit before multipliers. */
  hitValue: 1,
  /** Each Intelligence level multiplies the error rate by this factor. */
  intelligenceErrorFactor: 0.93,
  /** Error rates never fall below this, so a Hit is never certain. */
  minErrorFactor: 1e-9,
  /** Typing Speed multiplier per level. */
  typingSpeedPerLevel: 1.15,
  /** Combo Multiplier growth per Combo: multiplier = 1 + rate × Combo. */
  comboRateBase: 0.01,
  comboRatePerLevel: 0.01,
  /** Word Bonus per length² of the finished word. */
  wordBonusBase: 0.25,
  wordBonusPerLevel: 0.25,
  /** Each Letter Mastery level multiplies that letter's error rate by this factor. */
  letterMasteryErrorFactor: 0.92,
  /** Each Wholesale level multiplies its family's cost growth (rate − 1) by this. */
  wholesaleFactor: 0.9,
  /** Cost growth never drops below this share of its base growth. */
  costGrowthFloor: 0.4,
  /** Ghosting chance per level, and its cap. */
  ghostingPerLevel: 0.05,
  ghostingCap: 0.5,
  /** Autocorrect chance per level, and its cap. */
  autocorrectPerLevel: 0.06,
  autocorrectCap: 0.6,
};
