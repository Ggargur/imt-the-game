<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import { buy, canBuy, cost, itemLevel } from '../engine/shop';
  import type { Snippet } from 'svelte';

  interface Props {
    id: string;
    name: string;
    effect: string;
    /** Shown instead of the level, e.g. for one-time purchases. */
    levelText?: string;
    highlight?: boolean;
    extra?: Snippet;
    onbuy?: () => void;
  }
  let { id, name, effect, levelText, highlight = false, extra, onbuy }: Props = $props();

  const check = $derived((game.version, canBuy(game.state, id)));
  const price = $derived((game.version, cost(game.state, id)));
  const lvl = $derived((game.version, itemLevel(game.state, id)));

  function purchase() {
    if (onbuy) return onbuy();
    if (buy(game.state, id)) game.changed();
  }
</script>

<div class="item" class:highlight>
  <div class="info">
    <div class="name">{name} <span class="lvl">{levelText ?? t('shop.level', { level: lvl })}</span></div>
    <div class="effect">{effect}</div>
    {@render extra?.()}
  </div>
  <button
    class="buy"
    class:primary={check.ok}
    disabled={!check.ok}
    onclick={purchase}
    title={check.ok ? '' : t(`shop.reason.${check.reason}`)}
  >
    {#if !check.ok && check.reason === 'maxed'}
      {t('shop.owned')}
    {:else}
      🍌 {fmt(price)}
    {/if}
  </button>
  {#if !check.ok && check.reason !== 'unaffordable' && check.reason !== 'maxed'}
    <div class="reason">{t(`shop.reason.${check.reason}`)}</div>
  {/if}
</div>

<style>
  .item { display: grid; grid-template-columns: 1fr auto; gap: 0.3rem 0.8rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
  .item.highlight { background: color-mix(in srgb, var(--accent) 12%, transparent); border-radius: 8px; padding-inline: 0.5rem; }
  .name { font-weight: 600; }
  .lvl { color: var(--muted); font-weight: 400; font-size: 0.85rem; margin-left: 0.3rem; }
  .effect { color: var(--muted); font-size: 0.88rem; font-variant-numeric: tabular-nums; }
  .buy { min-width: 6.5rem; min-height: 2.6rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .reason { grid-column: 1 / -1; color: var(--bad); font-size: 0.82rem; }
</style>
