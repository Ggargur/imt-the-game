import { D } from '../engine/decimal';
import { newMonkey, type GameState } from '../engine/state';
import type { SystemId } from '../engine/unlocks';
import { WORKS } from '../engine/works';
import { BREED_IDS } from '../engine/breeds';

/** Development-only: `?demo` seeds a mid-game state for checking layouts. */
export function applyDemo(state: GameState, params: URLSearchParams) {
  const monkeys = Number(params.get('monkeys') ?? 12);
  state.currencies.bananas = D(params.get('bananas') ?? 123456);
  state.levels.desk = Math.max(monkeys + 3, 1) - 1;
  state.levels.intelligence = Number(params.get('int') ?? 22);
  state.levels.typingSpeed = 6;
  const mixed = params.has('breeds');
  state.monkeys = Array.from({ length: monkeys }, (_, i) => newMonkey(i, mixed ? BREED_IDS[i % BREED_IDS.length] : undefined, D(100)));
  state.nextMonkeyId = monkeys;
  if (params.has('folios')) state.currencies.folios = D(params.get('folios')!);
  for (const id of (params.get('own') ?? '').split(',').filter(Boolean)) state.folio[id] = true;
  if (params.has('complete')) {
    // One genius Monkey a few characters from the end of the Work.
    state.levels.intelligence = 300;
    state.monkeys[0].position = WORKS[state.workId].text.length - 8;
  }
  for (const system of (params.get('unlock') ?? '').split(',').filter(Boolean)) {
    state.unlocks[system as SystemId] = 'new';
  }
}
