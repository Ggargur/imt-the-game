import { buyNode, canBuyNode, FOLIO_NODES } from '../folio';
import { canPublish, folioReward, publish } from '../publish';
import { buy, canBuy, cost } from '../shop';
import { typeKey } from '../player';
import { newGame } from '../state';
import { tick } from '../tick';
import { WORKS, type WorkId } from '../works';
import type { Strategy } from './strategies';

export interface SimOptions {
  seed: number;
  strategy: Strategy;
  /** Give up on a Work after this much game time. */
  maxSeconds: number;
  /** Works to play in order, Publishing after each Completion. */
  works: WorkId[];
  /** Engine step in seconds. */
  dt?: number;
  /** Seconds between income samples. */
  sampleEvery?: number;
  /** Active play: correct characters the player types per second (0 = idle). */
  playerCps?: number;
  /** How long, from the start of each Work, the player keeps typing. */
  playerSeconds?: number;
}

export interface WorkResult {
  workId: WorkId;
  /** Seconds from the start of this Work's run. */
  milestones: { id: string; fraction: number; time: number }[];
  completion: number | null;
  folios: number;
}

export interface SimResult {
  seed: number;
  strategy: string;
  works: WorkResult[];
  purchases: { time: number; workId: WorkId; item: string; cost: number }[];
  income: { time: number; workId: WorkId; bananas: number; perSecond: number; record: number }[];
}

/** Plays the game headlessly with a purchase strategy, using the real engine and data. */
export function simulate(opts: SimOptions): SimResult {
  const dt = opts.dt ?? 1;
  const sampleEvery = opts.sampleEvery ?? 60;
  const state = newGame(opts.seed);
  const result: SimResult = { seed: opts.seed, strategy: opts.strategy.name, works: [], purchases: [], income: [] };
  let clock = 0;

  for (const [index, workId] of opts.works.entries()) {
    if (index > 0) {
      if (!canPublish(state)) break;
      result.works[index - 1].folios = folioReward(state);
      publish(state, workId);
      // Spend Folios on the cheapest available nodes.
      let bought = true;
      while (bought) {
        bought = false;
        const affordable = Object.values(FOLIO_NODES)
          .filter((n) => canBuyNode(state, n.id).ok)
          .sort((a, b) => a.cost - b.cost);
        if (affordable.length) bought = buyNode(state, affordable[0].id);
      }
    }
    const work: WorkResult = { workId, milestones: [], completion: null, folios: 0 };
    result.works.push(work);
    let t = 0;
    let nextSample = 0;
    while (t < opts.maxSeconds && !state.runCompleted) {
      // Buy until the strategy wants to save up.
      for (let guard = 0; guard < 200; guard++) {
        const choice = opts.strategy.choose(state);
        if (!choice || !canBuy(state, choice).ok) break;
        const price = cost(state, choice).toNumber();
        buy(state, choice);
        result.purchases.push({ time: clock + t, workId, item: choice, cost: price });
      }
      if (opts.playerCps && t < (opts.playerSeconds ?? Infinity)) {
        const text = WORKS[state.workId].text;
        for (let k = 0; k < opts.playerCps * dt; k++) typeKey(state, text[state.player.position]);
      }
      for (const event of tick(state, dt)) {
        if (event.type === 'milestone') {
          const fraction = WORKS[workId].milestones.find((m) => m.id === event.milestoneId)?.fraction ?? 0;
          work.milestones.push({ id: event.milestoneId, fraction, time: t + dt });
        }
        if (event.type === 'completion') work.completion = t + dt;
      }
      t += dt;
      if (t >= nextSample) {
        result.income.push({
          time: clock + t,
          workId,
          bananas: state.currencies.bananas.toNumber(),
          perSecond: state.incomePerSecond,
          record: state.works[workId]!.record / WORKS[workId].text.length,
        });
        nextSample += sampleEvery;
      }
    }
    clock += t;
    if (work.completion === null) break;
  }
  return result;
}
