<script lang="ts">
  import { game } from './game.svelte';
  import { t, pct } from './i18n.svelte';
  import Icon from './Icon.svelte';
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
      <span class="icon"><Icon name={got ? 'award' : hidden ? 'help' : 'lock'} /></span>
      <span class="body">
        <span class="name">{hidden ? '???' : t(`ach.${id}.name`)}</span>
        <span class="cond">{hidden ? t('ach.hidden') : t(`ach.${id}.cond`)}</span>
        {#if got}<span class="flavour">{t(`ach.${id}.flavour`)}</span>{/if}
      </span>
    </li>
  {/each}
</ul>

<style>
  .intro { color: var(--muted); font-size: 13px; margin: 8px 0 12px; font-variant-numeric: tabular-nums; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  li { display: grid; grid-template-columns: 16px 1fr; gap: 12px; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; color: var(--muted); }
  li.got { color: var(--ink); background: var(--bg); }
  li.hidden { border-style: dashed; }
  .icon { display: flex; padding-top: 2px; }
  li.got .icon { color: var(--accent); }
  .body { display: grid; gap: 2px; }
  .name { font-weight: 500; }
  li:not(.got) .name { color: var(--ink); opacity: 0.75; }
  .cond { font-size: 13px; color: var(--muted); }
  .flavour { font-size: 14px; font-family: var(--font-text); color: var(--ink); }
</style>
