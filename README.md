# Infinite Monkey Theorem: The Game

An incremental browser game where Monkeys type at random, trying to reproduce Shakespeare character by character. See [GLOSSARY.md](GLOSSARY.md) for the domain language and [docs/adr](docs/adr) for the core decisions.

## Commands

| | |
|-|-|
| Install | `npm install` |
| Dev server | `npm run dev` |
| Static build (to `dist/`) | `npm run build` |
| Tests | `npm test` |
| Type check | `npm run typecheck` |
| Balance simulator | `npm run simulate -- --help` (see [docs/balance.md](docs/balance.md)) |

In development, `?demo` seeds a mid-game state for checking layouts, e.g. `/?demo&monkeys=30&breeds&unlock=breeds,folio&folios=50`.

## Layout

- `src/engine/`: the pure TypeScript engine, with no UI dependencies. `tick()` advances the game. It samples each Monkey's runs statistically (ADR 0002) from per-position prefix sums in `profile.ts`. Actions live in `shop.ts`, `publish.ts`, `folio.ts`, `player.ts` and `randomEvents.ts`; the save codec is `save.ts`.
- `src/engine/works/`: Work texts. `*.txt?work` imports are normalized at build time by `vite-plugin-works.ts`.
- `src/engine/sim/`: the headless balance simulator behind `scripts/simulate.ts`.
- `src/i18n/`: translation catalogs. A new language is one more file in `locales/`.
- `src/ui/`: Svelte 5 components. `game.svelte.ts` owns the state and the fixed-tick loop.
- `docs/achievements.md`: the Achievement list, a draft for review.
