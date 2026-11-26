<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, pct } from './i18n.svelte';
  import { nextKnownWords, VOCABULARY } from '../engine/vocabulary';

  const known = $derived((game.version, [...game.state.knownWords]));
  const upcoming = $derived((game.version, nextKnownWords(game.state, 12)));
</script>

<p class="intro">{t('vocab.intro', { percent: pct(1 - VOCABULARY.knownWordErrorFactor, 0) })}</p>

<h3>{t('vocab.known', { count: fmt(known.length) })}</h3>
{#if known.length}
  <ul class="chips">
    {#each known as word (word)}<li>{word}</li>{/each}
  </ul>
{:else}
  <p class="empty">{t('vocab.none')}</p>
{/if}

<h3>{t('vocab.next')}</h3>
<ul class="progress">
  {#each upcoming as w (w.word)}
    <li>
      <span class="word">{w.word}</span>
      <span class="bar"><span style:width="{(w.count / w.needed) * 100}%"></span></span>
      <span class="num">{w.count} / {w.needed}</span>
    </li>
  {:else}
    <li class="empty">{t('vocab.nothingYet')}</li>
  {/each}
</ul>

<style>
  .intro, .empty { color: var(--muted); font-size: 0.85rem; }
  h3 { margin: 0.9rem 0 0.4rem; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  ul { list-style: none; margin: 0; padding: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .chips li { font-family: var(--font-text); background: color-mix(in srgb, var(--good) 12%, transparent); border: 1px solid var(--good); border-radius: 999px; padding: 0.1rem 0.55rem; }
  .progress { display: grid; gap: 0.35rem; }
  .progress li { display: grid; grid-template-columns: 6.5rem 1fr auto; gap: 0.5rem; align-items: center; }
  .word { font-family: var(--font-text); overflow: hidden; text-overflow: ellipsis; }
  .bar { height: 6px; background: var(--line); border-radius: 3px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--accent); }
  .num { font-size: 0.75rem; color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
