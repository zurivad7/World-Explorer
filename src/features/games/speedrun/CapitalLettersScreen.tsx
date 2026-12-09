import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import type { Country } from '@/types';
import { useGeoNames } from '@/i18n/useGeoNames';
import { localizedCapitalName, localizedCountryName } from '@/i18n/geoNames';
import { isSpeedRunAllowed } from './age';
import {
  CAPITAL_LETTERS_SECONDS,
  buildCapitalResolver,
  capitalsForLetter,
  judgeCapitalGuess,
  pickLetter,
} from './capitalLetters';

type Phase = 'ready' | 'running' | 'done';

/** Capital Letters — a Speed Run: name as many capital cities as you can that start
 *  with a given letter before a two-minute clock runs out. Ages 8+. */
export function CapitalLettersScreen() {
  const { t } = useTranslation();
  const { lang } = useGeoNames();
  const nameOf = useCallback((c: Country) => localizedCountryName(c, lang), [lang]);
  const capitalOf = useCallback((c: Country) => localizedCapitalName(c, lang), [lang]);
  const { profile } = useProfile();
  const progress = useProgress();
  const allowed = isSpeedRunAllowed(profile?.ageBand);

  const [seed, setSeed] = useState(() => String(Date.now()));
  const [phase, setPhase] = useState<Phase>('ready');
  const [named, setNamed] = useState<Country[]>([]);
  const [timeLeft, setTimeLeft] = useState(CAPITAL_LETTERS_SECONDS);
  const [text, setText] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const recordedRef = useRef(false);

  // Answer set, letter choice and resolver follow the active-language capital names.
  const resolver = useMemo(() => buildCapitalResolver(undefined, capitalOf), [capitalOf]);
  const letter = useMemo(() => pickLetter(seed, undefined, capitalOf), [seed, capitalOf]);
  const answerSet = useMemo(
    () => (letter ? capitalsForLetter(letter, undefined, capitalOf) : []),
    [letter, capitalOf]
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
    setTimeLeft(CAPITAL_LETTERS_SECONDS);
    setPhase('running');
  }, []);

  const submit = useCallback(() => {
    if (phase !== 'running' || !letter) return;
    const guess = text.trim();
    if (!guess) return;
    const result = judgeCapitalGuess(guess, letter, namedIds, resolver, capitalOf);
    setText('');
    switch (result.status) {
      case 'correct': {
        const next = [result.country, ...named];
        setNamed(next);
        setMessage({
          ok: true,
          text: t('games.capitals.correct', {
            capital: capitalOf(result.country),
            name: nameOf(result.country),
          }),
        });
        // Cleared the whole set — end early with a win rather than idle time.
        if (next.length >= answerSet.length) setPhase('done');
        break;
      }
      case 'duplicate':
        setMessage({ ok: false, text: t('games.capitals.duplicate', { capital: capitalOf(result.country) }) });
        break;
      case 'wrong-letter':
        setMessage({
          ok: false,
          text: t('games.capitals.wrongLetter', {
            capital: capitalOf(result.country),
            letter: letter.toUpperCase(),
          }),
        });
        break;
      default:
        setMessage({ ok: false, text: t('games.capitals.unknown') });
    }
  }, [phase, letter, text, named, namedIds, answerSet.length, resolver, capitalOf, nameOf, t]);

  if (!allowed) {
    return (
      <Screen title={t('games.capitals.title')} subtitle={t('games.common.lockedSubtitle')}>
        <p className="empty-state">{t('games.common.lockedShort')}</p>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'ready') {
    return (
      <Screen title={t('games.capitals.title')} subtitle={t('games.capitals.subtitleReady')}>
        <p className="speedrun-intro">
          {t('games.capitals.introPre')}
          <strong>{t('games.capitals.introStrong')}</strong>
          {t('games.capitals.introPost')}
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
        subtitle={t('games.capitals.completeSubtitle', { letter: letter?.toUpperCase() ?? '' })}
      >
        <div className="quiz-summary">
          <p className="quiz-summary__score">{t('games.common.named', { count: named.length })}</p>
          <p className="quiz-summary__pct">
            {t('games.capitals.namedCount', { named: named.length, total: answerSet.length })}
          </p>
        </div>
        {missed.length > 0 ? (
          <>
            <h2 className="section-heading">{t('games.common.missed')}</h2>
            <ul className="chip-list">
              {missed.map((c) => (
                <li key={c.id}>
                  <span className="chip">
                    {capitalOf(c)} <span className="chip__sub">· {nameOf(c)}</span>
                  </span>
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
    <Screen title={t('games.capitals.title')}>
      <div className="speedrun-bar">
        <span className={`speedrun-timer${timeLeft <= 10 ? ' speedrun-timer--low' : ''}`}>
          ⏱️ {timeLeft}s
        </span>
        <span className="speedrun-score">✅ {named.length}</span>
      </div>

      <div className="letter-prompt" aria-hidden="true">
        {letter?.toUpperCase()}
      </div>
      <p className="quiz-prompt">
        {t('games.capitals.promptStart')} <strong>{letter?.toUpperCase()}</strong>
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
          aria-label={t('games.capitals.typeCapitalAria')}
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
        <ul className="chip-list letter-named" aria-label={t('games.capitals.namedListAria')}>
          {named.map((c) => (
            <li key={c.id}>
              <span className="chip chip--good">
                {capitalOf(c)} <span className="chip__sub">· {nameOf(c)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Screen>
  );
}
