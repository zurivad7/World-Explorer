import { useTranslation } from 'react-i18next';
import { LANGUAGES, LANGUAGE_LABELS, type Language } from '@/types';
import { useProfile } from '@/app/providers/ProfileProvider';
import { setLanguage } from '@/i18n';

interface LanguageSelectProps {
  /**
   * `field` (default) renders a full form field with a visible label — used in
   * Onboarding, Settings, and on the Home screen. `compact` renders just the
   * `<select>` with an accessible label, for the global header.
   */
  variant?: 'field' | 'compact';
}

/**
 * Language picker. It changes the live UI language immediately (cached by the i18n
 * detector) and, when a profile exists, persists the choice so it survives restarts
 * and other sessions. Used before a profile exists (Onboarding) and after (Home,
 * Settings, and the global header).
 */
export function LanguageSelect({ variant = 'field' }: LanguageSelectProps) {
  const { t, i18n } = useTranslation();
  const { profile, updateProfile } = useProfile();
  const current = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0] ?? 'en';
  const value: Language = (LANGUAGES as readonly string[]).includes(current)
    ? (current as Language)
    : 'en';

  async function onChange(next: Language) {
    await setLanguage(next);
    if (profile) await updateProfile({ language: next });
  }

  const options = LANGUAGES.map((lng) => (
    <option key={lng} value={lng}>
      {LANGUAGE_LABELS[lng]}
    </option>
  ));

  if (variant === 'compact') {
    return (
      <select
        className="language-select__compact"
        aria-label={t('language.label')}
        value={value}
        onChange={(e) => void onChange(e.target.value as Language)}
      >
        {options}
      </select>
    );
  }

  return (
    <label className="field language-select">
      <span className="field__label">{t('language.label')}</span>
      <select
        className="field__input"
        value={value}
        onChange={(e) => void onChange(e.target.value as Language)}
      >
        {options}
      </select>
    </label>
  );
}
