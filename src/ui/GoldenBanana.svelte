<script lang="ts">
  import { game } from './game.svelte';
  import { t, dec } from './i18n.svelte';
  import { clickEvent } from '../engine/randomEvents';
  import { markSeen } from '../engine/unlocks';
  import Coin from './Coin.svelte';
  import Icon from './Icon.svelte';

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
      <span class="buff"><span class="mark"><Coin /></span>×{buff.multiplier} <span class="left"><Icon name="timer" size={14} />{t('golden.remaining', { seconds: dec(Math.max(0, buff.expiresAt - game.s.time), 0) })}</span></span>
    {/each}
  </div>
{/if}

<style>
  .golden { position: fixed; z-index: var(--z-golden); width: 72px; height: 72px; padding: 4px; border: none; background: radial-gradient(circle, rgb(255 230 120 / 0.55), transparent 70%); border-radius: 50%; transform: translate(-50%, -50%); animation: bob 1.6s ease-in-out infinite, appear 400ms var(--ease); }
  .golden:hover:not(:disabled) { background: radial-gradient(circle, rgb(255 230 120 / 0.7), transparent 70%); }
  .golden svg { width: 100%; height: 100%; filter: drop-shadow(0 3px 6px rgb(0 0 0 / 0.3)); }
  @keyframes bob { 50% { transform: translate(-50%, -58%) rotate(-6deg); } }
  @keyframes appear { from { transform: translate(-50%, -50%) scale(0.2); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .golden { animation: none; } }
  .buffs { display: flex; gap: 8px; flex-wrap: wrap; }
  .buff { display: inline-flex; align-items: center; gap: 6px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 4px 10px; font-size: 13px; font-variant-numeric: tabular-nums; }
  .mark { display: inline-flex; color: var(--accent); }
  .left { display: inline-flex; align-items: center; gap: 4px; color: var(--muted); }
</style>
