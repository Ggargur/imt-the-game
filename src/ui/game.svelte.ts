import { newGame, type GameState } from '../engine/state';
import { tick } from '../engine/tick';

/** Fixed engine step, independent of the frame rate. */
export const TICK_SECONDS = 0.1;
/** Longest real gap the loop catches up on (e.g. after a backgrounded tab). */
const MAX_CATCH_UP_SECONDS = 5;

/**
 * Owns the mutable engine state. The engine mutates `state` in place; `version`
 * bumps after every change so anything reading `game.s` re-renders.
 */
class GameStore {
  state: GameState = newGame();
  version = $state(0);
  private last = 0;
  private acc = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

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
  }

  stop() {
    clearInterval(this.timer);
  }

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
