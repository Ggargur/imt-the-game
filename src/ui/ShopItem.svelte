<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import { buy, canBuy, cost, itemLevel } from '../engine/shop';
  import type { Snippet } from 'svelte';
  import Coin from './Coin.svelte';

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
      <Coin />{fmt(price)}
    {/if}
  </button>
  {#if !check.ok && check.reason !== 'unaffordable' && check.reason !== 'maxed'}
    <div class="reason">{t(`shop.reason.${check.reason}`)}</div>
  {/if}
</div>

<style>
  .item { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .item.highlight { background: color-mix(in srgb, var(--accent) 12%, transparent); border-radius: 8px; padding-inline: 8px; }
  .name { font-weight: 500; }
  .lvl { color: var(--muted); font-weight: 400; font-size: 13px; margin-left: 4px; font-variant-numeric: tabular-nums; }
  .effect { color: var(--muted); font-size: 13px; line-height: 20px; font-variant-numeric: tabular-nums; }
  .buy { min-width: 96px; min-height: 40px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .reason { grid-column: 1 / -1; color: var(--bad); font-size: 13px; }
</style>
