import type { GameState } from './state';
import { isUnlocked } from './unlocks';

export type FolioBranch = 'simian' | 'literary' | 'patronage' | 'bureaucracy';

export type FolioEffectKind =
  | 'startDesks'
  | 'startIntelligence'
  | 'keepLetterMastery'
  | 'keepVocabulary'
  | 'wordBonus'
  | 'teaching'
  | 'bananaMultiplier'
  | 'costGrowth'
  | 'offlineCap'
  | 'zookeeper';

export interface FolioEffect {
  kind: FolioEffectKind;
  /** Extra Desks, free Intelligence levels, or offline hours. */
  amount?: number;
  /** Multiplier for Word Bonus, Bananas or cost growth. */
  factor?: number;
  /** For Zookeepers: which purchases it automates. */
  target?: string;
}

/** A permanent upgrade bought with Folios. */
export interface FolioNode {
  id: string;
  branch: FolioBranch;
  cost: number;
  requires: string[];
  effect: FolioEffect;
}

const node = (id: string, branch: FolioBranch, cost: number, requires: string[], effect: FolioEffect): FolioNode => ({
  id,
  branch,
  cost,
  requires,
  effect,
});

export const FOLIO_NODES: Record<string, FolioNode> = Object.fromEntries(
  [
    node('simian1', 'simian', 3, [], { kind: 'startDesks', amount: 2 }),
    node('simian2', 'simian', 8, ['simian1'], { kind: 'startIntelligence', amount: 5 }),
    node('simian3', 'simian', 20, ['simian2'], { kind: 'startDesks', amount: 3 }),
    node('literary1', 'literary', 3, [], { kind: 'wordBonus', factor: 2 }),
    node('literary2', 'literary', 10, ['literary1'], { kind: 'keepLetterMastery' }),
    node('literary3', 'literary', 15, ['literary1'], { kind: 'keepVocabulary' }),
    node('literary4', 'literary', 12, ['literary1'], { kind: 'teaching' }),
    node('patronage1', 'patronage', 4, [], { kind: 'bananaMultiplier', factor: 2 }),
    node('patronage2', 'patronage', 10, ['patronage1'], { kind: 'costGrowth', factor: 0.85 }),
    node('patronage3', 'patronage', 6, ['patronage1'], { kind: 'offlineCap', amount: 12 }),
    node('patronage4', 'patronage', 18, ['patronage3'], { kind: 'offlineCap', amount: 24 }),
    node('bureaucracy1', 'bureaucracy', 5, [], { kind: 'zookeeper', target: 'monkey' }),
    node('bureaucracy2', 'bureaucracy', 10, ['bureaucracy1'], { kind: 'zookeeper', target: 'desk' }),
    node('bureaucracy3', 'bureaucracy', 20, ['bureaucracy2'], { kind: 'zookeeper', target: 'core' }),
  ].map((n) => [n.id, n]),
);

export const FOLIO_BRANCHES: FolioBranch[] = ['simian', 'literary', 'patronage', 'bureaucracy'];

/** Effects of every owned node of a kind. */
export function ownedEffects(state: GameState, kind: FolioEffectKind): FolioEffect[] {
  const out: FolioEffect[] = [];
  for (const id in state.folio) {
    const effect = FOLIO_NODES[id]?.effect;
    if (effect?.kind === kind) out.push(effect);
  }
  return out;
}

export const hasEffect = (state: GameState, kind: FolioEffectKind) => ownedEffects(state, kind).length > 0;

/** Sum of `amount` over owned effects of a kind. */
export const effectAmount = (state: GameState, kind: FolioEffectKind) =>
  ownedEffects(state, kind).reduce((sum, e) => sum + (e.amount ?? 0), 0);

/** Product of `factor` over owned effects of a kind. */
export const effectFactor = (state: GameState, kind: FolioEffectKind) =>
  ownedEffects(state, kind).reduce((product, e) => product * (e.factor ?? 1), 1);

export type NodeCheck = { ok: true } | { ok: false; reason: 'locked' | 'owned' | 'requires' | 'unaffordable' };

export function canBuyNode(state: GameState, id: string): NodeCheck {
  const n = FOLIO_NODES[id];
  if (!n || !isUnlocked(state, 'folio')) return { ok: false, reason: 'locked' };
  if (state.folio[id]) return { ok: false, reason: 'owned' };
  if (!n.requires.every((r) => state.folio[r])) return { ok: false, reason: 'requires' };
  if (state.currencies.folios.lt(n.cost)) return { ok: false, reason: 'unaffordable' };
  return { ok: true };
}

export function buyNode(state: GameState, id: string): boolean {
  if (!canBuyNode(state, id).ok) return false;
  state.currencies.folios = state.currencies.folios.sub(FOLIO_NODES[id].cost);
  state.folio[id] = true;
  state.outbox.push({ type: 'folioNode', id });
  return true;
}

/** Hours of offline progress that are simulated at most. */
export function offlineCapHours(state: GameState): number {
  return Math.max(8, ...ownedEffects(state, 'offlineCap').map((e) => e.amount ?? 0));
}

// --- Teaching -------------------------------------------------------------

export const TEACHING = {
  /** Seconds for the teaching signal to halve. */
  halfLife: 15,
  /** Player Hits per Teaching level. */
  hitsPerLevel: 4,
  maxLevel: 25,
  /** Error-rate factor per Teaching level. */
  errorFactorPerLevel: 0.97,
};

/** Current Teaching level from recent Player Typing Hits (0 without the node). */
export function teachingLevel(state: GameState): number {
  if (!hasEffect(state, 'teaching')) return 0;
  return Math.min(TEACHING.maxLevel, Math.floor(state.player.teaching / TEACHING.hitsPerLevel));
}

export const teachingBonusActive = (state: GameState) => teachingLevel(state) > 0;

/** Lets the Teaching signal fade over `dt` seconds. */
export function decayTeaching(state: GameState, dt: number): void {
  if (state.player.teaching > 0) {
    state.player.teaching *= Math.pow(0.5, dt / TEACHING.halfLife);
    if (state.player.teaching < 0.01) state.player.teaching = 0;
  }
}
