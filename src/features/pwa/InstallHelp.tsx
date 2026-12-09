import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInstallPrompt } from '@/lib/pwa';

/**
 * Installation help for Settings (PRD §19, S11). Offers a one-tap install where the
 * browser supports the prompt (Android/desktop Chromium) and always shows manual
 * steps as a feature-detected fallback; on iOS, where the prompt never fires,
 * manual steps are the whole story.
 */
export function InstallHelp() {
  const { t } = useTranslation();
  const { platform, installed, canPrompt, promptInstall } = useInstallPrompt();
  const [outcome, setOutcome] = useState<'accepted' | 'dismissed' | null>(null);

  if (installed) {
    return (
      <p className="install-help__done">
        <span aria-hidden="true">✅ </span>
        {t('install.done')}
      </p>
    );
  }

  async function handleInstall() {
    const result = await promptInstall();
    if (result === 'accepted' || result === 'dismissed') setOutcome(result);
  }

  return (
    <div className="install-help">
      <p>{t('install.intro')}</p>

      {canPrompt ? (
        <button type="button" className="button button--primary" onClick={() => void handleInstall()}>
          {t('install.button')}
        </button>
      ) : null}

      {outcome === 'dismissed' ? (
        <p className="install-help__note">{t('install.dismissed')}</p>
      ) : null}

      <p className="install-help__steps">
        <strong>{t('install.onThisDevice')}</strong> {t(`install.steps.${platform}`)}
      </p>
    </div>
  );
}
