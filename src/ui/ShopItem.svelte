<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import { buy, canBuy, cost, itemLevel } from '../engine/shop';
  import type { Snippet } from 'svelte';
  import PriceButton from './PriceButton.svelte';
  import Icon from './Icon.svelte';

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
  /** A blocker other than money: shown as a hint under the item. */
  const blocker = $derived(!check.ok && check.reason !== 'unaffordable' && check.reason !== 'maxed' ? check.reason : null);

  function purchase() {
    if (onbuy) return onbuy();
    if (buy(game.state, id)) game.changed();
  }
</script>

<div class="item" class:highlight class:blocked={!!blocker}>
  <div class="info">
    <div class="name">{name} {#if levelText !== ''}<span class="lvl">{levelText ?? t('shop.level', { level: lvl })}</span>{/if}</div>
    <div class="effect">{effect}</div>
    {@render extra?.()}
  </div>
  {#if !check.ok && check.reason === 'maxed'}
    <span class="owned"><Icon name="check" />{t('shop.owned')}</span>
  {:else}
    <PriceButton {price} ok={check.ok} item={name} reason={check.ok ? undefined : t(`shop.reason.${check.reason}`)} onclick={purchase} />
  {/if}
  {#if blocker}
    <div class="reason"><Icon name="lock" size={14} />{t(`shop.reason.${blocker}`)}</div>
  {/if}
</div>

<style>
  .item { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .item:last-child { border-bottom: none; }
  .item.highlight { background: color-mix(in srgb, var(--accent) 12%, transparent); border-radius: var(--radius); padding-inline: 8px; }
  .name { font-weight: 500; }
  .lvl { color: var(--muted); font-weight: 400; font-size: 13px; margin-left: 4px; font-variant-numeric: tabular-nums; }
  .effect { color: var(--muted); font-size: 13px; line-height: 20px; font-variant-numeric: tabular-nums; }
  .owned { display: inline-flex; align-items: center; gap: 4px; color: var(--good); font-size: 13px; min-width: 96px; justify-content: center; }
  .reason { grid-column: 1 / -1; display: flex; align-items: center; gap: 6px; color: var(--muted); font-size: 13px; }
</style>
