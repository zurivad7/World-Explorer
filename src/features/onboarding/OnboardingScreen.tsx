import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { LanguageSelect } from '@/components/LanguageSelect';
import { paths } from '@/app/routes';
import { useProfile } from '@/app/providers/ProfileProvider';
import { AGE_BANDS, type AgeBand } from '@/types';

/** S02 Onboarding — age band, optional nickname, brief safety note (PRD §13). */
export function OnboardingScreen() {
  const { t } = useTranslation();
  const { initProfile } = useProfile();
  const navigate = useNavigate();
  const [ageBand, setAgeBand] = useState<AgeBand | null>(null);
  const [nickname, setNickname] = useState('');

  async function start() {
    if (!ageBand) return;
    await initProfile(ageBand, nickname);
    navigate(paths.home);
  }

  return (
    <Screen title={t('onboarding.title')} subtitle={t('onboarding.subtitle')}>
      <LanguageSelect />

      <fieldset className="choice-group">
        <legend className="choice-group__legend">{t('onboarding.ageLegend')}</legend>
        {AGE_BANDS.map((band) => (
          <button
            key={band}
            type="button"
            className={ageBand === band ? 'choice choice--selected' : 'choice'}
            aria-pressed={ageBand === band}
            onClick={() => setAgeBand(band)}
          >
            {t(`onboarding.age.${band}`)}
          </button>
        ))}
      </fieldset>

      <label className="field">
        <span className="field__label">{t('onboarding.nicknameLabel')}</span>
        <input
          className="field__input"
          type="text"
          value={nickname}
          maxLength={20}
          onChange={(e) => setNickname(e.target.value)}
          placeholder={t('onboarding.nicknamePlaceholder')}
        />
      </label>

      <p className="safety-note">{t('onboarding.safety')}</p>

      <button type="button" className="button button--primary" disabled={!ageBand} onClick={start}>
        {t('onboarding.start')}
      </button>
    </Screen>
  );
}
