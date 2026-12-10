import type { TFunction } from 'i18next';
import type { Question } from '@/types';
import { getCountryById } from '@/data';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';

/**
 * Render a question's explanation in the active language (mirrors `renderPrompt`).
 *
 * Questions carry a stable `explanationId` (template key) plus `explanationVars` whose
 * keys are prefixed by how each value is resolved: `c_` a country id → localized name,
 * `p_` a country id → localized capital, `k_` a continent → localized continent, `l_` a
 * comma-separated list of country ids → localized names joined, `o_` a flag orientation →
 * localized word, and an unprefixed key → a literal (a dialing code, currency/language
 * name, …). The baked English `explanation` is the fallback (no `explanationId`, e.g. Find
 * the Lie / In Common, or a template that is missing). English templates match the baked
 * strings, so English output is unchanged.
 */
export function renderExplanation(question: Question, t: TFunction, lang: string): string {
  if (!question.explanationId) return question.explanation;
  const name = (id: string): string => {
    const c = getCountryById(id);
    return c ? localizedCountryName(c, lang) : id;
  };
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(question.explanationVars ?? {})) {
    if (key.startsWith('c_')) {
      out[key.slice(2)] = name(value);
    } else if (key.startsWith('p_')) {
      const c = getCountryById(value);
      out[key.slice(2)] = c ? localizedCapitalName(c, lang) : value;
    } else if (key.startsWith('k_')) {
      out[key.slice(2)] = t(`geo.continents.${value}`, value);
    } else if (key.startsWith('l_')) {
      out[key.slice(2)] = value
        .split(',')
        .map((id) => name(id))
        .join(', ');
    } else if (key.startsWith('o_')) {
      out[key.slice(2)] = t(`quizgen.orientation.${value}`, value);
    } else {
      out[key] = value;
    }
  }
  return t(`quizgen.explanation.${question.explanationId}`, {
    ...out,
    defaultValue: question.explanation,
  });
}
