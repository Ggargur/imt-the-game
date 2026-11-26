import { D, type Decimal } from './decimal';
import { offlineCapHours } from './folio';
import type { GameState } from './state';
import { tick } from './tick';

/** Engine step used while fast-forwarding: coarser than the live tick. */
export const OFFLINE_CHUNK_SECONDS = 10;

/** Seconds of offline progress to simulate on load: 0 when the option is off. */
export function offlineSecondsToSimulate(
  state: GameState,
  opts: { enabled: boolean; savedAt: number; now: number },
): number {
  if (!opts.enabled || opts.savedAt <= 0) return 0;
  const away = (opts.now - opts.savedAt) / 1000;
  if (!(away > 0)) return 0;
  return Math.min(away, offlineCapHours(state) * 3600);
}

export interface OfflineSummary {
  seconds: number;
  bananas: Decimal;
  recordGained: number;
  milestones: { workId: string; milestoneId: string }[];
  completed: boolean;
  knownWords: string[];
}

/**
 * Fast-forwards `seconds` of game time in chunks. Call `step` repeatedly
 * (yielding to the page between calls) until it returns true.
 */
export class OfflineRun {
  readonly summary: OfflineSummary;
  private remaining: number;
  private readonly startBananas: Decimal;
  private readonly startRecord: number;

  constructor(
    private readonly state: GameState,
    seconds: number,
  ) {
    this.remaining = seconds;
    this.startBananas = state.currencies.bananas;
    this.startRecord = state.works[state.workId]?.record ?? 0;
    this.summary = { seconds, bananas: D(0), recordGained: 0, milestones: [], completed: false, knownWords: [] };
  }

  /** Fraction of the time already simulated. */
  get progress(): number {
    return this.summary.seconds ? 1 - this.remaining / this.summary.seconds : 1;
  }

  /** Simulates up to `maxChunks` chunks; returns true when finished. */
  step(maxChunks: number): boolean {
    for (let i = 0; i < maxChunks && this.remaining > 1e-9; i++) {
      const dt = Math.min(OFFLINE_CHUNK_SECONDS, this.remaining);
      for (const event of tick(this.state, dt, { offline: true })) {
        if (event.type === 'milestone') this.summary.milestones.push({ workId: event.workId, milestoneId: event.milestoneId });
        if (event.type === 'completion') this.summary.completed = true;
        if (event.type === 'knownWord') this.summary.knownWords.push(event.word);
      }
      this.remaining -= dt;
    }
    this.summary.bananas = this.state.currencies.bananas.sub(this.startBananas).max(0);
    this.summary.recordGained = Math.max(0, (this.state.works[this.state.workId]?.record ?? 0) - this.startRecord);
    return this.remaining <= 1e-9;
  }
}
