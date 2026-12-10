import type { TFunction } from 'i18next';
import type { Question } from '@/types';
import { resolveVars } from './renderVars';

/**
 * Render a question's explanation in the active language (mirrors `renderPrompt`).
 *
 * Questions carry a stable `explanationId` (template key) plus `explanationVars` resolved
 * by the shared `resolveVars` convention. The baked English `explanation` is the fallback
 * (no `explanationId`, e.g. a free-text note, or a missing template). English templates
 * match the baked strings, so English output is unchanged.
 */
export function renderExplanation(question: Question, t: TFunction, lang: string): string {
  if (!question.explanationId) return question.explanation;
  return t(`quizgen.explanation.${question.explanationId}`, {
    ...resolveVars(question.explanationVars, t, lang),
    defaultValue: question.explanation,
  });
}
