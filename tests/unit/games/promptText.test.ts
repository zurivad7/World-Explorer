import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import type { Question } from '@/types';
import { renderPrompt } from '@/features/games/promptText';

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

describe('renderPrompt', () => {
  const en = i18n.getFixedT('en');
  const nl = i18n.getFixedT('nl');

  it('renders the English template identically to the baked prompt', () => {
    const question = q({
      promptId: 'countryToCapital',
      countryId: 'fr',
      prompt: 'What is the capital of France?',
    });
    expect(renderPrompt(question, en, 'en')).toBe('What is the capital of France?');
  });

  it('renders a localized prompt with the localized country name', () => {
    const question = q({
      promptId: 'countryToCapital',
      countryId: 'fr',
      prompt: 'What is the capital of France?',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe('Wat is de hoofdstad van Frankrijk?');
  });

  it('uses the localized capital for capital→country prompts', () => {
    const question = q({
      promptId: 'capitalToCountry',
      countryId: 'fr',
      prompt: 'Paris is the capital of which country?',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe('Parijs is de hoofdstad van welk land?');
  });

  it('translates the flag-builder orientation var', () => {
    const question = q({
      type: 'flag-builder',
      promptId: 'flagBuilder',
      countryId: 'fr',
      promptVars: { orientation: 'vertical' },
      prompt: 'Put the colours in the right order to build the flag of France (vertical).',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe(
      'Zet de kleuren in de juiste volgorde om de vlag van Frankrijk te bouwen (verticaal).'
    );
  });

  it('falls back to the baked prompt when there is no promptId', () => {
    const question = q({
      type: 'geography-detective',
      countryId: 'fr',
      prompt: 'Which country am I? It is in Europe.',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe('Which country am I? It is in Europe.');
  });

  it('builds the Geography Detective clue prompt in Dutch', () => {
    const question = q({
      type: 'geography-detective',
      promptId: 'geoDetective',
      promptVars: { k_continent: 'Europe', p_capital: 'fr', clue3kind: 'border', c_clue3: 'de' },
      prompt: 'Which country am I? It is in Europe. Its capital city is Paris. It shares a border with Germany.',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe(
      'Welk land ben ik? Het ligt in Europa. De hoofdstad is Parijs. Het grenst aan Duitsland.'
    );
  });

  it('renders static prompts (no country) in the active language', () => {
    const question = q({
      type: 'in-common',
      promptId: 'inCommon',
      prompt: 'What do these three countries have in common?',
    });
    expect(renderPrompt(question, nl, 'nl')).toBe('Wat hebben deze drie landen gemeen?');
    expect(renderPrompt(question, en, 'en')).toBe('What do these three countries have in common?');
  });
});
