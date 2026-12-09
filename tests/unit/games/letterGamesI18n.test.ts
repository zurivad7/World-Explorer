import { describe, expect, it } from 'vitest';
import type { Country } from '@/types';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';
import {
  buildResolver,
  countriesForLetter,
  judgeGuess,
  matchesRule,
} from '@/features/games/speedrun/countryLetters';
import {
  buildCapitalResolver,
  capitalFirstLetter,
  capitalsForLetter,
  judgeCapitalGuess,
} from '@/features/games/speedrun/capitalLetters';
import {
  countriesForLength,
  countryLetterCount,
} from '@/features/games/speedrun/letterCount';

const nlName = (c: Country) => localizedCountryName(c, 'nl');
const nlCapital = (c: Country) => localizedCapitalName(c, 'nl');

describe('letter games follow the active-language names', () => {
  it('Country Letters: Germany (Duitsland) matches D, not G, in Dutch', () => {
    const de = { id: 'de', name: 'Germany' } as Country;
    expect(matchesRule(de, 'd', 'starts', nlName)).toBe(true);
    expect(matchesRule(de, 'g', 'starts', nlName)).toBe(false);
    // The Dutch answer set for "D" includes Germany; the English set does not.
    const dutchD = countriesForLetter('d', 'starts', undefined, nlName).map((c) => c.id);
    const englishD = countriesForLetter('d', 'starts').map((c) => c.id);
    expect(dutchD).toContain('de');
    expect(englishD).not.toContain('de');
  });

  it('Country Letters resolver accepts the Dutch name and the English name', () => {
    const resolver = buildResolver(undefined, nlName);
    expect(resolver.resolve('Duitsland')?.id).toBe('de');
    expect(resolver.resolve('Germany')?.id).toBe('de');
    // A Dutch guess for the D round is judged correct.
    expect(judgeGuess('Duitsland', 'd', 'starts', new Set(), resolver, nlName).status).toBe(
      'correct'
    );
  });

  it('Letter Count: Spain (Spanje, 6) counts for 6 in Dutch, not 5', () => {
    const es = { id: 'es', name: 'Spain' } as Country;
    expect(countryLetterCount(es, nlName)).toBe(6); // "Spanje"
    expect(countryLetterCount(es)).toBe(5); // "Spain"
    const six = countriesForLength(6, undefined, nlName).map((c) => c.id);
    expect(six).toContain('es');
  });

  it('Capital Letters: Beijing→Peking moves China from B to P in Dutch', () => {
    const cn = { id: 'cn', capital: 'Beijing' } as Country;
    expect(capitalFirstLetter(cn, nlCapital)).toBe('p'); // "Peking"
    expect(capitalFirstLetter(cn)).toBe('b');
    const pDutch = capitalsForLetter('p', undefined, nlCapital).map((c) => c.id);
    expect(pDutch).toContain('cn');
    const resolver = buildCapitalResolver(undefined, nlCapital);
    expect(judgeCapitalGuess('Peking', 'p', new Set(), resolver, nlCapital).status).toBe('correct');
  });
});
