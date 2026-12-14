import {
  railLinesGeoJSON,
  subwayLinesGeoJSON,
  landmarksGeoJSON,
  HERO_EXCLUSION_GEOJSON,
  ATMOSPHERE_THEMES,
} from './shinjukuData.js'

/**
 * Custom MapLibre v6 style for Shinjuku using OpenFreeMap's OpenMapTiles source.
 * Roads use curb casings + paved asphalt fills + lane markings + separate bridge layers.
 */
export function createShinjukuStyle(initialThemeId = 'midnight') {
  const theme = ATMOSPHERE_THEMES[initialThemeId] ?? ATMOSPHERE_THEMES.midnight

  return {
    version: 8,
    name: 'Shinjuku Night',
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
      'shinjuku-rails': {
        type: 'geojson',
        data: railLinesGeoJSON(),
      },
      'shinjuku-subways': {
        type: 'geojson',
        data: subwayLinesGeoJSON(),
      },
      'shinjuku-landmarks': {
        type: 'geojson',
        data: landmarksGeoJSON(),
      },
    },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sky: theme.sky,
    light: theme.light,
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': theme.background,
        },
      },
      {
        id: 'landuse-park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['park', 'cemetery', 'grass']]],
        paint: {
          'fill-color': theme.park,
          'fill-opacity': 0.92,
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass']]],
        paint: {
          'fill-color': theme.wood,
          'fill-opacity': 0.78,
        },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': '#091221',
        },
      },
      {
        id: 'waterway',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        paint: {
          'line-color': '#0E1C33',
          'line-width': 1.5,
        },
      },
      {
        id: 'shinjuku-subway-traces',
        type: 'line',
        source: 'shinjuku-subways',
        paint: {
          'line-color': ['get', 'color'],
          'line-opacity': 0.4,
          'line-dasharray': [2.2, 2.6],
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.2, 16, 2.4, 18, 4],
        },
      },

      // ── Minor / local paved streets (casing + asphalt fill) ──
      {
        id: 'roads-minor-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['minor', 'service', 'track', 'path'], true, false],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadMinorCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 1.6, 15, 4.2, 17, 11, 18, 18],
        },
      },
      {
        id: 'roads-minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['minor', 'service', 'track', 'path'], true, false],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadMinor,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 1.0, 15, 3.0, 17, 8.5, 18, 15],
        },
      },

      // ── Surface arterial roads (curb casing + paved asphalt + dashed lane divider) ──
      {
        id: 'roads-arterial-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false],
          ['match', ['get', 'brunnel'], ['bridge', 'tunnel'], false, true],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadArterialCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 4.2, 15, 9.5, 17, 23, 18, 36],
        },
      },
      {
        id: 'roads-arterial',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false],
          ['match', ['get', 'brunnel'], ['bridge', 'tunnel'], false, true],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadArterial,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 3.0, 15, 7.5, 17, 19, 18, 31],
        },
      },
      {
        id: 'roads-arterial-glow',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['primary', 'trunk'], true, false],
          ['match', ['get', 'brunnel'], ['bridge', 'tunnel'], false, true],
        ],
        layout: {
          'line-cap': 'butt',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#FFB347',
          'line-opacity': theme.roadGlowOpacity,
          'line-dasharray': [3, 4],
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.7, 16, 1.3, 18, 2.0],
        },
      },

      // ── Surface rail & Shinjuku glowing track corridors ──
      {
        id: 'osm-rail-base',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['rail', 'transit'], true, false],
          ['!=', ['get', 'brunnel'], 'tunnel'],
        ],
        paint: {
          'line-color': '#233654',
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.0, 16, 2.8, 18, 5],
        },
      },
      {
        id: 'shinjuku-rail-glow',
        type: 'line',
        source: 'shinjuku-rails',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-opacity': 0.35,
          'line-blur': 3,
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3, 16, 7, 18, 12],
        },
      },
      {
        id: 'shinjuku-rail-core',
        type: 'line',
        source: 'shinjuku-rails',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-opacity': 0.85,
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1, 16, 2, 18, 3.5],
        },
      },

      // ── Bridges & Expressways (overpasses + Shuto Expressway Route 4) ──
      {
        id: 'bridges-arterial-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false],
          ['==', ['get', 'brunnel'], 'bridge'],
        ],
        layout: {
          'line-cap': 'butt',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadArterialCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 4.4, 15, 10, 17, 24, 18, 38],
        },
      },
      {
        id: 'bridges-arterial',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'all',
          ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false],
          ['==', ['get', 'brunnel'], 'bridge'],
        ],
        layout: {
          'line-cap': 'butt',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadArterial,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 3.2, 15, 7.8, 17, 20, 18, 32],
        },
      },
      {
        id: 'roads-motorway-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'motorway'],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadMotorwayCasing,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 4.8, 15, 11, 17, 26, 18, 42],
        },
      },
      {
        id: 'roads-motorway',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'motorway'],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': theme.roadMotorway,
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, 3.4, 15, 8.5, 17, 21, 18, 34],
        },
      },
      {
        id: 'roads-motorway-centerline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'motorway'],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#FFB347',
          'line-opacity': 0.42,
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.8, 16, 1.6, 18, 2.4],
        },
      },

      // ── Buildings ──
      {
        id: 'building-2d',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 12,
        maxzoom: 14,
        filter: ['!', ['within', HERO_EXCLUSION_GEOJSON]],
        paint: {
          'fill-color': theme.buildingStops[0],
          'fill-outline-color': '#1B263E',
        },
      },
      {
        id: 'building-3d',
        type: 'fill-extrusion',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 14,
        filter: [
          'all',
          ['!', ['has', 'hide_3d']],
          ['!', ['within', HERO_EXCLUSION_GEOJSON]],
        ],
        paint: {
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 10],
          'fill-extrusion-vertical-gradient': true,
          'fill-extrusion-color': buildExtrusionColorExpr(theme.buildingStops),
          'fill-extrusion-opacity': 0.92,
        },
      },
      {
        id: 'road-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 15,
        layout: {
          'symbol-placement': 'line',
          'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': 10,
          'text-letter-spacing': 0.08,
        },
        paint: {
          'text-color': 'rgba(232, 227, 216, 0.4)',
          'text-halo-color': '#070A12',
          'text-halo-width': 1.2,
        },
      },
      {
        id: 'landmark-labels',
        type: 'symbol',
        source: 'shinjuku-landmarks',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 11,
          'text-offset': [0, -1.2],
          'text-anchor': 'bottom',
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': ['get', 'color'],
          'text-halo-color': '#070A12',
          'text-halo-width': 1.8,
        },
      },
    ],
  }
}

export function buildExtrusionColorExpr(stops) {
  return [
    'interpolate',
    ['linear'],
    ['coalesce', ['get', 'render_height'], 10],
    8, stops[0],
    28, stops[1],
    75, stops[2],
    160, stops[3],
    245, stops[4],
  ]
}

export function applyAtmosphereToMap(map, themeId) {
  const theme = ATMOSPHERE_THEMES[themeId] ?? ATMOSPHERE_THEMES.midnight
  map.setSky(theme.sky)
  map.setLight(theme.light)
  map.setPaintProperty('background', 'background-color', theme.background)
  map.setPaintProperty('landuse-park', 'fill-color', theme.park)
  map.setPaintProperty('landcover-wood', 'fill-color', theme.wood)
  map.setPaintProperty('roads-minor-casing', 'line-color', theme.roadMinorCasing)
  map.setPaintProperty('roads-minor', 'line-color', theme.roadMinor)
  map.setPaintProperty('roads-arterial-casing', 'line-color', theme.roadArterialCasing)
  map.setPaintProperty('roads-arterial', 'line-color', theme.roadArterial)
  map.setPaintProperty('roads-arterial-glow', 'line-opacity', theme.roadGlowOpacity)
  map.setPaintProperty('bridges-arterial-casing', 'line-color', theme.roadArterialCasing)
  map.setPaintProperty('bridges-arterial', 'line-color', theme.roadArterial)
  map.setPaintProperty('roads-motorway-casing', 'line-color', theme.roadMotorwayCasing)
  map.setPaintProperty('roads-motorway', 'line-color', theme.roadMotorway)
  map.setPaintProperty('building-2d', 'fill-color', theme.buildingStops[0])
  map.setPaintProperty('building-3d', 'fill-extrusion-color', buildExtrusionColorExpr(theme.buildingStops))
}
