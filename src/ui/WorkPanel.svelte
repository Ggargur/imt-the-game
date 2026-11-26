<script lang="ts">
  import { game } from './game.svelte';
  import { t, pct, fmt } from './i18n.svelte';
  import { WORKS } from '../engine/works';
  import { leader } from '../engine/state';
  import { typeKey, type TypeResult } from '../engine/player';
  import BufferLine from './BufferLine.svelte';
  import PublishDialog from './PublishDialog.svelte';
  import { canPublish } from '../engine/publish';
  import { teachingLevel, TEACHING } from '../engine/folio';

  let publishDialog: PublishDialog;

  const work = $derived(WORKS[game.s.workId]);
  const record = $derived(game.s.works[game.s.workId]?.record ?? 0);
  const fraction = $derived(record / work.text.length);
  const leadId = $derived(leader(game.s)?.id);
  const playerPos = $derived(game.s.player.position);
  const playerCombo = $derived(game.s.player.combo);
  const teaching = $derived(teachingLevel(game.s));

  let typing = $state(false);
  let flash = $state<TypeResult | null>(null);
  let input: HTMLInputElement;

  function activate() {
    typing = true;
    input.focus();
  }

  function press(key: string) {
    const { result } = typeKey(game.state, key);
    if (result === 'ignored') return;
    flash = result;
    setTimeout(() => (flash = null), 120);
    game.changed();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      input.blur();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      press('Enter');
    }
  }

  // Characters arrive through `input` so on-screen keyboards work like physical ones.
  function oninput() {
    for (const ch of input.value) press(ch);
    input.value = '';
  }

  const before = $derived(work.text.slice(0, playerPos));
  const at = $derived(work.text.slice(playerPos, playerPos + 1));
  const after = $derived(work.text.slice(playerPos + 1));
</script>

<section class="work" class:typing aria-label={work.title}>
  <header>
    <h2>{work.title}</h2>
    <span class="pct">{t('work.record', { percent: pct(fraction) })}</span>
    {#if canPublish(game.s)}
      <button class="primary publish" onclick={() => publishDialog.open('confirm')}>📜 {t('publish.open')}</button>
    {/if}
  </header>
  <div class="bar" role="progressbar" aria-label={t('work.recordLabel')} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(fraction * 100)}>
    <div class="fill" style:width="{fraction * 100}%"></div>
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="page" onclick={activate} class:hit={flash === 'hit'} class:miss={flash === 'miss'}>
    {#if typing}
      <p class="text player">{before}<span class="player-cursor">{at === ' ' ? '␣' : at}</span>{after}</p>
    {:else}
      <p class="text"><mark>{work.text.slice(0, record)}</mark>{work.text.slice(record)}</p>
    {/if}
    <input
      bind:this={input}
      class="capture"
      type="text"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      aria-label={t('player.inputLabel')}
      onfocus={() => (typing = true)}
      onblur={() => (typing = false)}
      {onkeydown}
      {oninput}
    />
  </div>
  <p class="player-line">
    {#if typing}
      <strong>{t('player.active')}</strong> {t('player.combo', { combo: fmt(playerCombo) })} · <em>{t('player.onlyMonkeys')}</em>
    {:else}
      <button class="link" onclick={activate}>⌨ {t('player.start')}</button>
    {/if}
  </p>

  {#if teaching > 0}
    <p class="teaching" role="status">🎓 {t('teaching.active', { percent: pct(1 - TEACHING.errorFactorPerLevel ** teaching, 0) })}</p>
  {/if}
  {#if leadId !== undefined}
    <div class="leader">
      <span class="label">👑 {t('room.leader')}</span>
      <BufferLine monkeyId={leadId} width={80} />
    </div>
  {/if}
</section>
<PublishDialog bind:this={publishDialog} />

<style>
  .work { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 1rem 1.2rem; }
  .work.typing { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 30%, transparent); }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap; }
  h2 { margin: 0; font-family: var(--font-text); font-size: 1.4rem; }
  .pct { color: var(--muted); font-variant-numeric: tabular-nums; margin-left: auto; }
  .publish { padding: 0.3rem 0.8rem; }
  .bar { height: 8px; border-radius: 4px; background: var(--line); margin: 0.6rem 0 0.9rem; overflow: hidden; }
  .fill { height: 100%; background: var(--accent); transition: width 0.2s; }
  .page { position: relative; cursor: text; border-radius: 8px; transition: background 0.1s; }
  .page.hit { background: color-mix(in srgb, var(--good) 8%, transparent); }
  .page.miss { background: color-mix(in srgb, var(--bad) 12%, transparent); }
  .text { font-family: var(--font-text); font-size: 1.1rem; line-height: 1.6; margin: 0; color: var(--muted); overflow-wrap: anywhere; }
  .text.player { color: var(--muted); }
  .player-cursor { background: #3d6fb6; color: #fff; border-radius: 2px; padding: 0 1px; }
  .capture { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; font-size: 16px; caret-color: transparent; pointer-events: none; }
  .player-line { margin: 0.6rem 0 0; font-size: 0.85rem; color: var(--muted); min-height: 2.75rem; display: flex; align-items: center; gap: 0.3rem; flex-wrap: wrap; }
  .link { border: 1px dashed var(--line); background: none; color: var(--muted); padding: 0.55rem 0.8rem; min-height: 2.75rem; }
  .teaching { margin: 0.3rem 0 0; font-size: 0.85rem; color: var(--good); }
  .leader { margin-top: 0.6rem; padding: 0.5rem 0.7rem; background: var(--bg); border-radius: 8px; display: grid; gap: 0.2rem; font-size: 1.05rem; min-height: 3.4rem; }
  .label { font-size: 0.78rem; color: var(--muted); }
  mark { background: var(--hit); color: var(--ink); border-radius: 2px; }
</style>
