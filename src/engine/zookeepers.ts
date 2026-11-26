import { DEFAULT_BREED, type BreedId } from './breeds';
import { ownedEffects } from './folio';
import { buy, buyMonkey } from './shop';
import type { GameState } from './state';
import { isUnlocked } from './unlocks';

export type ZookeeperId = 'monkey' | 'desk' | 'typingSpeed' | 'intelligence';

/** Each Zookeeper and the Bureaucracy target that unlocks it. */
export const ZOOKEEPERS: Record<ZookeeperId, { folioTarget: string }> = {
  monkey: { folioTarget: 'monkey' },
  desk: { folioTarget: 'desk' },
  typingSpeed: { folioTarget: 'core' },
  intelligence: { folioTarget: 'core' },
};

export const ZOOKEEPER_IDS = Object.keys(ZOOKEEPERS) as ZookeeperId[];

/** Seconds between a Zookeeper's purchase attempts. */
export const ZOOKEEPER_INTERVAL = 1;

export interface ZookeepersState {
  enabled: Partial<Record<ZookeeperId, boolean>>;
  /** Breed the Monkey Zookeeper buys. */
  breed: BreedId;
  /** Seconds accumulated towards the next round of purchases. */
  timer: number;
}

export const newZookeepersState = (): ZookeepersState => ({ enabled: {}, breed: DEFAULT_BREED, timer: 0 });

export function isZookeeperUnlocked(state: GameState, id: ZookeeperId): boolean {
  return ownedEffects(state, 'zookeeper').some((e) => e.target === ZOOKEEPERS[id].folioTarget);
}

/** Switches a Zookeeper on or off; returns false if it is not unlocked. */
export function setZookeeper(state: GameState, id: ZookeeperId, on: boolean): boolean {
  if (!isZookeeperUnlocked(state, id)) return false;
  state.zookeepers.enabled[id] = on;
  return true;
}

function act(state: GameState, id: ZookeeperId): void {
  if (id === 'monkey') {
    const breed = isUnlocked(state, 'breeds') ? state.zookeepers.breed : DEFAULT_BREED;
    buyMonkey(state, breed);
  } else {
    buy(state, id);
  }
}

/** Runs enabled Zookeepers: each makes at most one purchase per interval. */
export function stepZookeepers(state: GameState, dt: number): void {
  const zk = state.zookeepers;
  const active = ZOOKEEPER_IDS.filter((id) => zk.enabled[id] && isZookeeperUnlocked(state, id));
  if (!active.length) {
    zk.timer = 0;
    return;
  }
  zk.timer += dt;
  while (zk.timer >= ZOOKEEPER_INTERVAL) {
    zk.timer -= ZOOKEEPER_INTERVAL;
    for (const id of active) act(state, id);
  }
}
