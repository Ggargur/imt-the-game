import { BALANCE } from './data/balance';
import { effectFactor } from './folio';
import { level, type GameState } from './state';

/** Something that slows how fast a family of purchases grows in cost. */
export interface CostGrowthSource {
  id: string;
  /** Multiplier on the family's growth (rate − 1); below 1 means slower growth. */
  factor: (state: GameState, family: string) => number;
}

/**
 * Every source of cost-growth reduction. Banana upgrades (Wholesale) and Folio
 * upgrades (Patronage) both register here, so they stack in one place.
 */
export const COST_GROWTH_SOURCES: CostGrowthSource[] = [
  {
    id: 'wholesale',
    factor: (state, family) => Math.pow(BALANCE.wholesaleFactor, level(state, `wholesale:${family}`)),
  },
  {
    id: 'patronage',
    factor: (state) => effectFactor(state, 'costGrowth'),
  },
];

/** Combined multiplier on a family's cost growth, never below the floor. */
export function growthMultiplier(state: GameState, family: string): number {
  let m = 1;
  for (const source of COST_GROWTH_SOURCES) m *= source.factor(state, family);
  return Math.max(BALANCE.costGrowthFloor, m);
}

/** The per-level cost rate after all reductions. */
export function effectiveRate(state: GameState, family: string, rate: number): number {
  return 1 + (rate - 1) * growthMultiplier(state, family);
}
