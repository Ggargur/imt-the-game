export interface Catalog {
  meta: { code: string; name: string };
  messages: Record<string, string>;
}

/** Every file in ./locales is a language: adding a catalog there is all a new language needs. */
const modules = import.meta.glob<{ meta: Catalog['meta']; default: Record<string, string> }>(
  './locales/*.ts',
  { eager: true },
);

export const CATALOGS: Record<string, Catalog> = Object.fromEntries(
  Object.values(modules).map((m) => [m.meta.code, { meta: m.meta, messages: m.default }]),
);

export const DEFAULT_LANGUAGE = 'en';

/** Picks the best catalog for the browser's preferred languages. */
export function detectLanguage(preferred: readonly string[]): string {
  for (const lang of preferred) {
    if (CATALOGS[lang]) return lang;
    const base = lang.split('-')[0];
    const match = Object.keys(CATALOGS).find((code) => code === base || code.startsWith(base + '-'));
    if (match) return match;
  }
  return DEFAULT_LANGUAGE;
}

const warned = new Set<string>();

export function translate(language: string, key: string, params?: Record<string, string | number>): string {
  let message = CATALOGS[language]?.messages[key];
  if (message === undefined) {
    if (import.meta.env.DEV && !warned.has(`${language}:${key}`)) {
      warned.add(`${language}:${key}`);
      console.warn(`[i18n] missing "${key}" in ${language}, falling back to English`);
    }
    message = CATALOGS[DEFAULT_LANGUAGE].messages[key] ?? key;
  }
  if (params) message = message.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`));
  return message;
}
