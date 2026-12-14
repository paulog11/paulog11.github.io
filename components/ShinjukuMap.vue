<template>
  <div class="relative w-full h-full bg-night">
    <div ref="containerRef" class="w-full h-full" />

    <div
      v-if="loadError"
      class="absolute inset-0 flex items-center justify-center bg-night/90 text-paper text-sm font-mono p-6"
    >
      <div class="max-w-md border border-kabuki/40 bg-asphalt p-4 rounded">
        <p class="text-kabuki font-medium mb-1">Map failed to initialize</p>
        <p class="text-paper/70 text-xs">{{ loadError }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Map as MapLibreMap, AttributionControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { createShinjukuStyle, applyAtmosphereToMap } from '../map/shinjukuStyle.js'
import { createShinjukuThreeLayer } from '../map/shinjukuThreeLayer.js'
import { CAMERA_PRESETS } from '../map/shinjukuData.js'

const props = defineProps({
  activePreset: { type: Object, default: () => CAMERA_PRESETS[0] },
  orbiting: { type: Boolean, default: false },
  themeId: { type: String, default: 'midnight' },
})

const emit = defineEmits(['user-interact', 'ready'])

const containerRef = ref(null)
const loadError = ref('')

let map = null
let threeLayer = null
let mapLoaded = false
let orbitRaf = null
let lastOrbitTime = 0

function stopOrbitLoop() {
  if (orbitRaf !== null) {
    cancelAnimationFrame(orbitRaf)
    orbitRaf = null
  }
}

function stepOrbit(now) {
  if (!map || !props.orbiting) {
    orbitRaf = null
    return
  }
  if (lastOrbitTime) {
    const dt = Math.min((now - lastOrbitTime) / 1000, 0.1)
    map.setBearing(map.getBearing() + dt * 3.2)
  }
  lastOrbitTime = now
  orbitRaf = requestAnimationFrame(stepOrbit)
}

watch(
  () => props.orbiting,
  enabled => {
    stopOrbitLoop()
    if (enabled && map) {
      lastOrbitTime = performance.now()
      orbitRaf = requestAnimationFrame(stepOrbit)
    }
  },
)

watch(
  () => props.activePreset,
  preset => {
    if (!map || !preset) return
    map.flyTo({
      center: preset.center,
      zoom: preset.zoom,
      pitch: preset.pitch,
      bearing: preset.bearing,
      duration: 1400,
      essential: true,
    })
  },
)

watch(
  () => props.themeId,
  newThemeId => {
    if (!map || !mapLoaded) return
    applyAtmosphereToMap(map, newThemeId)
    threeLayer?.setAtmosphere(newThemeId)
  },
)

onMounted(() => {
  setWorkerUrl(workerUrl)
  const initial = props.activePreset || CAMERA_PRESETS[0]

  try {
    map = new MapLibreMap({
      container: containerRef.value,
      style: createShinjukuStyle(props.themeId),
      center: initial.center,
      zoom: initial.zoom,
      pitch: initial.pitch,
      bearing: initial.bearing,
      minZoom: 13.5,
      maxZoom: 18.5,
      maxPitch: 75,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    })

    map.addControl(new AttributionControl({ compact: true }), 'bottom-left')

    map.on('load', () => {
      mapLoaded = true
      threeLayer = createShinjukuThreeLayer(props.themeId)
      map.addLayer(threeLayer, 'landmark-labels')
      emit('ready')
      if (props.orbiting) {
        lastOrbitTime = performance.now()
        orbitRaf = requestAnimationFrame(stepOrbit)
      }
    })

    map.on('error', e => {
      if (e?.error?.message && !map.loaded()) {
        loadError.value = e.error.message
      }
    })

    const pauseOrbit = () => {
      if (props.orbiting) emit('user-interact')
    }
    map.on('mousedown', pauseOrbit)
    map.on('touchstart', pauseOrbit)
    map.on('wheel', pauseOrbit)
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : String(err)
  }
})

onBeforeUnmount(() => {
  stopOrbitLoop()
  threeLayer = null
  mapLoaded = false
  map?.remove()
  map = null
})
</script>
