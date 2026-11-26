# Balance

The balance simulator (`npm run simulate`) is the source of truth for tuning. It plays the game headlessly with the real engine and data. Re-run it whenever a system or a number changes.

```sh
npm run simulate -- --seeds 5 --player-cps 3 --player-minutes 15   # active play
npm run simulate -- --seeds 5                                       # idle
npm run simulate -- --strategy value --works sonnet18               # smarter, slower buyer
npm run simulate -- --seed 2 --timeline --csv out/income.csv        # purchases and income
```

Strategies live in `src/engine/sim/strategies.ts`:

- **cheapest**: always saves for the cheapest visible purchase. Fast, and a decent stand-in for a player who buys everything as soon as they can.
- **value**: picks the purchase with the best estimated gain per Banana. The gain combines an income estimate with the expected Keystrokes to complete the Work, given the Muscle Memory units. It is slow to run and currently plays worse than `cheapest` (about 3 hours to an idle Completion of Sonnet 18); improving its heuristic is open work.

Active play is modelled as the player typing N correct characters per second (`--player-cps`), optionally only for the first M minutes of each Work (`--player-minutes`). Golden Bananas are never clicked in the simulator, so real active play is a little faster.

## Targets

| Milestone | Sonnet 18, active play | Sonnet 18, idle (5 seeds) |
|-----------|------------------------|-----------------|
| 10% (Assists) | ~10–15 min | ~20 min |
| 25% (Letter Mastery) | ~25–30 min | ~35 min |
| Completion | ~45–60 min | ~60 min |

A real player buys less promptly than the `cheapest` bot, so the bot should finish a little under the targets. The second Work, after the first Publish, should take about as long as the first: Folio upgrades and the already-unlocked systems are offset by Sonnet 116's `difficulty`.

## Current results (cheapest strategy, median)

| | 10% | 25% | 50% | 75% | Completion |
|-|-----|-----|-----|-----|------------|
| Sonnet 18, active (3 cps for 15 min, 5 seeds) | 13m | 29m | 32m | 33m | 36m |
| Sonnet 18, idle (5 seeds) | 21m | 36m | 38m | 42m | 45m |
| Sonnet 116 after Publish (active, 3 seeds) | 8m | 25m | 28m | 29m | 29m |

First Publish pays about 11–12 Folios, enough for three or four Folio nodes.

## Known shape and levers

- **Progress comes in bursts after each wall.** Completion needs one unbroken run per Muscle Memory unit, so the hardest unit sets the pace (see ADR 0001). Once the Hit chance makes the first quatrain feasible, the rest follow quickly. That is why 25% → Completion is short. To spread it out, raise the cost of Line and Word Muscle Memory (`muscleMemory` rate) or of Letter Mastery.
- **The main pacing lever is how fast the error rate falls per Banana.** In `src/engine/data/balance.ts`: `intelligenceErrorFactor`, `letterMasteryErrorFactor`; in `src/engine/shop.ts`: the `rate` of `intelligence` and the `letters` family.
- **Prices of newly revealed systems must match the income at the moment they unlock.** Otherwise the stockpile buys everything at once. Assist and Letter Mastery prices are set for roughly 10⁴ Bananas/s at 10%.
- **Folios** come from `FOLIO_BALANCE` in `src/engine/publish.ts`; later Works get harder via `difficulty` in `src/engine/works/index.ts`.
