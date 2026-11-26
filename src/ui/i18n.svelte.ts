import { CATALOGS, detectLanguage, translate } from '../i18n/catalogs';
import { formatNumber, formatPercent } from '../i18n/format';
import type { DecimalSource } from '../engine/decimal';

const SETTINGS_KEY = 'imt-settings';

export interface Settings {
  language: string;
  offlineProgress: boolean;
}

function loadSettings(): Settings {
  let stored: Partial<Settings> = {};
  try {
    stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
  } catch {
    stored = {};
  }
  const language =
    stored.language && CATALOGS[stored.language] ? stored.language : detectLanguage(navigator.languages ?? []);
  return { language, offlineProgress: stored.offlineProgress ?? false };
}

class SettingsStore {
  value = $state<Settings>(loadSettings());

  update(patch: Partial<Settings>) {
    this.value = { ...this.value, ...patch };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.value));
    } catch {
      /* storage unavailable: settings last for this session only */
    }
    document.documentElement.lang = this.value.language;
  }
}

export const settings = new SettingsStore();

export function t(key: string, params?: Record<string, string | number>): string {
  return translate(settings.value.language, key, params);
}

export function fmt(value: DecimalSource): string {
  const language = settings.value.language;
  return formatNumber(value, { locale: language, suffixes: t('num.suffixes').split(',') });
}

export function pct(fraction: number, digits = 1): string {
  return formatPercent(fraction, settings.value.language, digits);
}

/** A small decimal number in the current locale, e.g. 2,30. */
export function dec(value: number, digits = 2): string {
  return new Intl.NumberFormat(settings.value.language, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}
