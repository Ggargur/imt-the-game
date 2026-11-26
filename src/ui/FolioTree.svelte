<script lang="ts">
  import { game } from './game.svelte';
  import { t, fmt } from './i18n.svelte';
  import PriceButton from './PriceButton.svelte';
  import Icon from './Icon.svelte';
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
          <li class="node {st}" style:margin-left="{depth(n) * 12}px">
            {#if n.requires.length}
              <span class="link" aria-hidden="true">↳</span>
            {/if}
            <div class="body">
              <span class="name">{t(`folio.node.${n.id}`)}</span>
              <span class="desc">{t(`folio.effect.${n.effect.kind}`, params(n))}</span>
              {#if n.requires.length && st === 'locked'}
                <span class="req"><Icon name="lock" size={12} />{t('folio.requires', { names: n.requires.map((r) => t(`folio.node.${r}`)).join(', ') })}</span>
              {/if}
            </div>
            {#if st === 'owned'}
              <span class="have"><Icon name="check" />{t('folio.owned')}</span>
            {:else}
              {@const check = canBuyNode(s, n.id)}
              <PriceButton
                price={n.cost}
                kind="folio"
                ok={check.ok}
                item={t(`folio.node.${n.id}`)}
                reason={check.ok ? undefined : t(`folio.reason.${check.reason}`)}
                onclick={() => purchase(n.id)}
              />
            {/if}
          </li>
        {/each}
      </ol>
    </section>
  {/each}
</div>

<style>
  .intro { color: var(--muted); font-size: 13px; line-height: 20px; margin: 8px 0 16px; }
  .tree { display: grid; gap: 20px; }
  h3 { margin: 0 0 8px; font-size: 13px; font-weight: 500; color: var(--muted); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .node { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; padding: 8px 8px 8px 12px; border: 1px solid var(--line); border-radius: 8px; }
  .node:not(:has(.link)) { grid-template-columns: 1fr auto; }
  .node.owned { background: var(--bg); }
  .node.locked { border-style: dashed; background: transparent; }
  .node.locked .name { color: var(--muted); }
  .node.available { border-color: var(--line-strong); }
  .link { color: var(--muted); }
  .name { font-weight: 500; }
  .body { display: grid; gap: 2px; }
  .desc, .req { font-size: 13px; line-height: 18px; color: var(--muted); }
  .req { display: inline-flex; align-items: center; gap: 4px; }
  .have { display: inline-flex; align-items: center; justify-content: center; gap: 4px; color: var(--good); font-size: 13px; white-space: nowrap; min-width: 96px; }
</style>
