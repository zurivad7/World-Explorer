import type { TFunction } from 'i18next';
import type { Question } from '@/types';
import { getCountryById } from '@/data';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';

/**
 * Render a question's prompt in the active language.
 *
 * Questions carry a stable `promptId` (the template key) plus the country they are
 * about (`countryId`), so the prompt is rebuilt from `quizgen.prompt.*` templates +
 * the localized country/capital name. The baked English `prompt` is the fallback —
 * used when there is no `promptId` or the template is missing. English templates match
 * the baked strings, so English output is unchanged.
 */
export function renderPrompt(question: Question, t: TFunction, lang: string): string {
  if (!question.promptId) return question.prompt;
  if (question.promptId === 'geoDetective') return renderGeoDetective(question, t, lang);
  const c = question.countryId ? getCountryById(question.countryId) : undefined;
  const name = c ? localizedCountryName(c, lang) : '';
  const capital = c ? localizedCapitalName(c, lang) : '';
  const orientation = question.promptVars?.orientation
    ? t(`quizgen.orientation.${question.promptVars.orientation}`, question.promptVars.orientation)
    : undefined;
  return t(`quizgen.prompt.${question.promptId}`, {
    name,
    capital,
    orientation,
    defaultValue: question.prompt,
  });
}

/**
 * Geography Detective's prompt is three clues joined. Each clue is its own template, so
 * the whole prompt is rebuilt from the structured `promptVars` (continent, capital, and a
 * third clue that is either a border neighbour or the region).
 */
function renderGeoDetective(question: Question, t: TFunction, lang: string): string {
  const v = question.promptVars ?? {};
  const continent = v.k_continent ?? '';
  const capitalCountry = v.p_capital ? getCountryById(v.p_capital) : undefined;
  const clues = [
    t('quizgen.clue.continent', { continent: t(`geo.continents.${continent}`, continent) }),
    t('quizgen.clue.capital', {
      capital: capitalCountry ? localizedCapitalName(capitalCountry, lang) : '',
    }),
  ];
  if (v.clue3kind === 'border' && v.c_clue3) {
    const n = getCountryById(v.c_clue3);
    clues.push(t('quizgen.clue.border', { name: n ? localizedCountryName(n, lang) : v.c_clue3 }));
  } else if (v.clue3kind === 'region' && v.r_clue3) {
    const region = v.r_clue3;
    clues.push(t('quizgen.clue.region', { region: t(`geo.regions.${region}`, region) }));
  }
  return t('quizgen.prompt.geoDetective', {
    clues: clues.join(' '),
    defaultValue: question.prompt,
  });
}
