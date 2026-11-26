import { D } from '../engine/decimal';
import { newMonkey, type GameState } from '../engine/state';

/** Development-only: `?demo` seeds a mid-game state for checking layouts. */
export function applyDemo(state: GameState, params: URLSearchParams) {
  const monkeys = Number(params.get('monkeys') ?? 12);
  state.currencies.bananas = D(params.get('bananas') ?? 123456);
  state.levels.desk = Math.max(monkeys + 3, 1) - 1;
  state.levels.intelligence = Number(params.get('int') ?? 22);
  state.levels.typingSpeed = 6;
  state.monkeys = Array.from({ length: monkeys }, (_, i) => newMonkey(i));
  state.nextMonkeyId = monkeys;
}
