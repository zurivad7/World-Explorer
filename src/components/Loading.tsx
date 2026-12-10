import { useTranslation } from 'react-i18next';

/** The shared loading fallback, shown briefly while a lazy route chunk loads. */
export function Loading() {
  const { t } = useTranslation();
  return <div className="loading">{t('app.loading')}</div>;
}
