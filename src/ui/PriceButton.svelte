<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import { D, type DecimalSource } from '../engine/decimal';
  import Coin from './Coin.svelte';

  interface Props {
    price: DecimalSource;
    /** Which currency pays for it. */
    kind?: 'banana' | 'folio';
    ok: boolean;
    /** What is being bought, for the accessible name. */
    item: string;
    /** Why it can't be bought, shown as a tooltip. */
    reason?: string;
    onclick: () => void;
  }
  let { price, kind = 'banana', ok, item, reason, onclick }: Props = $props();

  const have = $derived(kind === 'banana' ? game.s.currencies.bananas : game.s.currencies.folios);
  const cost = $derived(D(price));
  /** Share of the price already saved up; fills the button from the left. */
  const progress = $derived(ok ? 1 : cost.lte(0) ? 0 : Math.min(1, Math.max(0, have.div(cost).toNumber())));
  const unaffordable = $derived(!ok && have.lt(cost));
  const currency = $derived(t(kind === 'banana' ? 'currency.bananas' : 'currency.folios'));

  function duration(seconds: number): string {
    if (seconds < 60) return t('eta.seconds', { n: Math.max(1, Math.ceil(seconds)) });
    if (seconds < 3600) return t('eta.minutes', { n: Math.ceil(seconds / 60) });
    if (seconds < 86400 * 2) return t('eta.hours', { n: Math.ceil(seconds / 3600) });
    return t('eta.long');
  }

  /** At the current income, how long until it's affordable (Bananas only; Folios aren't earned over time). */
  const eta = $derived.by(() => {
    if (!unaffordable || kind !== 'banana' || game.s.incomePerSecond <= 0) return null;
    return duration(cost.sub(have).div(game.s.incomePerSecond).toNumber());
  });

  const hint = $derived(eta ? t('shop.eta', { time: eta }) : reason);
</script>

<button
  class="price"
  class:primary={ok}
  class:saving={unaffordable}
  disabled={!ok}
  {onclick}
  style:--progress={progress}
  title={ok ? undefined : hint}
  aria-label={t('shop.buyLabel', { item, price: fmt(cost), currency })}
>
  <span class="mark" class:folio={kind === 'folio'}><Coin {kind} /></span>{fmt(cost)}
</button>

<style>
  .price { min-width: 96px; min-height: 40px; font-variant-numeric: tabular-nums; white-space: nowrap; position: relative; overflow: hidden; isolation: isolate; }
  .price:not(.primary) .mark { color: var(--muted); }
  /* Saving up: full-contrast price over a fill showing how much is already there. */
  .price.saving:disabled { opacity: 1; color: var(--ink); border-color: var(--line-strong); background: var(--panel); cursor: default; }
  .price.saving::before {
    content: ''; position: absolute; inset: 0; z-index: -1; transform-origin: left;
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    transform: scaleX(var(--progress)); transition: transform 300ms var(--ease);
  }
  .mark { display: inline-flex; }
  @media (prefers-reduced-motion: reduce) { .price.saving::before { transition: none; } }
</style>
