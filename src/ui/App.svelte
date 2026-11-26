<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { t, fmt, dec } from './i18n.svelte';
  import WorkPanel from './WorkPanel.svelte';
  import SidePanel from './SidePanel.svelte';
  import MonkeyRoom from './MonkeyRoom.svelte';
  import Toasts from './Toasts.svelte';
  import GoldenBanana from './GoldenBanana.svelte';
  import BottomTabs from './BottomTabs.svelte';
  import OfflineDialog from './OfflineDialog.svelte';
  import Coin from './Coin.svelte';
  import Icon from './Icon.svelte';
  import { SETTINGS_TAB, ui } from './tabs.svelte';

  const NARROW = '(max-width: 760px)';
  let narrow = $state(false);
  let headerHeight = $state(64);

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

  const income = $derived(game.s.incomePerSecond);
  /** Small rates keep a decimal so early income doesn't read as 0/s. */
  const rate = $derived(income < 10 ? dec(income, 1) : fmt(income));
  const settingsOpen = $derived(ui.tab === SETTINGS_TAB && (!narrow || ui.mobileView === 'panel'));
</script>

<svelte:head><title>{t('app.title')}</title></svelte:head>

<div class="app" class:narrow style:--header-h="{headerHeight}px">
  <header class="top" bind:clientHeight={headerHeight}>
    <h1 class:visually-hidden={narrow}>{t('app.title')}</h1>
    <GoldenBanana />
    <div class="currencies">
      {#if game.s.currencies.folios?.gt(0)}
        <div class="folios" title={t('currency.folios')}>
          <span class="mark"><Coin kind="folio" /></span><strong>{fmt(game.s.currencies.folios)}</strong>
          <span class="unit">{t('currency.folios')}</span>
        </div>
      {/if}
      <div class="bananas">
        <div class="amount">
          <span class="mark"><Coin /></span><strong>{fmt(game.s.currencies.bananas)}</strong>
          <span class="unit">{t('currency.bananas')}</span>
        </div>
        <span class="rate">{t('income.perSecond', { amount: rate })}</span>
      </div>
    </div>
    <button
      class="settings"
      class:active={settingsOpen}
      aria-label={t('tab.settings')}
      aria-pressed={settingsOpen}
      title={t('tab.settings')}
      onclick={() => ui.toggleSettings()}
    ><Icon name="settings" size={20} /></button>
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
<Toasts {narrow} />
<OfflineDialog ondone={() => game.start()} />

<style>
  .app {
    max-width: 1280px; margin: 0 auto;
    padding: 0 max(24px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left));
  }
  .app.narrow { padding-bottom: calc(88px + env(safe-area-inset-bottom)); padding-inline: max(12px, env(safe-area-inset-left)) max(12px, env(safe-area-inset-right)); }
  .top {
    position: sticky; top: 0; z-index: var(--z-header);
    display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap;
    padding: max(16px, env(safe-area-inset-top)) 0 12px; margin-bottom: 4px;
    background: var(--bg);
  }
  .narrow .top { padding-top: max(8px, env(safe-area-inset-top)); padding-bottom: 8px; border-bottom: 1px solid var(--line); margin-inline: calc(-1 * max(12px, env(safe-area-inset-left))); padding-inline: max(12px, env(safe-area-inset-left)); margin-bottom: 12px; }
  h1 { margin: 0; font-family: var(--font-text); font-size: 24px; font-weight: 500; }
  .currencies { display: flex; gap: 8px 24px; align-items: center; flex-wrap: wrap; margin-left: auto; }
  .narrow .currencies { margin-left: 0; margin-right: auto; gap: 16px; flex-wrap: nowrap; }
  .bananas { display: grid; justify-items: end; }
  .narrow .bananas { justify-items: start; }
  .amount, .folios { display: flex; align-items: baseline; gap: 6px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .amount { font-size: 20px; }
  .folios { font-size: 16px; }
  .mark { align-self: center; display: inline-flex; }
  .bananas .mark { color: var(--accent); }
  .unit { color: var(--muted); font-size: 13px; }
  /* Phones show only the marks; the unit stays for screen readers. */
  .narrow .unit { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .narrow :global(.buffs) { order: 3; flex-basis: 100%; }
  .rate { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; line-height: 1.2; }
  .settings { width: 40px; height: 40px; padding: 0; border-color: transparent; background: none; color: var(--muted); flex: none; }
  .settings:hover { color: var(--ink); }
  .settings.active { background: var(--panel); border-color: var(--line); color: var(--ink); }
  .narrow .settings { width: 44px; height: 44px; }
  .columns { display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 16px; align-items: start; }
  .left, .stack { display: grid; gap: 16px; min-width: 0; }
  .stack { gap: 12px; }
  /* The panel stays in view and scrolls on its own, so the Work never scrolls away while shopping. */
  .right { position: sticky; top: calc(var(--header-h) + 4px); max-height: calc(100dvh - var(--header-h) - 28px); display: flex; min-height: 0; }
  @media (max-width: 1000px) and (min-width: 761px) {
    .columns { grid-template-columns: minmax(0, 1fr) 320px; }
  }
</style>
