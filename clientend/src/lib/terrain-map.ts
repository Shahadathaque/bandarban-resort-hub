import type { StyleSpecification } from 'maplibre-gl';
import type { FeatureCollection, Geometry } from 'geojson';

export const countryBounds: [[number, number], [number, number]] = [[88.05, 20.65], [92.7, 26.65]];

export function createExploreMapStyle(districts: FeatureCollection<Geometry, { name: string }>): StyleSpecification {
  return {
    version: 8,
    sources: {
      streets: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
      satellite: { type: 'raster', tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'Imagery © Esri, Vantor, Earthstar Geographics, GIS User Community' },
      elevation: { type: 'raster-dem', url: 'https://tiles.mapterhorn.com/tilejson.json', tileSize: 512, encoding: 'terrarium', maxzoom: 12 },
      hillshade: { type: 'raster-dem', url: 'https://tiles.mapterhorn.com/tilejson.json', tileSize: 512, encoding: 'terrarium', maxzoom: 12 },
      districts: { type: 'geojson', data: districts, attribution: '<a href="https://www.geoboundaries.org/">geoBoundaries</a> · BBS/OCHA · <a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>' },
    },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': '#dce6d2' } },
      { id: 'streets', type: 'raster', source: 'streets', paint: { 'raster-saturation': -0.35 } },
      { id: 'satellite', type: 'raster', source: 'satellite', layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.15, 'raster-brightness-min': 0.08 } },
      { id: 'hillshade', type: 'hillshade', source: 'hillshade', paint: { 'hillshade-exaggeration': 0.35, 'hillshade-shadow-color': '#263d28', 'hillshade-highlight-color': '#e9e7cf' } },
      { id: 'other-districts', type: 'fill', source: 'districts', filter: ['!=', ['get', 'name'], 'Bandarban'], paint: { 'fill-color': '#5a695e', 'fill-opacity': 0.32 } },
      { id: 'district-lines', type: 'line', source: 'districts', paint: { 'line-color': '#f0f3e6', 'line-width': 0.7, 'line-opacity': 0.45 } },
      { id: 'bandarban-fill', type: 'fill', source: 'districts', filter: ['==', ['get', 'name'], 'Bandarban'], paint: { 'fill-color': '#b8cf87', 'fill-opacity': 0.18 } },
      { id: 'bandarban-glow', type: 'line', source: 'districts', filter: ['==', ['get', 'name'], 'Bandarban'], paint: { 'line-color': '#c5e2a1', 'line-width': 9, 'line-opacity': 0.25, 'line-blur': 4 } },
      { id: 'bandarban-border', type: 'line', source: 'districts', filter: ['==', ['get', 'name'], 'Bandarban'], paint: { 'line-color': '#d3eda8', 'line-width': 2.5, 'line-dasharray': [3, 2] } },
    ],
    sky: { 'sky-color': '#b9d4df', 'horizon-color': '#edf0dc', 'fog-color': '#e0e7d9', 'fog-ground-blend': 0.3 },
  };
}
