<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import WorkPanel from './WorkPanel.svelte';
  import Shop from './Shop.svelte';

  onMount(() => {
    game.start();
    return () => game.stop();
  });
</script>

<svelte:head><title>{t('app.title')}</title></svelte:head>

<div class="app">
  <header class="top">
    <h1>{t('app.title')}</h1>
    <div class="bananas" aria-live="off">🍌 <strong>{fmt(game.s.currencies.bananas)}</strong> <span>{t('currency.bananas')}</span></div>
  </header>
  <div class="columns">
    <main class="left">
      <WorkPanel />
    </main>
    <aside class="right">
      <h2>{t('shop.title')}</h2>
      <Shop />
    </aside>
  </div>
</div>

<style>
  .app { max-width: 1280px; margin: 0 auto; padding: 1rem; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
  h1 { margin: 0; font-family: var(--font-text); font-size: 1.5rem; }
  .bananas { font-size: 1.3rem; font-variant-numeric: tabular-nums; }
  .bananas span { color: var(--muted); font-size: 0.9rem; }
  .columns { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 1rem; align-items: start; }
  .left { display: grid; gap: 1rem; min-width: 0; }
  .right { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 0.8rem 1rem; }
  .right h2 { margin: 0 0 0.3rem; font-size: 1.1rem; }
</style>
