import { BREED_IDS } from './breeds';
import type { GameEvent } from './events';
import { deskCount, level, type GameState } from './state';
import { WORKS } from './works';

type EventType = GameEvent['type'];
type EventOf<T extends EventType> = Extract<GameEvent, { type: T }>;

export interface AchievementDef {
  id: string;
  hidden?: boolean;
  /** Event types that can unlock it; it is only checked when one fires. */
  on: EventType[];
  check: (state: GameState, event: GameEvent) => boolean;
  /** For "by accident" Achievements: the string and how much its odds are boosted. */
  accident?: string;
  boost?: number;
}

/** Bonus to all Bananas per Achievement earned. */
export const ACHIEVEMENT_BONUS = 0.02;

const is = <T extends EventType>(e: GameEvent, type: T): e is EventOf<T> => e.type === type;

const defs: AchievementDef[] = [
  { id: 'firstMilestone', on: ['milestone'], check: () => true },
  {
    id: 'halfway',
    on: ['milestone'],
    check: (_, e) => is(e, 'milestone') && (WORKS[e.workId].milestones.find((m) => m.id === e.milestoneId)?.fraction ?? 0) >= 0.5,
  },
  { id: 'firstCompletion', on: ['completion'], check: () => true },
  { id: 'firstPublish', on: ['publish'], check: () => true },
  { id: 'sonnet116', on: ['completion'], check: (_, e) => is(e, 'completion') && e.workId === 'sonnet116' },
  { id: 'tenMonkeys', on: ['purchase'], check: (s) => s.monkeys.length >= 10 },
  { id: 'fullRoom', on: ['purchase'], check: (s) => deskCount(s) >= 12 && s.monkeys.length >= deskCount(s) },
  { id: 'menagerie', on: ['purchase'], check: (s) => BREED_IDS.every((b) => s.monkeys.some((m) => m.breed === b)) },
  { id: 'release', on: ['release'], check: () => true },
  { id: 'tenKnown', on: ['knownWord'], check: (s) => s.knownWords.length >= 10 },
  { id: 'lexicographer', on: ['knownWord'], check: (s) => s.knownWords.length >= 50 },
  { id: 'inTheZone', on: ['combo'], check: (_, e) => is(e, 'combo') && e.combo >= 100 },
  { id: 'unbroken', on: ['combo'], check: (_, e) => is(e, 'combo') && e.combo >= 300 },
  { id: 'midas', on: ['eventOutcome'], check: (_, e) => is(e, 'eventOutcome') && e.defId === 'golden' },
  { id: 'gilded', on: ['eventOutcome'], check: (s) => (s.counters.goldenClicks ?? 0) >= 10 },
  { id: 'touchTypist', on: ['playerCombo'], check: (_, e) => is(e, 'playerCombo') && e.combo >= 50 },
  { id: 'eForEffort', on: ['purchase'], check: (s) => level(s, 'letter:e') >= 10 },
  { id: 'autoPilot', on: ['purchase'], check: (_, e) => is(e, 'purchase') && e.item === 'autoSpace' },
  { id: 'patron', on: ['folioNode'], check: () => true },
  { id: 'missLast', hidden: true, on: ['missLast'], check: () => true },
  {
    id: 'banana',
    hidden: true,
    on: ['accident'],
    check: (_, e) => is(e, 'accident') && e.word === 'banana',
    accident: 'banana',
    boost: 3000,
  },
];

export const ACHIEVEMENTS: Record<string, AchievementDef> = Object.fromEntries(defs.map((d) => [d.id, d]));
export const ACHIEVEMENT_IDS = defs.map((d) => d.id);

const byEvent = new Map<EventType, AchievementDef[]>();
for (const d of defs) for (const type of d.on) byEvent.set(type, [...(byEvent.get(type) ?? []), d]);

/** Permanent Banana multiplier from Achievements earned. */
export function achievementMultiplier(state: GameState): number {
  return 1 + ACHIEVEMENT_BONUS * Object.keys(state.achievements).length;
}

/** Checks only the Achievements listening to the events that fired. Returns the new ones. */
export function processAchievements(state: GameState, events: readonly GameEvent[]): GameEvent[] {
  const earned: GameEvent[] = [];
  for (const event of events) {
    for (const def of byEvent.get(event.type) ?? []) {
      if (state.achievements[def.id] || !def.check(state, event)) continue;
      state.achievements[def.id] = true;
      earned.push({ type: 'achievement', id: def.id });
    }
  }
  return earned;
}

/**
 * Chance that `presses` uniformly random presses on `keysetSize` keys contain
 * `word` somewhere, approximated as 1 − exp(−presses × boost / N^len).
 */
export function accidentChance(presses: number, keysetSize: number, word: string, boost: number): number {
  if (presses <= 0) return 0;
  return -Math.expm1((-presses * boost) / Math.pow(keysetSize, word.length));
}

/** Achievements still waiting for an accident: the only ones worth a draw. */
export function pendingAccidents(state: GameState): AchievementDef[] {
  return defs.filter((d) => d.accident && !state.achievements[d.id]);
}
