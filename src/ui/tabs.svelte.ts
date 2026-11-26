import { isNew, isUnlocked, markSeen, type SystemId } from '../engine/unlocks';
import type { GameState } from '../engine/state';
import type { IconName } from './Icon.svelte';
import { game } from './game.svelte';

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
  { id: 'folio', label: 'tab.folio', icon: 'scroll', system: 'folio' },
  { id: 'vocabulary', label: 'tab.vocabulary', icon: 'book', system: 'vocabulary' },
  { id: 'zookeepers', label: 'tab.zookeepers', icon: 'key', system: 'zookeepers' },
  { id: 'achievements', label: 'tab.achievements', icon: 'award', system: 'achievements' },
];

/** Settings lives behind the header button, not in the tab rows. */
export const SETTINGS_TAB = 'settings';
/** The phone-only list of tabs that did not fit in the bottom bar. */
export const MORE_TAB = 'more';
/** Bottom-bar slots on phones, counting the Monkeys view. */
const PHONE_SLOTS = 5;

export function unlockedTabs(state: GameState): TabDef[] {
  return TABS.filter((tab) => !tab.system || isUnlocked(state, tab.system));
}

export function tabIsNew(state: GameState, tab: TabDef): boolean {
  return !!tab.system && isNew(state, tab.system);
}

/** Splits the unlocked tabs into bottom-bar buttons and the overflow behind More. */
export function phoneTabs(tabs: TabDef[]): { bar: TabDef[]; overflow: TabDef[] } {
  const room = PHONE_SLOTS - 1;
  if (tabs.length <= room) return { bar: tabs, overflow: [] };
  return { bar: tabs.slice(0, room - 1), overflow: tabs.slice(room - 1) };
}

class UiState {
  /** Selected side-panel tab. */
  tab = $state('shop');
  /** On phones: 'play' shows the Work and room, otherwise the selected tab. */
  mobileView = $state<'play' | 'panel'>('play');
  /** The tab to return to when Settings closes. */
  private previous = 'shop';

  open(tab: TabDef) {
    this.tab = tab.id;
    this.mobileView = 'panel';
    if (tab.system && isNew(game.state, tab.system)) {
      markSeen(game.state, tab.system);
      game.changed();
    }
  }

  toggleSettings() {
    if (this.tab === SETTINGS_TAB && this.mobileView === 'panel') {
      this.tab = this.previous;
    } else {
      if (this.tab !== SETTINGS_TAB) this.previous = this.tab === MORE_TAB ? 'shop' : this.tab;
      this.tab = SETTINGS_TAB;
      this.mobileView = 'panel';
    }
  }
}

export const ui = new UiState();
