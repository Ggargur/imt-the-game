<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import { isNew, isUnlocked, markSeen } from '../engine/unlocks';
  import { TABS, ui, type TabDef } from './tabs.svelte';
  import Icon from './Icon.svelte';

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
    <Icon name="monkey" size={20} />{t('nav.play')}
  </button>
  {#each tabs as tab (tab.id)}
    <button class:active={ui.mobileView === 'panel' && ui.tab === tab.id} onclick={() => open(tab)}>
      <Icon name={tab.icon} size={20} />{t(tab.label)}
      {#if tab.system && isNew(game.s, tab.system)}<span class="dot" aria-label={t('common.new')}></span>{/if}
    </button>
  {/each}
</nav>

<style>
  .bottom {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    display: flex; overflow-x: auto; background: var(--panel); border-top: 1px solid var(--line);
    padding: 4px max(4px, env(safe-area-inset-right)) max(4px, env(safe-area-inset-bottom)) max(4px, env(safe-area-inset-left));
  }
  button { flex: 1 0 64px; min-height: 48px; border: none; background: none; display: grid; justify-items: center; align-content: center; gap: 4px; font-size: 11px; color: var(--muted); position: relative; padding: 4px; }
  button.active { color: var(--ink); background: var(--bg); }
  .dot { position: absolute; top: 6px; right: calc(50% - 16px); width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
</style>
