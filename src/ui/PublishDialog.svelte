<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import { canPublish, folioReward, nextWork, publish } from '../engine/publish';
  import { WORK_ORDER, WORKS, type WorkId } from '../engine/works';

  let dialog: HTMLDialogElement;
  let mode = $state<'celebrate' | 'confirm'>('celebrate');
  let choice = $state<WorkId>('sonnet18');

  const work = $derived(WORKS[game.s.workId]);
  /** Works open after this Publish: already unlocked ones plus the next in order. */
  const choices = $derived(
    WORK_ORDER.filter((id) => game.s.works[id] || id === nextWork(game.s.workId)),
  );

  export function open(start: 'celebrate' | 'confirm') {
    mode = start;
    choice = nextWork(game.state.workId) ?? game.state.workId;
    dialog.showModal();
  }

  onMount(() =>
    game.onEvents((events) => {
      if (events.some((e) => e.type === 'completion') && !dialog.open) open('celebrate');
    }),
  );

  function confirm() {
    if (!canPublish(game.state)) return;
    game.emit(publish(game.state, choice));
    game.save();
    game.changed();
    dialog.close();
  }
</script>

<dialog bind:this={dialog} aria-labelledby="publish-title">
  {#if mode === 'celebrate'}
    <h2 id="publish-title">{t('completion.title', { work: work.title })}</h2>
    <p>{t('completion.body')}</p>
    <blockquote class="full">{work.text}</blockquote>
    <div class="buttons">
      <button class="primary" onclick={() => (mode = 'confirm')}>{t('publish.open')}</button>
      <button onclick={() => dialog.close()}>{t('completion.keepPlaying')}</button>
    </div>
  {:else}
    <h2 id="publish-title">{t('publish.title', { work: work.title })}</h2>
    <p class="gain">{t('publish.gain', { folios: fmt(folioReward(game.s)) })}</p>
    <div class="cols">
      <div>
        <h3>{t('publish.resets')}</h3>
        <ul>
          <li>{t('publish.reset.bananas')}</li>
          <li>{t('publish.reset.monkeys')}</li>
          <li>{t('publish.reset.upgrades')}</li>
          <li>{t('publish.reset.record')}</li>
        </ul>
      </div>
      <div>
        <h3>{t('publish.keeps')}</h3>
        <ul>
          <li>{t('publish.keep.folios')}</li>
          <li>{t('publish.keep.works')}</li>
          <li>{t('publish.keep.milestones')}</li>
          <li>{t('publish.keep.folioUpgrades')}</li>
        </ul>
      </div>
    </div>
    <fieldset>
      <legend>{t('publish.nextWork')}</legend>
      {#each choices as id (id)}
        <label>
          <input type="radio" name="next-work" value={id} bind:group={choice} />
          {WORKS[id].title}
          {#if (game.s.works[id]?.publishCount ?? 0) > 0}<small>{t('publish.replay')}</small>{/if}
        </label>
      {/each}
    </fieldset>
    <div class="buttons">
      <button class="primary" onclick={confirm}>{t('publish.confirm', { folios: fmt(folioReward(game.s)) })}</button>
      <button onclick={() => dialog.close()}>{t('common.cancel')}</button>
    </div>
  {/if}
</dialog>

<style>
  dialog { border: 1px solid var(--line); border-radius: 16px; background: var(--panel); color: var(--ink); max-width: min(640px, calc(100vw - 32px)); padding: 20px 24px; box-shadow: 0 8px 24px rgb(0 0 0 / 0.08); }
  dialog::backdrop { background: rgb(0 0 0 / 0.45); }
  h2 { margin: 0 0 12px; font-family: var(--font-text); font-size: 24px; font-weight: 500; }
  h3 { margin: 8px 0; font-size: 14px; font-weight: 500; }
  .full { font-family: var(--font-text); font-size: 16px; line-height: 26px; max-height: 40vh; overflow: auto; margin: 12px 0; padding: 12px 16px; background: var(--bg); border-left: 2px solid var(--accent); border-radius: 0 8px 8px 0; }
  .gain { font-size: 17px; font-weight: 500; font-variant-numeric: tabular-nums; }
  .cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px 16px; }
  ul { margin: 0; padding-left: 20px; color: var(--muted); }
  fieldset { border: 1px solid var(--line); border-radius: 8px; margin: 12px 0; padding: 8px 12px 12px; display: grid; gap: 4px; }
  legend { padding: 0 4px; color: var(--muted); font-size: 13px; }
  label { display: flex; gap: 8px; align-items: center; min-height: 36px; }
  small { color: var(--muted); }
  .buttons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
</style>
