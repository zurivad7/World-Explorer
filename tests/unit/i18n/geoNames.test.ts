import { describe, expect, it } from 'vitest';
import { countries } from '@/data';
import {
  hasLocalizedNames,
  localizedCapitalName,
  localizedCountryName,
  localizedNameMaps,
} from '@/i18n/geoNames';

describe('localized geo names (Dutch)', () => {
  const active = countries.filter((c) => c.active);
  const maps = localizedNameMaps('nl')!;

  it('has a Dutch entry for every active country name and capital', () => {
    const missingName = active.filter((c) => !(c.id in maps.countries)).map((c) => c.id);
    const missingCapital = active.filter((c) => !(c.id in maps.capitals)).map((c) => c.id);
    expect(missingName).toEqual([]);
    expect(missingCapital).toEqual([]);
  });

  it('has no empty Dutch values', () => {
    const emptyNames = Object.entries(maps.countries)
      .filter(([, v]) => v.trim() === '')
      .map(([k]) => k);
    const emptyCapitals = Object.entries(maps.capitals)
      .filter(([, v]) => v.trim() === '')
      .map(([k]) => k);
    expect(emptyNames).toEqual([]);
    expect(emptyCapitals).toEqual([]);
  });

  it('has no entries for ids that are not real countries', () => {
    const ids = new Set(countries.map((c) => c.id));
    expect(Object.keys(maps.countries).filter((id) => !ids.has(id))).toEqual([]);
    expect(Object.keys(maps.capitals).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('translates known names and capitals', () => {
    expect(localizedCountryName({ id: 'de', name: 'Germany' }, 'nl')).toBe('Duitsland');
    expect(localizedCountryName({ id: 'es', name: 'Spain' }, 'nl')).toBe('Spanje');
    expect(localizedCapitalName({ id: 'fr', capital: 'Paris' }, 'nl')).toBe('Parijs');
    expect(localizedCapitalName({ id: 'cn', capital: 'Beijing' }, 'nl')).toBe('Peking');
  });

  it('falls back to English for an unknown language', () => {
    expect(localizedCountryName({ id: 'de', name: 'Germany' }, 'en')).toBe('Germany');
    expect(localizedCountryName({ id: 'de', name: 'Germany' }, 'fr')).toBe('Germany');
    expect(localizedCapitalName({ id: 'fr', capital: 'Paris' }, 'en')).toBe('Paris');
  });

  it('resolves the base language from a regional code', () => {
    expect(localizedCountryName({ id: 'de', name: 'Germany' }, 'nl-BE')).toBe('Duitsland');
  });

  it('reports which languages have localized names', () => {
    expect(hasLocalizedNames('nl')).toBe(true);
    expect(hasLocalizedNames('en')).toBe(false);
    expect(hasLocalizedNames('fr')).toBe(false);
  });
});
