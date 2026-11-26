import { Decimal } from './decimal';
import { newGame, newMonkey, newWorkProgress, type GameState } from './state';
import { WORKS } from './works';

/**
 * Current save format version. Bump it and append a migration whenever the
 * persisted shape changes incompatibly.
 */
export const SAVE_VERSION = 1;

type Json = Record<string, unknown>;

/** MIGRATIONS[n] upgrades a version-n save to version n + 1. */
const MIGRATIONS: ((data: Json) => Json)[] = [
  // v0 → v1: Bananas moved into the generic, currency-keyed map.
  ({ bananas, ...rest }) => ({
    ...rest,
    currencies: { ...((rest.currencies as Json) ?? {}), bananas: { $d: [1, 0, Number(bananas ?? 0)] } },
  }),
];

export class SaveError extends Error {}

export function migrate(fromVersion: number, data: Json): Json {
  if (!Number.isInteger(fromVersion) || fromVersion < 0 || fromVersion > SAVE_VERSION) {
    throw new SaveError(`Unknown save version ${fromVersion}`);
  }
  let out = data;
  for (let v = fromVersion; v < SAVE_VERSION; v++) out = MIGRATIONS[v](out);
  return out;
}

// Decimals are stored as their exact components so nothing is lost to formatting.
// JSON.stringify applies Decimal#toJSON before the replacer, so read the holder's original value.
function replacer(this: Record<string, unknown>, key: string, value: unknown) {
  const original = this[key];
  return original instanceof Decimal ? { $d: [original.sign, original.layer, original.mag] } : value;
}

function reviver(_key: string, value: unknown) {
  if (value && typeof value === 'object' && '$d' in value) {
    const [sign, layer, mag] = (value as { $d: number[] }).$d;
    return Decimal.fromComponents(sign, layer, mag);
  }
  return value;
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromBase64(b64: string): string {
  const bin = atob(b64.trim());
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeSave(state: GameState, savedAt: number): string {
  return toBase64(JSON.stringify({ v: SAVE_VERSION, savedAt, data: state }, replacer));
}

const isPlainObject = (x: unknown): x is Json =>
  typeof x === 'object' && x !== null && !Array.isArray(x) && !(x instanceof Decimal);

/** Fills in fields a save predates with their new-game defaults. */
function withDefaults<T>(defaults: T, saved: unknown): T {
  if (!isPlainObject(defaults) || !isPlainObject(saved)) return (saved === undefined ? defaults : saved) as T;
  const out: Json = { ...saved };
  for (const [k, v] of Object.entries(defaults)) out[k] = withDefaults(v, saved[k]);
  return out as T;
}

function validate(state: GameState): void {
  const ok =
    Array.isArray(state.rng) &&
    state.rng.length === 4 &&
    state.rng.every((n) => Number.isInteger(n)) &&
    isPlainObject(state.currencies) &&
    Object.values(state.currencies).every((c) => c instanceof Decimal && !c.isNan()) &&
    Array.isArray(state.monkeys) &&
    state.monkeys.every((m) => isPlainObject(m) && Number.isFinite(m.position)) &&
    state.workId in WORKS &&
    isPlainObject(state.works[state.workId]) &&
    isPlainObject(state.levels);
  if (!ok) throw new SaveError('Save data is malformed');
}

export interface DecodedSave {
  state: GameState;
  savedAt: number;
}

export function decodeSave(raw: string): DecodedSave {
  let envelope: { v: number; savedAt?: number; data: Json };
  try {
    envelope = JSON.parse(fromBase64(raw), reviver);
  } catch {
    throw new SaveError('Not a valid save string');
  }
  if (!isPlainObject(envelope) || !isPlainObject(envelope.data)) throw new SaveError('Not a valid save string');
  const data = migrate(envelope.v, envelope.data);
  // Migrations write Decimals in their stored form; revive them.
  const revived = JSON.parse(JSON.stringify(data, replacer), reviver);
  const state = withDefaults(newGame(0), revived);
  validate(state);
  state.outbox = [];
  state.monkeys = state.monkeys.map((m) => ({ ...newMonkey(m.id), ...m }));
  for (const [id, progress] of Object.entries(state.works)) {
    state.works[id as keyof typeof state.works] = withDefaults(newWorkProgress(), progress);
  }
  return { state, savedAt: Number(envelope.savedAt) || 0 };
}

/** Loads a save, or starts a new game when it is missing or corrupt. Never throws. */
export function loadOrNewGame(raw: string | null, seed: number): DecodedSave & { error?: unknown } {
  if (raw) {
    try {
      return decodeSave(raw);
    } catch (error) {
      return { state: newGame(seed), savedAt: 0, error };
    }
  }
  return { state: newGame(seed), savedAt: 0 };
}
