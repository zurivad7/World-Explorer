import { describe, expect, it } from 'vitest';
import { countries } from '@/data';
import { localizedCurrency, localizedLanguage, localizedVocabMaps } from '@/i18n/vocab';

describe('language & currency vocabulary (Dutch)', () => {
  const active = countries.filter((c) => c.active);
  const languages = [...new Set(active.flatMap((c) => c.languages))];
  const currencies = [...new Set(active.map((c) => c.currency?.name).filter(Boolean))] as string[];
  const maps = localizedVocabMaps('nl')!;

  it('has a Dutch entry for every language and currency in the dataset', () => {
    expect(languages.filter((l) => !(l in maps.languages))).toEqual([]);
    expect(currencies.filter((c) => !(c in maps.currencies))).toEqual([]);
  });

  it('has no empty Dutch values and no stray keys', () => {
    expect(Object.entries(maps.languages).filter(([, v]) => v.trim() === '')).toEqual([]);
    expect(Object.entries(maps.currencies).filter(([, v]) => v.trim() === '')).toEqual([]);
    const langSet = new Set(languages);
    const curSet = new Set(currencies);
    expect(Object.keys(maps.languages).filter((k) => !langSet.has(k))).toEqual([]);
    expect(Object.keys(maps.currencies).filter((k) => !curSet.has(k))).toEqual([]);
  });

  it('falls back to English identically for the English locale', () => {
    for (const l of languages) expect(localizedLanguage(l, 'en')).toBe(l);
    for (const c of currencies) expect(localizedCurrency(c, 'en')).toBe(c);
  });

  it('translates known names', () => {
    expect(localizedLanguage('English', 'nl')).toBe('Engels');
    expect(localizedLanguage('French', 'nl')).toBe('Frans');
    expect(localizedCurrency('Euro', 'nl')).toBe('euro');
    expect(localizedCurrency('United States dollar', 'nl')).toBe('Amerikaanse dollar');
    expect(localizedLanguage('German', 'nl-BE')).toBe('Duits');
  });
});
