<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, dec } from './i18n.svelte';
  import MonkeySvg from './MonkeySvg.svelte';
  import { BREED_IDS, BREEDS, type BreedId } from '../engine/breeds';
  import { buyMonkey, canBuyMonkey, monkeyCost } from '../engine/shop';
  import { deskCount } from '../engine/state';

  const s = $derived(game.s);

  function purchase(breed: BreedId) {
    if (buyMonkey(game.state, breed)) game.changed();
  }

  /** Relative stat shown against the Chimpanzee baseline, e.g. ×1.5. */
  const rel = (x: number) => `×${dec(x, 2)}`;
</script>

<div class="picker">
  <div class="head">
    <strong>{t('shop.monkey')}</strong>
    <span class="count">{t('shop.monkeyCount', { count: s.monkeys.length, desks: deskCount(s) })}</span>
  </div>
  <ul>
    {#each BREED_IDS as breed (breed)}
      {@const b = BREEDS[breed]}
      {@const check = canBuyMonkey(s, breed)}
      <li>
        <span class="face"><MonkeySvg id={7} {breed} typing={false} /></span>
        <span class="info">
          <strong>{t(`breed.${breed}`)}</strong>
          <span class="stats">
            <span class:good={b.speed > 1} class:bad={b.speed < 1}>{t('breed.speed')} {rel(b.speed)}</span>
            <span class:good={b.errorFactor < 1} class:bad={b.errorFactor > 1}>{t('breed.errors')} {rel(b.errorFactor)}</span>
            {#if b.ghosting}<span class="good">{t('breed.ghosting')} +{dec(b.ghosting * 100, 0)}%</span>{/if}
          </span>
        </span>
        <button class:primary={check.ok} disabled={!check.ok} onclick={() => purchase(breed)} title={check.ok ? '' : t(`shop.reason.${check.reason}`)}>
          🍌 {fmt(monkeyCost(s, breed))}
        </button>
      </li>
    {/each}
  </ul>
  {#if s.monkeys.length >= deskCount(s)}<p class="reason">{t('shop.reason.desksFull')}</p>{/if}
</div>

<style>
  .picker { padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
  .head { display: flex; gap: 0.5rem; align-items: baseline; }
  .count { color: var(--muted); font-size: 0.85rem; }
  ul { list-style: none; margin: 0.3rem 0 0; padding: 0; display: grid; gap: 0.3rem; }
  li { display: grid; grid-template-columns: 30px 1fr auto; gap: 0.5rem; align-items: center; }
  .face { width: 30px; height: 30px; }
  .info { display: grid; min-width: 0; }
  .stats { display: flex; flex-wrap: wrap; gap: 0 0.6rem; font-size: 0.75rem; color: var(--muted); font-variant-numeric: tabular-nums; }
  .good { color: var(--good); }
  .bad { color: var(--bad); }
  li button { padding: 0.35rem 0.6rem; white-space: nowrap; min-width: 5.5rem; }
  .reason { color: var(--bad); font-size: 0.82rem; margin: 0.3rem 0 0; }
</style>
