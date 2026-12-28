import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  featureBounds,
  featureCountryId,
  resolveCountryState,
  styleForState,
  type CountryFeature,
  type CountryFeatureCollection,
  type MapStateInput,
} from './mapModel';
import { loadCountryGeometry } from './geometry';
import type { Continent } from '@/types';

export interface WorldMapProps extends MapStateInput {
  /** Called with a country id when a country polygon is tapped/clicked. */
  onSelectCountry?: (id: string) => void;
  /** Fit the view to this country; if omitted, fit to all countries. */
  focusId?: string;
  /**
   * [lat, lng] fallback pin for the focused country. Used when that country is too
   * small to have its own polygon (micro-states): we drop a marker and centre on it.
   */
  markerLatLng?: [number, number] | undefined;
  /** Optionally show OpenStreetMap tiles under the polygons (off by default; PRD §16/§20). */
  showTiles?: boolean;
  /** Disable panning/zooming (e.g. a static country thumbnail). */
  interactive?: boolean;
  /**
   * Country id → continent, used to tint undiscovered countries by region so the
   * map reads as orientable areas rather than one uniform colour. Must be stable
   * (e.g. a useCallback) so it does not churn the restyle effect.
   */
  continentOf?: (id: string) => Continent | undefined;
  /**
   * Zoom the view to frame these [lat, lng] points (e.g. a "find it" question frames
   * the target country's centroid together with its neighbours'), so the search area
   * is small and the target is a comfortable tap size. Centroids are used rather than
   * polygon bounds on purpose: a country with far-flung overseas territory (France,
   * Russia…) would otherwise blow the view up to the whole globe. No country is
   * highlighted, so the exact answer isn't singled out. Ignored when `focusId` is set.
   */
  fitPoints?: Array<[number, number]>;
  /**
   * Stable token for `fitPoints`: the fit only re-runs when this changes, so callers
   * can pass a fresh array each render without re-zooming (e.g. the current question's
   * answer id). Required for `fitPoints` to take effect after the first paint.
   */
  fitKey?: string;
  /**
   * Country id → display name for hover/tap tooltips, in the active language.
   * Falls back to the (English) geometry name when omitted. Evaluated per tooltip
   * open, so it tracks language changes; may be a fresh function each render.
   */
  nameOf?: (id: string) => string;
  ariaLabel?: string;
  className?: string;
}

const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; OpenStreetMap contributors';

function polygonStyle(id: string, state: MapStateInput, continent?: Continent): L.PathOptions {
  const s = styleForState(resolveCountryState(id, state), continent);
  return { color: s.stroke, weight: s.strokeWidth, fillColor: s.fill, fillOpacity: s.fillOpacity };
}

/**
 * Leaflet-backed world map. This is the *only* place Leaflet is used; it consumes
 * the pure model in mapModel.ts and emits plain country ids. Renders country
 * polygons with no tile layer by default, so it works fully offline (PRD §16/§20).
 */
export function WorldMap({
  onSelectCountry,
  focusId,
  markerLatLng,
  showTiles = false,
  interactive = true,
  continentOf,
  fitPoints,
  fitKey,
  nameOf,
  ariaLabel,
  className,
  ...stateInput
}: WorldMapProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.GeoJSON | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);

  // Keep the latest callback/state without re-initialising the map.
  const onSelectRef = useRef(onSelectCountry);
  onSelectRef.current = onSelectCountry;
  const stateRef = useRef<MapStateInput>(stateInput);
  stateRef.current = stateInput;
  const continentOfRef = useRef(continentOf);
  continentOfRef.current = continentOf;
  const fitPointsRef = useRef(fitPoints);
  fitPointsRef.current = fitPoints;
  const nameOfRef = useRef(nameOf);
  nameOfRef.current = nameOf;

  // Initialise the Leaflet map once, then load + render geometry.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      attributionControl: showTiles,
      minZoom: 1,
      // Cap zoom-in: the vector geometry turns blocky past this, and it stops kids
      // zooming off into a single country by accident.
      maxZoom: 7,
      // Keep the view on the world: you can't pan/zoom out into empty grey space.
      maxBounds: [
        [-90, -180],
        [90, 180],
      ],
      maxBoundsViscosity: 1,
      // Render polygons on a canvas — far smoother on phones with ~190 shapes.
      preferCanvas: true,
      // Polygons are unwrapped past ±180° at build time (Russia/Fiji); disabling
      // world-copy avoids duplicating those small overhangs on the opposite edge.
      worldCopyJump: false,
    });
    mapRef.current = map;
    map.setView([20, 0], 1);

    if (showTiles) {
      L.tileLayer(OSM_URL, { attribution: OSM_ATTRIBUTION, noWrap: false }).addTo(map);
    }

    let cancelled = false;

    loadCountryGeometry()
      .then((geo: CountryFeatureCollection) => {
        if (cancelled) return;
        const layer = L.geoJSON(geo, {
          style: (f) => {
            const id = (f as CountryFeature).id as string;
            return polygonStyle(id, stateRef.current, continentOfRef.current?.(id));
          },
          onEachFeature: (feature, lyr) => {
            const id = featureCountryId(feature as CountryFeature);
            if (!id) return;
            lyr.on('click', () => onSelectRef.current?.(id));
            const fallbackName = (feature as CountryFeature).properties?.name ?? id;
            // Tooltip content is a function so it re-reads the (possibly localized)
            // name each time it opens — tracks language changes without rebinding.
            if ('bindTooltip' in lyr) {
              lyr.bindTooltip(() => nameOfRef.current?.(id) ?? fallbackName, { sticky: true });
            }
          },
        }).addTo(map);
        layerRef.current = layer;

        // Fit the whole world only when nothing narrows the view; a focused
        // country or a region zoom is handled by their own effects below.
        if (!focusId && !(fitPointsRef.current && fitPointsRef.current.length > 0)) {
          const b = layer.getBounds();
          if (b.isValid()) map.fitBounds(b, { padding: [8, 8] });
        }
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    // Keep sizing correct in responsive layouts.
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      cancelled = true;
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // Re-init only when interactivity/tiles change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive, showTiles]);

  // Restyle when selection/discovered/mastered/highlighted change.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.eachLayer((lyr) => {
      const feature = (lyr as L.Layer & { feature?: CountryFeature }).feature;
      const id = feature ? featureCountryId(feature) : undefined;
      if (id && 'setStyle' in lyr) {
        (lyr as L.Path).setStyle(polygonStyle(id, stateInput, continentOf?.(id)));
      }
    });
    // stateInput is spread from props; depend on its parts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    stateInput.selectedId,
    stateInput.discoveredIds,
    stateInput.masteredIds,
    stateInput.highlightedIds,
    ready,
  ]);

  // Fit to a specific country when asked. If it has no polygon (a micro-state too
  // small to draw), drop a marker at markerLatLng and centre on it instead, so the
  // country is still shown rather than leaving the whole world unhighlighted.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer || !focusId) return;

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }

    let found = false;
    layer.eachLayer((lyr) => {
      const feature = (lyr as L.Layer & { feature?: CountryFeature }).feature;
      if (feature && featureCountryId(feature) === focusId) {
        found = true;
        const bounds = featureBounds(feature);
        if (bounds) map.fitBounds(bounds, { padding: [12, 12], maxZoom: 6 });
      }
    });

    if (!found && markerLatLng) {
      const marker = L.circleMarker(markerLatLng, {
        radius: 8,
        color: '#0d3f6e',
        weight: 3,
        fillColor: '#f5a623',
        fillOpacity: 1,
        className: 'country-pin',
      }).addTo(map);
      markerRef.current = marker;
      map.setView(markerLatLng, 5);
    }
  }, [focusId, markerLatLng, ready]);

  // Zoom to frame a set of [lat, lng] points (e.g. a "find it" question frames the
  // target's centroid together with its neighbours'), so the search area is small and
  // the target is a comfortable tap size — without singling out the answer. `focusId`
  // wins over this. `fitKey` is a stable primitive, so this only re-runs when the
  // question actually changes — callers may pass a fresh array each render.
  useEffect(() => {
    const map = mapRef.current;
    const pts = fitPointsRef.current;
    if (!map || focusId || !pts || pts.length === 0) return;

    const bounds = L.latLngBounds(pts.map(([lat, lng]) => [lat, lng] as [number, number]));
    // A lone country (an island with no land neighbours) shouldn't zoom in as hard as
    // a cluster, or it fills the frame with sea. Generous padding keeps the whole of
    // each framed country on screen around its centroid.
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: pts.length <= 1 ? 4 : 5 });
  }, [fitKey, focusId, ready]);

  if (error) {
    return (
      <div className={className ? `world-map world-map--error ${className}` : 'world-map world-map--error'}>
        <p>{t('map.error')}</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={className ? `world-map ${className}` : 'world-map'}
      role="application"
      aria-label={ariaLabel ?? t('map.mapAria')}
    />
  );
}
