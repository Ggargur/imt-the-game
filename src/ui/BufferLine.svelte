<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './game.svelte';
  import { WORKS } from '../engine/works';

  interface Props {
    monkeyId: number;
    /** How many characters of the Buffer to show before the cursor. */
    width?: number;
  }
  let { monkeyId, width = 60 }: Props = $props();

  /** Characters per second the animation replays at; faster typing is summarized. */
  const REPLAY_CPS = 40;
  const MAX_LAG = 30;

  let shown = $state(0);
  let missFlash = $state(false);
  let lastId = -1;

  onMount(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const monkey = game.state.monkeys.find((m) => m.id === monkeyId);
      const actual = monkey?.position ?? 0;
      if (monkeyId !== lastId) {
        lastId = monkeyId;
        shown = actual;
      } else if (actual < shown) {
        // A Miss: the engine already reset this Monkey, so the replay jumps back.
        shown = actual;
        missFlash = true;
        setTimeout(() => (missFlash = false), 250);
      } else if (actual > shown) {
        shown = Math.max(actual - MAX_LAG, Math.min(actual, shown + REPLAY_CPS * dt));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });

  const text = $derived(WORKS[game.s.workId].text);
  const end = $derived(Math.floor(shown));
  const start = $derived(Math.max(0, end - width));
</script>

<span class="buffer" class:miss={missFlash}>{#if start > 0}<span class="ellipsis">…</span>{/if}{text.slice(start, end)}<span class="cursor" aria-hidden="true"></span></span>

<style>
  .buffer { font-family: var(--font-text); white-space: pre-wrap; overflow-wrap: anywhere; }
  .ellipsis { color: var(--muted); }
  .cursor { display: inline-block; width: 0.5em; height: 1.05em; vertical-align: -0.15em; background: var(--accent); margin-left: 1px; animation: blink 1s steps(1) infinite; }
  .miss .cursor { background: var(--bad); }
  .miss { color: var(--bad); transition: color 0.1s; }
  @keyframes blink { 50% { opacity: 0.2; } }
</style>
