import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { LanguageSelect } from '@/components/LanguageSelect';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useProgress } from '@/app/providers/ProgressProvider';
import { InstallHelp } from '@/features/pwa/InstallHelp';

/** S11 Settings — sound, motion, language, reset progress, privacy/about (PRD §13, FR-020). */
export function SettingsScreen() {
  const { t } = useTranslation();
  const { profile, updateProfile } = useProfile();
  const { reset } = useProgress();

  async function handleReset() {
    if (!window.confirm(t('settings.resetConfirm'))) return;
    await reset();
    // Reload for a clean slate (back to onboarding, since the profile is cleared too).
    window.location.assign(import.meta.env.BASE_URL);
  }

  return (
    <Screen title={t('settings.title')}>
      <div className="settings-group">
        <label className="toggle">
          <span>{t('settings.sound')}</span>
          <input
            type="checkbox"
            checked={profile?.soundEnabled ?? true}
            onChange={(e) => void updateProfile({ soundEnabled: e.target.checked })}
          />
        </label>

        <label className="toggle">
          <span>{t('settings.reducedMotion')}</span>
          <input
            type="checkbox"
            checked={profile?.reducedMotion ?? false}
            onChange={(e) => void updateProfile({ reducedMotion: e.target.checked })}
          />
        </label>

        <LanguageSelect />
      </div>

      <div className="settings-group">
        <h2 className="section-heading">{t('settings.installHeading')}</h2>
        <InstallHelp />
      </div>

      <div className="settings-group">
        <h2 className="section-heading">{t('settings.progressHeading')}</h2>
        <button type="button" className="button button--danger" onClick={() => void handleReset()}>
          {t('settings.reset')}
        </button>
      </div>

      <div className="settings-group">
        <h2 className="section-heading">{t('settings.aboutHeading')}</h2>
        <p className="empty-state">{t('settings.about')}</p>
      </div>
    </Screen>
  );
}
