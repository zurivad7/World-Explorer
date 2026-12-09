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
  LETTER_RULES,
  buildResolver,
  countriesForLetter,
  judgeGuess,
  pickLetter,
  type LetterRule,
} from './countryLetters';

type Phase = 'ready' | 'running' | 'done';

/** Country Letters — a Speed Run: name as many countries as you can that start with
 *  (or contain) a given letter before the clock runs out. Ages 8+. */
export function CountryLettersScreen() {
  const { t } = useTranslation();
  const { lang } = useGeoNames();
  const nameOf = useCallback((c: Country) => localizedCountryName(c, lang), [lang]);
  const { profile } = useProfile();
  const progress = useProgress();
  const allowed = isSpeedRunAllowed(profile?.ageBand);

  const [rule, setRule] = useState<LetterRule>('starts');
  const [seed, setSeed] = useState(() => String(Date.now()));
  const [phase, setPhase] = useState<Phase>('ready');
  const [named, setNamed] = useState<Country[]>([]);
  const [timeLeft, setTimeLeft] = useState(LETTER_RULES.starts.seconds);
  const [text, setText] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const recordedRef = useRef(false);

  const meta = LETTER_RULES[rule];
  // The answer set, letter choice and resolver all follow the active-language names.
  const resolver = useMemo(() => buildResolver(undefined, nameOf), [nameOf]);
  const letter = useMemo(() => pickLetter(rule, seed, undefined, nameOf), [rule, seed, nameOf]);
  const answerSet = useMemo(
    () => (letter ? countriesForLetter(letter, rule, undefined, nameOf) : []),
    [letter, rule, nameOf]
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
    setTimeLeft(LETTER_RULES[rule].seconds);
    setPhase('running');
  }, [rule]);

  const submit = useCallback(() => {
    if (phase !== 'running' || !letter) return;
    const guess = text.trim();
    if (!guess) return;
    const result = judgeGuess(guess, letter, rule, namedIds, resolver, nameOf);
    setText('');
    switch (result.status) {
      case 'correct': {
        const next = [result.country, ...named];
        setNamed(next);
        setMessage({ ok: true, text: t('games.letters.correct', { name: nameOf(result.country) }) });
        // Cleared the whole set — end early with a win rather than idle time.
        if (next.length >= answerSet.length) setPhase('done');
        break;
      }
      case 'duplicate':
        setMessage({ ok: false, text: t('games.letters.duplicate', { name: nameOf(result.country) }) });
        break;
      case 'wrong-letter':
        setMessage({
          ok: false,
          text: t(rule === 'starts' ? 'games.letters.wrongLetterStarts' : 'games.letters.wrongLetterContains', {
            name: nameOf(result.country),
            letter: letter.toUpperCase(),
          }),
        });
        break;
      default:
        setMessage({ ok: false, text: t('games.letters.unknown') });
    }
  }, [phase, letter, rule, text, named, namedIds, answerSet.length, resolver, nameOf, t]);

  if (!allowed) {
    return (
      <Screen title={t('games.letters.title')} subtitle={t('games.common.lockedSubtitle')}>
        <p className="empty-state">{t('games.common.lockedShort')}</p>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  if (phase === 'ready') {
    return (
      <Screen title={t('games.letters.title')} subtitle={t('games.letters.subtitleReady')}>
        <p className="speedrun-intro">{t('games.letters.intro')}</p>
        <div className="letter-modes" role="group" aria-label={t('games.letters.chooseAria')}>
          <button
            type="button"
            className={rule === 'starts' ? 'letter-mode letter-mode--on' : 'letter-mode'}
            aria-pressed={rule === 'starts'}
            onClick={() => setRule('starts')}
          >
            <span className="letter-mode__title">{t('games.letters.startsTitle')}</span>
            <span className="letter-mode__sub">{t('games.letters.startsSub')}</span>
          </button>
          <button
            type="button"
            className={rule === 'contains' ? 'letter-mode letter-mode--on' : 'letter-mode'}
            aria-pressed={rule === 'contains'}
            onClick={() => setRule('contains')}
          >
            <span className="letter-mode__title">{t('games.letters.containsTitle')}</span>
            <span className="letter-mode__sub">{t('games.letters.containsSub')}</span>
          </button>
        </div>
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
        subtitle={t('games.letters.completeSubtitle', {
          title: t(`games.letters.ruleTitle.${rule}`, meta.title),
          letter: letter?.toUpperCase() ?? '',
        })}
      >
        <div className="quiz-summary">
          <p className="quiz-summary__score">{t('games.common.named', { count: named.length })}</p>
          <p className="quiz-summary__pct">
            {t('games.letters.namedCount', { named: named.length, total: answerSet.length })}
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
    <Screen title={t('games.letters.title')}>
      <div className="speedrun-bar">
        <span className={`speedrun-timer${timeLeft <= 5 ? ' speedrun-timer--low' : ''}`}>
          ⏱️ {timeLeft}s
        </span>
        <span className="speedrun-score">✅ {named.length}</span>
      </div>

      <div className="letter-prompt" aria-hidden="true">
        {letter?.toUpperCase()}
      </div>
      <p className="quiz-prompt">
        {rule === 'starts' ? t('games.letters.promptStarts') : t('games.letters.promptContains')}{' '}
        <strong>{letter?.toUpperCase()}</strong>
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
        <ul className="chip-list letter-named" aria-label={t('games.letters.namedListAria')}>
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
