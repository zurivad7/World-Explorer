import { useTranslation } from 'react-i18next';
import { speak, speechSupported } from '@/lib/speech';

interface SpeakButtonProps {
  /** The exact text to pronounce. */
  text: string;
  /** Friendly name for the accessible label; defaults to `text`. */
  label?: string;
  /** BCP-47 language tag for voice selection. Defaults to the active UI language. */
  lang?: string;
}

/** Map an app language code to a BCP-47 tag the speech engine uses to pick a voice. */
const SPEECH_LANG: Record<string, string> = { en: 'en-US', nl: 'nl-NL' };

/**
 * A small "hear it" button that speaks `text` aloud. Renders nothing when the
 * browser has no speech support, so callers can place it unconditionally. The text
 * is read with a voice for the active language (so a Dutch country name is spoken by
 * a Dutch voice, where the device has one), unless a `lang` is passed explicitly.
 */
export function SpeakButton({ text, label, lang }: SpeakButtonProps) {
  const { t, i18n } = useTranslation();
  if (!speechSupported()) return null;
  const name = label ?? text;
  const base = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0] ?? 'en';
  const speechLang = lang ?? SPEECH_LANG[base] ?? base;
  return (
    <button
      type="button"
      className="speak-button"
      aria-label={t('speak.ariaLabel', { name })}
      title={t('speak.title', { name })}
      onClick={() => speak(text, speechLang)}
    >
      <span aria-hidden="true">🔊</span>
    </button>
  );
}
