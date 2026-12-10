import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { SpeakButton } from '@/components/SpeakButton';
import { paths } from '@/app/routes';
import { getCountryById } from '@/data';
import { assetUrl } from '@/lib/assets';
import { useGeoNames } from '@/i18n/useGeoNames';
import { localizedCurrency, localizedLanguage } from '@/i18n/vocab';
import { localizedDemonym, localizedFact, localizedRiver } from '@/i18n/countryExtras';
import { LazyWorldMap } from '@/features/map/LazyWorldMap';
import { formatLatLng } from './format';

/** S04 Country Detail — flag, capital, continent, region, neighbours, facts (PRD §8, §13). */
export function CountryDetailScreen() {
  const { t } = useTranslation();
  const { countryName, capitalName, lang } = useGeoNames();
  const { id } = useParams<{ id: string }>();
  const country = id ? getCountryById(id) : undefined;

  if (!country) {
    return (
      <Screen title={t('country.notFound')}>
        <Link to={paths.map} className="button">
          {t('country.backToMap')}
        </Link>
      </Screen>
    );
  }

  // Localized display names (English falls back to the dataset values).
  const name = countryName(country);
  const capital = capitalName(country);
  const continentLabel = t(`geo.continents.${country.continent}`, country.continent);
  const regionLabel = t(`geo.regions.${country.region}`, country.region);

  const neighbours = country.neighbours
    .map((n) => getCountryById(n))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  // Verifiable "good to know" facts (present where available in the dataset).
  const goodToKnow: { label: string; value: string }[] = [];
  if (country.currency) {
    goodToKnow.push({
      label: t('country.facts.money'),
      value: country.currency.symbol
        ? `${localizedCurrency(country.currency.name, lang)} (${country.currency.symbol})`
        : localizedCurrency(country.currency.name, lang),
    });
  }
  if (country.languages.length > 0) {
    goodToKnow.push({
      label: t('country.facts.language'),
      value: country.languages.map((l) => localizedLanguage(l, lang)).join(', '),
    });
  }
  if (country.area > 0) {
    goodToKnow.push({ label: t('country.facts.landSize'), value: `${country.area.toLocaleString('en')} km²` });
  }
  goodToKnow.push({
    label: t('country.facts.seaCoast'),
    value: country.landlocked ? t('country.facts.landlocked') : t('country.facts.hasCoast'),
  });
  if (country.notableRiver) {
    goodToKnow.push({
      label: t('country.facts.majorRiver'),
      value: localizedRiver(country.notableRiver, lang),
    });
  }
  if (country.callingCode) {
    goodToKnow.push({ label: t('country.facts.phoneCode'), value: country.callingCode });
  }
  if (country.tld) {
    goodToKnow.push({ label: t('country.facts.internetEnding'), value: country.tld });
  }
  if (country.demonym) {
    goodToKnow.push({
      label: t('country.facts.peopleCalled'),
      value: localizedDemonym(country.id, country.demonym, lang),
    });
  }
  if (country.latlng) {
    goodToKnow.push({ label: t('country.facts.latLng'), value: formatLatLng(country.latlng) });
  }

  return (
    <Screen
      title={name}
      subtitle={`${continentLabel} • ${regionLabel}`}
      titleAction={<SpeakButton text={name} />}
    >
      <img
        className="country-flag"
        src={assetUrl(country.flagAsset)}
        alt={t('country.flagOf', { name })}
        width={120}
        height={90}
        loading="lazy"
      />

      <LazyWorldMap
        focusId={country.id}
        highlightedIds={new Set([country.id])}
        ariaLabel={t('country.mapAria', { name })}
        className="world-map--detail"
        {...(country.latlng ? { markerLatLng: country.latlng } : {})}
      />

      <dl className="detail-list">
        <div className="detail-list__row">
          <dt>{t('country.capital')}</dt>
          <dd>
            <span className="detail-list__value-with-audio">
              {capital}
              <SpeakButton text={capital} />
            </span>
          </dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('country.continent')}</dt>
          <dd>{continentLabel}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('country.region')}</dt>
          <dd>{regionLabel}</dd>
        </div>
      </dl>

      {country.capitalNote ? <p className="detail-note">ℹ️ {country.capitalNote}</p> : null}

      <h2 className="section-heading">{t('country.goodToKnow')}</h2>
      <dl className="detail-list">
        {goodToKnow.map((row) => (
          <div key={row.label} className="detail-list__row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>

      {country.facts.length > 0 ? (
        <>
          <h2 className="section-heading">{t('country.didYouKnow')}</h2>
          <ul className="fact-list">
            {country.facts.map((fact) => (
              <li key={fact.text}>{localizedFact(fact.text, lang)}</li>
            ))}
          </ul>
        </>
      ) : null}

      {neighbours.length > 0 ? (
        <>
          <h2 className="section-heading">{t('country.neighbours')}</h2>
          <ul className="chip-list">
            {neighbours.map((n) => (
              <li key={n.id}>
                <Link to={paths.country(n.id)} className="chip">
                  {countryName(n)}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <Link to={paths.playCountry(country.id)} className="button button--primary">
        {t('country.playThisCountry')}
      </Link>
    </Screen>
  );
}
