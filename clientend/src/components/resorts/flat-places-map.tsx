"use client";

import { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import type { FeatureCollection, Geometry } from 'geojson';
import type { ExplorePlace } from '@/lib/explore';
import { horizontalWheelPan } from '@/lib/map-gestures';

type Props = {
  places: ExplorePlace[]; district: boolean; selectedId: string | null;
  relatedIds: string[]; stays: boolean; onEnter: () => void; onSelect: (id: string) => void;
  stayNames: Record<string, string>;
};

export default function FlatPlacesMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const runtime = useRef<{ L: typeof Leaflet; map: Leaflet.Map; bounds: Leaflet.LatLngBounds; markers: Leaflet.LayerGroup; boundary: Leaflet.GeoJSON } | null>(null);
  const current = useRef(props);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  current.current = props;

  useEffect(() => {
    let disposed = false;
    const abort = new AbortController();
    let cleanup: (() => void) | undefined;
    async function start() {
      try {
        const [L, response] = await Promise.all([import('leaflet'), fetch('/maps/bangladesh-districts.json', { signal: abort.signal })]);
        if (!response.ok) throw new Error('District boundaries could not be loaded.');
        const geo = await response.json() as FeatureCollection<Geometry, { name: string }>;
        if (disposed || !container.current) return;
        const districtGeo = geo.features.find(feature => feature.properties.name === 'Bandarban');
        if (!districtGeo) throw new Error('Bandarban boundary is missing.');
        const map = L.map(container.current, { minZoom: 6, maxZoom: 17, dragging: true, scrollWheelZoom: true });
        cleanup = () => map.remove();
        map.fitBounds([[20.65, 88.05], [26.65, 92.7]], { padding: [18, 18], animate: false });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).on('tileerror', () => { if (!disposed) setTilesUnavailable(true); }).addTo(map);
        L.geoJSON(geo, { filter: feature => feature.properties?.name !== 'Bandarban', interactive: false,
          style: { color: '#8c9689', weight: 1, fillColor: '#c4c8bb', fillOpacity: 0.48 },
        }).addTo(map);
        const boundary = L.geoJSON(districtGeo, { style: { color: '#244c3b', weight: 3, fillColor: '#60875d', fillOpacity: 0.24 } }).addTo(map);
        boundary.bindTooltip('Bandarban · Click to explore', { permanent: true, direction: 'top', className: 'district-map-label' });
        boundary.on('click', () => current.current.onEnter());
        const bounds = boundary.getBounds();
        const markers = L.layerGroup().addTo(map);
        runtime.current = { L, map, bounds, markers, boundary };
        L.control.scale({ imperial: false }).addTo(map);
        map.attributionControl.addAttribution('<a href="https://www.geoboundaries.org/">geoBoundaries</a> · BBS / OCHA · <a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>');
        const observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(container.current);
        const surface = container.current;
        const panHorizontally = (event: WheelEvent) => {
          const delta = horizontalWheelPan(event, surface.clientWidth);
          if (delta === null) return;
          event.preventDefault(); event.stopImmediatePropagation();
          map.panBy([delta, 0], { animate: false });
        };
        surface.addEventListener('wheel', panHorizontally, { passive: false, capture: true });
        const removeMap = cleanup;
        cleanup = () => { surface.removeEventListener('wheel', panHorizontally, true); observer.disconnect(); removeMap(); };
        setReady(true);
      } catch (cause) {
        if (!disposed) setError(cause instanceof Error ? cause.message : 'The map could not be loaded.');
      }
    }
    void start();
    return () => { disposed = true; abort.abort(); cleanup?.(); runtime.current = null; };
  }, []);

  useEffect(() => {
    const instance = runtime.current;
    if (!ready || !instance) return;
    const { L, map, bounds, boundary } = instance;
    map.stop();
    map.setMinZoom(6);
    if (props.district) {
      map.fitBounds(bounds, { padding: [28, 28], animate: false });
      map.setMinZoom(map.getBoundsZoom(bounds, false, L.point(56, 56)));
      boundary.closeTooltip();
    } else {
      map.fitBounds([[20.65, 88.05], [26.65, 92.7]], { padding: [18, 18], animate: false });
      boundary.openTooltip();
    }
  }, [ready, props.district]);

  useEffect(() => {
    const instance = runtime.current;
    if (!ready || !instance) return;
    const { L, map, markers } = instance;
    markers.clearLayers();
    if (!props.district) return;
    const selected = props.places.find(place => place.id === props.selectedId);
    const labelMarkers: { marker: Leaflet.Marker; place: ExplorePlace }[] = [];
    for (const place of props.places) {
      const active = place.id === props.selectedId;
      const related = props.relatedIds.includes(place.id);
      const marker = L.marker([place.lat, place.lng], {
        icon: L.divIcon({ className: 'explore-marker-wrap', iconSize: [34, 42], iconAnchor: [17, 38],
          html: `<span class="explore-marker ${props.stays ? 'stay-marker' : place.hidden ? 'gem-marker' : ''} ${active ? 'selected' : related ? 'related' : ''}"><span>${props.stays ? '⌂' : place.hidden ? '✦' : '●'}</span></span>`,
        }), title: `${place.name}${props.stays ? ' — fictional demo stay area' : ''}`, keyboard: true,
        zIndexOffset: active ? 1000 : related ? 500 : 0,
      }).addTo(markers);
      const tooltip = document.createElement('span');
      tooltip.textContent = props.stays ? props.stayNames[place.demoStayId] || place.name : place.name;
      marker.bindTooltip(tooltip, { direction: 'top', offset: [0, -36], className: 'place-pin-label', permanent: active || map.getZoom() >= 12 });
      labelMarkers.push({ marker, place });
      const popup = document.createElement('div');
      const heading = document.createElement('strong'); heading.textContent = place.name;
      const detail = document.createElement('p'); detail.textContent = `${props.stays ? 'Fictional demo stay area' : place.kind} · Approximate pin`;
      popup.append(heading, detail);
      const stayName = props.stayNames[place.demoStayId];
      if (stayName) { const stay = document.createElement('p'); stay.textContent = `Demo stay: ${stayName}`; popup.append(stay); }
      marker.bindPopup(popup, { autoPan: true, offset: [0, -30] });
      marker.on('click', () => current.current.onSelect(place.id));
      if (active) marker.openPopup();
    }
    if (selected) map.setView([selected.lat, selected.lng], Math.max(map.getZoom(), 12), { animate: false });
    const updateLabels = () => {
      for (const { marker, place } of labelMarkers) {
        const permanent = place.id === props.selectedId || map.getZoom() >= 12;
        const tooltip = marker.getTooltip();
        if (tooltip && tooltip.options.permanent !== permanent) {
          const content = tooltip.getContent();
          marker.unbindTooltip().bindTooltip(content || place.name, { direction: 'top', offset: [0, -36], className: 'place-pin-label', permanent });
        }
      }
    };
    map.on('zoomend', updateLabels);
    updateLabels();
    return () => { map.off('zoomend', updateLabels); };
  }, [ready, props.district, props.places, props.selectedId, props.relatedIds, props.stays, props.stayNames]);

  return <div className="places-map-shell">
    <div ref={container} className="places-map" role="region" aria-label="Interactive Bangladesh map. Only Bandarban destinations are selectable. Use plus and minus to zoom, drag to pan, or use the destination list." />
    {!ready && !error && <div className="map-load-state" role="status">Opening your map…</div>}
    {error && <div className="map-load-state" role="alert"><strong>Map unavailable</strong><p>{error}</p><span>You can still explore every destination from the list.</span></div>}
    {tilesUnavailable && ready && <p className="map-tile-notice" role="status">Map tiles are unavailable. Boundaries and destination pins still work.</p>}
    {ready && <span className="map-gesture-note">Scroll / pinch to zoom · Drag to pan</span>}
  </div>;
}
