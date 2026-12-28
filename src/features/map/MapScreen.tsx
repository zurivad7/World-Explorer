import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { paths } from '@/app/routes';
import { countries, getCountryById } from '@/data';
import { CONTINENTS, type Continent } from '@/types';
import { assetUrl } from '@/lib/assets';
import { useProgress } from '@/app/providers/ProgressProvider';
import { useGeoNames } from '@/i18n/useGeoNames';
import { MASTERED_THRESHOLD } from '@/lib/game-engine';
import { LazyWorldMap } from './LazyWorldMap';

/**
 * S03 World Map — Phase 1 shows a searchable, filterable country list with flags
 * so Explore → Country Detail works. The interactive Leaflet map (with the same
 * data behind it) arrives in Phase 2; basic browsing never depends on tiles.
 */
export function MapScreen() {
  const { t } = useTranslation();
  const { countryName, capitalName, lang } = useGeoNames();
  const navigate = useNavigate();
  const { discoveredCountryIds, progressByKey } = useProgress();
  const [continent, setContinent] = useState<Continent | 'all'>('all');
  const [query, setQuery] = useState('');

  // Country id → continent, so the map tints undiscovered countries by region.
  // Stable so typing in the search box doesn't restyle the whole map.
  const continentOf = useCallback((id: string) => getCountryById(id)?.continent, []);

  // Country id → localized display name for map tooltips.
  const nameOf = useCallback(
    (id: string) => {
      const c = getCountryById(id);
      return c ? countryName(c) : id;
    },
    [countryName],
  );

  const masteredIds = useMemo(() => {
    const ids = new Set<string>();
    for (const id of discoveredCountryIds) {
      if ((progressByKey.get(id)?.masteryScore ?? 0) >= MASTERED_THRESHOLD) ids.add(id);
    }
    return ids;
  }, [discoveredCountryIds, progressByKey]);

  const usedContinents = useMemo(
    () => CONTINENTS.filter((c) => countries.some((country) => country.continent === c)),
    []
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (c: (typeof countries)[number]) => {
      if (!q) return true;
      // Match the English name/capital and the localized ones, so search works
      // whichever language the player types in.
      return [c.name, c.capital, countryName(c), capitalName(c)].some((s) =>
        s.toLowerCase().includes(q)
      );
    };
    return countries
      .filter((c) => continent === 'all' || c.continent === continent)
      .filter(matches)
      .sort((a, b) => countryName(a).localeCompare(countryName(b), lang));
  }, [continent, query, countryName, capitalName, lang]);

  return (
    <Screen title={t('map.title')} subtitle={t('map.subtitle')}>
      <LazyWorldMap
        ariaLabel={t('map.mapAria')}
        onSelectCountry={(id) => navigate(paths.country(id))}
        discoveredIds={discoveredCountryIds}
        masteredIds={masteredIds}
        continentOf={continentOf}
        nameOf={nameOf}
        className="world-map--explore"
      />

      <p className="map-hint">{t('map.hint')}</p>

      <label className="field">
        <span className="field__label">{t('map.searchLabel')}</span>
        <input
          className="field__input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('map.searchPlaceholder')}
        />
      </label>

      <div className="filter-row" role="group" aria-label={t('map.filterAria')}>
        <button
          type="button"
          className={continent === 'all' ? 'chip chip--selected' : 'chip'}
          aria-pressed={continent === 'all'}
          onClick={() => setContinent('all')}
        >
          {t('map.all')}
        </button>
        {usedContinents.map((c) => (
          <button
            key={c}
            type="button"
            className={continent === c ? 'chip chip--selected' : 'chip'}
            aria-pressed={continent === c}
            onClick={() => setContinent(c)}
          >
            {t(`geo.continents.${c}`, c)}
          </button>
        ))}
      </div>

      <p className="result-count">{t('map.resultCount', { count: visible.length })}</p>

      <ul className="country-list">
        {visible.map((c) => (
          <li key={c.id}>
            <Link to={paths.country(c.id)} className="country-list__item">
              <img
                className="country-list__flag"
                src={assetUrl(c.flagAsset)}
                alt=""
                width={32}
                height={24}
                loading="lazy"
              />
              <span className="country-list__name">{countryName(c)}</span>
              <span className="country-list__continent">{t(`geo.continents.${c.continent}`, c.continent)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
