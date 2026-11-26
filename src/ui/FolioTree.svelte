<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import { buyNode, canBuyNode, FOLIO_BRANCHES, FOLIO_NODES, type FolioNode } from '../engine/folio';

  const s = $derived(game.s);

  function depth(node: FolioNode): number {
    return node.requires.length ? 1 + Math.max(...node.requires.map((r) => depth(FOLIO_NODES[r]))) : 0;
  }

  const branches = $derived(
    FOLIO_BRANCHES.map((branch) => ({
      branch,
      nodes: Object.values(FOLIO_NODES)
        .filter((n) => n.branch === branch)
        .sort((a, b) => depth(a) - depth(b)),
    })),
  );

  function status(id: string): 'owned' | 'available' | 'locked' {
    if (s.folio[id]) return 'owned';
    const check = canBuyNode(s, id);
    return check.ok || check.reason === 'unaffordable' ? 'available' : 'locked';
  }

  function purchase(id: string) {
    if (buyNode(game.state, id)) {
      game.changed();
      game.save();
    }
  }

  const params = (n: FolioNode) => ({ amount: n.effect.amount ?? 0, factor: n.effect.factor ?? 1, pct: Math.round((1 - (n.effect.factor ?? 1)) * 100) });
</script>

<p class="intro">{t('folio.intro', { folios: fmt(s.currencies.folios) })}</p>
<div class="tree">
  {#each branches as { branch, nodes } (branch)}
    <section class="branch">
      <h3>{t(`folio.branch.${branch}`)}</h3>
      <ol>
        {#each nodes as n (n.id)}
          {@const st = status(n.id)}
          <li class="node {st}" style:margin-left="{depth(n) * 0.6}rem">
            {#if n.requires.length}
              <span class="link" aria-hidden="true">↳</span>
            {/if}
            <div class="body">
              <strong>{t(`folio.node.${n.id}`)}</strong>
              <span class="desc">{t(`folio.effect.${n.effect.kind}`, params(n))}</span>
              {#if n.requires.length && st === 'locked'}
                <span class="req">{t('folio.requires', { names: n.requires.map((r) => t(`folio.node.${r}`)).join(', ') })}</span>
              {/if}
            </div>
            {#if st === 'owned'}
              <span class="owned">✓ {t('folio.owned')}</span>
            {:else}
              <button class:primary={canBuyNode(s, n.id).ok} disabled={!canBuyNode(s, n.id).ok} onclick={() => purchase(n.id)}>
                📜 {n.cost}
              </button>
            {/if}
          </li>
        {/each}
      </ol>
    </section>
  {/each}
</div>

<style>
  .intro { color: var(--muted); font-size: 0.85rem; }
  .tree { display: grid; gap: 0.8rem; }
  h3 { margin: 0 0 0.3rem; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; }
  .node { display: grid; grid-template-columns: auto 1fr auto; gap: 0.4rem; align-items: center; padding: 0.45rem 0.55rem; border: 1px solid var(--line); border-radius: 8px; }
  .node:not(:has(.link)) { grid-template-columns: 1fr auto; }
  .node.owned { border-color: var(--good); background: color-mix(in srgb, var(--good) 8%, transparent); }
  .node.locked { opacity: 0.6; border-style: dashed; }
  .link { color: var(--muted); }
  .body { display: grid; gap: 0.1rem; }
  .desc, .req { font-size: 0.8rem; color: var(--muted); }
  .req { font-style: italic; }
  .owned { color: var(--good); font-size: 0.85rem; white-space: nowrap; }
</style>
