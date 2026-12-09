import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import { assetUrl } from '@/lib/assets';
import { answerMatches } from '@/lib/game-engine';
import { getCountryById } from '@/data';
import type { Country, Question } from '@/types';
import { LazyWorldMap } from '@/features/map/LazyWorldMap';
import { useGeoNames } from '@/i18n/useGeoNames';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';
import { getSpeedRunMode, neighbourPair, speedRunPool, SPEED_RUN_SECONDS } from './speedRunModes';
import { choiceOptions, shuffledDeck } from './speedRunDeck';
import { buildResolver } from './countryLetters';
import { isSpeedRunAllowed } from './age';

type Phase = 'ready' | 'running' | 'done';
interface Feedback {
  ok: boolean;
  answer: string;
  tappedId?: string;
  targetId: string;
}

/** The label the player is trying to produce for a given item, in the active language. */
function answerLabel(kind: string, country: Country, lang: string): string {
  return kind === 'capital'
    ? localizedCapitalName(country, lang)
    : localizedCountryName(country, lang);
}

/** S07b Speed Run — a timed blitz (flags / find-it / typed capitals / neighbours), ages 8+. */
export function SpeedRunScreen() {
  const { t } = useTranslation();
  const { countryName, capitalName, lang } = useGeoNames();
  const { kind } = useParams<{ kind: string }>();
  const { profile } = useProfile();
  const progress = useProgress();
  const mode = kind ? getSpeedRunMode(kind) : undefined;
  const allowed = isSpeedRunAllowed(profile?.ageBand);
  const seconds = mode?.seconds ?? SPEED_RUN_SECONDS;
  const modeTitle = mode ? t(`games.speedModes.${mode.kind}.title`, mode.title) : '';

  const [seed, setSeed] = useState(() => String(Date.now()));
  const pool = useMemo(() => (mode ? speedRunPool(mode.kind) : []), [mode]);
  const deck = useMemo(() => shuffledDeck(pool, seed), [pool, seed]);
  // Forgiving typed-answer lookup for the Neighbours Blitz (accepts USA, UK, …).
  const resolver = useMemo(() => buildResolver(), []);

  const [phase, setPhase] = useState<Phase>('ready');
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [correct, setCorrect] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [text, setText] = useState('');
  const recordedRef = useRef(false);
  const advanceRef = useRef<number | null>(null);

  const current = deck.length > 0 ? deck[index % deck.length] : undefined;

  // Countdown while running.
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          setPhase('done');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Record the finished blitz once (counter + recent activity).
  useEffect(() => {
    if (phase !== 'done' || recordedRef.current) return;
    recordedRef.current = true;
    if (advanceRef.current) window.clearTimeout(advanceRef.current);
    void progress.recordGameCompleted('speedrun', correct, attempted);
  }, [phase, correct, attempted, progress]);

  // Clear any pending advance on unmount.
  useEffect(() => () => void (advanceRef.current && window.clearTimeout(advanceRef.current)), []);

  const answer = useCallback(
    (isCorrect: boolean, tappedId?: string) => {
      if (phase !== 'running' || feedback || !current || !mode) return;
      setAttempted((a) => a + 1);
      if (isCorrect) setCorrect((c) => c + 1);
      // Update mastery/discovery via the same path as the normal quiz. Only the
      // topic, difficulty and countryId are read, so a minimal record is enough.
      const synthetic = {
        topic: mode.topic,
        difficulty: 'medium',
        countryId: current.id,
      } as unknown as Question;
      void progress.recordAnswer(synthetic, isCorrect);
      setFeedback({
        ok: isCorrect,
        answer: answerLabel(mode.kind, current, lang),
        targetId: current.id,
        ...(tappedId ? { tappedId } : {}),
      });
      advanceRef.current = window.setTimeout(
        () => {
          setFeedback(null);
          setText('');
          setIndex((i) => i + 1);
        },
        isCorrect ? 350 : 900
      );
    },
    [phase, feedback, current, mode, progress, lang]
  );

  const restart = useCallback(() => {
    if (advanceRef.current) window.clearTimeout(advanceRef.current);
    recordedRef.current = false;
    setSeed(String(Date.now()));
    setIndex(0);
    setTimeLeft(seconds);
    setCorrect(0);
    setAttempted(0);
    setFeedback(null);
    setText('');
    setPhase('running');
  }, [seconds]);

  if (!mode) {
    return (
      <Screen title={t('games.speed.notFound')}>
        <Link to={paths.speedRun} className="button">
          {t('games.common.backToSpeedRun')}
        </Link>
      </Screen>
    );
  }

  if (!allowed) {
    return (
      <Screen title={t('games.speedHub.title')} subtitle={t('games.common.lockedSubtitle')}>
        <p className="empty-state">{t('games.common.lockedShort')}</p>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'ready') {
    return (
      <Screen title={modeTitle} subtitle={t('games.speed.ready', { seconds })}>
        <p className="speedrun-intro">{t(`games.speedModes.${mode.kind}.blurb`, mode.blurb)}</p>
        <button type="button" className="button button--primary" onClick={restart}>
          {t('games.common.startClock')}
        </button>
        <Link to={paths.speedRun} className="button">
          {t('games.common.back')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'done') {
    return (
      <Screen title={t('games.common.timeUp')} subtitle={t('games.speed.complete', { title: modeTitle })}>
        <div className="quiz-summary">
          <p className="quiz-summary__score">{t('games.speed.gotRight', { correct })}</p>
          <p className="quiz-summary__pct">
            {correct}/{attempted || 0}
          </p>
        </div>
        <div className="quiz-actions">
          <button type="button" className="button button--primary" onClick={restart}>
            {t('games.common.playAgain')}
          </button>
          <Link to={paths.speedRun} className="button">
            {t('games.common.moreSpeedRuns')}
          </Link>
        </div>
      </Screen>
    );
  }

  if (!current) {
    return (
      <Screen title={modeTitle}>
        <p className="empty-state">{t('games.speed.noQuestions')}</p>
      </Screen>
    );
  }

  const options = mode.kind === 'flag' ? choiceOptions(current, pool, `${seed}-${index}`) : [];
  const pair = mode.kind === 'neighbours' ? neighbourPair(current, `${seed}-${index}`) : [];
  // Highlight state for the Find It map during feedback (show target + what was tapped).
  const mapHighlight =
    mode.kind === 'find-it' && feedback
      ? {
          highlightedIds: new Set([feedback.targetId]),
          ...(feedback.tappedId && !feedback.ok ? { selectedId: feedback.tappedId } : {}),
        }
      : {};

  return (
    <Screen title={modeTitle}>
      <div className="speedrun-bar">
        <span className={`speedrun-timer${timeLeft <= 5 ? ' speedrun-timer--low' : ''}`}>
          ⏱️ {timeLeft}s
        </span>
        <span className="speedrun-score">✅ {correct}</span>
      </div>

      {mode.kind === 'flag' ? (
        <>
          <img
            className="quiz-prompt-flag"
            src={assetUrl(current.flagAsset)}
            alt={t('games.speed.flagToIdentify')}
            width={160}
            height={120}
          />
          <p className="quiz-prompt">{t('games.speed.whichCountry')}</p>
          <div className="quiz-options">
            {options.map((c) => (
              <button
                key={c.id}
                type="button"
                className={
                  feedback
                    ? c.id === current.id
                      ? 'quiz-option quiz-option--correct'
                      : c.id === feedback.tappedId
                        ? 'quiz-option quiz-option--wrong'
                        : 'quiz-option quiz-option--dim'
                    : 'quiz-option'
                }
                disabled={Boolean(feedback)}
                onClick={() => answer(c.id === current.id, c.id)}
              >
                {countryName(c)}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {mode.kind === 'find-it' ? (
        <>
          <p className="quiz-prompt">
            {t('games.speed.find')} <strong>{countryName(current)}</strong>
          </p>
          <LazyWorldMap
            ariaLabel={t('games.speed.findAria', { name: countryName(current) })}
            onSelectCountry={(id) => answer(id === current.id, id)}
            className="world-map--explore"
            {...mapHighlight}
          />
        </>
      ) : null}

      {mode.kind === 'capital' ? (
        <>
          <p className="quiz-prompt">
            {t('games.speed.capitalOfPre')}
            <strong>{countryName(current)}</strong>
            {t('games.speed.capitalOfPost')}
          </p>
          <form
            className="speedrun-typing"
            onSubmit={(e) => {
              e.preventDefault();
              // Accept the English capital or the localized one.
              if (!feedback)
                answer(
                  answerMatches(text, current.capital) ||
                    answerMatches(text, capitalName(current))
                );
            }}
          >
            <input
              className="speedrun-input"
              type="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              aria-label={t('games.speed.typeCapitalAria', { name: countryName(current) })}
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={Boolean(feedback)}
              autoFocus
            />
            <button type="submit" className="button button--primary" disabled={Boolean(feedback)}>
              {t('games.speed.enter')}
            </button>
          </form>
        </>
      ) : null}

      {mode.kind === 'neighbours' ? (
        <>
          <ul className="quiz-subjects" aria-label={t('games.speed.twoNeighboursAria')}>
            {pair.map((n) => (
              <li key={n.id} className="quiz-subject">
                <img
                  src={assetUrl(getCountryById(n.id)?.flagAsset ?? '')}
                  alt={t('games.speed.flagOf', { name: countryName(n) })}
                  width={72}
                  height={54}
                />
                <span className="quiz-subject__name">{countryName(n)}</span>
              </li>
            ))}
          </ul>
          <p className="quiz-prompt">{t('games.speed.neighboursPrompt')}</p>
          <form
            className="speedrun-typing"
            onSubmit={(e) => {
              e.preventDefault();
              // Accept the English name (via the resolver's aliases) or the localized name.
              if (!feedback)
                answer(
                  resolver.resolve(text)?.id === current.id ||
                    answerMatches(text, countryName(current))
                );
            }}
          >
            <input
              className="speedrun-input"
              type="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              aria-label={t('games.speed.bordersAria')}
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={Boolean(feedback)}
              autoFocus
            />
            <button type="submit" className="button button--primary" disabled={Boolean(feedback)}>
              {t('games.speed.enter')}
            </button>
          </form>
        </>
      ) : null}

      {feedback ? (
        <div
          className={feedback.ok ? 'speedrun-feedback speedrun-feedback--ok' : 'speedrun-feedback speedrun-feedback--no'}
          role="status"
        >
          {feedback.ok ? t('games.speed.yes') : t('games.speed.itWas', { answer: feedback.answer })}
        </div>
      ) : null}
    </Screen>
  );
}
