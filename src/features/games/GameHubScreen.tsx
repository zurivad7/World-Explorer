import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import { localDateKey } from '@/lib/game-engine';
import { PILLAR_META } from './gameModes';
import { availableGameModes } from './availability';
import { isSpeedRunAllowed } from './speedrun/age';

/** S05 Game Hub — six game cards + daily challenge + Speed Run (PRD §13). */
export function GameHubScreen() {
  const { t } = useTranslation();
  const { profile } = useProfile();
  const { stats } = useProgress();
  const dailyDone = stats.lastDailyDate === localDateKey();
  const ageBand = profile?.ageBand ?? '8-10';
  const showSpeedRun = isSpeedRunAllowed(profile?.ageBand);
  // Only show cards the player's age band actually has questions for, so a card never
  // opens to an empty "no questions" screen (QA — see availability.ts).
  const available = availableGameModes(ageBand);

  return (
    <Screen title={t('games.hub.title')} subtitle={t('games.hub.subtitle')}>
      <Link to={paths.dailyChallenge} className="daily-card">
        <span className="daily-card__icon" aria-hidden="true">
          ⭐
        </span>
        <span className="daily-card__text">
          <span className="daily-card__title">{t('games.hub.dailyTitle')}</span>
          <span className="daily-card__blurb">
            {dailyDone ? t('games.hub.dailyDone') : t('games.hub.dailyBlurb')}
          </span>
        </span>
      </Link>

      {showSpeedRun ? (
        <Link to={paths.speedRun} className="daily-card daily-card--speed">
          <span className="daily-card__icon" aria-hidden="true">
            ⚡
          </span>
          <span className="daily-card__text">
            <span className="daily-card__title">{t('games.hub.speedRunTitle')}</span>
            <span className="daily-card__blurb">{t('games.hub.speedRunBlurb')}</span>
          </span>
        </Link>
      ) : null}

      {PILLAR_META.map((pillar) => {
        const modes = available.filter((m) => m.pillar === pillar.pillar);
        if (modes.length === 0) return null;
        const pillarTitle = t(`games.pillars.${pillar.pillar}.title`, pillar.title);
        return (
          <section key={pillar.pillar} className="pillar" aria-label={pillarTitle}>
            <h2 className="pillar__heading">
              <span className="pillar__icon" aria-hidden="true">
                {pillar.icon}
              </span>
              <span className="pillar__title">{pillarTitle}</span>
              <span className="pillar__blurb">{t(`games.pillars.${pillar.pillar}.blurb`, pillar.blurb)}</span>
            </h2>
            <div className="card-grid">
              {modes.map((meta) => (
                <Link key={meta.mode} to={paths.game(meta.mode)} className="game-card">
                  <span className="game-card__icon" aria-hidden="true">
                    {meta.icon}
                  </span>
                  <span className="game-card__title">{t(`games.modes.${meta.mode}.title`, meta.title)}</span>
                  <span className="game-card__blurb">{t(`games.modes.${meta.mode}.blurb`, meta.blurb)}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </Screen>
  );
}
