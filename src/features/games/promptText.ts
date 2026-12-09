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
 * used when there is no `promptId` (e.g. Geography Detective, whose prompt embeds
 * free-text clues) or the template is missing. English templates match the baked
 * strings, so English output is unchanged.
 */
export function renderPrompt(question: Question, t: TFunction, lang: string): string {
  if (!question.promptId) return question.prompt;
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
