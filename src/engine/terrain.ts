import * as THREE from 'three'
import { trailArea, type Destination } from '../data/catalog'
import { aerialUrl } from '../data/place'
import { cameraFit, fov, projectionFactor } from './mapFit'
import Martini from '@mapbox/martini'
import { bound } from '../sun'
import type { Place, SpotId, TrailId } from '../data/place'
import { atDistance, trails } from '../data/place'
import type { MapCommands, Panel } from '../useJourney'
import { weatherMatrix, type VisualState } from './render'
import vs from './terrain.vert?raw'
import fs from './terrain.frag?raw'

const degrees = Math.PI / 180
export type Overlay = {
  project: (p: Place) => [number, number]
  angle: number
  pixels: number
  width: number
  height: number
}
interface State {
  x: number
  z: number
  alt: number
  range: number
  pitch: number
  heading: number
}
export interface MapSettings {
  panel: Panel
  trail: TrailId
  spot: SpotId
  mobile: boolean
  visual: VisualState
  flat: boolean
  follow: boolean
  walk: number | null
}
function grid(
  martini: Martini,
  dem: Float32Array,
  terrain: Destination['terrain'],
  far = false,
  cpu = false,
) {
  const { span: core, side, ratio } = terrain
  const edge = side - 1,
    gridSize = side
  const factor = Math.max(1, core / side / 13)
  const mesh = martini.createTile(dem).getMesh((far ? (cpu ? 25 : 13) : cpu ? 5.6 : 2.75) * factor)
  const span = far ? core * ratio : core
  const { vertices, triangles } = mesh
  const pos = new Float32Array((vertices.length / 2) * 3)
  for (let i = 0; i < vertices.length / 2; i++) {
    const x = vertices[i * 2],
      z = vertices[i * 2 + 1]
    pos[3 * i] = (x / edge - 0.5) * span
    pos[3 * i + 2] = (z / edge - 0.5) * span
    const d = Math.max(Math.abs(pos[3 * i]), Math.abs(pos[3 * i + 2]))
    const skirt = far
      ? bound((0.52 - d / core) / 0.03, 0, 1) * core * 0.009
      : bound((d / core - 0.486) / 0.014, 0, 1) * core * 0.0205
    pos[3 * i + 1] = dem[z * gridSize + x] - skirt
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  if (far) {
    let count = 0
    for (let i = 0; i < triangles.length; i += 3) {
      const visible = (j: number) =>
        Math.abs(pos[3 * j]) >= core * 0.47 || Math.abs(pos[3 * j + 2]) >= core * 0.47
      if (visible(triangles[i]) || visible(triangles[i + 1]) || visible(triangles[i + 2])) {
        for (let k = 0; k < 3; k++) triangles[count++] = triangles[i + k]
      }
    }
    g.setIndex(new THREE.BufferAttribute(triangles.subarray(0, count), 1))
  } else g.setIndex(new THREE.BufferAttribute(triangles, 1))
  return g
}

export async function terrain(
  canvas: HTMLCanvasElement,
  initial: MapSettings,
  paint: (o: Overlay) => void,
  abort: AbortSignal,
  onMotion: () => void,
  force2D = false,
) {
  const area = trailArea(initial.trail)
  const config = area.terrain
  const { span: mapSpan, side: gridSize, ratio: spanRatio, offset: baseHeight } = config
  const edge = gridSize - 1
  const path = (file: string) => aerialUrl(area.id, file)
  const gl = force2D
    ? null
    : canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      })
  const gpu = gl ? new THREE.WebGLRenderer({ canvas, context: gl, antialias: true }) : null
  const ctx = gpu ? null : canvas.getContext('2d')
  const driver = gl?.getExtension('WEBGL_debug_renderer_info')
  const software =
    driver &&
    /swiftshader|llvmpipe|software/i.test(String(gl?.getParameter(driver.UNMASKED_RENDERER_WEBGL)))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const camera = new THREE.PerspectiveCamera(fov, 1, 4, Math.max(52000, mapSpan * 7))
  const world = new THREE.Scene()
  const sky = new THREE.Color()
  const img = new Image()
  img.src = path(gpu ? 'aerial.webp' : 'relief.webp')
  const farImg = new Image()
  if (gpu) farImg.src = path('range.webp')
  const [bytes, farBytes] = await Promise.all([
    fetch(path('dem.bin'), { signal: abort }).then((r) => {
      if (!r.ok) throw Error('DEM')
      return r.arrayBuffer()
    }),
    gpu
      ? fetch(path('range.bin'), { signal: abort }).then((r) => {
          if (!r.ok) throw Error('DEM')
          return r.arrayBuffer()
        })
      : null,
    img.decode(),
    gpu ? farImg.decode() : null,
  ]).catch((e) => {
    gpu?.dispose()
    throw e
  })
  if (abort.aborted) {
    gpu?.dispose()
    return
  }
  const heights = (b: ArrayBuffer) => {
    if (b.byteLength !== gridSize * gridSize * 2) throw Error('高程数据大小不符')
    return Float32Array.from(new Uint16Array(b), (v) => v / 10 + baseHeight)
  }
  const dem = heights(bytes),
    horizon = farBytes ? heights(farBytes) : dem
  const farHt = new THREE.DataTexture(horizon, gridSize, gridSize, THREE.RedFormat, THREE.FloatType)
  farHt.needsUpdate = true
  const farTexture = new THREE.Texture(farImg)
  farTexture.flipY = false
  farTexture.needsUpdate = true
  const ht = new THREE.DataTexture(dem, gridSize, gridSize, THREE.RedFormat, THREE.FloatType)
  ht.magFilter = ht.minFilter = THREE.NearestFilter
  ht.needsUpdate = true
  const photo = new THREE.Texture(img)
  photo.flipY = false
  photo.anisotropy = software ? 1 : 4
  photo.needsUpdate = true
  const material = new THREE.ShaderMaterial({
    vertexShader: vs,
    fragmentShader: fs,
    uniforms: {
      albedo: { value: photo },
      dimensions: { value: new THREE.Vector4(mapSpan, spanRatio, gridSize, config.snowline) },
      waterAltitude: { value: area.id === 'lake' ? 1575 : -10000 },
      dem: { value: ht },
      farAlbedo: { value: farTexture },
      region: { value: farHt },
      sunDir: { value: new THREE.Vector3(0, 1, 0.1) },
      seasons: { value: new THREE.Vector3() },
      weather: { value: new THREE.Vector4() },
      orthographic: { value: 0 },
      sky: { value: sky },
      scale: { value: 4500 },
    },
  })
  const geography: THREE.BufferGeometry[] = []
  if (gpu) {
    const martini = new Martini(gridSize)
    geography.push(
      grid(martini, dem, config, false, !!software),
      grid(martini, horizon, config, true, !!software),
    )
    for (const g of geography) world.add(new THREE.Mesh(g, material))
  }
  let w = 1,
    h = 1,
    offsetX = 0,
    offsetY = 0
  let settings = initial
  let frame = 0,
    disposed = false,
    stamp = 0
  let goal: State = { x: 400, z: -900, alt: 1600, heading: 24, pitch: 48, range: 4100 }
  let view = { ...goal }
  let focusX = 0,
    focusY = 0
  const v = new THREE.Vector3()
  function floor(x: number, z: number) {
    const i = bound(Math.round((x / mapSpan + 0.5) * edge), 0, edge)
    const j = bound(Math.round((z / mapSpan + 0.5) * edge), 0, edge)
    return dem[j * gridSize + i]
  }
  function locate(x: number, z: number, range = 1800) {
    goal.x = bound(x, -mapSpan * 0.475, mapSpan * 0.475)
    goal.z = bound(z, -mapSpan * 0.47, mapSpan * 0.47)
    goal.alt = floor(goal.x, goal.z)
    goal.range = range
    request()
  }
  function reset() {
    const fit = cameraFit({ ...settings, w, h, flat: settings.flat || !gpu })
    focusX = fit.offsetX
    focusY = fit.offsetY
    goal = fit.pose
    request()
  }
  function resize() {
    w = canvas.clientWidth || 1
    h = canvas.clientHeight || 1
    camera.aspect = w / h
    if (gpu) {
      gpu.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7, Math.sqrt(3100000 / (w * h))))
      gpu.setSize(w, h, false)
    } else {
      canvas.width = w
      canvas.height = h
    }
    request()
  }
  function render() {
    const rad = view.heading * degrees
    const pitch = view.pitch * degrees
    const rx = Math.cos(pitch) * view.range
    const x = view.x - Math.sin(rad) * rx,
      z = view.z + Math.cos(rad) * rx
    const y = Math.max(floor(x, z) + 130, view.alt + Math.sin(pitch) * view.range)
    camera.position.set(x, y, z)
    camera.lookAt(view.x, view.alt, view.z)
    camera.setViewOffset(w, h, -offsetX, -offsetY, w, h)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const { season, weather, altitude, bearing } = settings.visual
    const hr = bearing * degrees,
      a = altitude * degrees
    const sun = material.uniforms
    sun.sunDir.value.set(Math.cos(a) * Math.sin(hr), Math.sin(a), -Math.cos(a) * Math.cos(hr))
    sun.seasons.value.set(+(season === 'spring'), +(season === 'autumn'), +(season === 'winter'))
    sun.weather.value.fromArray(weatherMatrix[weather])
    sun.orthographic.value = +settings.flat
    sun.scale.value = view.range
    const sunUp = bound((altitude + 14) / 38, 0, 1)
    sky.setRGB(0.11 + 0.48 * sunUp, 0.18 + 0.52 * sunUp, 0.25 + 0.53 * sunUp)
    if (gpu) {
      gpu.setClearColor(sky.clone().convertSRGBToLinear())
      gpu.render(world, camera)
    }
    const pixels = h / (view.range * projectionFactor)
    if (ctx) {
      ctx.fillStyle = '#283e39'
      ctx.fillRect(0, 0, w, h)
      const [xmin, zmin, width, height] = config.relief
      ctx.drawImage(
        img,
        w / 2 + offsetX + (xmin - view.x) * pixels,
        h / 2 + offsetY + (zmin - view.z) * pixels,
        width * pixels,
        height * pixels,
      )
    }
    const project = (p: Place): [number, number] => {
      if (!gpu)
        return [w / 2 + offsetX + (p.x - view.x) * pixels, h / 2 + offsetY + (p.z - view.z) * pixels]
      v.set(p.x, p.alt + 7, p.z).project(camera)
      if (v.z > 1 || v.z < -1 || !Number.isFinite(v.z)) return [-5000, -5000]
      return [((v.x + 1) * w) / 2, ((1 - v.y) * h) / 2]
    }
    paint({ project, angle: view.heading, pixels, width: w, height: h })
  }
  function draw(now: number) {
    frame = 0
    if (disposed) return
    const dt = bound(now - stamp, 6, 100)
    stamp = now
    const ease = reduced ? 1 : 1 - Math.exp(-dt / (software ? 48 : 93))
    let more = false
    function interpolate(a: number, b: number, tolerance = 0.12) {
      if (Math.abs(a - b) <= tolerance) return b
      more = more || ease < 1
      return a + (b - a) * ease
    }
    view.x = interpolate(view.x, goal.x)
    view.z = interpolate(view.z, goal.z)
    view.alt = interpolate(view.alt, goal.alt)
    const yaw = interpolate(view.heading, goal.heading, 0.025)
    // 在连续回头弯处限制自动跟随的转向速度。
    view.heading =
      settings.follow && !reduced
        ? view.heading + bound(yaw - view.heading, -dt * 0.026, dt * 0.026)
        : yaw
    view.pitch = interpolate(view.pitch, goal.pitch, 0.025)
    view.range = interpolate(view.range, goal.range)
    offsetX = interpolate(offsetX, focusX)
    offsetY = interpolate(offsetY, focusY)
    render()
    if (more) request()
  }
  function request() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }
  function set(next: MapSettings) {
    const { panel, trail, follow, walk, mobile } = next
    const resetOnChange =
      (panel !== settings.panel &&
        [panel, settings.panel].some((p) => p === 'camps' || p === 'trails' || p === 'shoot')) ||
      (panel === 'shoot' && next.spot !== settings.spot) ||
      (trail !== settings.trail && panel === 'trails') ||
      mobile !== settings.mobile
    const changedPos = walk !== settings.walk || follow !== settings.follow
    settings = next
    if (resetOnChange) reset()
    if (follow && walk !== null && changedPos) {
      const track = trails[trail]
      const m = track.length * walk
      const p = atDistance(trail, m)
      const limit = area.activity === 'kora' ? 2200 : area.activity === 'road' ? 1350 : 1180
      if (gpu && !settings.flat && !reduced && trail !== 'tunnel') {
        const ahead = area.activity === 'road' ? 240 : 160
        const gap = track.gaps?.[0]
        const start = atDistance(trail, Math.max(gap && m > gap.at ? gap.at + 0.01 : 0, m - ahead))
        const end = atDistance(trail, Math.min(gap && m <= gap.at ? gap.at : track.length, m + ahead))
        const direction = Math.atan2(end.x - start.x, start.z - end.z) / degrees
        const currentHeading = goal.heading
        const delta = ((((direction - currentHeading) % 360) + 540) % 360) - 180
        goal.heading += bound(delta, -4, 4)
        goal.pitch = area.activity === 'road' ? 39 : 46
      }
      locate(p.x, p.z, Math.min(goal.range, limit))
      goal.alt = p.alt
    }
    request()
  }
  function zoom(factor: number) {
    goal.range = bound(
      goal.range / factor,
      Math.max(360, mapSpan * 0.044),
      Math.max(mapSpan * 2.2, view.range),
    )
    request()
  }
  const commands: MapCommands = {
    locate,
    zoom,
    reset,
    north() {
      if (!gpu) {
        reset()
        return
      }
      goal.heading = Math.round(goal.heading / 360) * 360
      request()
    },
    tilt(flat) {
      if (!gpu) return
      goal.pitch = flat ? 89.95 : 48
      if (flat) goal.heading = Math.round(goal.heading / 360) * 360
      request()
    },
  }
  const points = new Map<number, { x: number; y: number }>()
  function down(e: PointerEvent) {
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    onMotion()
  }
  function drag(e: PointerEvent) {
    const prev = points.get(e.pointerId)
    if (!prev) return
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (points.size === 2) {
      const other = [...points.entries()].find(([k]) => k !== e.pointerId)![1]
      const before = Math.hypot(prev.x - other.x, prev.y - other.y)
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
      if (before > 5 && after > 5) zoom(after / before)
      if (gpu && !settings.flat) {
        const diff =
          Math.atan2(prev.y - other.y, prev.x - other.x) -
          Math.atan2(e.clientY - other.y, e.clientX - other.x)
        goal.heading += ((diff / degrees + 540) % 360) - 180
      }
    } else if (gpu && !settings.flat && !e.shiftKey && !(e.buttons & 2)) {
      goal.heading += dx * 0.26
      goal.pitch = bound(goal.pitch + dy * 0.22, 24, 83)
    } else {
      const k = (goal.range * projectionFactor) / h
      const rad = goal.heading * degrees
      const v = dy / Math.sin(goal.pitch * degrees)
      locate(
        goal.x - (dx * Math.cos(rad) - v * Math.sin(rad)) * k,
        goal.z - (dx * Math.sin(rad) + v * Math.cos(rad)) * k,
        goal.range,
      )
    }
    request()
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    zoom(Math.exp(bound(-e.deltaY * (e.deltaMode === 1 ? 0.051 : 0.0018), -0.5, 0.5)))
  }
  const opts = { signal: abort }
  canvas.addEventListener('pointerdown', down, opts)
  canvas.addEventListener('pointermove', drag, opts)
  canvas.addEventListener('lostpointercapture', (e) => points.delete(e.pointerId), opts)
  canvas.addEventListener('wheel', wheel, { passive: false, signal: abort })
  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), opts)
  canvas.addEventListener('dblclick', () => zoom(1.55), opts)
  const obs = new ResizeObserver(() => {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      resize()
      reset()
    }
  })
  resize()
  set(settings)
  reset()
  view = { ...goal }
  offsetX = focusX
  offsetY = focusY
  obs.observe(canvas)
  const dispose = () => {
    disposed = true
    cancelAnimationFrame(frame)
    obs.disconnect()
    material.dispose()
    geography.forEach((g) => g.dispose())
    photo.dispose()
    ht.dispose()
    farHt.dispose()
    farTexture.dispose()
    gpu?.dispose()
    gpu?.forceContextLoss()
  }
  abort.addEventListener('abort', dispose, { once: true })
  return { commands, set, webgl: !!gpu }
}
