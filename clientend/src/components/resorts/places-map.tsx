"use client";

import { useEffect, useRef, useState } from 'react';
import type * as MapLibre from 'maplibre-gl';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import type { ExplorePlace } from '@/lib/explore';
import { countryBounds, createExploreMapStyle } from '@/lib/terrain-map';
import { assetURL } from '@/lib/api';
import { horizontalWheelPan } from '@/lib/map-gestures';
import FlatPlacesMap from './flat-places-map';

type Props = {
  places: ExplorePlace[]; district: boolean; selectedId: string | null; relatedIds: string[];
  stays: boolean; stayNames: Record<string, string>; stayPrices: Record<string, number>;
  terrain: boolean; basemap: 'satellite' | 'streets';
  onEnter: () => void; onSelect: (id: string) => void;
};
type Runtime = { gl: typeof MapLibre; map: MapLibre.Map; bounds: MapLibre.LngLatBounds; markers: MapLibre.Marker[] };

export default function PlacesMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const runtime = useRef<Runtime | null>(null);
  const current = useRef(props);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [tileNotice, setTileNotice] = useState('');
  current.current = props;

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const abort = new AbortController();
    setError(''); setReady(false); setTileNotice('');
    async function start() {
      try {
        const [gl, response] = await Promise.all([import('maplibre-gl'), fetch('/maps/bangladesh-districts.json', { signal: abort.signal })]);
        if (!response.ok) throw new Error('The district map could not be loaded.');
        const geo = await response.json() as FeatureCollection<Geometry, { name: string }>;
        if (disposed || !container.current) return;
        const feature = geo.features.find(item => item.properties.name === 'Bandarban');
        if (!feature) throw new Error('Bandarban boundary is missing.');
        const bounds = new gl.LngLatBounds();
        const extend = (coordinates: Position | Position[] | Position[][] | Position[][][]) => {
          if (typeof coordinates[0] === 'number') bounds.extend(coordinates as [number, number]);
          else for (const item of coordinates) extend(item as Position);
        };
        if (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon') extend(feature.geometry.coordinates);
        let map: MapLibre.Map;
        try {
          map = new gl.Map({ container: container.current, style: createExploreMapStyle(geo), center: [90.4, 23.7], zoom: 6,
            minZoom: 5, maxZoom: 17, maxPitch: 75,
            scrollZoom: true, touchZoomRotate: true, touchPitch: true, dragRotate: true, dragPan: true,
            cooperativeGestures: false, attributionControl: { compact: true }, renderWorldCopies: false,
          });
        } catch {
          if (!disposed) setFallback(true);
          return;
        }
        runtime.current = { gl, map, bounds, markers: [] };
        map.dragPan.enable();
        map.scrollZoom.enable();
        map.scrollZoom.setWheelZoomRate(1 / 450);
        map.touchZoomRotate.enable();
        const canvas = map.getCanvas();
        const panHorizontally = (event: WheelEvent) => {
          const delta = horizontalWheelPan(event, canvas.clientWidth);
          if (delta === null) return;
          event.preventDefault(); event.stopImmediatePropagation();
          map.panBy([delta, 0], { duration: 0 });
        };
        canvas.addEventListener('wheel', panHorizontally, { passive: false, capture: true });
        map.addControl(new gl.NavigationControl({ visualizePitch: true }), 'top-right');
        map.addControl(new gl.ScaleControl({ unit: 'metric' }), 'bottom-left');
        map.on('style.load', () => { if (!disposed) setReady(true); });
        map.on('error', event => {
          if (disposed) return;
          const sourceId = 'sourceId' in event ? event.sourceId : undefined;
          if (sourceId === 'elevation' || sourceId === 'hillshade') setTileNotice('Elevation tiles are unavailable. You can still explore the map and its places.');
          else if (sourceId === 'satellite' || sourceId === 'streets') setTileNotice('Some map imagery could not load. Try switching the map view.');
        });
        map.on('click', 'bandarban-fill', () => { if (!current.current.district) current.current.onEnter(); });
        map.on('mouseenter', 'bandarban-fill', () => { if (!current.current.district) map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'bandarban-fill', () => { map.getCanvas().style.cursor = ''; });
        const districtButton = document.createElement('button');
        districtButton.className = 'terrain-district-label';
        districtButton.textContent = 'BANDARBAN ↗';
        districtButton.setAttribute('aria-label', 'Explore Bandarban district');
        districtButton.addEventListener('click', event => { event.stopPropagation(); current.current.onEnter(); });
        const districtMarker = new gl.Marker({ element: districtButton }).setLngLat([92.35, 21.91]).addTo(map);
        const updateDistrictLabel = () => { districtButton.hidden = current.current.district; };
        map.on('moveend', updateDistrictLabel);
        const observer = new ResizeObserver(() => { if (container.current?.clientWidth && container.current.clientHeight) map.resize(); });
        observer.observe(container.current);
        cleanup = () => { canvas.removeEventListener('wheel', panHorizontally, true); observer.disconnect(); districtMarker.remove(); map.remove(); };
      } catch (cause) {
        if (!disposed) setError(cause instanceof Error ? cause.message : 'The map could not be opened.');
      }
    }
    void start();
    return () => { disposed = true; abort.abort(); cleanup?.(); runtime.current = null; };
  }, [retry]);

  useEffect(() => {
    const instance = runtime.current;
    if (!ready || !instance) return;
    const { map, bounds } = instance;
    map.stop(); map.setMinZoom(5);
    // Restrict selectable content, not the camera: a viewport wider than the
    // district must still be able to pan horizontally at its initial zoom.
    map.setMaxBounds(null);
    if (props.district) {
      map.fitBounds(bounds, { padding: 65, pitch: props.terrain ? 55 : 0, bearing: props.terrain ? -18 : 0, duration: 900, maxZoom: 10 });
      map.setPaintProperty('other-districts', 'fill-opacity', 0.48);
      map.setPaintProperty('bandarban-fill', 'fill-opacity', 0.025);
    } else {
      map.fitBounds(countryBounds, { padding: 30, pitch: 0, bearing: 0, duration: 800 });
      map.setPaintProperty('other-districts', 'fill-opacity', 0.32);
      map.setPaintProperty('bandarban-fill', 'fill-opacity', 0.18);
    }
  }, [ready, props.district]);

  useEffect(() => {
    const map = runtime.current?.map;
    if (!ready || !map) return;
    map.setTerrain(props.terrain && props.district ? { source: 'elevation', exaggeration: 1.5 } : null);
    map.easeTo({ pitch: props.terrain && props.district ? 55 : 0, duration: 600 });
    map.setLayoutProperty('satellite', 'visibility', props.basemap === 'satellite' ? 'visible' : 'none');
    map.setLayoutProperty('streets', 'visibility', props.basemap === 'satellite' ? 'none' : 'visible');
    setTileNotice('');
  }, [ready, props.terrain, props.district, props.basemap]);

  useEffect(() => {
    const instance = runtime.current;
    if (!ready || !instance) return;
    const { gl, map } = instance;
    for (const marker of instance.markers) marker.remove();
    instance.markers = [];
    if (!props.district) return;
    const labels: { element: HTMLButtonElement; selected: boolean }[] = [];
    for (const place of props.places) {
      const active = place.id === props.selectedId;
      const element = document.createElement('button');
      element.className = `terrain-pin ${props.stays ? 'terrain-stay-pin' : ''} ${place.hidden ? 'terrain-gem-pin' : ''} ${active ? 'is-selected' : ''} ${props.relatedIds.includes(place.id) ? 'is-related' : ''}`;
      element.setAttribute('aria-label', props.stays ? `${props.stayNames[place.demoStayId]} at ${place.name}` : `Explore ${place.name}`);
      element.setAttribute('aria-pressed', String(active));
      if (props.stays) {
        const price = document.createElement('span'); price.className = 'terrain-price';
        price.textContent = `৳${(props.stayPrices[place.demoStayId] || 0).toLocaleString('en-BD')}`;
        element.append(price);
      } else {
        const photo = document.createElement('img'); photo.src = assetURL(place.image); photo.alt = ''; photo.draggable = false; photo.className = 'terrain-pin-photo';
        const icon = document.createElement('span'); icon.className = 'terrain-pin-symbol'; icon.textContent = place.hidden ? '✦' : '●';
        element.append(photo, icon);
      }
      const label = document.createElement('span'); label.className = 'terrain-pin-name';
      label.textContent = props.stays ? props.stayNames[place.demoStayId] || place.name : place.name;
      element.append(label);
      element.addEventListener('click', event => { event.stopPropagation(); current.current.onSelect(place.id); });
      const marker = new gl.Marker({ element, anchor: 'bottom' }).setLngLat([place.lng, place.lat]).addTo(map);
      instance.markers.push(marker); labels.push({ element, selected: active });
    }
    const updateLabels = () => { for (const item of labels) item.element.classList.toggle('show-label', item.selected || map.getZoom() >= 11.5); };
    updateLabels(); map.on('zoom', updateLabels);
    return () => { map.off('zoom', updateLabels); };
  }, [ready, props.district, props.places, props.selectedId, props.relatedIds, props.stays, props.stayNames, props.stayPrices]);

  useEffect(() => {
    const map = runtime.current?.map;
    const place = props.places.find(item => item.id === props.selectedId);
    if (!ready || !map || !place || !props.district) return;
    map.flyTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), 12.5), pitch: props.terrain ? 58 : 0, duration: 1100 });
  }, [ready, props.selectedId, props.district]);

  if (fallback) return <div className="terrain-fallback"><FlatPlacesMap {...props}/><p className="terrain-fallback-note">3D is unavailable on this device. Scroll and pinch work in the 2D map.</p></div>;
  return <div className="places-map-shell terrain-map-shell">
    <div ref={container} className="places-map" role="region" aria-label="3D interactive map. Scroll the mouse wheel or pinch the trackpad to zoom. Drag to pan; right-drag to tilt and rotate. Select a Bandarban pin to view destination and hotel details."/>
    {!ready && !error && <div className="terrain-map-loading" role="status"><span className="terrain-loading-orbit"/><strong>Finding your next escape</strong><span>Opening the map of Bangladesh…</span></div>}
    {error && <div className="map-load-state" role="alert"><strong>We couldn’t open the map</strong><p>{error}</p><button className="button button-small" onClick={() => setRetry(value => value + 1)}>Try again</button><span>The destination list is still available.</span></div>}
    {ready && <><span className="terrain-mode-badge">{props.terrain && props.district ? '3D TERRAIN' : 'COUNTRY OVERVIEW'}<i/></span><span className="map-gesture-note">Scroll / pinch to zoom · Drag to move · Right-drag to tilt</span></>}
    {tileNotice && <div className="map-tile-notice" role="status">{tileNotice}<button aria-label="Dismiss map notice" onClick={() => setTileNotice('')}>×</button></div>}
  </div>;
}
