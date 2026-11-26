<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import { isNew, isUnlocked, markSeen } from '../engine/unlocks';
  import { TABS, ui, type TabDef } from './tabs.svelte';

  const tabs = $derived((game.version, TABS.filter((tab) => !tab.system || isUnlocked(game.state, tab.system))));

  function open(tab: TabDef) {
    ui.tab = tab.id;
    ui.mobileView = 'panel';
    if (tab.system && isNew(game.state, tab.system)) {
      markSeen(game.state, tab.system);
      game.changed();
    }
    window.scrollTo({ top: 0 });
  }
</script>

<nav class="bottom" aria-label={t('nav.label')}>
  <button class:active={ui.mobileView === 'play'} onclick={() => (ui.mobileView = 'play')}>
    <span class="icon" aria-hidden="true">🐒</span>{t('nav.play')}
  </button>
  {#each tabs as tab (tab.id)}
    <button class:active={ui.mobileView === 'panel' && ui.tab === tab.id} onclick={() => open(tab)}>
      <span class="icon" aria-hidden="true">{tab.icon}</span>{t(tab.label)}
      {#if tab.system && isNew(game.s, tab.system)}<span class="dot" aria-label={t('common.new')}></span>{/if}
    </button>
  {/each}
</nav>

<style>
  .bottom {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    display: flex; overflow-x: auto; background: var(--panel); border-top: 1px solid var(--line);
    padding: 0.25rem max(0.25rem, env(safe-area-inset-right)) max(0.25rem, env(safe-area-inset-bottom)) max(0.25rem, env(safe-area-inset-left));
  }
  button { flex: 1 0 4.2rem; min-height: 3.2rem; border: none; background: none; display: grid; justify-items: center; gap: 0.1rem; font-size: 0.72rem; color: var(--muted); position: relative; padding: 0.3rem 0.2rem; }
  button.active { color: var(--ink); font-weight: 600; }
  .icon { font-size: 1.2rem; }
  .dot { position: absolute; top: 0.35rem; right: calc(50% - 1.2rem); width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--accent); }
</style>
