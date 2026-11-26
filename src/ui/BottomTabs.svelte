<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import { MORE_TAB, phoneTabs, tabIsNew, ui, unlockedTabs } from './tabs.svelte';
  import Icon from './Icon.svelte';

  const split = $derived((game.version, phoneTabs(unlockedTabs(game.state))));
  const inOverflow = $derived(ui.tab === MORE_TAB || split.overflow.some((tab) => tab.id === ui.tab));
  const overflowNew = $derived(split.overflow.some((tab) => tabIsNew(game.s, tab)));

  function go(action: () => void) {
    action();
    window.scrollTo({ top: 0 });
  }

  const current = (active: boolean) => (active ? 'page' : undefined);
</script>

<nav class="bottom" aria-label={t('nav.label')}>
  <button class:active={ui.mobileView === 'play'} aria-current={current(ui.mobileView === 'play')} onclick={() => go(() => (ui.mobileView = 'play'))}>
    <Icon name="monkey" size={22} /><span>{t('nav.play')}</span>
  </button>
  {#each split.bar as tab (tab.id)}
    {@const active = ui.mobileView === 'panel' && ui.tab === tab.id}
    <button class:active aria-current={current(active)} onclick={() => go(() => ui.open(tab))}>
      <Icon name={tab.icon} size={22} /><span>{t(tab.label)}</span>
      {#if tabIsNew(game.s, tab)}<span class="dot" role="img" aria-label={t('common.new')}></span>{/if}
    </button>
  {/each}
  {#if split.overflow.length}
    {@const active = ui.mobileView === 'panel' && inOverflow}
    <button
      class:active
      aria-current={current(active)}
      onclick={() => go(() => { ui.tab = MORE_TAB; ui.mobileView = 'panel'; })}
    >
      <Icon name="more" size={22} /><span>{t('nav.more')}</span>
      {#if overflowNew}<span class="dot" role="img" aria-label={t('common.new')}></span>{/if}
    </button>
  {/if}
</nav>

<style>
  .bottom {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: var(--z-nav);
    display: flex; background: var(--panel); border-top: 1px solid var(--line);
    padding: 4px max(4px, env(safe-area-inset-right)) max(4px, env(safe-area-inset-bottom)) max(4px, env(safe-area-inset-left));
  }
  button {
    flex: 1 1 0; min-width: 0; min-height: 56px; border: none; background: none; border-radius: var(--radius);
    display: grid; justify-items: center; align-content: center; gap: 2px; padding: 4px 2px;
    font-size: 11px; line-height: 14px; color: var(--muted); position: relative;
  }
  button span:not(.dot) { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  button.active { color: var(--ink); font-weight: 500; }
  /* The indicator pill sits behind the icon, Material-style, so the active slot reads at a glance. */
  button::before { content: ''; position: absolute; top: 4px; left: 50%; width: 52px; height: 30px; margin-left: -26px; border-radius: 15px; background: transparent; transition: background-color 150ms var(--ease); z-index: -1; }
  button.active::before { background: color-mix(in srgb, var(--accent) 22%, transparent); }
  button { isolation: isolate; }
  .dot { position: absolute; top: 6px; left: calc(50% + 10px); width: 8px; height: 8px; border-radius: 50%; background: var(--accent); border: 2px solid var(--panel); box-sizing: content-box; }
  @media (prefers-reduced-motion: reduce) { button::before { transition: none; } }
</style>
