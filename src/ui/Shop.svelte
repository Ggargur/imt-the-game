<script lang="ts">
  import { game } from './game.svelte';
  import { t, dec, pct } from './i18n.svelte';
  import ShopItem from './ShopItem.svelte';
  import BreedPicker from './BreedPicker.svelte';
  import { deskCount } from '../engine/state';
  import { comboRate, hitChance, keyset, survivalChance, typingSpeed, wordBonusValue } from '../engine/stats';
  import { isUnlocked } from '../engine/unlocks';
  import { cost, WHOLESALE_FAMILIES } from '../engine/shop';
  import { fmt } from './i18n.svelte';

  /** The item whose next-level cost a family's Wholesale changes. */
  const sampleItem = (family: string) => (family === 'letters' ? 'letter:e' : family);

  const s = $derived(game.s);
  const next = (id: string) => ({ ...s, levels: { ...s.levels, [id]: (s.levels[id] ?? 0) + 1 } });
</script>

<div class="shop">
  <h3>{t('shop.section.core')}</h3>
  {#if isUnlocked(s, 'breeds')}
    <BreedPicker />
  {:else}
    <ShopItem
      id="monkey"
      name={t('shop.monkey')}
      levelText={t('shop.monkeyCount', { count: s.monkeys.length, desks: deskCount(s) })}
      effect={t('shop.monkey.effect')}
    />
  {/if}
  <ShopItem id="desk" name={t('shop.desk')} levelText={t('shop.deskCount', { count: deskCount(s) })} effect={t('shop.desk.effect')} />
  <ShopItem
    id="typingSpeed"
    name={t('shop.typingSpeed')}
    effect={t('shop.typingSpeed.effect', { now: dec(typingSpeed(s)), next: dec(typingSpeed(next('typingSpeed'))) })}
  />
  <ShopItem
    id="intelligence"
    name={t('shop.intelligence')}
    effect={t('shop.intelligence.effect', { now: pct(hitChance(s, 'e'), 2), next: pct(hitChance(next('intelligence'), 'e'), 2) })}
  />
  <ShopItem
    id="comboMultiplier"
    name={t('shop.comboMultiplier')}
    effect={t('shop.comboMultiplier.effect', { now: dec(1 + comboRate(s) * 50), next: dec(1 + comboRate(next('comboMultiplier')) * 50) })}
  />
  <ShopItem
    id="wordBonus"
    name={t('shop.wordBonus')}
    effect={t('shop.wordBonus.effect', { now: dec(wordBonusValue(s) * 25, 1), next: dec(wordBonusValue(next('wordBonus')) * 25, 1) })}
  />

  {#if isUnlocked(s, 'assists')}
    <h3>{t('shop.section.assists')}</h3>
    {#each ['ghosting', 'autocorrect'] as id (id)}
      <ShopItem
        {id}
        name={t(`shop.${id}`)}
        effect={t('shop.survival.effect', { now: pct(survivalChance(s, 'e'), 2), next: pct(survivalChance(next(id), 'e'), 2) })}
      />
    {/each}
    <ShopItem
      id="muscleMemory"
      name={t('shop.muscleMemory')}
      levelText={t(`mm.unit.${s.levels.muscleMemory ?? 0}`)}
      effect={(s.levels.muscleMemory ?? 0) >= 4
        ? t('shop.muscleMemory.done')
        : t('shop.muscleMemory.effect', { unit: t(`mm.unit.${(s.levels.muscleMemory ?? 0) + 1}`) })}
    />
    {#each ['autoPunctuation', 'autoSpace'] as id (id)}
      <ShopItem
        {id}
        name={t(`shop.${id}`)}
        levelText=""
        effect={t('shop.autoType.effect', {
          now: keyset(s).length,
          next: keyset(next(id)).length,
          pNow: pct(hitChance(s, 'e'), 2),
          pNext: pct(hitChance(next(id), 'e'), 2),
        })}
      />
    {/each}
  {/if}

  {#if isUnlocked(s, 'wholesale')}
    <h3>{t('shop.section.wholesale')}</h3>
    {#each WHOLESALE_FAMILIES as family (family)}
      {@const id = `wholesale:${family}`}
      <ShopItem
        {id}
        name={t('shop.wholesale', { family: t(`family.${family}`) })}
        effect={t('shop.wholesale.effect', { now: fmt(cost(s, sampleItem(family))), next: fmt(cost(next(id), sampleItem(family))) })}
      />
    {/each}
  {/if}
</div>

<style>
  h3 { margin: 16px 0 0; font-size: 13px; font-weight: 500; color: var(--muted); }
  h3:first-child { margin-top: 8px; }
</style>
