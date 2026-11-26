<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, pct } from './i18n.svelte';
  import { buy, canBuy, cost } from '../engine/shop';
  import { hitChance } from '../engine/stats';
  import { letterFrequencies, WORKS } from '../engine/works';
  import { LETTERS } from '../engine/keyset';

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
      <span class="price">🍌 {fmt(cost(s, id))}</span>
    </button>
  {/each}
</div>
<p class="legend">{t('mastery.legend')}</p>

<style>
  .intro, .legend { color: var(--muted); font-size: 0.85rem; margin: 0.5rem 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 0.35rem; }
  .letter { display: grid; gap: 0.1rem; padding: 0.35rem; text-align: center; border-radius: 8px; }
  .letter.affordable { border-color: var(--accent); }
  .letter:disabled { opacity: 0.75; }
  .ch { font-family: var(--font-text); font-size: 1.3rem; font-weight: 700; }
  .lvl, .meta, .price { font-size: 0.7rem; color: var(--muted); font-variant-numeric: tabular-nums; }
  .price { color: var(--ink); }
  .freq { height: 4px; background: var(--line); border-radius: 2px; overflow: hidden; }
  .bar { display: block; height: 100%; background: var(--accent); }
</style>
