import { D, type Decimal } from './decimal';
import { BALANCE } from './data/balance';
import { effectiveRate } from './costs';
import { LETTERS } from './keyset';
import { BREEDS, DEFAULT_BREED, type BreedId } from './breeds';
import { deskCount, level, newMonkey, type GameState } from './state';
import { isUnlocked, type SystemId } from './unlocks';

export type ShopSection = 'core' | 'assists' | 'mastery' | 'wholesale';

/** The most Desks (and so Monkeys) the MVP allows. */
export const MAX_DESKS = 48;

/** A Banana purchase. Cost of the next level is base × rate^level. */
export interface ShopItemDef {
  id: string;
  section: ShopSection;
  /** Hidden and unbuyable until this system unlocks. */
  system?: SystemId;
  /** Another item that must be owned first. */
  requires?: string;
  /** Cost-growth family, e.g. all Monkey purchases. */
  family: string;
  base: number;
  rate: number;
  maxLevel?: number;
}

const item = (def: Omit<ShopItemDef, 'family'> & { family?: string }): ShopItemDef => ({
  family: def.id,
  ...def,
});

export const SHOP = {
  monkey: item({ id: 'monkey', section: 'core', base: 12, rate: 1.4 }),
  desk: item({ id: 'desk', section: 'core', base: 30, rate: 2.4, maxLevel: MAX_DESKS - 1 }),
  typingSpeed: item({ id: 'typingSpeed', section: 'core', base: 5, rate: 1.6 }),
  intelligence: item({ id: 'intelligence', section: 'core', base: 4, rate: 1.6 }),
  comboMultiplier: item({ id: 'comboMultiplier', section: 'core', base: 100, rate: 2 }),
  wordBonus: item({ id: 'wordBonus', section: 'core', base: 120, rate: 2 }),
  ghosting: item({ id: 'ghosting', section: 'assists', system: 'assists', base: 20_000, rate: 2.2, maxLevel: 10 }),
  muscleMemory: item({ id: 'muscleMemory', section: 'assists', system: 'assists', base: 50_000, rate: 12, maxLevel: 4 }),
  autoPunctuation: item({ id: 'autoPunctuation', section: 'assists', system: 'assists', base: 300_000, rate: 1, maxLevel: 1 }),
  autoSpace: item({ id: 'autoSpace', section: 'assists', system: 'assists', base: 3_000_000, rate: 1, maxLevel: 1, requires: 'autoPunctuation' }),
  autocorrect: item({ id: 'autocorrect', section: 'assists', system: 'assists', base: 30_000, rate: 2.2, maxLevel: 10 }),
} satisfies Record<string, ShopItemDef>;

/** One Letter Mastery upgrade per letter, all on the same cost curve. */
export const LETTER_ITEMS: ShopItemDef[] = [...LETTERS].map((ch) => ({
  id: `letter:${ch}`,
  section: 'mastery',
  system: 'letterMastery',
  family: 'letters',
  base: 250_000,
  rate: 2.2,
}));

/** Families that have a Wholesale upgrade. */
export const WHOLESALE_FAMILIES = ['monkey', 'desk', 'typingSpeed', 'intelligence', 'letters'] as const;

/** Wholesale levels until the cost-growth floor is reached. */
const WHOLESALE_MAX = Math.ceil(Math.log(BALANCE.costGrowthFloor) / Math.log(BALANCE.wholesaleFactor));

export const WHOLESALE_ITEMS: ShopItemDef[] = WHOLESALE_FAMILIES.map((family, i) => ({
  id: `wholesale:${family}`,
  section: 'wholesale',
  system: 'wholesale',
  family: 'wholesale',
  base: 5_000_000 * 2 ** i,
  rate: 4,
  maxLevel: WHOLESALE_MAX,
}));

export type ShopItemId = keyof typeof SHOP;
export const SHOP_ITEMS: ShopItemDef[] = [...Object.values(SHOP), ...LETTER_ITEMS, ...WHOLESALE_ITEMS];
const BY_ID = new Map(SHOP_ITEMS.map((i) => [i.id, i]));

export function getItem(id: string): ShopItemDef {
  const def = BY_ID.get(id);
  if (!def) throw new Error(`Unknown shop item ${id}`);
  return def;
}

/** Current level of an item; for Monkeys, the number bought beyond the first. */
export function itemLevel(state: GameState, id: string): number {
  if (id === 'monkey') return Math.max(0, state.monkeys.length - 1);
  return level(state, id);
}

export function cost(state: GameState, id: string): Decimal {
  const def = getItem(id);
  return D(effectiveRate(state, def.family, def.rate)).pow(itemLevel(state, id)).mul(def.base);
}

export type BuyCheck = { ok: true } | { ok: false; reason: 'unaffordable' | 'desksFull' | 'maxed' | 'locked' | 'requires' };

export function canBuy(state: GameState, id: string): BuyCheck {
  const def = getItem(id);
  if (def.system && !isUnlocked(state, def.system)) return { ok: false, reason: 'locked' };
  if (def.requires && itemLevel(state, def.requires) < 1) return { ok: false, reason: 'requires' };
  if (def.maxLevel !== undefined && itemLevel(state, id) >= def.maxLevel) return { ok: false, reason: 'maxed' };
  if (id === 'monkey' && state.monkeys.length >= deskCount(state)) return { ok: false, reason: 'desksFull' };
  if (state.currencies.bananas.lt(cost(state, id))) return { ok: false, reason: 'unaffordable' };
  return { ok: true };
}

export function buy(state: GameState, id: string): boolean {
  if (id === 'monkey') return buyMonkey(state, DEFAULT_BREED);
  if (!canBuy(state, id).ok) return false;
  state.currencies.bananas = state.currencies.bananas.sub(cost(state, id));
  state.levels[id] = level(state, id) + 1;
  state.outbox.push({ type: 'purchase', item: id });
  return true;
}

// --- Monkeys and Breeds ---------------------------------------------------

/** Price of the next Monkey of a Breed. */
export function monkeyCost(state: GameState, breed: BreedId): Decimal {
  return cost(state, 'monkey').mul(BREEDS[breed].cost);
}

export function canBuyMonkey(state: GameState, breed: BreedId): BuyCheck {
  if (breed !== DEFAULT_BREED && !isUnlocked(state, 'breeds')) return { ok: false, reason: 'locked' };
  if (state.monkeys.length >= deskCount(state)) return { ok: false, reason: 'desksFull' };
  if (state.currencies.bananas.lt(monkeyCost(state, breed))) return { ok: false, reason: 'unaffordable' };
  return { ok: true };
}

export function buyMonkey(state: GameState, breed: BreedId): boolean {
  if (!canBuyMonkey(state, breed).ok) return false;
  const price = monkeyCost(state, breed);
  state.currencies.bananas = state.currencies.bananas.sub(price);
  state.monkeys.push(newMonkey(state.nextMonkeyId++, breed, price));
  state.outbox.push({ type: 'purchase', item: 'monkey' });
  return true;
}

/** Share of a Monkey's price refunded on Release. */
export const RELEASE_REFUND = 0.5;

/** Releases a Monkey to free its Desk, refunding half its price. The last Monkey stays. */
export function releaseMonkey(state: GameState, monkeyId: number): boolean {
  const index = state.monkeys.findIndex((m) => m.id === monkeyId);
  if (index < 0 || state.monkeys.length <= 1) return false;
  const [monkey] = state.monkeys.splice(index, 1);
  state.currencies.bananas = state.currencies.bananas.add(monkey.paid.mul(RELEASE_REFUND));
  state.outbox.push({ type: 'release' });
  return true;
}
