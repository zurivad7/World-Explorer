import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { LanguageSelect } from '@/components/LanguageSelect';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';

const tiles = [
  { to: paths.map, key: 'explore', icon: '🗺️' },
  { to: paths.play, key: 'play', icon: '🎮' },
  { to: paths.passport, key: 'passport', icon: '🛂' },
  { to: paths.dailyChallenge, key: 'daily', icon: '⭐' },
];

/** S01 Home — Explore, Play, Passport, Daily Challenge. Uncluttered (PRD §13). */
export function HomeScreen() {
  const { t } = useTranslation();
  const { profile } = useProfile();
  const greeting = profile?.nickname
    ? t('home.welcomeBack', { name: profile.nickname })
    : t('home.welcome');

  return (
    <Screen title={greeting} subtitle={t('home.subtitle')}>
      <div className="tile-grid">
        {tiles.map((tile) => (
          <Link key={tile.key} to={tile.to} className="tile">
            <span className="tile__icon" aria-hidden="true">
              {tile.icon}
            </span>
            <span className="tile__label">{t(`home.tiles.${tile.key}`)}</span>
          </Link>
        ))}
      </div>
      <div className="home-language">
        <LanguageSelect />
      </div>
    </Screen>
  );
}
