<script lang="ts">
  import { game } from './game.svelte';
  import { settings, t } from './i18n.svelte';
  import { CATALOGS } from '../i18n/catalogs';
  import { offlineCapHours } from '../engine/folio';
  import Icon from './Icon.svelte';

  let exported = $state('');
  let importText = $state('');
  let message = $state<{ kind: 'ok' | 'error'; text: string } | null>(null);
  let confirmReset = $state(false);

  function doExport() {
    exported = game.exportSave();
    message = null;
    navigator.clipboard?.writeText(exported).then(
      () => (message = { kind: 'ok', text: t('settings.copied') }),
      () => (message = { kind: 'ok', text: t('settings.copyManually') }),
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
  <div class="row">
    <label for="language">{t('settings.language')}</label>
    <select id="language" value={settings.value.language} onchange={(e) => settings.update({ language: e.currentTarget.value })}>
      {#each Object.values(CATALOGS) as catalog (catalog.meta.code)}
        <option value={catalog.meta.code}>{catalog.meta.name}</option>
      {/each}
    </select>
  </div>

  <label class="row">
    <span>
      {t('settings.offline')}
      <small>{t('settings.offlineHint', { hours: offlineCapHours(game.s) })}</small>
    </span>
    <input type="checkbox" role="switch" checked={settings.value.offlineProgress} onchange={(e) => settings.update({ offlineProgress: e.currentTarget.checked })} />
  </label>

  <section aria-labelledby="save-heading">
    <h3 id="save-heading">{t('settings.save')}</h3>
    <button onclick={doExport}><Icon name="scroll" />{t('settings.export')}</button>
    {#if exported}
      <textarea readonly rows="3" aria-label={t('settings.exportLabel')} onfocus={(e) => e.currentTarget.select()}>{exported}</textarea>
    {/if}
    <label class="field" for="import-save">{t('settings.importLabel')}</label>
    <textarea
      id="import-save"
      rows="3"
      placeholder={t('settings.importPlaceholder')}
      aria-describedby={message?.kind === 'error' ? 'save-message' : undefined}
      aria-invalid={message?.kind === 'error'}
      bind:value={importText}
      oninput={() => message?.kind === 'error' && (message = null)}
    ></textarea>
    <button onclick={doImport} disabled={!importText.trim()}>{t('settings.import')}</button>
    {#if message}
      <p id="save-message" class="message {message.kind}" role={message.kind === 'error' ? 'alert' : 'status'}>
        <Icon name={message.kind === 'error' ? 'x' : 'check'} size={14} />{message.text}
      </p>
    {/if}
  </section>

  <section class="danger-zone" aria-labelledby="reset-heading">
    <h3 id="reset-heading">{t('settings.danger')}</h3>
    {#if confirmReset}
      <p>{t('settings.resetConfirm')}</p>
      <div class="buttons">
        <button class="danger" onclick={doReset}>{t('settings.resetYes')}</button>
        <button onclick={() => (confirmReset = false)}>{t('common.cancel')}</button>
      </div>
    {:else}
      <button class="danger" onclick={() => (confirmReset = true)}>{t('settings.reset')}</button>
    {/if}
  </section>
</div>

<style>
  .settings { display: grid; gap: 24px; padding-top: 4px; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .row small { display: block; color: var(--muted); font-size: 13px; line-height: 18px; margin-top: 2px; }
  section { display: grid; gap: 8px; }
  h3 { margin: 0; font-size: 15px; font-weight: 500; }
  .field { font-size: 13px; color: var(--muted); margin-top: 4px; }
  textarea { font-family: ui-monospace, monospace; font-size: 12px; }
  textarea[aria-invalid='true'] { border-color: var(--bad); }
  .message { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13px; }
  .ok { color: var(--good); }
  .error { color: var(--bad); }
  .danger-zone { padding-top: 16px; border-top: 1px solid var(--line); }
  .buttons { display: flex; gap: 8px; flex-wrap: wrap; }
  p { margin: 0; }
  @media (max-width: 760px) { textarea { font-size: 16px; } }
</style>
