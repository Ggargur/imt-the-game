<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import { isZookeeperUnlocked, setZookeeper, ZOOKEEPER_IDS, type ZookeeperId } from '../engine/zookeepers';
  import { BREED_IDS, type BreedId } from '../engine/breeds';
  import { isUnlocked } from '../engine/unlocks';

  const s = $derived(game.s);

  function toggle(id: ZookeeperId, on: boolean) {
    setZookeeper(game.state, id, on);
    game.changed();
  }

  function setBreed(breed: BreedId) {
    game.state.zookeepers.breed = breed;
    game.changed();
  }
</script>

<p class="intro">{t('zoo.intro')}</p>
<ul>
  {#each ZOOKEEPER_IDS as id (id)}
    {@const unlocked = isZookeeperUnlocked(s, id)}
    <li class:locked={!unlocked}>
      <label>
        <input type="checkbox" role="switch" disabled={!unlocked} checked={!!s.zookeepers.enabled[id]} onchange={(e) => toggle(id, e.currentTarget.checked)} />
        <span>
          <strong>{t(`zoo.${id}`)}</strong>
          <small>{unlocked ? t('zoo.buys', { item: t(`zoo.item.${id}`) }) : t('zoo.locked')}</small>
        </span>
      </label>
      {#if id === 'monkey' && unlocked && isUnlocked(s, 'breeds')}
        <label class="breed">
          {t('zoo.breed')}
          <select value={s.zookeepers.breed} onchange={(e) => setBreed(e.currentTarget.value as BreedId)}>
            {#each BREED_IDS as b (b)}<option value={b}>{t(`breed.${b}`)}</option>{/each}
          </select>
        </label>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .intro { color: var(--muted); font-size: 0.85rem; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; }
  li { border: 1px solid var(--line); border-radius: 8px; padding: 0.5rem 0.7rem; display: grid; gap: 0.4rem; }
  li.locked { opacity: 0.55; border-style: dashed; }
  label { display: flex; gap: 0.6rem; align-items: center; min-height: 2.4rem; }
  label > span { display: grid; }
  small { color: var(--muted); }
  input[type='checkbox'] { width: 1.3rem; height: 1.3rem; accent-color: var(--accent); }
  .breed { font-size: 0.85rem; color: var(--muted); }
  select { font: inherit; padding: 0.3rem; border-radius: 6px; border: 1px solid var(--line); background: var(--panel); color: var(--ink); }
</style>
