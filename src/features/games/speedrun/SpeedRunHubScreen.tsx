import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { isSpeedRunAllowed } from './age';
import { SPEED_RUN_MODES } from './speedRunModes';

/** Speed Run hub — three timed challenges, for ages 8+ (PRD age bands §7). */
export function SpeedRunHubScreen() {
  const { t } = useTranslation();
  const { profile } = useProfile();

  if (!isSpeedRunAllowed(profile?.ageBand)) {
    return (
      <Screen title={t('games.speedHub.title')} subtitle={t('games.common.lockedSubtitle')}>
        <p className="empty-state">{t('games.speedHub.lockedBody')}</p>
        <Link to={paths.play} className="button">
          {t('games.common.backToGames')}
        </Link>
      </Screen>
    );
  }

  return (
    <Screen title={t('games.speedHub.title')} subtitle={t('games.speedHub.subtitle')}>
      <div className="card-grid">
        {SPEED_RUN_MODES.map((mode) => (
          <Link key={mode.kind} to={paths.speedRunGame(mode.kind)} className="game-card game-card--speed">
            <span className="game-card__icon" aria-hidden="true">
              {mode.icon}
            </span>
            <span className="game-card__title">{t(`games.speedModes.${mode.kind}.title`, mode.title)}</span>
            <span className="game-card__blurb">{t(`games.speedModes.${mode.kind}.blurb`, mode.blurb)}</span>
          </Link>
        ))}
        <Link to={paths.speedRunLetters} className="game-card game-card--speed">
          <span className="game-card__icon" aria-hidden="true">
            🔤
          </span>
          <span className="game-card__title">{t('games.speedHub.countryLettersTitle')}</span>
          <span className="game-card__blurb">{t('games.speedHub.countryLettersBlurb')}</span>
        </Link>
        <Link to={paths.speedRunLengths} className="game-card game-card--speed">
          <span className="game-card__icon" aria-hidden="true">
            🔢
          </span>
          <span className="game-card__title">{t('games.speedHub.letterCountTitle')}</span>
          <span className="game-card__blurb">{t('games.speedHub.letterCountBlurb')}</span>
        </Link>
        <Link to={paths.speedRunCapitals} className="game-card game-card--speed">
          <span className="game-card__icon" aria-hidden="true">
            🏛️
          </span>
          <span className="game-card__title">{t('games.speedHub.capitalLettersTitle')}</span>
          <span className="game-card__blurb">{t('games.speedHub.capitalLettersBlurb')}</span>
        </Link>
      </div>
      <Link to={paths.play} className="button">
        {t('games.common.backToGames')}
      </Link>
    </Screen>
  );
}
