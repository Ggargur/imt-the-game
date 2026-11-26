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
};
