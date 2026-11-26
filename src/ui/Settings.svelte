<script lang="ts">
  import { game } from './game.svelte';
  import { settings, t } from './i18n.svelte';
  import { CATALOGS } from '../i18n/catalogs';
  import { offlineCapHours } from '../engine/folio';

  let exported = $state('');
  let importText = $state('');
  let message = $state<{ kind: 'ok' | 'error'; text: string } | null>(null);
  let confirmReset = $state(false);

  function doExport() {
    exported = game.exportSave();
    navigator.clipboard?.writeText(exported).then(
      () => (message = { kind: 'ok', text: t('settings.copied') }),
      () => (message = null),
    );
  }

  function doImport() {
    try {
      game.importSave(importText);
      importText = '';
      message = { kind: 'ok', text: t('settings.imported') };
    } catch {
      message = { kind: 'error', text: t('settings.importError') };
    }
  }

  function doReset() {
    game.reset();
    confirmReset = false;
  }
</script>

<div class="settings">
  <label class="row">
    <span>{t('settings.language')}</span>
    <select value={settings.value.language} onchange={(e) => settings.update({ language: e.currentTarget.value })}>
      {#each Object.values(CATALOGS) as catalog (catalog.meta.code)}
        <option value={catalog.meta.code}>{catalog.meta.name}</option>
      {/each}
    </select>
  </label>

  <label class="row">
    <span>
      {t('settings.offline')}
      <small>{t('settings.offlineHint', { hours: offlineCapHours(game.s) })}</small>
    </span>
    <input type="checkbox" role="switch" checked={settings.value.offlineProgress} onchange={(e) => settings.update({ offlineProgress: e.currentTarget.checked })} />
  </label>

  <section>
    <h3>{t('settings.save')}</h3>
    <button onclick={doExport}>{t('settings.export')}</button>
    {#if exported}
      <textarea readonly rows="3" aria-label={t('settings.exportLabel')} onfocus={(e) => e.currentTarget.select()}>{exported}</textarea>
    {/if}
    <textarea rows="3" placeholder={t('settings.importPlaceholder')} aria-label={t('settings.importPlaceholder')} bind:value={importText}></textarea>
    <button onclick={doImport} disabled={!importText.trim()}>{t('settings.import')}</button>
    {#if message}
      <p class={message.kind} role="status">{message.text}</p>
    {/if}
  </section>

  <section>
    <h3>{t('settings.danger')}</h3>
    {#if confirmReset}
      <p>{t('settings.resetConfirm')}</p>
      <div class="buttons">
        <button class="danger" onclick={doReset}>{t('settings.resetYes')}</button>
        <button onclick={() => (confirmReset = false)}>{t('common.cancel')}</button>
      </div>
    {:else}
      <button onclick={() => (confirmReset = true)}>{t('settings.reset')}</button>
    {/if}
  </section>
</div>

<style>
  .settings { display: grid; gap: 20px; padding-top: 8px; }
  .row small { display: block; color: var(--muted); font-size: 13px; line-height: 18px; margin-top: 2px; }
  input[type='checkbox'] { width: 20px; height: 20px; accent-color: var(--accent); flex: none; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  select { font: inherit; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--line); background: var(--panel); color: var(--ink); }
  section { display: grid; gap: 8px; }
  h3 { margin: 0; font-size: 15px; font-weight: 500; }
  textarea { width: 100%; font-family: ui-monospace, monospace; font-size: 12px; background: var(--bg); color: var(--ink); border: 1px solid var(--line); border-radius: 8px; padding: 8px; resize: vertical; }
  .ok { color: var(--good); margin: 0; font-size: 13px; }
  .error { color: var(--bad); margin: 0; font-size: 13px; }
  .danger { border-color: var(--bad); color: var(--bad); }
  .buttons { display: flex; gap: 8px; }
  p { margin: 0; }
</style>
