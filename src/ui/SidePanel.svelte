<script lang="ts">
  import { t } from './i18n.svelte';
  import Shop from './Shop.svelte';
  import Settings from './Settings.svelte';

  const tabs = $derived([
    { id: 'shop', label: t('tab.shop') },
    { id: 'settings', label: t('tab.settings') },
  ]);
  let active = $state('shop');
</script>

<div class="panel">
  <div class="tabs" role="tablist">
    {#each tabs as tab (tab.id)}
      <button role="tab" aria-selected={active === tab.id} class:active={active === tab.id} onclick={() => (active = tab.id)}>
        {tab.label}
      </button>
    {/each}
  </div>
  <div class="content" role="tabpanel">
    {#if active === 'shop'}
      <Shop />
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
  .content { padding: 0.4rem 1rem 1rem; }
</style>
