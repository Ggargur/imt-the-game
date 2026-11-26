import { D } from './decimal';
import type { GameEvent } from './events';
import { newPlayerState } from './player';
import { newMonkey, newWorkProgress, type GameState } from './state';
import { refreshUnlocks } from './unlocks';
import { WORK_ORDER, WORKS, type WorkId } from './works';

/** Tunable Folio formula. */
export const FOLIO_BALANCE = {
  /** Folios per 100 characters of the Work at the target pace. */
  perHundredChars: 4,
  /** Expected seconds to complete each Work; faster runs earn more. */
  targetSeconds: { sonnet18: 3600, sonnet116: 5400 } as Record<WorkId, number>,
  /** Speed factor = (target / runTime)^exponent, clamped. */
  speedExponent: 0.5,
  minSpeedFactor: 0.5,
  maxSpeedFactor: 3,
  /** Multiplier on Folios for a Work that was already Published before. */
  replayFactor: 0.25,
};

/** Publish is offered once a Monkey completes the current Work this run. */
export function canPublish(state: GameState): boolean {
  return state.runCompleted;
}

/** Folios that Publishing the current Work would grant right now. */
export function folioReward(state: GameState): number {
  const work = WORKS[state.workId];
  const b = FOLIO_BALANCE;
  const lengthFactor = work.text.length / 100;
  const speed = Math.pow(b.targetSeconds[work.id] / Math.max(1, state.runTime), b.speedExponent);
  const speedFactor = Math.min(b.maxSpeedFactor, Math.max(b.minSpeedFactor, speed));
  const replay = (state.works[work.id]?.publishCount ?? 0) > 0 ? b.replayFactor : 1;
  return Math.floor(b.perHundredChars * lengthFactor * speedFactor * replay + 1e-9);
}

/** The Work unlocked by Publishing `workId`, if any. */
export function nextWork(workId: WorkId): WorkId | undefined {
  return WORK_ORDER[WORK_ORDER.indexOf(workId) + 1];
}

/**
 * Hooks that decide what survives a Publish beyond the defaults, and how a
 * new run starts. Folio upgrades register here.
 */
export const PUBLISH_HOOKS: {
  /** Level keys (in `state.levels`) to keep through Publish. */
  keepLevel: ((state: GameState, key: string) => boolean)[];
  /** Whether the Vocabulary survives. */
  keepVocabulary: ((state: GameState) => boolean)[];
  /** Applied to the fresh run, e.g. starting Desks. */
  startRun: ((state: GameState) => void)[];
} = { keepLevel: [], keepVocabulary: [], startRun: [] };

/** Sets up the start of a run: starting bonuses from permanent upgrades. */
export function startRun(state: GameState): void {
  for (const hook of PUBLISH_HOOKS.startRun) hook(state);
}

/**
 * Publishes the current Work: trades this run's Bananas, Monkeys and Banana
 * upgrades for Folios and moves on to `nextWorkId` (any unlocked Work).
 */
export function publish(state: GameState, nextWorkId: WorkId): GameEvent[] {
  if (!canPublish(state)) throw new Error('Nothing to Publish: no Completion this run');
  const published = state.workId;
  const unlockedNext = nextWork(published);
  if (unlockedNext && !state.works[unlockedNext]) state.works[unlockedNext] = newWorkProgress();
  if (!state.works[nextWorkId] || !(nextWorkId in WORKS)) throw new Error(`Work ${nextWorkId} is not unlocked`);

  const gain = folioReward(state);
  state.currencies.folios = (state.currencies.folios ?? D(0)).add(gain);
  state.works[published]!.publishCount++;

  state.currencies.bananas = D(0);
  state.monkeys = [newMonkey(0)];
  state.nextMonkeyId = 1;
  state.levels = Object.fromEntries(
    Object.entries(state.levels).filter(([key]) => PUBLISH_HOOKS.keepLevel.some((keep) => keep(state, key))),
  );
  if (!PUBLISH_HOOKS.keepVocabulary.some((keep) => keep(state))) state.vocabulary = {};
  for (const progress of Object.values(state.works)) if (progress) progress.record = 0;
  state.player = newPlayerState();
  state.randomEvents.buffs = [];
  state.randomEvents.active = null;
  state.runTime = 0;
  state.runCompleted = false;
  state.incomePerSecond = 0;
  state.workId = nextWorkId;
  startRun(state);

  const events: GameEvent[] = [{ type: 'publish', workId: published, folios: gain }];
  refreshUnlocks(state, events);
  return events;
}
