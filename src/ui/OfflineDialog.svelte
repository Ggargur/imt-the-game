<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { settings, t, fmt, pct } from './i18n.svelte';
  import { OfflineRun, offlineSecondsToSimulate, type OfflineSummary } from '../engine/offline';
  import { WORKS, type WorkId } from '../engine/works';
  import Icon from './Icon.svelte';
  import Coin from './Coin.svelte';

  interface Props {
    /** Called once offline progress (if any) is done and live play can start. */
    ondone: () => void;
  }
  let { ondone }: Props = $props();

  let dialog: HTMLDialogElement;
  let progress = $state(0);
  let summary = $state<OfflineSummary | null>(null);

  function duration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h ? t('offline.hours', { h, m }) : t('offline.minutes', { m: Math.max(1, m) });
  }

  onMount(() => {
    const seconds = offlineSecondsToSimulate(game.state, {
      enabled: settings.value.offlineProgress,
      savedAt: game.loadedSavedAt,
      now: Date.now(),
    });
    if (seconds < 60) {
      ondone();
      return;
    }
    dialog.showModal();
    const run = new OfflineRun(game.state, seconds);
    // Chunks run between frames so the page never freezes.
    const step = () => {
      const done = run.step(40);
      progress = run.progress;
      if (!done) return void setTimeout(step, 0);
      summary = { ...run.summary };
      game.changed();
      game.save();
    };
    step();
  });

  function close() {
    dialog.close();
    ondone();
  }

  const work = (id: string) => WORKS[id as WorkId]?.title ?? id;
  const fraction = (workId: string, milestoneId: string) =>
    WORKS[workId as WorkId]?.milestones.find((m) => m.id === milestoneId)?.fraction ?? 0;
</script>

<dialog bind:this={dialog} aria-labelledby="offline-title" oncancel={(e) => { if (!summary) e.preventDefault(); else ondone(); }}>
  {#if !summary}
    <h2 id="offline-title">{t('offline.catchingUp')}</h2>
    <progress max="1" value={progress}></progress>
    <p>{pct(progress, 0)}</p>
  {:else}
    <h2 id="offline-title">{t('offline.title', { time: duration(summary.seconds) })}</h2>
    <ul>
      <li><span class="i coin"><Coin /></span>{t('offline.bananas', { bananas: fmt(summary.bananas) })}</li>
      <li><span class="i"><Icon name="trend" /></span>{t('offline.record', { chars: fmt(summary.recordGained) })}</li>
      {#each summary.milestones as m (m.workId + m.milestoneId)}
        <li><span class="i"><Icon name="flag" /></span>{t('offline.milestone', { work: work(m.workId), percent: pct(fraction(m.workId, m.milestoneId), 0) })}</li>
      {/each}
      {#if summary.completed}<li><span class="i"><Icon name="check" /></span>{t('offline.completed')}</li>{/if}
      {#if summary.knownWords.length}<li><span class="i"><Icon name="book" /></span>{t('offline.words', { words: summary.knownWords.join(', ') })}</li>{/if}
    </ul>
    <div class="buttons"><button class="primary" onclick={close}>{t('offline.continue')}</button></div>
  {/if}
</dialog>

<style>
  dialog { border: 1px solid var(--line); border-radius: 16px; background: var(--panel); color: var(--ink); max-width: min(460px, calc(100vw - 32px)); padding: 20px 24px; box-shadow: 0 8px 24px rgb(0 0 0 / 0.08); }
  dialog::backdrop { background: rgb(0 0 0 / 0.45); }
  h2 { margin: 0 0 16px; font-family: var(--font-text); font-size: 22px; font-weight: 500; }
  progress { width: 100%; accent-color: var(--accent); }
  p { font-variant-numeric: tabular-nums; color: var(--muted); }
  ul { padding-left: 0; margin: 0 0 20px; list-style: none; display: grid; gap: 8px; font-variant-numeric: tabular-nums; }
  li { display: grid; grid-template-columns: 16px 1fr; gap: 12px; align-items: start; }
  .i { display: flex; padding-top: 2px; color: var(--muted); }
  .i.coin { color: var(--accent); }
  .buttons { display: flex; justify-content: flex-end; }
</style>
