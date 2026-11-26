import type { NormalizedText } from './normalize';
import sonnet18 from './sonnet18.txt?work';
import sonnet116 from './sonnet116.txt?work';

export type WorkId = 'sonnet18' | 'sonnet116';

export interface WorkDef {
  id: WorkId;
  title: string;
  text: string;
  sections: NormalizedText['sections'];
}

export const WORKS: Record<WorkId, WorkDef> = {
  sonnet18: { id: 'sonnet18', title: 'Sonnet 18', ...sonnet18 },
  sonnet116: { id: 'sonnet116', title: 'Sonnet 116', ...sonnet116 },
};

export const WORK_ORDER: WorkId[] = ['sonnet18', 'sonnet116'];
