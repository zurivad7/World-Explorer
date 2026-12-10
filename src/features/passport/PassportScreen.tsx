import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { getCountriesByContinent } from '@/data';
import { assetUrl } from '@/lib/assets';
import { useProgress } from '@/app/providers/ProgressProvider';
import { useGeoNames } from '@/i18n/useGeoNames';
import { CONTINENTS } from '@/types';

/**
 * S08 Passport — continents, completion progress, and country "stamps" (PRD §9, §13).
 * Reads discovered countries from persisted progress.
 */
export function PassportScreen() {
  const { t } = useTranslation();
  const { countryName, lang } = useGeoNames();
  const { discoveredCountryIds } = useProgress();
  const byContinent = getCountriesByContinent();

  const discoveredCountries = [...byContinent.values()]
    .flat()
    .filter((c) => discoveredCountryIds.has(c.id))
    .sort((a, b) => countryName(a).localeCompare(countryName(b), lang));

  const total = [...byContinent.values()].reduce((n, list) => n + list.length, 0);

  return (
    <Screen
      title={t('passport.title')}
      subtitle={t('passport.subtitle', { count: discoveredCountryIds.size, total })}
    >
      <div className="filter-row">
        <Link to={paths.achievements} className="chip">
          🏅 {t('passport.badges')}
        </Link>
        <Link to={paths.progress} className="chip">
          📈 {t('passport.myProgress')}
        </Link>
      </div>

      <ul className="continent-progress">
        {CONTINENTS.map((continent) => {
          const countries = byContinent.get(continent) ?? [];
          if (countries.length === 0) return null;
          const found = countries.filter((c) => discoveredCountryIds.has(c.id)).length;
          const pct = Math.round((found / countries.length) * 100);
          return (
            <li key={continent} className="continent-progress__row">
              <div className="continent-progress__head">
                <span>{t(`geo.continents.${continent}`, continent)}</span>
                <span className="continent-progress__count">
                  {found} / {countries.length}
                </span>
              </div>
              <div className="mini-bar">
                <div className="mini-bar__fill" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="section-heading">{t('passport.stamps')}</h2>
      {discoveredCountries.length === 0 ? (
        <p className="empty-state">
          {t('passport.stampsEmpty')}{' '}
          <Link to={paths.play}>{t('passport.playAGame')}</Link>
        </p>
      ) : (
        <div className="stamp-grid">
          {discoveredCountries.map((c) => (
            <Link key={c.id} to={paths.country(c.id)} className="stamp" title={countryName(c)}>
              <img src={assetUrl(c.flagAsset)} alt="" width={44} height={33} loading="lazy" />
              <span className="stamp__name">{countryName(c)}</span>
            </Link>
          ))}
        </div>
      )}
    </Screen>
  );
}
