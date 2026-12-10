import type { TFunction } from 'i18next';
import { getCountryById } from '@/data';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';
import { localizedCurrency, localizedLanguage } from '@/i18n/vocab';

/**
 * Resolve prefixed template variables for the quiz content templates (prompts,
 * explanations and statement options). Keys are prefixed by how each value resolves:
 * `c_` a country id → localized name, `p_` a country id → localized capital, `k_` a
 * continent → localized continent, `r_` a region → localized region, `l_` a
 * comma-separated list of country ids → localized names joined, `o_` a flag orientation
 * → localized word, `cl_` a comma-separated list of colour tokens → localized colours
 * joined, and an unprefixed key → a literal string. The returned object is keyed by the
 * placeholder name (the key without its prefix).
 */
export function resolveVars(
  vars: Record<string, string> | undefined,
  t: TFunction,
  lang: string
): Record<string, string> {
  const name = (id: string): string => {
    const c = getCountryById(id);
    return c ? localizedCountryName(c, lang) : id;
  };
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(vars ?? {})) {
    if (key.startsWith('c_')) {
      out[key.slice(2)] = name(value);
    } else if (key.startsWith('p_')) {
      const c = getCountryById(value);
      out[key.slice(2)] = c ? localizedCapitalName(c, lang) : value;
    } else if (key.startsWith('k_')) {
      out[key.slice(2)] = t(`geo.continents.${value}`, value);
    } else if (key.startsWith('r_')) {
      out[key.slice(2)] = t(`geo.regions.${value}`, value);
    } else if (key.startsWith('l_')) {
      out[key.slice(2)] = value
        .split(',')
        .map((id) => name(id))
        .join(', ');
    } else if (key.startsWith('o_')) {
      out[key.slice(2)] = t(`quizgen.orientation.${value}`, value);
    } else if (key.startsWith('cl_')) {
      out[key.slice(3)] = value
        .split(',')
        .map((colour) => t(`quizgen.colour.${colour}`, colour))
        .join(', ');
    } else if (key.startsWith('lngl_')) {
      out[key.slice(5)] = value
        .split(',')
        .map((l) => localizedLanguage(l, lang))
        .join(', ');
    } else if (key.startsWith('lng_')) {
      out[key.slice(4)] = localizedLanguage(value, lang);
    } else if (key.startsWith('cur_')) {
      out[key.slice(4)] = localizedCurrency(value, lang);
    } else {
      out[key] = value;
    }
  }
  return out;
}
