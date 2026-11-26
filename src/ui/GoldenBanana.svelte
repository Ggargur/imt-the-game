<script lang="ts">
  import { game } from './game.svelte';
  import { t, dec } from './i18n.svelte';
  import { clickEvent } from '../engine/randomEvents';
  import { markSeen } from '../engine/unlocks';

  const active = $derived(game.s.randomEvents.active);
  const buffs = $derived(game.s.randomEvents.buffs);

  function click() {
    const events = clickEvent(game.state);
    markSeen(game.state, 'golden');
    game.emit(events);
    game.changed();
  }
</script>

{#if active}
  <button
    class="golden"
    style:left="{active.x * 100}%"
    style:top="{active.y * 100}%"
    onclick={click}
    aria-label={t('golden.label')}
  >
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#fff3b0" />
          <stop offset="0.5" stop-color="#f2c230" />
          <stop offset="1" stop-color="#b8860b" />
        </linearGradient>
      </defs>
      <path d="M12 44 C 22 56, 46 54, 56 30 C 58 24, 56 18, 52 16 C 50 30, 38 42, 14 38 C 10 38, 9 42, 12 44 Z" fill="url(#gold)" stroke="#8b6508" stroke-width="2" />
      <path d="M52 16 L 55 9" stroke="#5a3a1e" stroke-width="3" stroke-linecap="round" />
    </svg>
  </button>
{/if}

{#if buffs.length}
  <div class="buffs" aria-live="polite">
    {#each buffs as buff (buff.source)}
      <span class="buff">✨ ×{buff.multiplier} · {t('golden.remaining', { seconds: dec(Math.max(0, buff.expiresAt - game.s.time), 0) })}</span>
    {/each}
  </div>
{/if}

<style>
  .golden { position: fixed; z-index: 40; width: 72px; height: 72px; padding: 4px; border: none; background: radial-gradient(circle, rgb(255 230 120 / 0.55), transparent 70%); border-radius: 50%; transform: translate(-50%, -50%); animation: bob 1.6s ease-in-out infinite, appear 0.4s ease-out; }
  .golden svg { width: 100%; height: 100%; filter: drop-shadow(0 3px 6px rgb(0 0 0 / 0.3)); }
  @keyframes bob { 50% { transform: translate(-50%, -58%) rotate(-6deg); } }
  @keyframes appear { from { transform: translate(-50%, -50%) scale(0.2); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .golden { animation: none; } }
  .buffs { display: flex; gap: 0.4rem; flex-wrap: wrap; }
  .buff { background: color-mix(in srgb, #f2c230 30%, var(--panel)); border: 1px solid #b8860b; border-radius: 999px; padding: 0.15rem 0.6rem; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
</style>
