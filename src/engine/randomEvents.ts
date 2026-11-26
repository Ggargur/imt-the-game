import type { GameEvent } from './events';
import { Rng } from './rng';
import type { GameState } from './state';
import { isUnlocked, type SystemId } from './unlocks';

export type EventOutcomeDef =
  | { id: string; weight: number; kind: 'lump'; incomeSeconds: number; minBananas: number }
  | { id: string; weight: number; kind: 'multiplier'; multiplier: number; duration: number };

/** A random, time-limited, clickable Event. New Events are added here as data. */
export interface RandomEventDef {
  id: string;
  /** Spawns only once this system is unlocked. */
  system: SystemId;
  /** Seconds between appearances, drawn uniformly from [min, max]. */
  minInterval: number;
  maxInterval: number;
  /** Seconds it stays on screen if not clicked. */
  lifetime: number;
  outcomes: EventOutcomeDef[];
}

export const EVENT_DEFS: Record<string, RandomEventDef> = {
  golden: {
    id: 'golden',
    system: 'golden',
    minInterval: 60,
    maxInterval: 180,
    lifetime: 12,
    outcomes: [
      { id: 'lump', weight: 1, kind: 'lump', incomeSeconds: 90, minBananas: 50 },
      { id: 'frenzy', weight: 1, kind: 'multiplier', multiplier: 7, duration: 30 },
    ],
  },
};

export interface ActiveEvent {
  defId: string;
  /** Where it appears, as fractions of the viewport. */
  x: number;
  y: number;
  expiresAt: number;
}

export interface Buff {
  source: string;
  multiplier: number;
  expiresAt: number;
}

export interface RandomEventsState {
  /** Game time at which each Event next appears. */
  nextSpawn: Record<string, number>;
  active: ActiveEvent | null;
  buffs: Buff[];
}

export const newRandomEventsState = (): RandomEventsState => ({ nextSpawn: {}, active: null, buffs: [] });

/** Product of all active temporary Banana multipliers. */
export function buffMultiplier(state: GameState): number {
  return state.randomEvents.buffs.reduce((m, b) => m * b.multiplier, 1);
}

/** Expires Events and buffs, and spawns new Events unless simulating offline. */
export function stepRandomEvents(state: GameState, rng: Rng, offline: boolean, events: GameEvent[]): void {
  const re = state.randomEvents;
  const now = state.time;
  re.buffs = re.buffs.filter((b) => b.expiresAt > now);
  if (re.active && re.active.expiresAt <= now) re.active = null;
  if (offline) return;
  for (const def of Object.values(EVENT_DEFS)) {
    if (!isUnlocked(state, def.system)) continue;
    re.nextSpawn[def.id] ??= now + rng.range(def.minInterval, def.maxInterval);
    if (now < re.nextSpawn[def.id] || re.active) continue;
    re.active = { defId: def.id, x: rng.range(0.1, 0.85), y: rng.range(0.15, 0.8), expiresAt: now + def.lifetime };
    re.nextSpawn[def.id] = now + rng.range(def.minInterval, def.maxInterval);
    events.push({ type: 'eventSpawn', defId: def.id });
  }
}

/** The player clicks the Event on screen: grants one of its outcomes. */
export function clickEvent(state: GameState): GameEvent[] {
  const active = state.randomEvents.active;
  if (!active) return [];
  const def = EVENT_DEFS[active.defId];
  state.randomEvents.active = null;
  state.counters[`${def.id}Clicks`] = (state.counters[`${def.id}Clicks`] ?? 0) + 1;
  const events = clickOutcome(state, def);
  state.outbox.push(...events);
  return events;
}

function clickOutcome(state: GameState, def: RandomEventDef): GameEvent[] {
  const rng = new Rng(state.rng);
  const outcome = def.outcomes[rng.weighted(def.outcomes.map((o) => o.weight))];
  if (outcome.kind === 'lump') {
    const bananas = Math.max(outcome.minBananas, state.incomePerSecond * outcome.incomeSeconds);
    state.currencies.bananas = state.currencies.bananas.add(bananas);
    return [{ type: 'eventOutcome', defId: def.id, outcome: outcome.id, bananas }];
  }
  const source = `${def.id}:${outcome.id}`;
  state.randomEvents.buffs = state.randomEvents.buffs.filter((b) => b.source !== source);
  state.randomEvents.buffs.push({ source, multiplier: outcome.multiplier, expiresAt: state.time + outcome.duration });
  return [
    { type: 'eventOutcome', defId: def.id, outcome: outcome.id, multiplier: outcome.multiplier, duration: outcome.duration },
  ];
}
