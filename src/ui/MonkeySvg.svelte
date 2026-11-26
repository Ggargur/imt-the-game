<script lang="ts">
  import { monkeyLook } from '../engine/look';

  interface Props {
    id: number;
    leader?: boolean;
    typing?: boolean;
  }
  let { id, leader = false, typing = true }: Props = $props();
  const look = $derived(monkeyLook(id));
</script>

<svg viewBox="0 0 64 64" class:typing aria-hidden="true">
  <g transform="rotate({look.tilt * 6} 32 30)">
    <!-- ears -->
    <circle cx={16 - (look.earSize - 1) * 6} cy="26" r={7 * look.earSize} fill={look.fur} />
    <circle cx={16 - (look.earSize - 1) * 6} cy="26" r={4 * look.earSize} fill={look.face} />
    <circle cx={48 + (look.earSize - 1) * 6} cy="26" r={7 * look.earSize} fill={look.fur} />
    <circle cx={48 + (look.earSize - 1) * 6} cy="26" r={4 * look.earSize} fill={look.face} />
    <!-- head -->
    <circle cx="32" cy="26" r="16" fill={look.fur} />
    <ellipse cx="32" cy="30" rx="11" ry="10" fill={look.face} />
    <ellipse cx="27" cy="23" rx="4" ry="4.5" fill={look.face} />
    <ellipse cx="37" cy="23" rx="4" ry="4.5" fill={look.face} />
    <circle cx="27" cy="24" r="1.8" fill="#2b2118" />
    <circle cx="37" cy="24" r="1.8" fill="#2b2118" />
    <ellipse cx="32" cy="31" rx="2.5" ry="1.4" fill="#5a3a1e" />
    <path d="M27 35 Q32 38 37 35" stroke="#5a3a1e" stroke-width="1.3" fill="none" stroke-linecap="round" />
    {#if look.accessory === 'hat'}
      <rect x="22" y="4" width="20" height="9" rx="2" fill="#2b2118" />
      <rect x="18" y="11" width="28" height="3" rx="1.5" fill="#2b2118" />
    {:else if look.accessory === 'beret'}
      <ellipse cx="30" cy="11" rx="13" ry="5" fill="#a33a2a" />
      <circle cx="30" cy="6" r="1.5" fill="#a33a2a" />
    {:else if look.accessory === 'glasses'}
      <circle cx="27" cy="24" r="4.2" fill="none" stroke="#2b2118" stroke-width="1.2" />
      <circle cx="37" cy="24" r="4.2" fill="none" stroke="#2b2118" stroke-width="1.2" />
      <line x1="31.2" y1="24" x2="32.8" y2="24" stroke="#2b2118" stroke-width="1.2" />
    {:else if look.accessory === 'flower'}
      <circle cx="44" cy="12" r="3" fill="#f2b5c8" />
      <circle cx="44" cy="12" r="1.2" fill="#f4d58d" />
    {:else if look.accessory === 'quill'}
      <path d="M46 4 Q40 10 42 16" stroke="#efe5d3" stroke-width="2.5" fill="none" stroke-linecap="round" />
    {/if}
  </g>
  <!-- body and typewriter -->
  <ellipse cx="32" cy="48" rx="13" ry="7" fill={look.fur} />
  {#if look.accessory === 'bowtie'}
    <path d="M27 42 L32 44.5 L37 42 L37 47 L32 44.5 L27 47 Z" fill="#a33a2a" />
  {/if}
  <rect x="14" y="50" width="36" height="11" rx="3" fill="#3b3127" />
  <rect x="18" y="52.5" width="28" height="2" rx="1" fill="#7a6a58" />
  <rect x="18" y="56" width="28" height="2" rx="1" fill="#7a6a58" />
  <g class="paws">
    <ellipse cx="23" cy="51" rx="4" ry="2.6" fill={look.face} class="paw left" />
    <ellipse cx="41" cy="51" rx="4" ry="2.6" fill={look.face} class="paw right" />
  </g>
  {#if leader}
    <path d="M24 2 L28 7 L32 1 L36 7 L40 2 L39 10 L25 10 Z" fill="#e0a23a" stroke="#8b5a2b" stroke-width="0.8" />
  {/if}
</svg>

<style>
  svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .typing .paw { animation: tap 0.35s infinite alternate ease-in-out; }
  .typing .paw.right { animation-delay: 0.17s; }
  @keyframes tap { from { transform: translateY(0); } to { transform: translateY(1.6px); } }
  @media (prefers-reduced-motion: reduce) { .typing .paw { animation: none; } }
</style>
