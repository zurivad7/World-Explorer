import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import type { WorldMapProps } from './WorldMap';

const WorldMap = lazy(() => import('./WorldMap').then((m) => ({ default: m.WorldMap })));

/**
 * Code-split entry point for the map. Leaflet and the geometry only load when a
 * map is actually rendered, keeping the initial bundle small (PRD §23).
 */
export function LazyWorldMap(props: WorldMapProps) {
  const { t } = useTranslation();
  return (
    <Suspense fallback={<div className="world-map world-map--loading">{t('map.loading')}</div>}>
      <WorldMap {...props} />
    </Suspense>
  );
}
