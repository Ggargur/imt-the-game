<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import Shop from './Shop.svelte';
  import Settings from './Settings.svelte';
  import LetterMastery from './LetterMastery.svelte';
  import FolioTree from './FolioTree.svelte';
  import Vocabulary from './Vocabulary.svelte';
  import Zookeepers from './Zookeepers.svelte';
  import Achievements from './Achievements.svelte';
  import { isNew, isUnlocked, markSeen } from '../engine/unlocks';
  import { SETTINGS_TAB, TABS, ui, type TabDef } from './tabs.svelte';
  import Icon from './Icon.svelte';

  interface Props {
    /** Phones show the tabs in the bottom bar instead. */
    showTabs?: boolean;
  }
  let { showTabs = true }: Props = $props();

  const tabs = $derived(
    (game.version, TABS.filter((tab) => tab.id !== SETTINGS_TAB && (!tab.system || isUnlocked(game.state, tab.system)))),
  );

  export function openTab(tab: TabDef) {
    ui.tab = tab.id;
    if (tab.system && isNew(game.state, tab.system)) {
      markSeen(game.state, tab.system);
      game.changed();
    }
  }
</script>

<div class="panel">
  {#if showTabs}
    <div class="tabs" role="tablist">
      {#each tabs as tab (tab.id)}
        <button role="tab" aria-selected={ui.tab === tab.id} class:active={ui.tab === tab.id} onclick={() => openTab(tab)}>
          <Icon name={tab.icon} />
          <span class="label">{t(tab.label)}</span>
          {#if tab.system && isNew(game.s, tab.system)}<span class="new" role="img" aria-label={t('common.new')} title={t('common.new')}></span>{/if}
        </button>
      {/each}
    </div>
  {/if}
  <div class="content" role="tabpanel">
    {#if ui.tab === 'mastery'}
      <LetterMastery />
    {:else if ui.tab === 'vocabulary'}
      <Vocabulary />
    {:else if ui.tab === 'folio'}
      <FolioTree />
    {:else if ui.tab === 'zookeepers'}
      <Zookeepers />
    {:else if ui.tab === 'achievements'}
      <Achievements />
    {:else if ui.tab === 'settings'}
      <Settings />
    {:else}
      <Shop />
    {/if}
  </div>
</div>

<style>
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 8px; border-bottom: 1px solid var(--line); }
  .tabs button { justify-content: flex-start; gap: 6px; border: 1px solid transparent; background: none; padding: 6px 8px; min-height: 32px; color: var(--muted); position: relative; font-size: 14px; }
  .tabs button:hover { color: var(--ink); }
  .tabs button.active { color: var(--ink); background: var(--bg); border-color: var(--line); }
  .label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  .new { flex: none; align-self: flex-start; margin-top: 4px; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
  .content { padding: 8px 16px 16px; }
</style>
