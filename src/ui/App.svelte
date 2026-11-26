<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import WorkPanel from './WorkPanel.svelte';
  import SidePanel from './SidePanel.svelte';
  import MonkeyRoom from './MonkeyRoom.svelte';
  import Toasts from './Toasts.svelte';
  import GoldenBanana from './GoldenBanana.svelte';
  import BottomTabs from './BottomTabs.svelte';
  import { ui } from './tabs.svelte';
  import OfflineDialog from './OfflineDialog.svelte';
  import Coin from './Coin.svelte';
  import Icon from './Icon.svelte';
  import { SETTINGS_TAB } from './tabs.svelte';

  const NARROW = '(max-width: 760px)';
  let narrow = $state(false);

  onMount(() => {
    const mq = matchMedia(NARROW);
    narrow = mq.matches;
    const onChange = () => (narrow = mq.matches);
    mq.addEventListener('change', onChange);
    return () => {
      game.stop();
      mq.removeEventListener('change', onChange);
    };
  });
</script>

<svelte:head><title>{t('app.title')}</title></svelte:head>

<div class="app" class:narrow>
  <header class="top">
    <h1>{t('app.title')}</h1>
    <GoldenBanana />
    <div class="currencies">
      {#if game.s.currencies.folios?.gt(0)}
        <div class="folios"><span class="mark"><Coin kind="folio" /></span><strong>{fmt(game.s.currencies.folios)}</strong> <span class="unit">{t('currency.folios')}</span></div>
      {/if}
      <div class="bananas" aria-live="off"><span class="mark"><Coin /></span><strong>{fmt(game.s.currencies.bananas)}</strong> <span class="unit">{t('currency.bananas')}</span></div>
    </div>
    {#if !narrow}
      <button
        class="settings"
        class:active={ui.tab === SETTINGS_TAB}
        aria-label={t('tab.settings')}
        aria-pressed={ui.tab === SETTINGS_TAB}
        title={t('tab.settings')}
        onclick={() => (ui.tab = ui.tab === SETTINGS_TAB ? 'shop' : SETTINGS_TAB)}
      ><Icon name="settings" size={18} /></button>
    {/if}
  </header>
  {#if narrow}
    <main class="stack">
      {#if ui.mobileView === 'play'}
        <WorkPanel />
        <MonkeyRoom />
      {:else}
        <SidePanel showTabs={false} />
      {/if}
    </main>
    <BottomTabs />
  {:else}
    <div class="columns">
      <main class="left">
        <WorkPanel />
        <MonkeyRoom />
      </main>
      <aside class="right">
        <SidePanel />
      </aside>
    </div>
  {/if}
</div>
<Toasts />
<OfflineDialog ondone={() => game.start()} />

<style>
  .app {
    max-width: 1280px; margin: 0 auto;
    padding: max(24px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left));
  }
  .app.narrow { padding-top: max(8px, env(safe-area-inset-top)); padding-bottom: calc(80px + env(safe-area-inset-bottom)); padding-inline: max(12px, env(safe-area-inset-left)) max(12px, env(safe-area-inset-right)); }
  .top { display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap; margin-bottom: 16px; min-height: 40px; }
  .narrow .top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; background: var(--bg); padding-block: 8px; margin-bottom: 8px; }
  h1 { margin: 0; font-family: var(--font-text); font-size: 24px; font-weight: 500; }
  .narrow h1 { font-size: 17px; }
  .currencies { display: flex; gap: 20px; align-items: baseline; flex-wrap: wrap; margin-left: auto; }
  .bananas, .folios { display: flex; align-items: baseline; gap: 6px; font-size: 20px; font-variant-numeric: tabular-nums; }
  .folios { font-size: 16px; }
  .mark { align-self: center; display: inline-flex; }
  .bananas .mark { color: var(--accent); }
  .folios .mark { color: var(--ink); }
  .unit { color: var(--muted); font-size: 13px; }
  .settings { width: 36px; height: 36px; padding: 0; border-color: transparent; background: none; color: var(--muted); }
  .settings.active { background: var(--panel); border-color: var(--line); color: var(--ink); }
  .columns { display: grid; grid-template-columns: minmax(0, 1fr) 384px; gap: 16px; align-items: start; }
  .left, .stack { display: grid; gap: 16px; min-width: 0; }
  .stack { gap: 12px; }
</style>
