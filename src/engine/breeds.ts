/** A Monkey's species: multipliers on top of the global upgrades. */
export interface BreedDef {
  id: BreedId;
  /** Typing Speed multiplier. */
  speed: number;
  /** Multiplier on the error rate: below 1 is smarter. */
  errorFactor: number;
  /** Extra Ghosting chance, added after the global cap. */
  ghosting: number;
  /** Multiplier on the Monkey price. */
  cost: number;
}

export type BreedId = 'chimpanzee' | 'capuchin' | 'orangutan' | 'gorilla';

export const BREEDS: Record<BreedId, BreedDef> = {
  chimpanzee: { id: 'chimpanzee', speed: 1, errorFactor: 1, ghosting: 0, cost: 1 },
  capuchin: { id: 'capuchin', speed: 1.5, errorFactor: 1.3, ghosting: 0, cost: 1.4 },
  orangutan: { id: 'orangutan', speed: 0.7, errorFactor: 0.65, ghosting: 0, cost: 1.8 },
  gorilla: { id: 'gorilla', speed: 0.9, errorFactor: 1, ghosting: 0.15, cost: 1.6 },
};

export const BREED_IDS = Object.keys(BREEDS) as BreedId[];
export const DEFAULT_BREED: BreedId = 'chimpanzee';
