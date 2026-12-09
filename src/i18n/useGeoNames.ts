import { useTranslation } from 'react-i18next';
import type { Country } from '@/types';
import { localizedCapitalName, localizedCountryName } from './geoNames';

/**
 * Resolve country and capital display names in the active language. Re-renders on
 * language change (via `useTranslation`). English falls back to the dataset names.
 */
export function useGeoNames() {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language || 'en';
  return {
    lang,
    countryName: (c: Pick<Country, 'id' | 'name'>) => localizedCountryName(c, lang),
    capitalName: (c: Pick<Country, 'id' | 'capital'>) => localizedCapitalName(c, lang),
  };
}
