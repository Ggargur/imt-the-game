import type { Decimal } from '../decimal';
import { getProfile } from '../profile';
import { canBuy, cost, SHOP_ITEMS } from '../shop';
import { deskCount, type GameState } from '../state';
import { comboRate, typingSpeed, wordBonusValue } from '../stats';

/** Picks the next purchase (a shop item id), or null to save up. */
export interface Strategy {
  name: string;
  choose: (state: GameState) => string | null;
}

/** Items that are visible and not maxed out: what a player could aim for right now. */
export function candidates(state: GameState): string[] {
  return SHOP_ITEMS.filter((item) => {
    const check = canBuy(state, item.id);
    if (check.ok) return true;
    if (check.reason === 'unaffordable') return true;
    return false;
  }).map((i) => i.id);
}

/** Buys whatever is cheapest, saving up for it if needed. */
const cheapest: Strategy = {
  name: 'cheapest',
  choose(state) {
    let best: string | null = null;
    let bestCost: Decimal | null = null;
    for (const id of candidates(state)) {
      const c = cost(state, id);
      if (!bestCost || c.lt(bestCost)) {
        best = id;
        bestCost = c;
      }
    }
    return best;
  },
};

const logAddExp = (a: number, b: number) => (a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b)));

/**
 * ln of the expected Keystrokes one Monkey needs to complete the Work: each
 * Muscle Memory unit must be typed in one unbroken run, restarting on a Miss.
 */
export function lnCompletionKeystrokes(state: GameState): number {
  const p = getProfile(state, state.workId);
  let total = -Infinity;
  let unit = -Infinity;
  for (let i = 0; i < p.length; i++) {
    if (p.fallback[i] === i && i > 0) {
      total = logAddExp(total, unit);
      unit = -Infinity;
    }
    const lnSurvive = -(p.hazard[i + 1] - p.hazard[i]);
    if (lnSurvive === 0 && p.stepCost[i] === 0) continue; // Auto-typed
    unit = logAddExp(unit, 0) - lnSurvive;
  }
  return logAddExp(total, unit);
}

/** Rough Bananas per second from typing. */
export function incomeEstimate(state: GameState): number {
  const p = getProfile(state, state.workId);
  const survive = Math.exp(-p.hazard[p.length] / p.length);
  const run = Math.min(p.length, 1 / Math.max(1e-9, 1 - survive));
  const perKey = survive * (1 + (comboRate(state) * run) / 2) + (wordBonusValue(state) * 20 * survive ** 5) / 6;
  return state.monkeys.reduce((sum, m) => sum + typingSpeed(state, m.breed) * perKey, 0);
}

function withPurchase(state: GameState, id: string): GameState {
  const next: GameState = { ...state, levels: { ...state.levels } };
  if (id === 'monkey') next.monkeys = [...state.monkeys, { ...state.monkeys[0], id: -1, breed: 'chimpanzee' }];
  else next.levels[id] = (state.levels[id] ?? 0) + 1;
  return next;
}

/**
 * Best value per Banana: how much a purchase speeds up both income and the
 * expected time to Completion, divided by its price.
 */
const value: Strategy = {
  name: 'value',
  choose(state) {
    const income = incomeEstimate(state);
    const completion = lnCompletionKeystrokes(state) - Math.log(state.monkeys.length);
    let best: string | null = null;
    let bestScore = 0;
    for (const id of candidates(state)) {
      if (id === 'desk' && state.monkeys.length < deskCount(state)) continue;
      const after = withPurchase(state, id === 'desk' ? 'monkey' : id);
      const gain =
        Math.log(Math.max(1e-9, incomeEstimate(after)) / Math.max(1e-9, income)) +
        (completion - (lnCompletionKeystrokes(after) - Math.log(after.monkeys.length)));
      const price = cost(state, id).toNumber() * (id === 'desk' ? 1 + cost(state, 'monkey').toNumber() / cost(state, id).toNumber() : 1);
      const score = gain / price;
      if (score > bestScore) {
        best = id;
        bestScore = score;
      }
    }
    return best;
  },
};

export const STRATEGIES: Record<string, Strategy> = { cheapest, value };

