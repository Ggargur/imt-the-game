<script lang="ts">
  /** The currency marks: a flat banana and a folio leaf, drawn in the current text color. */
  interface Props {
    kind?: 'banana' | 'folio';
  }
  let { kind = 'banana' }: Props = $props();
</script>

{#if kind === 'banana'}
  <svg class="coin" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M1.4 12.2C5.4 16.2 14 13 13 3.6 10.8 8.2 6 10.2 1.9 10.9c-.8.1-1 .9-.5 1.3zm10.6-8.4.5-3 1.5.2-.3 3z" />
  </svg>
{:else}
  <svg class="coin" viewBox="0 0 16 16" aria-hidden="true">
    <path fill-rule="evenodd" d="M3.5 1.5h6l3 3v10h-9zm2 6h5v1h-5zm0 2.5h5v1h-5zm0 2.5h3v1h-3zM9 2v3h3z" />
  </svg>
{/if}

<style>
  .coin { width: 1.1em; height: 1.1em; fill: currentColor; flex: none; vertical-align: -0.12em; }
</style>
