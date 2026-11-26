<script lang="ts">
  import { game } from './game.svelte';
  import { t, dec, pct } from './i18n.svelte';
  import ShopItem from './ShopItem.svelte';
  import { deskCount } from '../engine/state';
  import { hitChance, typingSpeed } from '../engine/stats';

  const s = $derived(game.s);
  const next = (id: string) => ({ ...s, levels: { ...s.levels, [id]: (s.levels[id] ?? 0) + 1 } });
</script>

<div class="shop">
  <ShopItem
    id="monkey"
    name={t('shop.monkey')}
    levelText={t('shop.monkeyCount', { count: s.monkeys.length, desks: deskCount(s) })}
    effect={t('shop.monkey.effect')}
  />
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
</div>
