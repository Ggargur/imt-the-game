import { D, type Decimal } from './decimal';
import { seedRng, type RngState } from './rng';
import { newRandomEventsState, type RandomEventsState } from './randomEvents';
import { newPlayerState, type PlayerState } from './player';
import { effectAmount } from './folio';
import { DEFAULT_BREED, type BreedId } from './breeds';
import { newZookeepersState, type ZookeepersState } from './zookeepers';
import type { GameEvent } from './events';
import type { SystemId } from './unlocks';
import type { WorkId } from './works';

export interface MonkeyState {
  id: number;
  breed: BreedId;
  /** Bananas paid for this Monkey; Release refunds part of it. */
  paid: Decimal;
  position: number;
  /** Consecutive Hits since the last Miss. */
  combo: number;
  /** Fractional Keystrokes carried to the next tick. */
  carry: number;
}

export interface WorkProgress {
  /** Furthest Position any Monkey has reached this run. */
  record: number;
  /** Whether a Monkey has ever completed the Work. */
  completed: boolean;
  /** Milestones already granted; they are never granted twice. */
  milestones: string[];
  /** Times this Work has been Published. */
  publishCount: number;
}

export const newWorkProgress = (): WorkProgress => ({ record: 0, completed: false, milestones: [], publishCount: 0 });

export interface GameState {
  rng: RngState;
  /** Game seconds simulated so far. */
  time: number;
  /** Game seconds since the last Publish. */
  runTime: number;
  /** Whether a Monkey has completed the current Work since the last Publish. */
  runCompleted: boolean;
  /** Times each word has been finished by a Monkey; Known Words cross a threshold. */
  vocabulary: Record<string, number>;
  /** Known Words in the order they were learned. */
  knownWords: string[];
  /** Bumped whenever the Vocabulary resets, so cached typing data is rebuilt. */
  vocabularyEpoch: number;
  currencies: Record<string, Decimal>;
  workId: WorkId;
  works: Partial<Record<WorkId, WorkProgress>>;
  monkeys: MonkeyState[];
  nextMonkeyId: number;
  levels: Record<string, number>;
  /** Owned Folio upgrades. */
  folio: Record<string, true>;
  /** Unlocked systems; 'new' until the player first opens them. */
  unlocks: Partial<Record<SystemId, 'new' | 'seen'>>;
  randomEvents: RandomEventsState;
  player: PlayerState;
  zookeepers: ZookeepersState;
  /** Earned Achievements; never reset. */
  achievements: Record<string, true>;
  /** Running counts some Achievements need, e.g. Golden Bananas clicked. */
  counters: Record<string, number>;
  /** Events from player actions, drained by the next tick for Achievements. */
  outbox: GameEvent[];
  /** Separate random stream for cosmetic and rare checks, so they never shift typing. */
  auxRng: RngState;
  /** Smoothed Bananas per second from typing, used to scale rewards. */
  incomePerSecond: number;
}

export function newMonkey(id: number, breed: BreedId = DEFAULT_BREED, paid: Decimal = D(0)): MonkeyState {
  return { id, breed, paid, position: 0, combo: 0, carry: 0 };
}

export function newGame(seed: number = Date.now()): GameState {
  return {
    rng: seedRng(seed),
    time: 0,
    runTime: 0,
    runCompleted: false,
    vocabulary: {},
    knownWords: [],
    vocabularyEpoch: 0,
    currencies: { bananas: D(0), folios: D(0) },
    workId: 'sonnet18',
    works: { sonnet18: newWorkProgress() },
    monkeys: [newMonkey(0)],
    nextMonkeyId: 1,
    levels: {},
    folio: {},
    unlocks: {},
    randomEvents: newRandomEventsState(),
    player: newPlayerState(),
    zookeepers: newZookeepersState(),
    achievements: {},
    counters: {},
    outbox: [],
    auxRng: seedRng(seed ^ 0x5bd1e995),
    incomePerSecond: 0,
  };
}

export const level = (state: GameState, id: string): number => state.levels[id] ?? 0;

/** Desks owned: the starting Desk plus those bought. */
export const deskCount = (state: GameState): number => 1 + level(state, 'desk') + effectAmount(state, 'startDesks');

/** The Monkey furthest into the Work right now (ties go to the longer Combo). */
export function leader(state: GameState): MonkeyState | undefined {
  let best: MonkeyState | undefined;
  for (const m of state.monkeys) {
    if (!best || m.position > best.position || (m.position === best.position && m.combo > best.combo)) best = m;
  }
  return best;
}
