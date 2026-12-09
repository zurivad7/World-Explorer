import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { LANGUAGES, type Language } from '@/types';
import en from './locales/en.json';
import nl from './locales/nl.json';

/** Where the detector caches the chosen language (also mirrored into the Profile). */
export const LANGUAGE_STORAGE_KEY = 'we.lang';

/**
 * i18n setup (Phase 1). English is the default and fallback; Dutch is the first
 * opt-in language. The detector reads a cached choice (localStorage) first, then the
 * browser, falling back to English — so existing behaviour is unchanged unless a user
 * explicitly picks another language.
 */
void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      nl: { translation: nl },
    },
    fallbackLng: 'en',
    supportedLngs: LANGUAGES as unknown as string[],
    nonExplicitSupportedLngs: true, // treat "nl-NL" as "nl"
    interpolation: { escapeValue: false }, // React already escapes
    react: { useSuspense: false }, // resources are bundled synchronously — no loading state
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  });

/** Keep the document's lang attribute in step with the active language (a11y + SEO). */
function syncHtmlLang(lng: string): void {
  if (typeof document !== 'undefined') document.documentElement.lang = lng.split('-')[0] ?? 'en';
}
syncHtmlLang(i18n.language || 'en');
i18n.on('languageChanged', syncHtmlLang);

/** Change the UI language and cache it (via the detector). Safe to call anywhere. */
export function setLanguage(language: Language): Promise<unknown> {
  return i18n.changeLanguage(language);
}

export default i18n;
