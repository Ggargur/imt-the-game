<script lang="ts">
  import { game } from './game.svelte';
  import { t, pct } from './i18n.svelte';
  import { ACHIEVEMENT_IDS, ACHIEVEMENTS, achievementMultiplier } from '../engine/achievements';

  const s = $derived(game.s);
  const earned = $derived(ACHIEVEMENT_IDS.filter((id) => s.achievements[id]).length);
</script>

<p class="intro">
  {t('ach.summary', { earned, total: ACHIEVEMENT_IDS.length, bonus: pct(achievementMultiplier(s) - 1, 0) })}
</p>
<ul>
  {#each ACHIEVEMENT_IDS as id (id)}
    {@const got = !!s.achievements[id]}
    {@const hidden = ACHIEVEMENTS[id].hidden && !got}
    <li class:got class:hidden>
      <span class="icon" aria-hidden="true">{got ? '🏆' : hidden ? '❔' : '🔒'}</span>
      <span class="body">
        <strong>{hidden ? '???' : t(`ach.${id}.name`)}</strong>
        <span class="cond">{hidden ? t('ach.hidden') : t(`ach.${id}.cond`)}</span>
        {#if got}<em>{t(`ach.${id}.flavour`)}</em>{/if}
      </span>
    </li>
  {/each}
</ul>

<style>
  .intro { color: var(--muted); font-size: 0.85rem; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; }
  li { display: grid; grid-template-columns: 1.6rem 1fr; gap: 0.4rem; padding: 0.45rem 0.6rem; border: 1px solid var(--line); border-radius: 8px; opacity: 0.7; }
  li.got { opacity: 1; border-color: var(--accent); background: color-mix(in srgb, var(--accent) 8%, transparent); }
  li.hidden { border-style: dashed; }
  .icon { font-size: 1.1rem; }
  .body { display: grid; gap: 0.1rem; }
  .cond { font-size: 0.8rem; color: var(--muted); }
  em { font-size: 0.8rem; font-family: var(--font-text); }
</style>
