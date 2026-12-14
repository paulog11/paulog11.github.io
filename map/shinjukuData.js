// Real-world geographic anchors, rail corridors, subway traces, and road arteries for Shinjuku, Tokyo.
// Coordinates use [longitude, latitude] in WGS84.

export const SHINJUKU_ORIGIN = [139.7001, 35.6902]

export const CAMERA_PRESETS = [
  {
    id: 'overview',
    label: 'Overview',
    center: [139.6982, 35.6908],
    zoom: 15.55,
    pitch: 58,
    bearing: -24,
  },
  {
    id: 'station',
    label: 'Station Tracks',
    center: [139.7001, 35.6905],
    zoom: 16.4,
    pitch: 62,
    bearing: -12,
  },
  {
    id: 'nishi',
    label: 'Nishi-Shinjuku',
    center: [139.6938, 35.6902],
    zoom: 15.85,
    pitch: 64,
    bearing: 36,
  },
  {
    id: 'kabukicho',
    label: 'Kabukichō',
    center: [139.7019, 35.6945],
    zoom: 16.3,
    pitch: 60,
    bearing: -35,
  },
]

export const LANDMARKS = [
  {
    id: 'tocho',
    name: '東京都庁舎',
    subtitle: 'Tokyo Metropolitan Govt.',
    coords: [139.6917, 35.6896],
    altitude: 243,
    color: '#FFB347',
  },
  {
    id: 'cocoon',
    name: 'コクーンタワー',
    subtitle: 'Mode Gakuen Cocoon Tower',
    coords: [139.6969, 35.6917],
    altitude: 204,
    color: '#00E5FF',
  },
  {
    id: 'station',
    name: '新宿駅',
    subtitle: 'Shinjuku Station',
    coords: [139.7003, 35.6896],
    altitude: 42,
    color: '#FFB347',
  },
  {
    id: 'kabukicho',
    name: '歌舞伎町',
    subtitle: 'Kabukichō · TOHO',
    coords: [139.7021, 35.6952],
    altitude: 130,
    color: '#FF2D55',
  },
  {
    id: 'isetan',
    name: '伊勢丹新宿',
    subtitle: 'Isetan Shinjuku',
    coords: [139.7047, 35.6916],
    altitude: 55,
    color: '#FFB347',
  },
  {
    id: 'gyoen',
    name: '新宿御苑',
    subtitle: 'Shinjuku Gyoen',
    coords: [139.7095, 35.6852],
    altitude: 25,
    color: '#34D399',
  },
]

/**
 * Tight footprints for hero buildings modeled in Three.js (Tochō No. 1 and Cocoon Tower)
 * so OSM fill-extrusions at those exact blocks do not overlap the custom silhouettes.
 */
export const HERO_EXCLUSION_GEOJSON = {
  type: 'MultiPolygon',
  coordinates: [
    [
      [
        [139.69125, 35.68905],
        [139.69215, 35.68905],
        [139.69215, 35.69018],
        [139.69125, 35.69018],
        [139.69125, 35.68905],
      ],
    ],
    [
      [
        [139.69652, 35.69135],
        [139.69732, 35.69135],
        [139.69732, 35.69205],
        [139.69652, 35.69205],
        [139.69652, 35.69135],
      ],
    ],
  ],
}

export const STATION_DECKS = [
  {
    id: 'central-concourse',
    coords: [139.7003, 35.6898],
    widthMeters: 86,
    lengthMeters: 120,
    elevation: 11.5,
    rotationDeg: -7,
  },
  {
    id: 'south-terrace-deck',
    coords: [139.7008, 35.6881],
    widthMeters: 94,
    lengthMeters: 78,
    elevation: 13.5,
    rotationDeg: -10,
  },
]

export const KABUKICHO_GLOW_ZONES = [
  { coords: [139.7021, 35.6952], radius: 130, color: '#FF2D55', intensity: 0.24 },
  { coords: [139.7016, 35.6941], radius: 95, color: '#FFB347', intensity: 0.2 },
  { coords: [139.7031, 35.6946], radius: 85, color: '#00E5FF', intensity: 0.14 },
]

/**
 * Surface rail corridors passing through or terminating at Shinjuku Station.
 * - mode: 'loop' slows down, dwells at stopU (Shinjuku platform), and accelerates out.
 * - mode: 'terminal' runs from outer edge (0) to Shinjuku terminal buffer (1), dwells, and reverses back out.
 */
export const RAIL_LINES = [
  {
    id: 'yamanote-outer',
    name: 'JR Yamanote (Outer)',
    label: '山手線',
    color: '#8CE043',
    mode: 'loop',
    stopU: 0.42,
    dwell: 0.14,
    cars: 6,
    speed: 0.04,
    offsetPhase: 0.08,
    elevation: 4,
    coords: [
      [139.7025, 35.6808],
      [139.7022, 35.6838],
      [139.7014, 35.6868],
      [139.7007, 35.6895],
      [139.7004, 35.6922],
      [139.6999, 35.6950],
      [139.7001, 35.6982],
      [139.7003, 35.7014],
      [139.7007, 35.7042],
    ],
  },
  {
    id: 'yamanote-inner',
    name: 'JR Yamanote (Inner)',
    label: '山手線',
    color: '#8CE043',
    mode: 'loop',
    stopU: 0.56,
    dwell: 0.14,
    cars: 6,
    speed: 0.038,
    offsetPhase: 0.52,
    elevation: 4,
    coords: [
      [139.7006, 35.7042],
      [139.7002, 35.7014],
      [139.7000, 35.6982],
      [139.6998, 35.6950],
      [139.7003, 35.6922],
      [139.7006, 35.6895],
      [139.7013, 35.6868],
      [139.7021, 35.6838],
      [139.7024, 35.6808],
    ],
  },
  {
    id: 'chuo-west',
    name: 'JR Chūō Rapid',
    label: '中央線',
    color: '#FF7033',
    mode: 'loop',
    stopU: 0.45,
    dwell: 0.13,
    cars: 6,
    speed: 0.048,
    offsetPhase: 0.22,
    elevation: 4.5,
    coords: [
      [139.7072, 35.6812],
      [139.7042, 35.6826],
      [139.7019, 35.6837],
      [139.7007, 35.6865],
      [139.6999, 35.6896],
      [139.6996, 35.6924],
      [139.6991, 35.6950],
      [139.6982, 35.6982],
      [139.6974, 35.7008],
      [139.6946, 35.7034],
    ],
  },
  {
    id: 'chuo-east',
    name: 'JR Chūō-Sōbu',
    label: '総武線',
    color: '#FFD447',
    mode: 'loop',
    stopU: 0.54,
    dwell: 0.14,
    cars: 5,
    speed: 0.043,
    offsetPhase: 0.72,
    elevation: 4.5,
    coords: [
      [139.6945, 35.7033],
      [139.6973, 35.7007],
      [139.6981, 35.6981],
      [139.6990, 35.6950],
      [139.6995, 35.6924],
      [139.6998, 35.6896],
      [139.7006, 35.6865],
      [139.7018, 35.6836],
      [139.7041, 35.6825],
      [139.7071, 35.6811],
    ],
  },
  {
    id: 'odakyu',
    name: 'Odakyū Line',
    label: '小田急線',
    color: '#00E5FF',
    mode: 'terminal',
    dwell: 0.16,
    cars: 5,
    speed: 0.032,
    offsetPhase: 0.12,
    elevation: 3.5,
    // Ordered outer -> Shinjuku West terminal
    coords: [
      [139.6932, 35.6801],
      [139.6968, 35.6818],
      [139.6989, 35.6837],
      [139.6992, 35.6862],
      [139.6992, 35.6884],
      [139.6991, 35.6908],
    ],
  },
  {
    id: 'keio',
    name: 'Keiō Line',
    label: '京王線',
    color: '#E83E8C',
    mode: 'terminal',
    dwell: 0.16,
    cars: 5,
    speed: 0.034,
    offsetPhase: 0.62,
    elevation: 3.2,
    // Ordered outer (Hatsudai / Koshu-kaido approach) -> Shinjuku West terminal
    coords: [
      [139.6876, 35.6844],
      [139.6915, 35.6862],
      [139.6954, 35.6878],
      [139.6978, 35.6889],
      [139.6989, 35.6897],
    ],
  },
  {
    id: 'seibu',
    name: 'Seibu-Shinjuku',
    label: '西武新宿線',
    color: '#22D3EE',
    mode: 'terminal',
    dwell: 0.16,
    cars: 5,
    speed: 0.033,
    offsetPhase: 0.38,
    elevation: 4,
    // Ordered outer -> Seibu-Shinjuku terminal
    coords: [
      [139.6993, 35.7042],
      [139.6996, 35.7016],
      [139.6999, 35.6988],
      [139.7001, 35.6963],
      [139.7003, 35.6945],
    ],
  },
]

/**
 * Underground metro traces rendered subtly beneath streets & buildings.
 */
export const SUBWAY_LINES = [
  {
    id: 'marunouchi',
    name: 'Tokyo Metro Marunouchi',
    color: '#F62E36',
    coords: [
      [139.6892, 35.6956],
      [139.6927, 35.6945],
      [139.6968, 35.6932],
      [139.6989, 35.6923],
      [139.7018, 35.6914],
      [139.7048, 35.6910],
      [139.7105, 35.6886],
    ],
  },
  {
    id: 'oedo-north',
    name: 'Toei Ōedo',
    color: '#C41E7F',
    coords: [
      [139.6922, 35.6906],
      [139.6924, 35.6934],
      [139.6964, 35.6935],
      [139.6989, 35.6933],
      [139.7034, 35.6954],
      [139.7077, 35.6976],
    ],
  },
  {
    id: 'oedo-south',
    name: 'Toei Ōedo (South Loop)',
    color: '#C41E7F',
    coords: [
      [139.6922, 35.6906],
      [139.6945, 35.6882],
      [139.6993, 35.6884],
      [139.7015, 35.6852],
      [139.7021, 35.6834],
    ],
  },
]

/**
 * Major Shinjuku traffic arteries for left-hand Tokyo vehicle light-trails.
 * Surface streets sit flush at 0.45m; elevated viaducts sit on matching 3D deck meshes.
 */
export const TRAFFIC_ARTERIES = [
  {
    id: 'koshu-kaido',
    elevation: 0.45,
    laneOffset: 4.5,
    count: 34,
    speed: 0.052,
    coords: [
      [139.6868, 35.6851, 0.45],
      [139.6925, 35.6869, 0.45],
      [139.6968, 35.6882, 0.45],
      [139.6991, 35.6887, 2.5],
      [139.6998, 35.6888, 9.2],
      [139.7010, 35.6890, 9.2],
      [139.7018, 35.6891, 2.5],
      [139.7048, 35.6896, 0.45],
      [139.7105, 35.6904, 0.45],
    ],
  },
  {
    id: 'shuto-exp-4',
    isViaduct: true,
    viaductWidth: 16,
    viaductZ: 11.8,
    elevation: 12.7,
    laneOffset: 3.4,
    count: 30,
    speed: 0.072,
    coords: [
      [139.6866, 35.6841, 12.7],
      [139.6930, 35.6859, 12.7],
      [139.6978, 35.6868, 12.7],
      [139.7022, 35.6865, 12.7],
      [139.7068, 35.6841, 12.7],
      [139.7115, 35.6815, 12.7],
    ],
  },
  {
    id: 'yasukuni-dori',
    elevation: 0.45,
    laneOffset: 4.5,
    count: 36,
    speed: 0.048,
    coords: [
      [139.6942, 35.6934],
      [139.6986, 35.6933],
      [139.7018, 35.6931],
      [139.7054, 35.6927],
      [139.7115, 35.6921],
    ],
  },
  {
    id: 'shinjuku-dori',
    elevation: 0.45,
    laneOffset: 3.5,
    count: 24,
    speed: 0.044,
    coords: [
      [139.7013, 35.6915],
      [139.7047, 35.6912],
      [139.7082, 35.6904],
      [139.7115, 35.6892],
    ],
  },
  {
    id: 'meiji-dori',
    elevation: 0.45,
    laneOffset: 4.2,
    count: 30,
    speed: 0.046,
    coords: [
      [139.7045, 35.6822],
      [139.7048, 35.6875],
      [139.7050, 35.6912],
      [139.7055, 35.6952],
      [139.7061, 35.6998],
    ],
  },
  {
    id: 'ome-kaido-west',
    elevation: 0.45,
    laneOffset: 4.0,
    count: 26,
    speed: 0.05,
    coords: [
      [139.6878, 35.6962],
      [139.6925, 35.6946],
      [139.6968, 35.6934],
      [139.6994, 35.6933],
    ],
  },
]

export const KOSHU_BRIDGE_SPAN = {
  widthMeters: 22,
  z: 8.3,
  coords: [
    [139.6991, 35.6887, 1.8],
    [139.6998, 35.6888, 8.3],
    [139.7010, 35.6890, 8.3],
    [139.7018, 35.6891, 1.8],
  ],
}

export const ATMOSPHERE_THEMES = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    sky: {
      'sky-color': '#04060D',
      'horizon-color': '#121C33',
      'fog-color': '#070A12',
      'fog-ground-blend': 0.5,
      'horizon-fog-blend': 0.85,
      'sky-horizon-blend': 0.72,
      'atmosphere-blend': 0.85,
    },
    light: {
      anchor: 'viewport',
      color: '#FFB347',
      intensity: 0.48,
      position: [1.4, 215, 32],
    },
    background: '#05070D',
    park: '#091619',
    wood: '#0C1D20',
    roadMinorCasing: '#1D273D',
    roadMinor: '#0F1524',
    roadArterialCasing: '#2F3F61',
    roadArterial: '#172033',
    roadMotorwayCasing: '#52402F',
    roadMotorway: '#202638',
    roadGlowOpacity: 0.28,
    buildingStops: ['#0E1422', '#141D33', '#1D2A4A', '#293B66', '#384F82'],
    threeAmbient: { color: 0x9bb3e6, intensity: 0.95 },
    threeWarmKey: { color: 0xffb347, intensity: 1.15 },
    glowMultiplier: 1.0,
  },
  dusk: {
    id: 'dusk',
    label: 'Dusk',
    sky: {
      'sky-color': '#111834',
      'horizon-color': '#5A3248',
      'fog-color': '#1A1C33',
      'fog-ground-blend': 0.45,
      'horizon-fog-blend': 0.82,
      'sky-horizon-blend': 0.75,
      'atmosphere-blend': 0.9,
    },
    light: {
      anchor: 'viewport',
      color: '#FF9E5E',
      intensity: 0.65,
      position: [1.5, 235, 22],
    },
    background: '#0A0E1C',
    park: '#102226',
    wood: '#142A2E',
    roadMinorCasing: '#26324E',
    roadMinor: '#151D30',
    roadArterialCasing: '#3E4F78',
    roadArterial: '#202B45',
    roadMotorwayCasing: '#634A3B',
    roadMotorway: '#2A3147',
    roadGlowOpacity: 0.32,
    buildingStops: ['#161E34', '#202B48', '#2C3A61', '#3B4C7D', '#506196'],
    threeAmbient: { color: 0xb7b4e6, intensity: 1.15 },
    threeWarmKey: { color: 0xff9a52, intensity: 1.45 },
    glowMultiplier: 0.85,
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    sky: {
      'sky-color': '#4F77AA',
      'horizon-color': '#B6CAE0',
      'fog-color': '#9FB6D1',
      'fog-ground-blend': 0.4,
      'horizon-fog-blend': 0.75,
      'sky-horizon-blend': 0.7,
      'atmosphere-blend': 0.85,
    },
    light: {
      anchor: 'viewport',
      color: '#FFF2DC',
      intensity: 0.78,
      position: [1.2, 195, 48],
    },
    background: '#171E2E',
    park: '#1B3A33',
    wood: '#21473D',
    roadMinorCasing: '#3A4660',
    roadMinor: '#232B3D',
    roadArterialCasing: '#516182',
    roadArterial: '#2F3A52',
    roadMotorwayCasing: '#6F685F',
    roadMotorway: '#3B4358',
    roadGlowOpacity: 0.16,
    buildingStops: ['#283247', '#35425E', '#455578', '#566A94', '#6C82B0'],
    threeAmbient: { color: 0xd9e4f5, intensity: 1.45 },
    threeWarmKey: { color: 0xfff0d4, intensity: 1.5 },
    glowMultiplier: 0.42,
  },
}

/**
 * Returns the Tokyo time string ("HH:MM") and matching theme id for Asia/Tokyo.
 */
export function getTokyoClockInfo() {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now)

  const hour = Number(parts.find(p => p.type === 'hour')?.value ?? '0')
  const minute = parts.find(p => p.type === 'minute')?.value ?? '00'
  const label = `${String(hour).padStart(2, '0')}:${minute} JST`

  let themeId = 'midnight'
  if (hour >= 6 && hour < 16) {
    themeId = 'daylight'
  } else if ((hour >= 16 && hour < 19) || (hour >= 5 && hour < 6)) {
    themeId = 'dusk'
  }

  return { hour, label, themeId }
}

export function railLinesGeoJSON() {
  return {
    type: 'FeatureCollection',
    features: RAIL_LINES.map(line => ({
      type: 'Feature',
      properties: {
        id: line.id,
        name: line.name,
        color: line.color,
      },
      geometry: {
        type: 'LineString',
        coordinates: line.coords,
      },
    })),
  }
}

export function subwayLinesGeoJSON() {
  return {
    type: 'FeatureCollection',
    features: SUBWAY_LINES.map(line => ({
      type: 'Feature',
      properties: {
        id: line.id,
        name: line.name,
        color: line.color,
      },
      geometry: {
        type: 'LineString',
        coordinates: line.coords,
      },
    })),
  }
}

export function landmarksGeoJSON() {
  return {
    type: 'FeatureCollection',
    features: LANDMARKS.map(lm => ({
      type: 'Feature',
      properties: {
        id: lm.id,
        name: lm.name,
        subtitle: lm.subtitle,
        color: lm.color,
      },
      geometry: {
        type: 'Point',
        coordinates: lm.coords,
      },
    })),
  }
}
