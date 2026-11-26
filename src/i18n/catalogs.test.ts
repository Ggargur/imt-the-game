import { describe, expect, it, vi } from 'vitest';
import { CATALOGS, detectLanguage, translate } from './catalogs';

describe('translation catalogs', () => {
  it('PT-BR translates every English key', () => {
    const missing = Object.keys(CATALOGS.en.messages).filter((k) => !(k in CATALOGS['pt-BR'].messages));
    expect(missing).toEqual([]);
  });

  it('detects the browser language, matching regional variants', () => {
    expect(detectLanguage(['pt-PT', 'en'])).toBe('pt-BR');
    expect(detectLanguage(['de-DE'])).toBe('en');
  });

  it('falls back to English for a missing key and warns in development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    CATALOGS.en.messages['test.only'] = 'Hello {name}';
    expect(translate('pt-BR', 'test.only', { name: 'Will' })).toBe('Hello Will');
    expect(warn).toHaveBeenCalledOnce();
    delete CATALOGS.en.messages['test.only'];
  });
});

describe('game data is translated', () => {
  it('every Achievement has a name, condition and flavour text', async () => {
    const { ACHIEVEMENT_IDS } = await import('../engine/achievements');
    const missing = ACHIEVEMENT_IDS.flatMap((id) =>
      ['name', 'cond', 'flavour'].map((f) => `ach.${id}.${f}`).filter((k) => !(k in CATALOGS.en.messages)),
    );
    expect(missing).toEqual([]);
  });
});
