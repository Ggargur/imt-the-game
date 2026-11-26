import type { SystemId } from '../engine/unlocks';

export interface TabDef {
  id: string;
  label: string;
  icon: string;
  /** The system that must be unlocked for the tab to appear. */
  system?: SystemId;
}

/** Side-panel tabs, in display order. Locked ones are hidden. */
export const TABS: TabDef[] = [
  { id: 'shop', label: 'tab.shop', icon: '🛒' },
  { id: 'mastery', label: 'tab.mastery', icon: '🔤', system: 'letterMastery' },
  { id: 'vocabulary', label: 'tab.vocabulary', icon: '📖', system: 'vocabulary' },
  { id: 'folio', label: 'tab.folio', icon: '📜', system: 'folio' },
  { id: 'zookeepers', label: 'tab.zookeepers', icon: '🗝', system: 'zookeepers' },
  { id: 'achievements', label: 'tab.achievements', icon: '🏆', system: 'achievements' },
  { id: 'settings', label: 'tab.settings', icon: '⚙' },
];

class UiState {
  /** Selected side-panel tab. */
  tab = $state('shop');
  /** On phones: 'play' shows the Work and room, otherwise the selected tab. */
  mobileView = $state<'play' | 'panel'>('play');
}

export const ui = new UiState();
