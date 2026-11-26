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

  const NARROW = '(max-width: 760px)';
  let narrow = $state(false);

  onMount(() => {
    const mq = matchMedia(NARROW);
    narrow = mq.matches;
    const onChange = () => (narrow = mq.matches);
    mq.addEventListener('change', onChange);
    game.start();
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
    <div class="bananas" aria-live="off">🍌 <strong>{fmt(game.s.currencies.bananas)}</strong> <span>{t('currency.bananas')}</span></div>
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

<style>
  .app {
    max-width: 1280px; margin: 0 auto;
    padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
  }
  .app.narrow { padding-bottom: calc(5rem + env(safe-area-inset-bottom)); padding-inline: max(0.6rem, env(safe-area-inset-left)) max(0.6rem, env(safe-area-inset-right)); }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
  .narrow .top { position: sticky; top: 0; z-index: 20; background: var(--bg); padding-block: 0.4rem; margin-bottom: 0.5rem; }
  h1 { margin: 0; font-family: var(--font-text); font-size: 1.5rem; }
  .narrow h1 { font-size: 1.1rem; }
  .bananas { font-size: 1.3rem; font-variant-numeric: tabular-nums; }
  .bananas span { color: var(--muted); font-size: 0.9rem; }
  .columns { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 1rem; align-items: start; }
  .left, .stack { display: grid; gap: 1rem; min-width: 0; }
  .stack { gap: 0.6rem; }
</style>
