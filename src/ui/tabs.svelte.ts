import type { SystemId } from '../engine/unlocks';
import type { IconName } from './Icon.svelte';

export interface TabDef {
  id: string;
  label: string;
  icon: IconName;
  /** The system that must be unlocked for the tab to appear. */
  system?: SystemId;
}

/** Side-panel tabs, in display order. Locked ones are hidden. */
export const TABS: TabDef[] = [
  { id: 'shop', label: 'tab.shop', icon: 'shop' },
  { id: 'mastery', label: 'tab.mastery', icon: 'letters', system: 'letterMastery' },
  { id: 'vocabulary', label: 'tab.vocabulary', icon: 'book', system: 'vocabulary' },
  { id: 'folio', label: 'tab.folio', icon: 'scroll', system: 'folio' },
  { id: 'zookeepers', label: 'tab.zookeepers', icon: 'key', system: 'zookeepers' },
  { id: 'achievements', label: 'tab.achievements', icon: 'award', system: 'achievements' },
  { id: 'settings', label: 'tab.settings', icon: 'settings' },
];

/** On wide screens Settings lives behind a header button instead of in the tab row. */
export const SETTINGS_TAB = 'settings';

class UiState {
  /** Selected side-panel tab. */
  tab = $state('shop');
  /** On phones: 'play' shows the Work and room, otherwise the selected tab. */
  mobileView = $state<'play' | 'panel'>('play');
}

export const ui = new UiState();
