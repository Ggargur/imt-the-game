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
  import { TABS, ui, type TabDef } from './tabs.svelte';

  interface Props {
    /** Phones show the tabs in the bottom bar instead. */
    showTabs?: boolean;
  }
  let { showTabs = true }: Props = $props();

  const tabs = $derived((game.version, TABS.filter((tab) => !tab.system || isUnlocked(game.state, tab.system))));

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
          {t(tab.label)}
          {#if tab.system && isNew(game.s, tab.system)}<span class="new">{t('common.new')}</span>{/if}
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
  .tabs { display: flex; flex-wrap: wrap; gap: 0.25rem; padding: 0.5rem 0.5rem 0; border-bottom: 1px solid var(--line); }
  .tabs button { border: none; background: none; border-radius: 8px 8px 0 0; padding: 0.5rem 0.7rem; color: var(--muted); position: relative; }
  .tabs button.active { color: var(--ink); background: var(--bg); font-weight: 600; }
  .new { display: inline-block; margin-left: 0.3rem; font-size: 0.65rem; font-weight: 700; text-transform: uppercase; background: var(--accent); color: var(--accent-ink); border-radius: 999px; padding: 0.05rem 0.4rem; vertical-align: 0.1em; animation: pulse 1.4s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: 0.6; } }
  .content { padding: 0.4rem 1rem 1rem; }
</style>
