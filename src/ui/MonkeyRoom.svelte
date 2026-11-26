<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import MonkeySvg from './MonkeySvg.svelte';
  import BufferLine from './BufferLine.svelte';
  import { deskCount, leader } from '../engine/state';
  import { RELEASE_REFUND, releaseMonkey } from '../engine/shop';
  import { isUnlocked } from '../engine/unlocks';

  let confirmRelease = $state(false);

  function release(id: number) {
    if (releaseMonkey(game.state, id)) {
      pinned = null;
      inspected = null;
      confirmRelease = false;
      game.changed();
    }
  }

  const s = $derived(game.s);
  const leadId = $derived(leader(s)?.id);
  const empty = $derived(Math.max(0, deskCount(s) - s.monkeys.length));
  /** Monkey whose Buffer is shown: hovered, focused, or tapped. */
  let inspected = $state<number | null>(null);
  let pinned = $state<number | null>(null);
  const shownId = $derived(inspected ?? pinned);
  const shownPosition = $derived(s.monkeys.find((m) => m.id === shownId)?.position);
  const shownCombo = $derived(s.monkeys.find((m) => m.id === shownId)?.combo ?? 0);
  const shownBreed = $derived(s.monkeys.find((m) => m.id === shownId)?.breed ?? 'chimpanzee');
  const pinnedPaid = $derived(s.monkeys.find((m) => m.id === pinned)?.paid);
</script>

<section class="room" aria-label={t('room.title')}>
  <header>
    <h2>{t('room.title')}</h2>
    <span class="count">{t('room.count', { count: s.monkeys.length, desks: deskCount(s) })}</span>
  </header>
  <div class="inspect" aria-live="polite">
    {#if shownId !== null && shownPosition !== undefined}
      <span class="who">{t('room.monkeyName', { id: shownId + 1 })}{#if isUnlocked(s, 'breeds')} · {t(`breed.${shownBreed}`)}{/if} · {t('room.position', { position: fmt(shownPosition) })} · {t('room.combo', { combo: fmt(shownCombo) })}</span>
      <BufferLine monkeyId={shownId} width={50} />
      {#if pinned !== null && pinnedPaid && s.monkeys.length > 1}
        <div class="release">
          {#if confirmRelease}
            <span>{t('release.confirm', { bananas: fmt(pinnedPaid.mul(RELEASE_REFUND)) })}</span>
            <button class="danger" onclick={() => release(pinned!)}>{t('release.yes')}</button>
            <button onclick={() => (confirmRelease = false)}>{t('common.cancel')}</button>
          {:else}
            <button onclick={() => (confirmRelease = true)}>{t('release.button')}</button>
          {/if}
        </div>
      {/if}
    {:else}
      <span class="hint">{t('room.hint')}</span>
    {/if}
  </div>
  <ul class="desks">
    {#each s.monkeys as monkey (monkey.id)}
      <li>
        <button
          class="desk"
          class:selected={pinned === monkey.id}
          aria-label={t('room.monkeyName', { id: monkey.id + 1 }) + (leadId === monkey.id ? ` (${t('room.leader')})` : '')}
          aria-pressed={pinned === monkey.id}
          onmouseenter={() => (inspected = monkey.id)}
          onmouseleave={() => (inspected = null)}
          onfocus={() => (inspected = monkey.id)}
          onblur={() => (inspected = null)}
          onclick={() => {
            pinned = pinned === monkey.id ? null : monkey.id;
            confirmRelease = false;
          }}
        >
          <MonkeySvg id={monkey.id} breed={monkey.breed} leader={leadId === monkey.id} />
        </button>
      </li>
    {/each}
    {#each { length: empty } as _, i (i)}
      <li><div class="desk empty" title={t('room.emptyDesk')}><span>{t('room.emptyDesk')}</span></div></li>
    {/each}
  </ul>
</section>

<style>
  .room { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 1rem 1.2rem; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
  h2 { margin: 0; font-size: 1.1rem; }
  .count { color: var(--muted); font-variant-numeric: tabular-nums; }
  .inspect { min-height: 3.2rem; margin: 0.5rem 0; padding: 0.4rem 0.6rem; background: var(--bg); border-radius: 8px; display: grid; gap: 0.15rem; font-size: 0.95rem; }
  .who { color: var(--muted); font-size: 0.82rem; font-variant-numeric: tabular-nums; }
  .hint { color: var(--muted); font-size: 0.88rem; align-self: center; }
  .desks { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 0.4rem; }
  .desk { width: 100%; aspect-ratio: 1; padding: 4px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg); display: grid; place-items: center; }
  .desk.selected { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 40%, transparent); }
  .release { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; font-size: 0.85rem; margin-top: 0.2rem; }
  .release button { padding: 0.25rem 0.6rem; }
  .danger { border-color: var(--bad); color: var(--bad); }
  .empty { border-style: dashed; color: var(--muted); font-size: 0.7rem; text-align: center; }
</style>
