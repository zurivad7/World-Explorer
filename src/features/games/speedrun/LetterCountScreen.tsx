import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import type { Country } from '@/types';
import { useGeoNames } from '@/i18n/useGeoNames';
import { localizedCountryName } from '@/i18n/geoNames';
import { isSpeedRunAllowed } from './age';
import {
  buildResolver,
  countriesForLength,
  countryLetterCount,
  judgeLengthGuess,
  pickLength,
} from './letterCount';

type Phase = 'ready' | 'running' | 'done';

/** How long a Letter Count Blitz lasts — typing many names takes a full minute. */
const LETTER_COUNT_SECONDS = 60;

/** Letter Count Blitz — a Speed Run: name as many one-word countries as you can with an
 *  exact number of letters (5 → India, China, Niger) before the clock runs out. Ages 8+. */
export function LetterCountScreen() {
  const { t } = useTranslation();
  const { lang } = useGeoNames();
  const nameOf = useCallback((c: Country) => localizedCountryName(c, lang), [lang]);
  const { profile } = useProfile();
  const progress = useProgress();
  const allowed = isSpeedRunAllowed(profile?.ageBand);

  const [seed, setSeed] = useState(() => String(Date.now()));
  const [phase, setPhase] = useState<Phase>('ready');
  const [named, setNamed] = useState<Country[]>([]);
  const [timeLeft, setTimeLeft] = useState(LETTER_COUNT_SECONDS);
  const [text, setText] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const recordedRef = useRef(false);

  // Answer set, length choice and resolver follow the active-language names.
  const resolver = useMemo(() => buildResolver(undefined, nameOf), [nameOf]);
  const length = useMemo(() => pickLength(seed, undefined, nameOf), [seed, nameOf]);
  const answerSet = useMemo(
    () => (length ? countriesForLength(length, undefined, nameOf) : []),
    [length, nameOf]
  );
  const namedIds = useMemo(() => new Set(named.map((c) => c.id)), [named]);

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

  // Record the finished run once (counter + recent activity).
  useEffect(() => {
    if (phase !== 'done' || recordedRef.current) return;
    recordedRef.current = true;
    void progress.recordGameCompleted('speedrun', named.length, answerSet.length);
  }, [phase, named.length, answerSet.length, progress]);

  const start = useCallback(() => {
    recordedRef.current = false;
    setSeed(String(Date.now()));
    setNamed([]);
    setText('');
    setMessage(null);
    setTimeLeft(LETTER_COUNT_SECONDS);
    setPhase('running');
  }, []);

  const submit = useCallback(() => {
    if (phase !== 'running' || !length) return;
    const guess = text.trim();
    if (!guess) return;
    const result = judgeLengthGuess(guess, length, namedIds, resolver, nameOf);
    setText('');
    switch (result.status) {
      case 'correct': {
        const next = [result.country, ...named];
        setNamed(next);
        setMessage({ ok: true, text: t('games.lengths.correct', { name: nameOf(result.country) }) });
        // Cleared the whole set — end early with a win rather than idle time.
        if (next.length >= answerSet.length) setPhase('done');
        break;
      }
      case 'duplicate':
        setMessage({ ok: false, text: t('games.lengths.duplicate', { name: nameOf(result.country) }) });
        break;
      case 'wrong-length':
        setMessage({
          ok: false,
          text:
            result.reason === 'multi-word'
              ? t('games.lengths.multiWord', { name: nameOf(result.country) })
              : t('games.lengths.wrongLength', {
                  name: nameOf(result.country),
                  label: t('games.lengths.lettersLabel', {
                    count: countryLetterCount(result.country, nameOf),
                  }),
                  length,
                }),
        });
        break;
      default:
        setMessage({ ok: false, text: t('games.lengths.unknown') });
    }
  }, [phase, length, text, named, namedIds, answerSet.length, resolver, nameOf, t]);

  if (!allowed) {
    return (
      <Screen title={t('games.lengths.title')} subtitle={t('games.common.lockedSubtitle')}>
        <p className="empty-state">{t('games.common.lockedShort')}</p>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'ready') {
    return (
      <Screen title={t('games.lengths.title')} subtitle={t('games.lengths.subtitleReady')}>
        <p className="speedrun-intro">
          {t('games.lengths.introPre')}
          <strong>{t('games.lengths.introStrong')}</strong>
          {t('games.lengths.introPost')}
        </p>
        <button type="button" className="button button--primary" onClick={start}>
          {t('games.common.startClock')}
        </button>
        <Link to={paths.speedRun} className="button">
          {t('games.common.back')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'done') {
    const missed = answerSet.filter((c) => !namedIds.has(c.id));
    return (
      <Screen
        title={t('games.common.timeUp')}
        subtitle={t('games.lengths.completeSubtitle', { length: length ?? '' })}
      >
        <div className="quiz-summary">
          <p className="quiz-summary__score">{t('games.common.named', { count: named.length })}</p>
          <p className="quiz-summary__pct">
            {t('games.lengths.namedCount', { named: named.length, total: answerSet.length })}
          </p>
        </div>
        {missed.length > 0 ? (
          <>
            <h2 className="section-heading">{t('games.common.missed')}</h2>
            <ul className="chip-list">
              {missed.map((c) => (
                <li key={c.id}>
                  <span className="chip">{nameOf(c)}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="speedrun-intro">{t('games.common.allGot')}</p>
        )}
        <div className="quiz-actions">
          <button type="button" className="button button--primary" onClick={start}>
            {t('games.common.playAgain')}
          </button>
          <Link to={paths.speedRun} className="button">
            {t('games.common.moreSpeedRuns')}
          </Link>
        </div>
      </Screen>
    );
  }

  return (
    <Screen title={t('games.lengths.title')}>
      <div className="speedrun-bar">
        <span className={`speedrun-timer${timeLeft <= 5 ? ' speedrun-timer--low' : ''}`}>
          ⏱️ {timeLeft}s
        </span>
        <span className="speedrun-score">✅ {named.length}</span>
      </div>

      <div className="letter-prompt" aria-hidden="true">
        {length}
      </div>
      <p className="quiz-prompt">
        {t('games.lengths.promptPre')} <strong>{length}</strong> {t('games.lengths.promptPost')}
      </p>

      <form
        className="speedrun-typing"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          className="speedrun-input"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          aria-label={t('games.common.typeCountryName')}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        <button type="submit" className="button button--primary">
          {t('games.common.add')}
        </button>
      </form>

      {message ? (
        <div
          className={message.ok ? 'speedrun-feedback speedrun-feedback--ok' : 'speedrun-feedback speedrun-feedback--no'}
          role="status"
        >
          {message.text}
        </div>
      ) : null}

      {named.length > 0 ? (
        <ul className="chip-list letter-named" aria-label={t('games.lengths.namedListAria')}>
          {named.map((c) => (
            <li key={c.id}>
              <span className="chip chip--good">{nameOf(c)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </Screen>
  );
}
