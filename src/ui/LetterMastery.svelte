<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, pct } from './i18n.svelte';
  import { buy, canBuy, cost } from '../engine/shop';
  import { hitChance } from '../engine/stats';
  import { letterFrequencies, WORKS } from '../engine/works';
  import { LETTERS } from '../engine/keyset';
  import Coin from './Coin.svelte';

  const s = $derived(game.s);
  const freq = $derived(letterFrequencies(s.workId));
  const total = $derived(Object.values(freq).reduce((a, b) => a + b, 0));
  const maxFreq = $derived(Math.max(...Object.values(freq)));

  function purchase(ch: string) {
    if (buy(game.state, `letter:${ch}`)) game.changed();
  }
</script>

<p class="intro">{t('mastery.intro', { work: WORKS[s.workId].title })}</p>
<div class="grid">
  {#each LETTERS as ch (ch)}
    {@const id = `letter:${ch}`}
    {@const ok = canBuy(s, id).ok}
    <button class="letter" class:affordable={ok} disabled={!ok} onclick={() => purchase(ch)}
      aria-label={t('mastery.letterLabel', { letter: ch.toUpperCase(), level: s.levels[id] ?? 0, cost: fmt(cost(s, id)) })}>
      <span class="ch">{ch.toUpperCase()}</span>
      <span class="lvl">{t('shop.level', { level: s.levels[id] ?? 0 })}</span>
      <span class="freq" title={t('mastery.frequency')}>
        <span class="bar" style:width="{(freq[ch] / maxFreq) * 100}%"></span>
      </span>
      <span class="meta">{pct(freq[ch] / total, 1)} · {pct(hitChance(s, ch), 1)}</span>
      <span class="price"><Coin />{fmt(cost(s, id))}</span>
    </button>
  {/each}
</div>
<p class="legend">{t('mastery.legend')}</p>

<style>
  .intro, .legend { color: var(--muted); font-size: 13px; line-height: 20px; margin: 8px 0 12px; }
  .legend { margin: 12px 0 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 4px; }
  .letter { display: grid; justify-content: stretch; gap: 2px; padding: 8px 4px; text-align: center; border-radius: 8px; }
  .letter.affordable { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--panel)); }
  .letter.affordable:hover { background: color-mix(in srgb, var(--accent) 18%, var(--panel)); }
  .letter:disabled { opacity: 1; cursor: default; }
  .letter:disabled .price { color: var(--muted); }
  .ch { font-family: var(--font-text); font-size: 20px; line-height: 24px; font-weight: 500; }
  .lvl, .meta, .price { font-size: 12px;
    white-space: nowrap; line-height: 16px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .meta { font-size: 11px; letter-spacing: -0.01em; }
  .price { color: var(--ink); display: inline-flex; justify-content: center; align-items: center; gap: 2px; }
  .freq { height: 4px; margin: 2px 4px; background: var(--line); border-radius: 2px; overflow: hidden; }
  .bar { display: block; height: 100%; background: var(--accent); }
</style>
