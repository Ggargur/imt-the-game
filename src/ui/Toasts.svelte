<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt, pct } from './i18n.svelte';
  import { WORKS } from '../engine/works';
  import type { GameEvent } from '../engine/events';

  function describe(event: GameEvent): string {
    switch (event.type) {
      case 'milestone': {
        const work = WORKS[event.workId];
        const m = work.milestones.find((x) => x.id === event.milestoneId)!;
        return t('toast.milestone', { percent: pct(m.fraction, 0), work: work.title, bananas: fmt(m.reward.bananas) });
      }
      case 'unlock':
        return t('toast.unlock', { system: t(`system.${event.system}`) });
      case 'eventOutcome':
        if (event.bananas !== undefined) return t(`toast.event.${event.defId}.${event.outcome}`, { bananas: fmt(event.bananas) });
        return t(`toast.event.${event.defId}.${event.outcome}`, { multiplier: event.multiplier ?? 1, seconds: event.duration ?? 0 });
      case 'achievement':
        return t('toast.achievement', { name: t(`ach.${event.id}.name`) });
      default:
        return describeExtra(event);
    }
  }

  /** Later systems register their own notification text through `toastText`. */
  function describeExtra(event: GameEvent): string {
    return t(`toast.${event.type}`, event as unknown as Record<string, string>);
  }
</script>

<div class="toasts" role="status" aria-live="polite">
  {#each game.toasts as toast (toast.id)}
    <button class="toast {toast.event.type}" onclick={() => game.dismiss(toast.id)}>{describe(toast.event)}</button>
  {/each}
</div>

<style>
  .toasts { position: fixed; right: max(1rem, env(safe-area-inset-right)); top: max(1rem, env(safe-area-inset-top)); display: grid; gap: 0.5rem; z-index: 50; max-width: min(360px, calc(100vw - 2rem)); }
  .toast { text-align: left; background: var(--panel); border: 1px solid var(--accent); border-left-width: 4px; box-shadow: 0 6px 20px rgb(0 0 0 / 0.15); padding: 0.6rem 0.8rem; animation: in 0.25s ease-out; }
  @keyframes in { from { transform: translateY(-8px); opacity: 0; } }
</style>
