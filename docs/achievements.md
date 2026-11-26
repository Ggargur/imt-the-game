# Achievements (draft for review)

Each Achievement grants **+2% Bananas, permanently** (additive: 10 Achievements = ×1.20). They survive Publish. Hidden ones show as "???" in the panel until earned.

They are checked only when a matching game event fires (a Milestone, a purchase, a Miss on the last character, and so on). Nothing scans the whole state every tick.

| # | Name | Condition | Flavour | Hidden |
|---|------|-----------|---------|--------|
| 1 | Ten Percent Genius | Reach any Milestone | "Shall I compare thee to a summer's d—" | |
| 2 | Halfway Sonnet | Reach the 50% Milestone of any Work | Seven lines down, seven to go. | |
| 3 | Shakespeare, Approximately | A Monkey completes a Work | Statistically, this was inevitable. | |
| 4 | Off to the Printers | Publish for the first time | The ink is barely dry. | |
| 5 | Love's Not Time's Fool | A Monkey completes Sonnet 116 | It bears it out even to the edge of doom. | |
| 6 | Barrel of Monkeys | Own 10 Monkeys at once | More fun than a barrel of… well. | |
| 7 | Full Room | Every Desk is taken, with at least 12 Desks | Standing room only. | |
| 8 | Menagerie | Own one Monkey of every Breed at once | A capuchin, an orangutan, a gorilla and a chimp walk into a theatre. | |
| 9 | Born Free | Release a Monkey | Go, and type no more. | |
| 10 | Ten Known Words | Learn 10 Known Words | Thee, thou, thy, and seven more. | |
| 11 | Lexicographer | Learn 50 Known Words | Samuel Johnson is nervous. | |
| 12 | In the Zone | A Monkey reaches a Combo of 100 | Don't look at it. Don't breathe. | |
| 13 | Unbroken | A Monkey reaches a Combo of 300 | Half a sonnet without a single slip. | |
| 14 | Midas Touch | Click a Golden Banana | Shiny. | |
| 15 | Gilded Age | Click 10 Golden Bananas | Your fingers are faster than the Monkeys'. | |
| 16 | Touch Typist | Reach a Combo of 50 with Player Typing | Only a monkey can write Shakespeare. You came close. | |
| 17 | E Is for Effort | Raise Letter Mastery for "e" to level 10 | The most common letter, mastered. | |
| 18 | Auto-Pilot | Buy Auto-space | The space bar retires. | |
| 19 | Patron of the Arts | Buy a Folio upgrade | Every theatre needs a benefactor. | |
| 20 | So Close | A Monkey Misses on the last character of a Work | One. Key. Away. | yes |
| 21 | Type "banana" by accident | A Monkey's random presses happen to spell "banana" | The word never appears in Shakespeare. | yes |

## Notes for review

- **"Type 'banana' by accident" odds.** Random presses come from a Keyset of 26–35 keys, so the honest chance of a given 6-letter string is about 1 in 35⁶ ≈ 1.8 × 10⁹ per random press. Late game produces roughly 100 random presses per second, which means years of play. The engine therefore checks it probabilistically (one draw per tick, see below) and multiplies the odds by a tunable `boost` (default 3000). That puts the expected time at a few hours of mid-game play. Change `boost` in `src/engine/achievements.ts` if it should be rarer.
- **How "by accident" is detected.** Per tick, the engine estimates how many presses were random rather than deliberate (Keystrokes × error rate). It then makes one draw against 1 − exp(−presses × boost / N^len). This is cheap and works with statistical sampling, since no Keystroke stream exists to scan.
- **Reward size.** +2% each is deliberately small. All 21 together give ×1.42.
