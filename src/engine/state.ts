import { D, type Decimal } from './decimal';
import { seedRng, type RngState } from './rng';
import type { WorkId } from './works';

export interface MonkeyState {
  id: number;
  position: number;
  /** Consecutive Hits since the last Miss. */
  combo: number;
  /** Fractional Keystrokes carried to the next tick. */
  carry: number;
}

export interface WorkProgress {
  record: number;
}

export interface GameState {
  rng: RngState;
  /** Game seconds simulated so far. */
  time: number;
  currencies: Record<string, Decimal>;
  workId: WorkId;
  works: Partial<Record<WorkId, WorkProgress>>;
  monkeys: MonkeyState[];
  nextMonkeyId: number;
  levels: Record<string, number>;
}

export function newMonkey(id: number): MonkeyState {
  return { id, position: 0, combo: 0, carry: 0 };
}

export function newGame(seed: number = Date.now()): GameState {
  return {
    rng: seedRng(seed),
    time: 0,
    currencies: { bananas: D(0) },
    workId: 'sonnet18',
    works: { sonnet18: { record: 0 } },
    monkeys: [newMonkey(0)],
    nextMonkeyId: 1,
    levels: {},
  };
}

export const level = (state: GameState, id: string): number => state.levels[id] ?? 0;

/** Desks owned: the starting Desk plus those bought. */
export const deskCount = (state: GameState): number => 1 + level(state, 'desk');

/** The Monkey furthest into the Work right now (ties go to the longer Combo). */
export function leader(state: GameState): MonkeyState | undefined {
  let best: MonkeyState | undefined;
  for (const m of state.monkeys) {
    if (!best || m.position > best.position || (m.position === best.position && m.combo > best.combo)) best = m;
  }
  return best;
}
