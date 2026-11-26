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
  .intro, .empty { color: var(--muted); font-size: 13px; line-height: 20px; }
  .intro { margin: 8px 0 0; }
  h3 { margin: 16px 0 8px; font-size: 13px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
  ul { list-style: none; margin: 0; padding: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 4px; }
  .chips li { font-family: var(--font-text); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 2px 8px; }
  .progress { display: grid; gap: 8px; }
  .progress li { display: grid; grid-template-columns: 104px 1fr auto; gap: 8px; align-items: center; }
  .word { font-family: var(--font-text); overflow: hidden; text-overflow: ellipsis; }
  .bar { height: 6px; background: var(--line); border-radius: 3px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--accent); }
  .num { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
