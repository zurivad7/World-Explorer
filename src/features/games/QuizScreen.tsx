import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import { assetUrl } from '@/lib/assets';
import { getCountryById } from '@/data';
import { getQuestionsForMode, questions as allQuestions } from '@/data/questions';
import {
  advance,
  answerCurrent,
  createSession,
  currentQuestion,
  dailyChallengeQuestions,
  localDateKey,
  seededShuffle,
  selectQuestions,
  sessionSummary,
  type AnswerResult,
  type QuizSession,
} from '@/lib/game-engine';
import type { Question } from '@/types';
import { useGeoNames } from '@/i18n/useGeoNames';
import { renderPrompt } from './promptText';
import { renderExplanation } from './explanationText';
import { resolveVars } from './renderVars';
import { localizedCurrency, localizedLanguage } from '@/i18n/vocab';
import { getGameModeMeta } from './gameModes';
import { WAGER_TIERS, scoreBet } from './bet';
import {
  COLOUR_HEX,
  DEFAULT_SESSION_LENGTH,
  encodeSelection,
  isMapQuestion,
  isMultiSelect,
  multiSelectCorrectIds,
  optionKind,
  promptShowsFlag,
  promptShowsShape,
} from './quizConfig';
import { LazyWorldMap } from '@/features/map/LazyWorldMap';
import { CountrySilhouette } from '@/components/CountrySilhouette';

const DAILY = 'daily';

function labelForOption(
  question: Question,
  option: string,
  nameOf: (id: string) => string,
  continentOf: (name: string) => string,
  colourOf: (name: string) => string,
  t: TFunction,
  lang: string
): string {
  const kind = optionKind(question);
  if (kind === 'country-name' || kind === 'country-flag') {
    return nameOf(option);
  }
  if (kind === 'colours') return option.split('-').map(colourOf).join(', ');
  // Continent Challenge options are continent names — localize them.
  if (question.type === 'continent-challenge') return continentOf(option);
  // Good to know: language / currency name options are localized via the vocab table.
  if (question.id.startsWith('good-to-know-language-')) return localizedLanguage(option, lang);
  if (question.id.startsWith('good-to-know-currency-')) return localizedCurrency(option, lang);
  // Find the Lie / In Common: free-text statement options carry a localized template.
  const desc = question.optionTexts?.[option];
  if (desc) {
    return t(`quizgen.statement.${desc.id}`, {
      ...resolveVars(desc.vars, t, lang),
      defaultValue: option,
    });
  }
  return option;
}

export function QuizScreen() {
  const { t } = useTranslation();
  const { countryName, lang } = useGeoNames();
  // Resolve a country id to its localized name for option labels/subjects.
  const nameOf = (id: string): string => {
    const c = getCountryById(id);
    return c ? countryName(c) : id;
  };
  const continentOf = (continent: string): string => t(`geo.continents.${continent}`, continent);
  const colourOf = (colour: string): string => t(`quizgen.colour.${colour}`, colour);
  const { mode, countryId } = useParams<{ mode: string; countryId: string }>();
  const { profile } = useProfile();
  const progress = useProgress();
  const ageBand = profile?.ageBand ?? '8-10';

  // A per-country quiz (/play/country/:countryId) mixes every mode's questions
  // for one country; otherwise mode picks a single game (or the daily challenge).
  const country = countryId ? getCountryById(countryId) : undefined;
  const isCountry = Boolean(countryId);
  const isDaily = mode === DAILY;
  const meta = mode && !isDaily ? getGameModeMeta(mode) : undefined;
  // Bet Your Knowledge is a wager layer over a mixed set of ordinary questions,
  // not its own question type — so it draws from the whole bank, not one mode.
  const isBet = meta?.mode === 'bet-your-knowledge';
  const valid = isCountry ? Boolean(country) : isDaily || Boolean(meta);

  const buildQuestions = useCallback((): Question[] => {
    if (isCountry) {
      if (!country) return [];
      // Every active question about this country, in a fresh order each play.
      const forCountry = allQuestions.filter((q) => q.active && q.countryId === country.id);
      return seededShuffle(forCountry, `country-${country.id}-${Date.now()}`).slice(
        0,
        DEFAULT_SESSION_LENGTH
      );
    }
    if (isDaily)
      return dailyChallengeQuestions(allQuestions, localDateKey(), DEFAULT_SESSION_LENGTH, ageBand);
    if (isBet) {
      // A mixed, single-tap set (no map or select-all questions), adaptive to mastery.
      const pool = allQuestions.filter(
        (q) => q.active && q.type !== 'map-find-it' && q.type !== 'border-battle'
      );
      return selectQuestions(
        pool,
        { ageBand, progress: progress.progressByKey, seed: `bet-${Date.now()}` },
        DEFAULT_SESSION_LENGTH
      );
    }
    if (!meta) return [];
    // Adaptive selection reads the player's stored mastery (persisted across sessions).
    return selectQuestions(
      getQuestionsForMode(meta.mode),
      { ageBand, progress: progress.progressByKey, seed: `${mode}-${Date.now()}` },
      DEFAULT_SESSION_LENGTH
    );
  }, [isCountry, country, isDaily, isBet, meta, ageBand, mode, progress.progressByKey]);

  const [session, setSession] = useState<QuizSession>(() => createSession([]));
  const [built, setBuilt] = useState(false);
  const [feedback, setFeedback] = useState<{ chosen: string; result: AnswerResult } | null>(null);
  // Pending picks for "select all that apply" questions (Border Battle), reset per question.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // Bet Your Knowledge: the current question's wager, the running total, and the
  // points won/lost on the last answer (for feedback).
  const [wager, setWager] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [betDelta, setBetDelta] = useState<number | null>(null);
  const recordedRef = useRef(false);
  // Find-it map: the country tapped once but not yet committed (tap-to-confirm),
  // and whether the "show me" hint is currently flashing the target.
  const [mapPreview, setMapPreview] = useState<string | null>(null);
  const [hintActive, setHintActive] = useState(false);
  const hintTimer = useRef<number | undefined>(undefined);
  // Whether the current find-it answer came from tapping the map (vs a name button).
  // The map only reflects map interactions, so a button answer leaves it untouched.
  const answerViaMapRef = useRef(false);

  // Build the session once the player's progress has loaded (so selection is adaptive).
  useEffect(() => {
    if (progress.loading || built) return;
    setSession(createSession(buildQuestions()));
    setBuilt(true);
  }, [progress.loading, built, buildQuestions]);

  // Record the completed session once (counter, recent activity, daily stamp).
  useEffect(() => {
    if (!session.finished || session.questions.length === 0 || recordedRef.current) return;
    recordedRef.current = true;
    const summary = sessionSummary(session);
    const completedMode = isCountry ? 'country' : isDaily ? 'daily' : meta!.mode;
    void progress.recordGameCompleted(completedMode, summary.correct, summary.total);
  }, [session, isCountry, isDaily, meta, progress]);

  const question = currentQuestion(session);

  const choose = useCallback(
    (option: string) => {
      if (feedback || !question) return;
      if (isBet && wager === null) return; // must place a bet first
      const { session: next, result } = answerCurrent(session, option);
      setSession(next);
      setFeedback({ chosen: option, result });
      if (isBet && wager !== null) {
        const outcome = scoreBet(result.correct, wager, points);
        setPoints(outcome.total);
        setBetDelta(outcome.delta);
      }
      void progress.recordAnswer(question, result.correct);
    },
    [feedback, question, session, progress, isBet, wager, points]
  );

  const goNext = useCallback(() => {
    setSession((s) => advance(s));
    setFeedback(null);
    setSelected(new Set());
    setWager(null);
    setBetDelta(null);
    setMapPreview(null);
    setHintActive(false);
    answerViaMapRef.current = false;
  }, []);

  const playAgain = useCallback(() => {
    recordedRef.current = false;
    setSession(createSession(buildQuestions()));
    setFeedback(null);
    setSelected(new Set());
    setWager(null);
    setBetDelta(null);
    setPoints(0);
    setMapPreview(null);
    setHintActive(false);
    answerViaMapRef.current = false;
  }, [buildQuestions]);

  const toggleSelected = useCallback(
    (id: string) => {
      if (feedback) return;
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [feedback]
  );

  // Country id → continent, for tinting the map by region and zooming "find it"
  // questions to the target's continent. Stable so it never churns the map.
  const continentForCountry = useCallback((id: string) => getCountryById(id)?.continent, []);

  // Find-it map: first tap previews a country, a second tap on the same one (or the
  // Confirm button) commits it — a fat-fingered tap near the target no longer locks
  // in a wrong answer the way an instant commit did.
  const onFindItTap = useCallback(
    (id: string) => {
      if (feedback) return;
      if (mapPreview === id) {
        setMapPreview(null);
        answerViaMapRef.current = true;
        choose(id);
      } else {
        setMapPreview(id);
      }
    },
    [feedback, mapPreview, choose],
  );

  // Briefly flash the target country as a hint, then fade it (the child still taps it).
  const showHint = useCallback(() => {
    setHintActive(true);
    if (hintTimer.current !== undefined) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHintActive(false), 1600);
  }, []);
  useEffect(
    () => () => {
      if (hintTimer.current !== undefined) window.clearTimeout(hintTimer.current);
    },
    [],
  );

  if (!valid) {
    return (
      <Screen title={t('games.quiz.notFound')}>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  const title = isCountry
    ? t('games.quiz.countryQuiz', { name: country ? countryName(country) : t('games.quiz.countryFallback') })
    : isDaily
      ? t('games.quiz.daily')
      : meta
        ? t(`games.modes.${meta.mode}.title`, meta.title)
        : t('games.quiz.fallbackTitle');

  // A country quiz returns to that country's page; everything else to the Game Hub.
  const backTo = isCountry && country ? paths.country(country.id) : paths.play;
  const backLabel =
    isCountry && country
      ? t('games.quiz.backToCountry', { name: countryName(country) })
      : t('games.common.backToGames');

  if (!built) {
    return (
      <Screen title={title}>
        <p className="loading">{t('games.quiz.loading')}</p>
      </Screen>
    );
  }

  if (session.questions.length === 0) {
    return (
      <Screen title={title}>
        <p className="empty-state">{t('games.quiz.noQuestions')}</p>
        <Link to={backTo} className="button">
          {backLabel}
        </Link>
      </Screen>
    );
  }

  if (session.finished) {
    const summary = sessionSummary(session);
    const pct = Math.round(summary.accuracy * 100);
    return (
      <Screen title={t('games.quiz.resultsTitle')} subtitle={t('games.quiz.complete', { title })}>
        <div className="quiz-summary">
          {isBet ? (
            <>
              <p className="quiz-summary__score">{t('games.quiz.scoreBet', { points })}</p>
              <p className="quiz-summary__pct">
                {t('games.quiz.betRight', { correct: summary.correct, total: summary.total })}
              </p>
            </>
          ) : (
            <>
              <p className="quiz-summary__score">
                {t('games.quiz.score', { correct: summary.correct, total: summary.total })}
              </p>
              <p className="quiz-summary__pct">{t('games.quiz.pct', { pct })}</p>
            </>
          )}
        </div>
        <div className="quiz-actions">
          <button type="button" className="button button--primary" onClick={playAgain}>
            {t('games.common.playAgain')}
          </button>
          <Link to={backTo} className="button">
            {backLabel}
          </Link>
        </div>
      </Screen>
    );
  }

  if (!question) return null;

  const promptText = renderPrompt(question, t, lang);
  const explanationText = renderExplanation(question, t, lang);
  const total = session.questions.length;
  const number = session.index + 1;
  const kind = optionKind(question);
  const correct = question.correctAnswer;
  const multi = isMultiSelect(question);
  const correctIds = multi ? new Set(multiSelectCorrectIds(question)) : null;
  // In Bet mode the answer options stay locked until a wager is placed.
  const betLocked = isBet && !feedback && wager === null;
  // Encourage a near-miss on "find it": a wrong pick that borders the target.
  const soClose =
    isMapQuestion(question) &&
    feedback !== null &&
    !feedback.result.correct &&
    (getCountryById(correct)?.neighbours.includes(feedback.chosen) ?? false);

  // "Find it" frames the target together with its land neighbours (by centroid), so
  // the map zooms to a sensible region instead of the whole world. Centroids dodge the
  // overseas-territory trap — France's polygon reaches from Europe to the Pacific, so
  // framing by polygon bounds would zoom right back out. Islands with no neighbours
  // fall back to just the target. A fresh array each render is fine — WorldMap keys the
  // zoom off `fitKey` (the question's answer), not the array's identity.
  const findItTarget = isMapQuestion(question) ? getCountryById(correct) : undefined;
  const regionPoints: Array<[number, number]> = findItTarget
    ? [findItTarget.id, ...findItTarget.neighbours]
        .map((id) => getCountryById(id)?.latlng)
        .filter((p): p is [number, number] => Array.isArray(p))
    : [];

  function optionClass(option: string): string {
    if (!feedback) return 'quiz-option';
    if (option === correct) return 'quiz-option quiz-option--correct';
    if (option === feedback.chosen) return 'quiz-option quiz-option--wrong';
    return 'quiz-option quiz-option--dim';
  }

  // Multi-select colouring: after answering, every neighbour is marked correct (green),
  // any non-neighbour the player picked is marked wrong, and the rest are dimmed.
  function multiOptionClass(id: string): string {
    if (!feedback) return selected.has(id) ? 'quiz-option quiz-option--selected' : 'quiz-option';
    if (correctIds!.has(id)) return 'quiz-option quiz-option--correct';
    if (feedback.chosen.split('+').includes(id)) return 'quiz-option quiz-option--wrong';
    return 'quiz-option quiz-option--dim';
  }

  return (
    <Screen title={title}>
      <div
        className="quiz-progress"
        aria-label={t('games.quiz.questionOf', { number, total })}
      >
        <div className="quiz-progress__bar" style={{ width: `${(number / total) * 100}%` }} />
      </div>
      <p className="quiz-progress__label">
        {t('games.quiz.questionOf', { number, total })}
        {isBet ? (
          <span className="quiz-points"> · ⭐ {t('games.quiz.points', { points })}</span>
        ) : null}
      </p>

      {promptShowsFlag(question) && question.countryId ? (
        <img
          className="quiz-prompt-flag"
          src={assetUrl(getCountryById(question.countryId)?.flagAsset ?? '')}
          alt={t('games.quiz.flagToIdentify')}
          width={160}
          height={120}
        />
      ) : null}

      {promptShowsShape(question) && question.countryId ? (
        <CountrySilhouette
          id={question.countryId}
          className="quiz-prompt-shape"
          ariaLabel={t('games.quiz.shapeAria')}
        />
      ) : null}

      {question.subjectIds && question.subjectIds.length > 0 ? (
        <ul className="quiz-subjects" aria-label={t('games.quiz.countriesInQuestion')}>
          {question.subjectIds.map((id) => {
            const subject = getCountryById(id);
            return (
              <li key={id} className="quiz-subject">
                <img
                  src={assetUrl(subject?.flagAsset ?? '')}
                  alt={t('games.quiz.flagOf', { name: nameOf(id) })}
                  width={72}
                  height={54}
                />
                <span className="quiz-subject__name">{nameOf(id)}</span>
              </li>
            );
          })}
        </ul>
      ) : null}

      <p className="quiz-prompt">{promptText}</p>

      {isMapQuestion(question) ? (
        <>
          <LazyWorldMap
            ariaLabel={promptText}
            onSelectCountry={onFindItTap}
            nameOf={nameOf}
            className="world-map--explore"
            continentOf={continentForCountry}
            {...(regionPoints.length ? { fitPoints: regionPoints, fitKey: correct } : {})}
            {...(feedback
              ? // A button answer leaves the map untouched; only a map-tap answer
                // shows the pick and reveals the target on the map.
                answerViaMapRef.current
                ? { selectedId: feedback.chosen, highlightedIds: new Set([correct]) }
                : {}
              : {
                  ...(mapPreview ? { selectedId: mapPreview } : {}),
                  ...(hintActive ? { highlightedIds: new Set([correct]) } : {}),
                })}
          />
          <p className="map-hint">{t('games.quiz.mapHint')}</p>
          {!feedback ? (
            <div className="map-actions">
              <button type="button" className="button map-actions__hint" onClick={showHint}>
                {t('games.quiz.hintButton')}
              </button>
              {mapPreview ? (
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => {
                    const pick = mapPreview;
                    setMapPreview(null);
                    answerViaMapRef.current = true;
                    choose(pick);
                  }}
                >
                  {t('games.quiz.confirmPlace', { name: nameOf(mapPreview) })}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}

      {isBet && !feedback ? (
        <div className="wager">
          <p className="wager__label">{t('games.quiz.wagerPrompt')}</p>
          <div className="wager__tiers">
            {WAGER_TIERS.map((tier) => (
              <button
                key={tier.points}
                type="button"
                className={wager === tier.points ? 'wager__tier wager__tier--on' : 'wager__tier'}
                aria-pressed={wager === tier.points}
                onClick={() => setWager(tier.points)}
              >
                <span className="wager__icon" aria-hidden="true">
                  {tier.icon}
                </span>
                <span className="wager__tier-label">{t(`games.wager.${tier.key}`, tier.label)}</span>
                <span className="wager__points">{t('games.quiz.pts', { points: tier.points })}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {multi ? (
        <>
          <div className="quiz-options quiz-options--multi">
            {question.options.map((option) => (
              <button
                key={option}
                type="button"
                className={multiOptionClass(option)}
                disabled={Boolean(feedback)}
                aria-pressed={selected.has(option)}
                aria-label={labelForOption(question, option, nameOf, continentOf, colourOf, t, lang)}
                onClick={() => toggleSelected(option)}
              >
                {labelForOption(question, option, nameOf, continentOf, colourOf, t, lang)}
              </button>
            ))}
          </div>
          {!feedback ? (
            <button
              type="button"
              className="button button--primary quiz-check"
              disabled={selected.size === 0}
              onClick={() => choose(encodeSelection(selected))}
            >
              {t('games.quiz.checkAnswer')}
            </button>
          ) : null}
        </>
      ) : (
        <div
          className={`${kind === 'country-flag' ? 'quiz-options quiz-options--flags' : 'quiz-options'}${betLocked ? ' quiz-options--locked' : ''}`}
        >
          {question.options.map((option) => (
            <button
              key={option}
              type="button"
              className={optionClass(option)}
              disabled={Boolean(feedback) || betLocked}
              aria-label={labelForOption(question, option, nameOf, continentOf, colourOf, t, lang)}
              onClick={() => choose(option)}
            >
              {kind === 'country-flag' ? (
                <img
                  src={assetUrl(getCountryById(option)?.flagAsset ?? '')}
                  alt={labelForOption(question, option, nameOf, continentOf, colourOf, t, lang)}
                  width={96}
                  height={72}
                />
              ) : kind === 'colours' ? (
                <span className="swatch-row" aria-hidden="true">
                  {option.split('-').map((c, i) => (
                    <span
                      key={`${c}-${i}`}
                      className="swatch"
                      style={{ background: COLOUR_HEX[c] ?? c }}
                    />
                  ))}
                </span>
              ) : (
                labelForOption(question, option, nameOf, continentOf, colourOf, t, lang)
              )}
            </button>
          ))}
        </div>
      )}

      {feedback ? (
        <div
          className={feedback.result.correct ? 'quiz-feedback quiz-feedback--ok' : 'quiz-feedback quiz-feedback--no'}
          role="status"
        >
          <p className="quiz-feedback__headline">
            {feedback.result.correct ? t('games.quiz.correct') : t('games.quiz.goodTry')}
          </p>
          {soClose ? (
            <p className="quiz-feedback__soclose">
              {t('games.quiz.soClose', {
                target: nameOf(correct),
                chosen: nameOf(feedback.chosen),
              })}
            </p>
          ) : null}
          {isBet && betDelta !== null ? (
            <p className="quiz-feedback__points">
              {t('games.quiz.points', { points: betDelta >= 0 ? `+${betDelta}` : betDelta })}
            </p>
          ) : null}
          <p className="quiz-feedback__explanation">{explanationText}</p>
          <button type="button" className="button button--primary" onClick={goNext}>
            {number >= total ? t('games.quiz.seeResults') : t('games.quiz.next')}
          </button>
        </div>
      ) : null}
    </Screen>
  );
}
