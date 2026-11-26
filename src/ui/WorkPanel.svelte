<script lang="ts">
  import { game } from './game.svelte';
  import { t, pct } from './i18n.svelte';
  import { WORKS } from '../engine/works';

  const work = $derived(WORKS[game.s.workId]);
  const record = $derived(game.s.works[game.s.workId]?.record ?? 0);
  const fraction = $derived(record / work.text.length);
</script>

<section class="work" aria-label={work.title}>
  <header>
    <h2>{work.title}</h2>
    <span class="pct">{t('work.record', { percent: pct(fraction) })}</span>
  </header>
  <div class="bar" role="progressbar" aria-label={t('work.recordLabel')} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(fraction * 100)}>
    <div class="fill" style:width="{fraction * 100}%"></div>
  </div>
  <p class="text"><mark>{work.text.slice(0, record)}</mark>{work.text.slice(record)}</p>
</section>

<style>
  .work { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 1rem 1.2rem; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap; }
  h2 { margin: 0; font-family: var(--font-text); font-size: 1.4rem; }
  .pct { color: var(--muted); font-variant-numeric: tabular-nums; }
  .bar { height: 8px; border-radius: 4px; background: var(--line); margin: 0.6rem 0 0.9rem; overflow: hidden; }
  .fill { height: 100%; background: var(--accent); transition: width 0.2s; }
  .text { font-family: var(--font-text); font-size: 1.1rem; line-height: 1.6; margin: 0; color: var(--muted); overflow-wrap: anywhere; }
  mark { background: var(--hit); color: var(--ink); border-radius: 2px; }
</style>
