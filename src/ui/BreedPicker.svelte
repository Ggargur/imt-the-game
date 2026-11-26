<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, dec } from './i18n.svelte';
  import MonkeySvg from './MonkeySvg.svelte';
  import Coin from './Coin.svelte';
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
    <span class="title">{t('shop.monkey')}</span>
    <span class="count">{t('shop.monkeyCount', { count: s.monkeys.length, desks: deskCount(s) })}</span>
  </div>
  <ul>
    {#each BREED_IDS as breed (breed)}
      {@const b = BREEDS[breed]}
      {@const check = canBuyMonkey(s, breed)}
      <li>
        <span class="face"><MonkeySvg id={7} {breed} typing={false} /></span>
        <span class="info">
          <span class="breed">{t(`breed.${breed}`)}</span>
          <span class="stats">
            <span class:good={b.speed > 1} class:bad={b.speed < 1}>{t('breed.speed')} {rel(b.speed)}</span>
            <span class:good={b.errorFactor < 1} class:bad={b.errorFactor > 1}>{t('breed.errors')} {rel(b.errorFactor)}</span>
            {#if b.ghosting}<span class="good">{t('breed.ghosting')} +{dec(b.ghosting * 100, 0)}%</span>{/if}
          </span>
        </span>
        <button class:primary={check.ok} disabled={!check.ok} onclick={() => purchase(breed)} title={check.ok ? '' : t(`shop.reason.${check.reason}`)}>
          <Coin />{fmt(monkeyCost(s, breed))}
        </button>
      </li>
    {/each}
  </ul>
  {#if s.monkeys.length >= deskCount(s)}<p class="reason">{t('shop.reason.desksFull')}</p>{/if}
</div>

<style>
  .picker { padding: 12px 0; border-bottom: 1px solid var(--line); }
  .head { display: flex; gap: 8px; align-items: baseline; }
  .title, .breed { font-weight: 500; }
  .count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
  ul { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 8px; }
  li { display: grid; grid-template-columns: 32px 1fr auto; gap: 8px; align-items: center; }
  .face { width: 32px; height: 32px; }
  .info { display: grid; min-width: 0; }
  .stats { display: flex; flex-wrap: wrap; gap: 0 8px; font-size: 12px; line-height: 16px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .good { color: var(--good); }
  .bad { color: var(--bad); }
  li button { padding: 4px 12px; min-height: 36px; white-space: nowrap; min-width: 96px; font-variant-numeric: tabular-nums; }
  .reason { color: var(--bad); font-size: 13px; margin: 8px 0 0; }
</style>
