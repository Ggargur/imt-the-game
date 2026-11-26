import type { SystemId } from './unlocks';
import type { WorkId } from './works';

/** Things that happened during a tick or action, for notifications and Achievements. */
export type GameEvent =
  | { type: 'milestone'; workId: WorkId; milestoneId: string }
  | { type: 'unlock'; system: SystemId }
  | { type: 'completion'; workId: WorkId; monkeyId: number };
