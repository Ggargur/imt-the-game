<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import WorkPanel from './WorkPanel.svelte';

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
  <main>
    <WorkPanel />
  </main>
</div>

<style>
  .app { max-width: 1200px; margin: 0 auto; padding: 1rem; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
  h1 { margin: 0; font-family: var(--font-text); font-size: 1.5rem; }
  .bananas { font-size: 1.3rem; font-variant-numeric: tabular-nums; }
  .bananas span { color: var(--muted); font-size: 0.9rem; }
</style>
