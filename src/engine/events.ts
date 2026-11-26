import type { SystemId } from './unlocks';
import type { WorkId } from './works';

/** Things that happened during a tick or action, for notifications and Achievements. */
export type GameEvent =
  | { type: 'milestone'; workId: WorkId; milestoneId: string }
  | { type: 'unlock'; system: SystemId }
  | { type: 'completion'; workId: WorkId; monkeyId: number }
  | { type: 'eventSpawn'; defId: string }
  | { type: 'publish'; workId: WorkId; folios: number }
  | { type: 'knownWord'; word: string }
  | { type: 'purchase'; item: string }
  | { type: 'release' }
  | { type: 'folioNode'; id: string }
  | { type: 'missLast'; workId: WorkId }
  | { type: 'combo'; combo: number }
  | { type: 'playerCombo'; combo: number }
  | { type: 'accident'; word: string }
  | { type: 'achievement'; id: string }
  | {
      type: 'eventOutcome';
      defId: string;
      outcome: string;
      bananas?: number;
      multiplier?: number;
      duration?: number;
    };
