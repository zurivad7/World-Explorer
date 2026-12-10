import { describe, expect, it } from 'vitest';
import { countries } from '@/data';
import {
  localizedDemonym,
  localizedExtraMaps,
  localizedFact,
  localizedRiver,
} from '@/i18n/countryExtras';

describe('country-detail extras (Dutch): demonyms, rivers, facts', () => {
  const active = countries.filter((c) => c.active);
  const demonymIds = active.filter((c) => c.demonym).map((c) => c.id);
  const rivers = [...new Set(active.map((c) => c.notableRiver).filter(Boolean))] as string[];
  const facts = active.flatMap((c) => c.facts.map((f) => f.text));
  const maps = localizedExtraMaps('nl')!;

  it('has a Dutch entry for every demonym, river and fact', () => {
    expect(demonymIds.filter((id) => !(id in maps.demonyms))).toEqual([]);
    expect(rivers.filter((r) => !(r in maps.rivers))).toEqual([]);
    expect(facts.filter((f) => !(f in maps.facts))).toEqual([]);
  });

  it('has no empty Dutch values', () => {
    for (const m of [maps.demonyms, maps.rivers, maps.facts]) {
      expect(Object.entries(m).filter(([, v]) => v.trim() === '')).toEqual([]);
    }
  });

  it('falls back to English for the English locale', () => {
    for (const c of active) {
      if (c.demonym) expect(localizedDemonym(c.id, c.demonym, 'en')).toBe(c.demonym);
      if (c.notableRiver) expect(localizedRiver(c.notableRiver, 'en')).toBe(c.notableRiver);
      for (const f of c.facts) expect(localizedFact(f.text, 'en')).toBe(f.text);
    }
  });

  it('translates known values', () => {
    expect(localizedDemonym('de', 'German', 'nl')).toBe('Duitsers');
    expect(localizedRiver('Rhine', 'nl')).toBe('Rijn');
    expect(localizedRiver('Nile', 'nl')).toBe('Nijl');
    expect(localizedFact('Japan is made up of thousands of islands.', 'nl')).toBe(
      'Japan bestaat uit duizenden eilanden.'
    );
  });
});
