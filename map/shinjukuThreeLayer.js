import * as THREE from 'three'
import { MercatorCoordinate } from 'maplibre-gl'
import {
  SHINJUKU_ORIGIN,
  RAIL_LINES,
  LANDMARKS,
  STATION_DECKS,
  KABUKICHO_GLOW_ZONES,
  TRAFFIC_ARTERIES,
  KOSHU_BRIDGE_SPAN,
  ATMOSPHERE_THEMES,
} from './shinjukuData.js'

function lngLatToLocalMeters(lng, lat, altMeters, originMerc, meterScale) {
  const mc = MercatorCoordinate.fromLngLat([lng, lat], altMeters)
  return new THREE.Vector3(
    (mc.x - originMerc.x) / meterScale,
    -(mc.y - originMerc.y) / meterScale,
    (mc.z - originMerc.z) / meterScale,
  )
}

/**
 * Computes eased normalized curve position `u` for a train consist.
 * - Loop lines decelerate into `stopU`, dwell, then accelerate out.
 * - Terminal lines glide in from outer edge (0 -> 0.97), dwell at platform, and reverse out.
 */
function computeTrainProgress(line, rawT) {
  if (line.mode === 'terminal') {
    const dwell = line.dwell ?? 0.16
    const arriveEnd = (1 - dwell) * 0.5
    const departStart = arriveEnd + dwell
    const terminalU = 0.97

    if (rawT < arriveEnd) {
      const p = rawT / arriveEnd
      return terminalU * Math.sin((p * Math.PI) / 2)
    }
    if (rawT < departStart) {
      return terminalU
    }
    const p = (rawT - departStart) / (1 - departStart)
    return terminalU * Math.cos((p * Math.PI) / 2)
  }

  // Loop line with station dwell
  const stopU = line.stopU ?? 0.45
  const dwell = line.dwell ?? 0.14
  const stopStart = stopU * (1 - dwell)
  const stopEnd = stopStart + dwell

  if (rawT < stopStart) {
    const p = rawT / stopStart
    return stopU * Math.sin((p * Math.PI) / 2)
  }
  if (rawT < stopEnd) {
    return stopU
  }
  const p = (rawT - stopEnd) / (1 - stopEnd)
  return stopU + (1 - stopU) * (1 - Math.cos((p * Math.PI) / 2))
}

/**
 * Creates a MapLibre CustomLayerInterface rendering:
 * - Animated 3D trains with station braking/dwell and terminal turnarounds
 * - Left-hand Tokyo vehicle light-trails via a single InstancedMesh
 * - Hero silhouettes (Tochō, Cocoon Tower, Shinjuku Station decks, Kabukichō neon wash)
 */
export function createShinjukuThreeLayer(initialThemeId = 'midnight') {
  const originMerc = MercatorCoordinate.fromLngLat(SHINJUKU_ORIGIN, 0)
  const meterScale = originMerc.meterInMercatorCoordinateUnits()

  const localTransform = new THREE.Matrix4()
    .makeTranslation(originMerc.x, originMerc.y, originMerc.z)
    .multiply(new THREE.Matrix4().makeScale(meterScale, -meterScale, meterScale))

  let mapRef = null
  let camera = null
  let scene = null
  let renderer = null
  let startTime = performance.now()

  let ambientLight = null
  let warmKeyLight = null

  const trains = []
  const pulsingRings = []
  const glowMeshes = []

  let trafficMesh = null
  const trafficVehicles = []
  const dummyObj = new THREE.Object3D()

  const CAR_LENGTH = 17
  const CAR_WIDTH = 3.2
  const CAR_HEIGHT = 3.6
  const CAR_GAP = 1.6

  function buildTrainConsist(line) {
    const curvePoints = line.coords.map(([lng, lat]) =>
      lngLatToLocalMeters(lng, lat, line.elevation, originMerc, meterScale),
    )
    const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.35)
    const curveLength = curve.getLength()

    const tubeGeo = new THREE.TubeGeometry(curve, 90, 0.85, 6, false)
    const tubeMat = new THREE.MeshBasicMaterial({
      color: line.color,
      transparent: true,
      opacity: 0.22,
    })
    scene.add(new THREE.Mesh(tubeGeo, tubeMat))

    const bodyGeo = new THREE.BoxGeometry(CAR_LENGTH, CAR_WIDTH, CAR_HEIGHT)
    const stripeGeo = new THREE.BoxGeometry(CAR_LENGTH * 0.98, CAR_WIDTH + 0.12, 0.7)
    const roofGeo = new THREE.BoxGeometry(CAR_LENGTH * 0.92, CAR_WIDTH * 0.72, 0.45)

    const bodyMat = new THREE.MeshLambertMaterial({
      color: 0x1e293b,
      emissive: new THREE.Color(line.color),
      emissiveIntensity: 0.25,
    })
    const stripeMat = new THREE.MeshBasicMaterial({ color: line.color })
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 })
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff })

    const cars = []
    for (let i = 0; i < line.cars; i++) {
      const carGroup = new THREE.Group()

      const body = new THREE.Mesh(bodyGeo, bodyMat)
      body.position.z = CAR_HEIGHT / 2
      carGroup.add(body)

      const stripe = new THREE.Mesh(stripeGeo, stripeMat)
      stripe.position.z = CAR_HEIGHT * 0.42
      carGroup.add(stripe)

      const windows = new THREE.Mesh(
        new THREE.BoxGeometry(CAR_LENGTH * 0.84, CAR_WIDTH + 0.08, 0.95),
        windowMat,
      )
      windows.position.z = CAR_HEIGHT * 0.68
      carGroup.add(windows)

      const roof = new THREE.Mesh(roofGeo, bodyMat)
      roof.position.z = CAR_HEIGHT + 0.2
      carGroup.add(roof)

      if (i === 0 || i === line.cars - 1) {
        const lightGeo = new THREE.BoxGeometry(0.4, CAR_WIDTH * 0.7, 0.5)
        const lightMesh = new THREE.Mesh(lightGeo, headMat)
        lightMesh.position.set(
          i === 0 ? CAR_LENGTH / 2 + 0.15 : -CAR_LENGTH / 2 - 0.15,
          0,
          CAR_HEIGHT * 0.35,
        )
        carGroup.add(lightMesh)
      }

      scene.add(carGroup)
      cars.push(carGroup)
    }

    trains.push({
      line,
      curve,
      curveLength,
      cars,
    })
  }

  function buildRoadViaductMesh(coords, widthMeters, fallbackZ, includePiers) {
    const pts = coords.map(([lng, lat, alt]) =>
      lngLatToLocalMeters(lng, lat, alt ?? fallbackZ, originMerc, meterScale),
    )
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25)
    const segments = 56
    const halfW = widthMeters / 2
    const deckMat = new THREE.MeshLambertMaterial({
      color: 0x202638,
      emissive: 0x0b0f1c,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide,
    })
    const railMat = new THREE.MeshBasicMaterial({
      color: 0x5c4a38,
      side: THREE.DoubleSide,
    })
    const stripeMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
    const pierMat = new THREE.MeshLambertMaterial({
      color: 0x1b2336,
    })

    const sampled = curve.getSpacedPoints(segments)
    const deckPositions = []
    const deckIndices = []
    const railPositions = []
    const railIndices = []
    const stripePositions = []
    const stripeIndices = []

    for (let i = 0; i <= segments; i++) {
      const p = sampled[i]
      const prev = sampled[Math.max(0, i - 1)]
      const next = sampled[Math.min(segments, i + 1)]
      const tx = next.x - prev.x
      const ty = next.y - prev.y
      const len = Math.hypot(tx, ty) || 1
      const nx = -ty / len
      const ny = tx / len

      // Top asphalt deck
      deckPositions.push(
        p.x - nx * halfW, p.y - ny * halfW, p.z,
        p.x + nx * halfW, p.y + ny * halfW, p.z,
      )
      // Side concrete parapets (left & right vertical walls, 1.3m tall)
      railPositions.push(
        p.x - nx * halfW, p.y - ny * halfW, p.z - 0.6,
        p.x - nx * halfW, p.y - ny * halfW, p.z + 0.7,
        p.x + nx * halfW, p.y + ny * halfW, p.z - 0.6,
        p.x + nx * halfW, p.y + ny * halfW, p.z + 0.7,
      )
      // Center highway stripe
      stripePositions.push(
        p.x - nx * 0.35, p.y - ny * 0.35, p.z + 0.08,
        p.x + nx * 0.35, p.y + ny * 0.35, p.z + 0.08,
      )

      if (i < segments) {
        const d = i * 2
        deckIndices.push(d, d + 1, d + 2, d + 1, d + 3, d + 2)
        stripeIndices.push(d, d + 1, d + 2, d + 1, d + 3, d + 2)

        const r = i * 4
        railIndices.push(r, r + 1, r + 4, r + 1, r + 5, r + 4)
        railIndices.push(r + 2, r + 6, r + 3, r + 3, r + 6, r + 7)
      }

      if (includePiers && i > 1 && i < segments - 1 && i % 6 === 0 && p.z > 4) {
        const pier = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 1.8, p.z, 8),
          pierMat,
        )
        pier.rotation.x = Math.PI / 2
        pier.position.set(p.x, p.y, p.z / 2)
        scene.add(pier)
      }
    }

    const deckGeo = new THREE.BufferGeometry()
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3))
    deckGeo.setIndex(deckIndices)
    deckGeo.computeVertexNormals()
    scene.add(new THREE.Mesh(deckGeo, deckMat))

    const railGeo = new THREE.BufferGeometry()
    railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPositions, 3))
    railGeo.setIndex(railIndices)
    railGeo.computeVertexNormals()
    scene.add(new THREE.Mesh(railGeo, railMat))

    const stripeGeo = new THREE.BufferGeometry()
    stripeGeo.setAttribute('position', new THREE.Float32BufferAttribute(stripePositions, 3))
    stripeGeo.setIndex(stripeIndices)
    scene.add(new THREE.Mesh(stripeGeo, stripeMat))
  }

  function buildTrafficStreams() {
    const totalCount = TRAFFIC_ARTERIES.reduce((sum, a) => sum + a.count, 0)
    const streakGeo = new THREE.BoxGeometry(4.0, 1.55, 0.85)
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
    })

    trafficMesh = new THREE.InstancedMesh(streakGeo, streakMat, totalCount)
    trafficMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

    const headColor = new THREE.Color(0xffe6a8)
    const tailColor = new THREE.Color(0xff3355)
    const accentColor = new THREE.Color(0xffb347)

    let instanceIdx = 0
    for (const artery of TRAFFIC_ARTERIES) {
      if (artery.isViaduct) {
        const viaductCoords = artery.coords.map(([lng, lat]) => [lng, lat, artery.viaductZ])
        buildRoadViaductMesh(viaductCoords, artery.viaductWidth, artery.viaductZ, true)
      }

      const pts = artery.coords.map(([lng, lat, alt]) =>
        lngLatToLocalMeters(lng, lat, alt ?? artery.elevation, originMerc, meterScale),
      )
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25)

      for (let i = 0; i < artery.count; i++) {
        // Alternate directions: Tokyo left-hand traffic
        const direction = i % 2 === 0 ? 1 : -1
        const phase = (i / artery.count + (i % 3) * 0.037) % 1
        const speedJitter = 0.85 + ((i * 17) % 10) * 0.032

        const color =
          direction === 1
            ? i % 4 === 0
              ? accentColor
              : headColor
            : tailColor

        trafficMesh.setColorAt(instanceIdx, color)
        trafficVehicles.push({
          index: instanceIdx,
          curve,
          direction,
          laneOffset: artery.laneOffset,
          speed: artery.speed * speedJitter,
          phase,
        })
        instanceIdx++
      }
    }

    // Kōshū-kaidō station overpass bridge deck beneath Kōshū-kaidō cars
    buildRoadViaductMesh(KOSHU_BRIDGE_SPAN.coords, KOSHU_BRIDGE_SPAN.widthMeters, KOSHU_BRIDGE_SPAN.z, false)

    if (trafficMesh.instanceColor) {
      trafficMesh.instanceColor.needsUpdate = true
    }
    scene.add(trafficMesh)
  }

  function buildTochoTower() {
    const lm = LANDMARKS.find(l => l.id === 'tocho')
    if (!lm) return

    const pos = lngLatToLocalMeters(lm.coords[0], lm.coords[1], 0, originMerc, meterScale)
    const group = new THREE.Group()
    group.position.set(pos.x, pos.y, 0)

    const facadeMat = new THREE.MeshLambertMaterial({
      color: 0x263559,
      emissive: 0x10182e,
      emissiveIntensity: 0.65,
    })
    const accentMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.72,
    })
    const obsGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a0,
      transparent: true,
      opacity: 0.85,
    })

    const podiumH = 145
    const podium = new THREE.Mesh(new THREE.BoxGeometry(44, 108, podiumH), facadeMat)
    podium.position.z = podiumH / 2
    group.add(podium)

    const wingH = 110
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(58, 72, wingH), facadeMat)
    leftWing.position.z = wingH / 2
    group.add(leftWing)

    const towerH = 83
    const crownH = 15
    for (const dir of [-1, 1]) {
      const yOffset = dir * 32
      const tower = new THREE.Mesh(new THREE.BoxGeometry(40, 38, towerH), facadeMat)
      tower.position.set(0, yOffset, podiumH + towerH / 2)
      group.add(tower)

      const obsBand = new THREE.Mesh(new THREE.BoxGeometry(41.2, 39.2, 4.5), obsGlowMat)
      obsBand.position.set(0, yOffset, 202)
      group.add(obsBand)

      const crown = new THREE.Mesh(new THREE.BoxGeometry(28, 26, crownH), facadeMat)
      crown.position.set(0, yOffset, podiumH + towerH + crownH / 2)
      group.add(crown)

      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(29, 27, 1.4), accentMat)
      roofTrim.position.set(0, yOffset, podiumH + towerH + crownH)
      group.add(roofTrim)

      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.9, 14, 6), accentMat)
      spire.rotation.x = Math.PI / 2
      spire.position.set(0, yOffset, 243 + 7)
      group.add(spire)
    }

    for (const yRib of [-42, -22, 0, 22, 42]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(45, 1.1, 142), accentMat)
      rib.position.set(0, yRib, 72)
      group.add(rib)
    }

    scene.add(group)
  }

  function buildCocoonTower() {
    const lm = LANDMARKS.find(l => l.id === 'cocoon')
    if (!lm) return

    const pos = lngLatToLocalMeters(lm.coords[0], lm.coords[1], 0, originMerc, meterScale)
    const group = new THREE.Group()
    group.position.set(pos.x, pos.y, 0)

    const profile = []
    const steps = 14
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const z = t * 204
      const radius = 21 + 5.5 * Math.sin(t * Math.PI * 0.82) - 8.5 * Math.pow(t, 1.7)
      profile.push(new THREE.Vector2(Math.max(radius, 9.5), z))
    }

    const coreGeo = new THREE.LatheGeometry(profile, 20)
    coreGeo.rotateX(Math.PI / 2)
    coreGeo.scale(1.18, 0.86, 1)

    const coreMat = new THREE.MeshLambertMaterial({
      color: 0x162440,
      emissive: 0x0a2538,
      emissiveIntensity: 0.75,
    })
    group.add(new THREE.Mesh(coreGeo, coreMat))

    const diagridGeo = new THREE.LatheGeometry(profile, 14)
    diagridGeo.rotateX(Math.PI / 2)
    diagridGeo.scale(1.22, 0.9, 1.004)
    const diagridMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    })
    group.add(new THREE.Mesh(diagridGeo, diagridMat))

    const crownRing = new THREE.Mesh(
      new THREE.RingGeometry(9, 11.2, 24),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      }),
    )
    crownRing.scale.set(1.18, 0.86, 1)
    crownRing.position.z = 204.5
    group.add(crownRing)

    scene.add(group)
  }

  function buildStationDecks() {
    const roofMat = new THREE.MeshLambertMaterial({
      color: 0x1b263e,
      emissive: 0x1a1510,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.78,
    })
    const trimMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.55,
    })
    const underglowMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    })

    for (const deck of STATION_DECKS) {
      const pos = lngLatToLocalMeters(deck.coords[0], deck.coords[1], deck.elevation, originMerc, meterScale)
      const group = new THREE.Group()
      group.position.set(pos.x, pos.y, pos.z)
      group.rotation.z = (deck.rotationDeg * Math.PI) / 180

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(deck.widthMeters, deck.lengthMeters, 2.2),
        roofMat,
      )
      group.add(canopy)

      const edgeN = new THREE.Mesh(new THREE.BoxGeometry(deck.widthMeters, 1.1, 0.8), trimMat)
      edgeN.position.set(0, deck.lengthMeters / 2, 0.9)
      group.add(edgeN)

      const edgeS = new THREE.Mesh(new THREE.BoxGeometry(deck.widthMeters, 1.1, 0.8), trimMat)
      edgeS.position.set(0, -deck.lengthMeters / 2, 0.9)
      group.add(edgeS)

      const wash = new THREE.Mesh(
        new THREE.PlaneGeometry(deck.widthMeters * 0.9, deck.lengthMeters * 0.9),
        underglowMat,
      )
      wash.position.z = -1.4
      group.add(wash)

      scene.add(group)
    }
  }

  function buildKabukichoGlow() {
    for (const zone of KABUKICHO_GLOW_ZONES) {
      const pos = lngLatToLocalMeters(zone.coords[0], zone.coords[1], 1.2, originMerc, meterScale)

      const outerMat = new THREE.MeshBasicMaterial({
        color: zone.color,
        transparent: true,
        opacity: zone.intensity * 0.45,
        depthWrite: false,
      })
      const outer = new THREE.Mesh(new THREE.CircleGeometry(zone.radius, 36), outerMat)
      outer.position.set(pos.x, pos.y, 0.8)
      scene.add(outer)
      glowMeshes.push({ mat: outerMat, baseOpacity: zone.intensity * 0.45 })

      const innerMat = new THREE.MeshBasicMaterial({
        color: zone.color,
        transparent: true,
        opacity: zone.intensity,
        depthWrite: false,
      })
      const inner = new THREE.Mesh(new THREE.CircleGeometry(zone.radius * 0.48, 28), innerMat)
      inner.position.set(pos.x, pos.y, 1.0)
      scene.add(inner)
      glowMeshes.push({ mat: innerMat, baseOpacity: zone.intensity })
    }

    for (const lm of LANDMARKS.filter(l => l.id === 'station' || l.id === 'kabukicho')) {
      const pos = lngLatToLocalMeters(lm.coords[0], lm.coords[1], 1.5, originMerc, meterScale)
      const ringMat = new THREE.MeshBasicMaterial({
        color: lm.color,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
      const ring = new THREE.Mesh(new THREE.RingGeometry(24, 28, 36), ringMat)
      ring.position.set(pos.x, pos.y, 1.5)
      scene.add(ring)
      pulsingRings.push({ ring, ringMat, phase: pulsingRings.length * 1.4 })
    }
  }

  function setAtmosphere(themeId) {
    const theme = ATMOSPHERE_THEMES[themeId] ?? ATMOSPHERE_THEMES.midnight
    if (ambientLight) {
      ambientLight.color.setHex(theme.threeAmbient.color)
      ambientLight.intensity = theme.threeAmbient.intensity
    }
    if (warmKeyLight) {
      warmKeyLight.color.setHex(theme.threeWarmKey.color)
      warmKeyLight.intensity = theme.threeWarmKey.intensity
    }
    for (const g of glowMeshes) {
      g.mat.opacity = g.baseOpacity * theme.glowMultiplier
    }
  }

  return {
    id: 'shinjuku-three-layer',
    type: 'custom',
    renderingMode: '3d',
    setAtmosphere,

    onAdd(map, gl) {
      mapRef = map
      camera = new THREE.Camera()
      scene = new THREE.Scene()
      startTime = performance.now()

      const theme = ATMOSPHERE_THEMES[initialThemeId] ?? ATMOSPHERE_THEMES.midnight
      ambientLight = new THREE.AmbientLight(theme.threeAmbient.color, theme.threeAmbient.intensity)
      scene.add(ambientLight)

      warmKeyLight = new THREE.DirectionalLight(theme.threeWarmKey.color, theme.threeWarmKey.intensity)
      warmKeyLight.position.set(220, -280, 460)
      scene.add(warmKeyLight)

      const coolRim = new THREE.DirectionalLight(0x00e5ff, 0.45)
      coolRim.position.set(-280, 220, 260)
      scene.add(coolRim)

      for (const line of RAIL_LINES) {
        buildTrainConsist(line)
      }
      buildTrafficStreams()
      buildStationDecks()
      buildTochoTower()
      buildCocoonTower()
      buildKabukichoGlow()
      setAtmosphere(initialThemeId)

      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: true,
      })
      renderer.autoClear = false
    },

    render(_gl, args) {
      if (!renderer || !scene || !camera || !mapRef) return

      const elapsedSec = (performance.now() - startTime) / 1000
      const stepMeters = CAR_LENGTH + CAR_GAP

      // Update trains with platform dwell & terminal turnaround
      for (const train of trains) {
        const rawT = (elapsedSec * train.line.speed + train.line.offsetPhase) % 1
        const headU = computeTrainProgress(train.line, rawT)
        const carStepU = stepMeters / train.curveLength

        for (let i = 0; i < train.cars.length; i++) {
          let u = headU - i * carStepU

          if (train.line.mode === 'terminal') {
            if (u <= 0.001 || u >= 0.999) {
              train.cars[i].visible = false
              continue
            }
            train.cars[i].visible = true
          } else {
            while (u < 0) u += 1
            while (u >= 1) u -= 1
            train.cars[i].visible = true
          }

          const clampedU = Math.min(0.999, Math.max(0.001, u))
          const pos = train.curve.getPointAt(clampedU)
          const tangent = train.curve.getTangentAt(clampedU)
          const yaw = Math.atan2(tangent.y, tangent.x)

          const car = train.cars[i]
          car.position.copy(pos)
          car.rotation.set(0, 0, yaw)
        }
      }

      // Update left-hand Tokyo vehicle light-trails
      if (trafficMesh) {
        for (const v of trafficVehicles) {
          let u = (v.phase + v.direction * elapsedSec * v.speed) % 1
          if (u < 0) u += 1

          const pos = v.curve.getPointAt(u)
          const tangent = v.curve.getTangentAt(u)
          const len = Math.hypot(tangent.x, tangent.y) || 1
          const tx = tangent.x / len
          const ty = tangent.y / len

          // Left-hand normal (-ty, tx) relative to forward curve direction; flip for reverse lane
          const nx = -ty * v.direction * v.laneOffset
          const ny = tx * v.direction * v.laneOffset

          dummyObj.position.set(pos.x + nx, pos.y + ny, pos.z)
          dummyObj.rotation.set(0, 0, Math.atan2(ty, tx))
          dummyObj.updateMatrix()
          trafficMesh.setMatrixAt(v.index, dummyObj.matrix)
        }
        trafficMesh.instanceMatrix.needsUpdate = true
      }

      // Subtle station/kabukicho rings
      for (const r of pulsingRings) {
        const pulse = 0.9 + 0.14 * Math.sin(elapsedSec * 2 + r.phase)
        r.ring.scale.set(pulse, pulse, 1)
        r.ringMat.opacity = 0.22 + 0.22 * (0.5 + 0.5 * Math.sin(elapsedSec * 2 + r.phase))
      }

      const mainMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix)
      camera.projectionMatrix.multiplyMatrices(mainMatrix, localTransform)

      renderer.resetState()
      renderer.render(scene, camera)

      mapRef.triggerRepaint()
    },

    onRemove() {
      trains.length = 0
      pulsingRings.length = 0
      glowMeshes.length = 0
      trafficVehicles.length = 0
      trafficMesh = null
      ambientLight = null
      warmKeyLight = null
      renderer?.dispose()
      renderer = null
      scene = null
      camera = null
      mapRef = null
    },
  }
}
