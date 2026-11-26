import type { GameEvent } from './events';
import type { GameState } from './state';
import { WORKS, type WorkId } from './works';

/** Systems that stay hidden until their unlock condition is met. */
export type SystemId =
  | 'assists'
  | 'letterMastery'
  | 'golden'
  | 'wholesale'
  | 'publish'
  | 'folio'
  | 'vocabulary'
  | 'breeds'
  | 'zookeepers'
  | 'achievements';

export type UnlockCondition =
  | { milestone: { work: WorkId; id: string } }
  | { completion: WorkId | 'any' }
  | { folio: string }
  | { workUnlocked: WorkId };

/**
 * Extra unlock conditions beyond the Milestones that list a system in their
 * `unlocks`. A system unlocks when any of its conditions holds.
 */
export const UNLOCK_CONDITIONS: Partial<Record<SystemId, UnlockCondition[]>> = {
  publish: [{ completion: 'any' }],
  folio: [{ workUnlocked: 'sonnet116' }],
  vocabulary: [{ workUnlocked: 'sonnet116' }],
  breeds: [{ workUnlocked: 'sonnet116' }],
  zookeepers: [{ folio: 'bureaucracy1' }],
};

function holds(state: GameState, c: UnlockCondition): boolean {
  if ('milestone' in c) return state.works[c.milestone.work]?.milestones.includes(c.milestone.id) ?? false;
  if ('completion' in c) {
    if (c.completion === 'any') return Object.values(state.works).some((w) => w?.completed);
    return state.works[c.completion]?.completed ?? false;
  }
  if ('folio' in c) return !!state.folio[c.folio];
  return !!state.works[c.workUnlocked];
}

function conditionsFor(system: SystemId): UnlockCondition[] {
  const fromMilestones: UnlockCondition[] = Object.values(WORKS).flatMap((w) =>
    w.milestones.filter((m) => m.unlocks.includes(system)).map((m) => ({ milestone: { work: w.id, id: m.id } })),
  );
  return [...fromMilestones, ...(UNLOCK_CONDITIONS[system] ?? [])];
}

const ALL_SYSTEMS: SystemId[] = [
  'assists',
  'letterMastery',
  'golden',
  'wholesale',
  'publish',
  'folio',
  'vocabulary',
  'breeds',
  'zookeepers',
  'achievements',
];

export function isUnlocked(state: GameState, system: SystemId): boolean {
  return state.unlocks[system] !== undefined;
}

export function isNew(state: GameState, system: SystemId): boolean {
  return state.unlocks[system] === 'new';
}

/** The player has opened the system, so it stops being highlighted. */
export function markSeen(state: GameState, system: SystemId): void {
  if (state.unlocks[system]) state.unlocks[system] = 'seen';
}

/** Unlocks every system whose condition now holds. Cheap: a handful of lookups. */
export function refreshUnlocks(state: GameState, events: GameEvent[]): void {
  for (const system of ALL_SYSTEMS) {
    if (state.unlocks[system]) continue;
    if (conditionsFor(system).some((c) => holds(state, c))) {
      state.unlocks[system] = 'new';
      events.push({ type: 'unlock', system });
    }
  }
}
