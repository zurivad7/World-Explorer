import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { questions } from '@/data/questions';
import type { Question } from '@/types';
import { renderExplanation } from '@/features/games/explanationText';
import { renderPrompt } from '@/features/games/promptText';
import { resolveVars } from '@/features/games/renderVars';

describe('renderExplanation / renderPrompt — English identity', () => {
  const en = i18n.getFixedT('en');

  it('every question renders its baked English prompt and explanation byte-for-byte', () => {
    const promptMismatches: string[] = [];
    const explMismatches: string[] = [];
    for (const q of questions as Question[]) {
      if (renderPrompt(q, en, 'en') !== q.prompt) promptMismatches.push(q.id);
      if (renderExplanation(q, en, 'en') !== q.explanation) explMismatches.push(q.id);
    }
    expect(promptMismatches).toEqual([]);
    expect(explMismatches).toEqual([]);
  });

  it('every statement option renders its baked English text byte-for-byte', () => {
    const mismatches: string[] = [];
    for (const q of questions as Question[]) {
      for (const [optText, desc] of Object.entries(q.optionTexts ?? {})) {
        const rendered = en(`quizgen.statement.${desc.id}`, {
          ...resolveVars(desc.vars, en, 'en'),
          defaultValue: optText,
        });
        if (rendered !== optText) mismatches.push(`${q.id}: "${optText}" -> "${rendered}"`);
      }
    }
    expect(mismatches).toEqual([]);
  });
});

describe('renderExplanation — Dutch', () => {
  const nl = i18n.getFixedT('nl');
  const q = (over: Partial<Question>): Question =>
    ({
      id: 'x',
      type: 'capital-challenge',
      difficulty: 'easy',
      ageBands: ['8-10'],
      topic: 'capitals',
      prompt: '',
      options: [],
      correctAnswer: '',
      explanation: '',
      active: true,
      source: 'test',
      ...over,
    }) as Question;

  it('localizes a single-country explanation (capital + name)', () => {
    const question = q({
      explanationId: 'capitalExp',
      explanation: 'Paris is the capital of France.',
      explanationVars: { p_capital: 'fr', c_country: 'fr' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe('Parijs is de hoofdstad van Frankrijk.');
  });

  it('localizes continent and capital together', () => {
    const question = q({
      explanationId: 'flagToCountryExp',
      explanation: 'This is the flag of Germany. Its capital is Berlin and it is in Europe.',
      explanationVars: { c_country: 'de', p_capital: 'de', k_continent: 'Europe' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe(
      'Dit is de vlag van Duitsland. De hoofdstad is Berlijn en het ligt in Europa.'
    );
  });

  it('localizes and joins a country list (border battle)', () => {
    const question = q({
      explanationId: 'borderBattle',
      explanation: 'France shares a land border with Belgium, Germany, Spain.',
      explanationVars: { c_country: 'fr', l_list: 'be,de,es' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe(
      'Frankrijk deelt een landgrens met België, Duitsland, Spanje.'
    );
  });

  it('localizes the odd-one-out continent variant (group + continents)', () => {
    const question = q({
      explanationId: 'oddContinent',
      explanation: 'Germany, Spain, Italy are all in Europe, but Egypt is in Africa.',
      explanationVars: { l_group: 'de,es,it', k_trait: 'Europe', c_country: 'eg', k_countryTrait: 'Africa' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe(
      'Duitsland, Spanje, Italië liggen allemaal in Europa, maar Egypte ligt in Afrika.'
    );
  });

  it('localizes the flag-builder colour list', () => {
    const question = q({
      type: 'flag-builder',
      explanationId: 'flagBuilderExp',
      explanation: "France's flag has vertical bands: blue, white, red.",
      explanationVars: { c_country: 'fr', o_orientation: 'vertical', cl_colours: 'blue,white,red' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe(
      'De vlag van Frankrijk heeft verticaal banen: blauw, wit, rood.'
    );
  });

  it('renders an In Common explanation with localized names (border/continent)', () => {
    const question = q({
      type: 'in-common',
      explanationId: 'inCommonContinent',
      explanation: 'Germany, Spain, France are all in Europe.',
      explanationVars: { l_names: 'de,es,fr', k_trait: 'Europe' },
    });
    expect(renderExplanation(question, nl, 'nl')).toBe(
      'Duitsland, Spanje, Frankrijk liggen allemaal in Europa.'
    );
  });

  it('falls back to the baked explanation when there is no explanationId', () => {
    const question = q({
      type: 'find-the-lie',
      explanation: 'France is actually in Europe.',
    });
    expect(renderExplanation(question, nl, 'nl')).toBe('France is actually in Europe.');
  });
});
