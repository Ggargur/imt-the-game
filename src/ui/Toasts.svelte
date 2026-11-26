<script lang="ts">
  import { game, type Toast } from './game.svelte';
  import { t, fmt, pct } from './i18n.svelte';
  import { WORKS } from '../engine/works';
  import type { GameEvent } from '../engine/events';
  import Icon, { type IconName } from './Icon.svelte';
  import Coin from './Coin.svelte';

  interface Props {
    /** Phones stack toasts above the bottom bar. */
    narrow?: boolean;
  }
  let { narrow = false }: Props = $props();

  function describe(toast: Toast): string {
    const event = toast.event;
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
      case 'knownWord': {
        const words = toast.words ?? [event.word];
        return words.length > 1
          ? t('toast.knownWords', { words: words.map((w) => `“${w}”`).join(', ') })
          : t('toast.knownWord', { word: words[0] });
      }
      default:
        return describeExtra(event);
    }
  }

  /** Later systems register their own notification text through `toastText`. */
  function describeExtra(event: GameEvent): string {
    return t(`toast.${event.type}`, event as unknown as Record<string, string>);
  }

  const ICONS: Partial<Record<GameEvent['type'], IconName>> = {
    milestone: 'flag',
    unlock: 'unlock',
    achievement: 'award',
    publish: 'printer',
    knownWord: 'book',
  };
</script>

<section class="toasts" class:narrow aria-label={t('toast.region')}>
  <ol role="status" aria-live="polite">
    {#each game.toasts as toast (toast.id)}
      <li
        class="toast {toast.event.type}"
        onpointerenter={() => game.holdToast(toast.id, true)}
        onpointerleave={() => game.holdToast(toast.id, false)}
        onfocusin={() => game.holdToast(toast.id, true)}
        onfocusout={() => game.holdToast(toast.id, false)}
      >
        <span class="icon" aria-hidden="true">
          {#if toast.event.type === 'eventOutcome'}<Coin />{:else}<Icon name={ICONS[toast.event.type] ?? 'check'} />{/if}
        </span>
        <span class="text">{describe(toast)}</span>
        <button class="dismiss" aria-label={t('common.close')} onclick={() => game.dismiss(toast.id)}><Icon name="x" size={14} /></button>
      </li>
    {/each}
  </ol>
</section>

<style>
  .toasts {
    position: fixed; z-index: var(--z-toast); pointer-events: none;
    right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom));
    width: min(360px, calc(100vw - 32px));
  }
  .toasts.narrow { left: 12px; right: 12px; width: auto; bottom: calc(72px + env(safe-area-inset-bottom)); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .toast {
    pointer-events: auto; display: grid; grid-template-columns: 16px 1fr auto; gap: 10px; align-items: start;
    background: var(--panel); border: 1px solid var(--line-strong); border-radius: 10px; box-shadow: var(--shadow);
    padding: 10px 6px 10px 14px; font-size: 14px; line-height: 20px; font-variant-numeric: tabular-nums;
    animation: in 260ms var(--ease);
  }
  .icon { display: flex; padding-top: 2px; color: var(--muted); }
  .milestone .icon, .achievement .icon, .eventOutcome .icon, .unlock .icon, .publish .icon { color: var(--accent); }
  .text { min-width: 0; overflow-wrap: anywhere; }
  .dismiss { width: 28px; height: 28px; min-height: 28px; padding: 0; margin: -4px 0; border: none; background: none; color: var(--muted); }
  .dismiss:hover { color: var(--ink); }
  @keyframes in { from { transform: translateY(8px); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
</style>
