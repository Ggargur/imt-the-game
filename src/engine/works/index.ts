import type { NormalizedText } from './normalize';
import sonnet18 from './sonnet18.txt?work';
import sonnet116 from './sonnet116.txt?work';

export type WorkId = 'sonnet18' | 'sonnet116';

import type { SystemId } from '../unlocks';

/** A reward granted the first time the Record passes `fraction` of the Work. */
export interface MilestoneDef {
  id: string;
  fraction: number;
  reward: { bananas: number };
  /** Systems this Milestone reveals. */
  unlocks: SystemId[];
}

export interface WorkDef {
  id: WorkId;
  title: string;
  text: string;
  sections: NormalizedText['sections'];
  milestones: MilestoneDef[];
  /** Multiplier on every Monkey's error rate in this Work: later Works are harder. */
  difficulty: number;
}

export const WORKS: Record<WorkId, WorkDef> = {
  sonnet18: {
    id: 'sonnet18',
    title: 'Sonnet 18',
    ...sonnet18,
    difficulty: 1,
    milestones: [
      { id: 'tenth', fraction: 0.1, reward: { bananas: 5_000 }, unlocks: ['assists', 'achievements'] },
      { id: 'quarter', fraction: 0.25, reward: { bananas: 50_000 }, unlocks: ['letterMastery'] },
      { id: 'half', fraction: 0.5, reward: { bananas: 100_000 }, unlocks: ['golden'] },
      { id: 'threeQuarters', fraction: 0.75, reward: { bananas: 400_000 }, unlocks: ['wholesale'] },
    ],
  },
  sonnet116: {
    id: 'sonnet116',
    title: 'Sonnet 116',
    ...sonnet116,
    difficulty: 1.8,
    milestones: [
      { id: 'tenth', fraction: 0.1, reward: { bananas: 500 }, unlocks: [] },
      { id: 'quarter', fraction: 0.25, reward: { bananas: 5_000 }, unlocks: [] },
      { id: 'half', fraction: 0.5, reward: { bananas: 50_000 }, unlocks: [] },
      { id: 'threeQuarters', fraction: 0.75, reward: { bananas: 300_000 }, unlocks: [] },
    ],
  },
};

export const WORK_ORDER: WorkId[] = ['sonnet18', 'sonnet116'];

/** How many times each letter appears in a Work. */
export function letterFrequencies(workId: WorkId): Record<string, number> {
  const freq: Record<string, number> = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c) => [c, 0]));
  for (const ch of WORKS[workId].text) if (ch in freq) freq[ch]++;
  return freq;
}
