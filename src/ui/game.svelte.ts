import { decodeSave, encodeSave, loadOrNewGame } from '../engine/save';
import type { GameState } from '../engine/state';
import { tick } from '../engine/tick';
import { applyDemo } from './demo';

const SAVE_KEY = 'imt-save';
const AUTOSAVE_SECONDS = 10;

function readStoredSave(): string | null {
  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
}

/** Fixed engine step, independent of the frame rate. */
export const TICK_SECONDS = 0.1;
/** Longest real gap the loop catches up on (e.g. after a backgrounded tab). */
const MAX_CATCH_UP_SECONDS = 5;

/**
 * Owns the mutable engine state. The engine mutates `state` in place; `version`
 * bumps after every change so anything reading `game.s` re-renders.
 */
class GameStore {
  state: GameState;
  /** Wall-clock time (ms) of the save this session was loaded from. */
  loadedSavedAt: number;
  version = $state(0);
  private last = 0;
  private acc = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private saveTimer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    const loaded = loadOrNewGame(readStoredSave(), Date.now());
    if (loaded.error) console.warn('Save could not be loaded; starting a new game.', loaded.error);
    this.state = loaded.state;
    this.loadedSavedAt = loaded.savedAt;
    const params = new URLSearchParams(location.search);
    if (import.meta.env.DEV && params.has('demo')) applyDemo(this.state, params);
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, encodeSave(this.state, Date.now()));
    } catch (e) {
      console.warn('Autosave failed', e);
    }
  }

  exportSave(): string {
    return encodeSave(this.state, Date.now());
  }

  /** Replaces the game with an imported save; throws (leaving the game alone) if it is invalid. */
  importSave(raw: string) {
    const { state } = decodeSave(raw);
    this.state = state;
    this.save();
    this.changed();
  }

  /** Wipes the save and starts over. */
  reset() {
    this.state = loadOrNewGame(null, Date.now()).state;
    this.save();
    this.changed();
  }

  get s(): GameState {
    void this.version;
    return this.state;
  }

  changed() {
    this.version++;
  }

  start() {
    this.last = performance.now();
    this.timer = setInterval(() => this.frame(), TICK_SECONDS * 1000);
    this.saveTimer = setInterval(() => this.save(), AUTOSAVE_SECONDS * 1000);
    document.addEventListener('visibilitychange', this.onHide);
    window.addEventListener('pagehide', this.onHide);
  }

  stop() {
    clearInterval(this.timer);
    clearInterval(this.saveTimer);
    document.removeEventListener('visibilitychange', this.onHide);
    window.removeEventListener('pagehide', this.onHide);
  }

  private onHide = (e: Event) => {
    if (e.type === 'pagehide' || document.visibilityState === 'hidden') this.save();
  };

  private frame() {
    const now = performance.now();
    this.acc = Math.min(this.acc + (now - this.last) / 1000, MAX_CATCH_UP_SECONDS);
    this.last = now;
    let steps = 0;
    while (this.acc >= TICK_SECONDS) {
      tick(this.state, TICK_SECONDS);
      this.acc -= TICK_SECONDS;
      steps++;
    }
    if (steps) this.changed();
  }
}

export const game = new GameStore();
