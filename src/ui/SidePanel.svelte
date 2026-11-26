<script lang="ts">
  import { game } from './game.svelte';
  import { t } from './i18n.svelte';
  import Shop from './Shop.svelte';
  import Settings from './Settings.svelte';
  import LetterMastery from './LetterMastery.svelte';
  import FolioTree from './FolioTree.svelte';
  import Vocabulary from './Vocabulary.svelte';
  import Zookeepers from './Zookeepers.svelte';
  import Achievements from './Achievements.svelte';
  import { MORE_TAB, SETTINGS_TAB, phoneTabs, tabIsNew, ui, unlockedTabs, type TabDef } from './tabs.svelte';
  import Icon from './Icon.svelte';

  interface Props {
    /** Phones show the tabs in the bottom bar instead. */
    showTabs?: boolean;
  }
  let { showTabs = true }: Props = $props();

  const tabs = $derived((game.version, unlockedTabs(game.state)));
  const overflow = $derived(phoneTabs(tabs).overflow);
  let tabButtons: HTMLButtonElement[] = $state([]);
  let content: HTMLDivElement;

  /** The tab that owns the keyboard stop: the selected one, or the first when Settings is open. */
  const focusId = $derived(tabs.some((tab) => tab.id === ui.tab) ? ui.tab : tabs[0]?.id);

  function select(tab: TabDef) {
    ui.open(tab);
    content?.scrollTo({ top: 0 });
  }

  // Arrow keys move between tabs (WAI-ARIA tabs pattern, automatic activation).
  function onkeydown(e: KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const target = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = (target + tabs.length) % tabs.length;
    select(tabs[next]);
    tabButtons[next]?.focus();
  }

  const heading = $derived(ui.tab === SETTINGS_TAB ? t('tab.settings') : ui.tab === MORE_TAB ? t('nav.more') : null);
</script>

<div class="panel" class:phone={!showTabs}>
  {#if showTabs}
    <div class="tabs" role="tablist" aria-label={t('nav.label')}>
      {#each tabs as tab, i (tab.id)}
        <button
          bind:this={tabButtons[i]}
          id="tab-{tab.id}"
          role="tab"
          aria-selected={ui.tab === tab.id}
          aria-controls="side-content"
          tabindex={tab.id === focusId ? 0 : -1}
          class:active={ui.tab === tab.id}
          onclick={() => select(tab)}
          onkeydown={(e) => onkeydown(e, i)}
        >
          <Icon name={tab.icon} />
          <span>{t(tab.label)}</span>
          {#if tabIsNew(game.s, tab)}<span class="new" role="img" aria-label={t('common.new')} title={t('common.new')}></span>{/if}
        </button>
      {/each}
    </div>
  {/if}
  <div
    class="content"
    id="side-content"
    bind:this={content}
    role={showTabs && !heading ? 'tabpanel' : 'region'}
    aria-labelledby={showTabs && !heading ? `tab-${ui.tab}` : undefined}
    aria-label={heading ?? undefined}
  >
    {#if heading}
      <div class="heading">
        <h2>{heading}</h2>
        {#if ui.tab === SETTINGS_TAB}
          <button class="close" aria-label={t('common.close')} title={t('common.close')} onclick={() => ui.toggleSettings()}>
            <Icon name="x" size={18} />
          </button>
        {/if}
      </div>
    {/if}
    {#if ui.tab === 'mastery'}
      <LetterMastery />
    {:else if ui.tab === 'vocabulary'}
      <Vocabulary />
    {:else if ui.tab === 'folio'}
      <FolioTree />
    {:else if ui.tab === 'zookeepers'}
      <Zookeepers />
    {:else if ui.tab === 'achievements'}
      <Achievements />
    {:else if ui.tab === SETTINGS_TAB}
      <Settings />
    {:else if ui.tab === MORE_TAB}
      <ul class="more">
        {#each overflow as tab (tab.id)}
          <li>
            <button onclick={() => select(tab)}>
              <Icon name={tab.icon} size={20} />
              <span class="more-label">{t(tab.label)}</span>
              {#if tabIsNew(game.s, tab)}<span class="badge">{t('common.new')}</span>{/if}
              <Icon name="chevron" />
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <Shop />
    {/if}
  </div>
</div>

<style>
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; border-bottom: 1px solid var(--line); flex: none; }
  .tabs button { flex: 0 0 auto; justify-content: center; gap: 6px; border: 1px solid transparent; background: none; padding: 6px 8px; min-height: 36px; color: var(--muted); position: relative; font-size: 14px; white-space: nowrap; }
  .tabs button:hover { color: var(--ink); }
  .tabs button.active { color: var(--ink); background: var(--bg); border-color: var(--line); font-weight: 500; }
  .new { flex: none; align-self: flex-start; margin-top: 2px; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
  .content { padding: 8px 16px 16px; overflow-y: auto; overscroll-behavior: contain; min-height: 0; }
  .phone .content { overflow: visible; }
  .heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0 8px; }
  h2 { margin: 0; font-size: 17px; font-weight: 500; }
  .close { width: 36px; height: 36px; padding: 0; border-color: transparent; background: none; color: var(--muted); }
  .more { list-style: none; margin: 0; padding: 0; display: grid; }
  .more li + li { border-top: 1px solid var(--line); }
  .more button { width: 100%; justify-content: flex-start; gap: 12px; border: none; background: none; padding: 12px 4px; min-height: 52px; font-size: 16px; }
  .more-label { flex: 1; text-align: left; }
  .badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; background: color-mix(in srgb, var(--accent) 20%, transparent); color: var(--ink); }
</style>
