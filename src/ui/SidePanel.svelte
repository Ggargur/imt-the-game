<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import Shop from './Shop.svelte';
  import Settings from './Settings.svelte';
  import LetterMastery from './LetterMastery.svelte';
  import { isNew, isUnlocked, markSeen, type SystemId } from '../engine/unlocks';

  interface Tab {
    id: string;
    label: string;
    /** The system that must be unlocked for the tab to appear. */
    system?: SystemId;
  }

  const ALL_TABS: Tab[] = [
    { id: 'shop', label: 'tab.shop' },
    { id: 'mastery', label: 'tab.mastery', system: 'letterMastery' },
    { id: 'settings', label: 'tab.settings' },
  ];

  const tabs = $derived((game.version, ALL_TABS.filter((tab) => !tab.system || isUnlocked(game.state, tab.system))));
  let active = $state('shop');

  function open(tab: Tab) {
    active = tab.id;
    if (tab.system && isNew(game.state, tab.system)) {
      markSeen(game.state, tab.system);
      game.changed();
    }
  }
</script>

<div class="panel">
  <div class="tabs" role="tablist">
    {#each tabs as tab (tab.id)}
      <button role="tab" aria-selected={active === tab.id} class:active={active === tab.id} onclick={() => open(tab)}>
        {t(tab.label)}
        {#if tab.system && isNew(game.s, tab.system)}<span class="new">{t('common.new')}</span>{/if}
      </button>
    {/each}
  </div>
  <div class="content" role="tabpanel">
    {#if active === 'shop'}
      <Shop />
    {:else if active === 'mastery'}
      <LetterMastery />
    {:else if active === 'settings'}
      <Settings />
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
</style>
