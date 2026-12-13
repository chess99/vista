import * as THREE from 'three'
import Martini from '@mapbox/martini'
import { side, spanX, spanZ, decodeElevation, point, exaggeration, extent, type XY } from './regionGeo'
import vs from './region.vert?raw'
import fs from './region.frag?raw'

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const factor = 2 * Math.tan((Math.PI * 40) / 360)
const shape = (metres: number) => ((metres - 1500) * exaggeration) / 1000
type Pose = XY & { distance: number; yaw: number; pitch: number; flatness: number }
export interface Projection {
  width: number
  height: number
  pixels: number
  angle: number
  rect: { left: number; top: number; right: number; bottom: number }
  project: (p: XY) => [number, number]
}
export type RegionEngine = Awaited<ReturnType<typeof regionEngine>>

async function loadElevation(signal: AbortSignal) {
  const res = await fetch('./regions/yuxi/elevation.bin', { signal })
  if (!res.ok) throw Error('载入高程失败')
  const raw = await res.arrayBuffer()
  const data = new Uint8Array(raw)
  if (data[0] === 31 && data[1] === 139 && data.length !== side * side * 2) {
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
    return decodeElevation(new Uint8Array(await new Response(stream).arrayBuffer()))
  }
  return decodeElevation(data)
}
function mesh(elevation: Float32Array, low: boolean) {
  const end = side - 1
  const { vertices, triangles } = new Martini(side).createTile(elevation).getMesh(low ? 115 : 46)
  const positions = new Float32Array((vertices.length / 2) * 3)
  const uvs = new Float32Array(vertices.length)
  const normals = new Float32Array(positions.length)
  const normal = new THREE.Vector3()
  for (let i = 0; i < vertices.length; i += 2) {
    const x = vertices[i],
      z = vertices[i + 1],
      k = z * side + x
    const u = x / end,
      v = z / end,
      base = (i / 2) * 3
    positions[base] = (u - 0.5) * spanX
    positions[base + 1] = shape(elevation[k])
    positions[base + 2] = (v - 0.5) * spanZ
    uvs[i] = u
    uvs[i + 1] = 1 - v
    const dx = elevation[k + Number(x < end)] - elevation[k - Number(x > 0)]
    const dz = elevation[k + side * Number(z < end)] - elevation[k - side * Number(z > 0)]
    normal
      .set(
        ((-dx * end) / (2000 * spanX)) * exaggeration,
        1,
        ((-dz * end) / (2000 * spanZ)) * exaggeration,
      )
      .normalize()
      .toArray(normals, base)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  g.setIndex(new THREE.BufferAttribute(triangles, 1))
  return g
}

export async function regionEngine(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  initial: number[],
  paint: (p: Projection) => void,
  forceFlat = false,
) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  const image = new Image()
  image.src = './regions/yuxi/aerial.webp'
  const [heights] = await Promise.all([
    forceFlat || !window.DecompressionStream ? null : loadElevation(signal).catch(() => null),
    image.decode(),
  ])
  signal.throwIfAborted()
  const gl =
    heights && !forceFlat ? canvas.getContext('webgl2', { alpha: false, antialias: true }) : null
  const driver = gl?.getExtension('WEBGL_debug_renderer_info')
  const low =
    innerWidth < 760 ||
    (!!driver &&
      /swiftshader|llvmpipe|software/i.test(String(gl?.getParameter(driver.UNMASKED_RENDERER_WEBGL))))
  const gpu = gl ? new THREE.WebGLRenderer({ canvas, context: gl, antialias: true }) : null
  const ctx = gpu ? null : canvas.getContext('2d')
  const vector = new THREE.Vector3()
  const cam = new THREE.PerspectiveCamera(40, 1, 0.12, 1800)
  const world = new THREE.Scene()
  const texture = new THREE.Texture(image)
  texture.needsUpdate = true
  texture.anisotropy = 4
  const uniforms = { image: { value: texture }, distanceKm: { value: 65 }, flatness: { value: 0 } }
  const material = new THREE.ShaderMaterial({
    vertexShader: vs,
    fragmentShader: fs,
    uniforms,
    side: THREE.DoubleSide,
  })
  const surface = gpu && heights ? mesh(heights, low) : null
  if (surface) world.add(new THREE.Mesh(surface, material))
  gpu?.setClearColor(0x0f1f2a)
  const ground = ({ x, z }: XY) => {
    if (!heights) return 0
    const col = clamp((x / spanX + 0.5) * (side - 1), 0, side - 1.001)
    const row = clamp((z / spanZ + 0.5) * (side - 1), 0, side - 1.001)
    const i = Math.floor(col),
      j = Math.floor(row),
      k = j * side + i
    const a = col - i,
      b = row - j
    return shape(
      (heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) +
        (heights[k + side] * (1 - a) + heights[k + side + 1] * a) * b,
    )
  }
  let width = 0,
    height = 0,
    cx = 0,
    cy = 0,
    pixels = 0
  let rect = { left: 0, top: 0, right: 0, bottom: 0 }
  let view: Pose = { ...point(initial), yaw: 0, pitch: 0.95, distance: 64, flatness: gpu ? 0 : 1 }
  let goal = { ...view }
  let frame = 0,
    stamp = 0,
    mode: 'fit' | 'focus' | 'free' = 'focus',
    centres = [point(initial)]
  const redraw = () => {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw)
  }
  function aim() {
    if (mode === 'free') return
    const { x, z, width: w, height: h } = extent(centres)
    const rw = Math.max(150, rect.right - rect.left),
      rh = Math.max(100, rect.bottom - rect.top)
    const fit = mode === 'fit'
    const distance = fit
      ? ((Math.max((w + 18) / rw, (h + 18) / rh) * height) / factor) * 1.15
      : Math.min(98, Math.max(38, (Math.max(42 / rw, 32 / rh) * height) / factor))
    goal = { ...goal, x, z, distance: clamp(distance, 10, 750), yaw: 0, pitch: fit ? 1.32 : 0.95 }
    redraw()
  }
  function resize() {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    const portrait = width <= 760 && height > width
    // 右侧地图和底部抽屉使用实际布局占用的区域。
    const card = canvas.parentElement?.querySelector<HTMLElement>('.walk-sheet')?.getBoundingClientRect()
    const rightBar = canvas.parentElement
      ?.querySelector<HTMLElement>('.region-controls')
      ?.getBoundingClientRect()
    rect = {
      left: portrait ? 16 : (card?.right ?? 335) + 22,
      top: portrait ? 79 : 94,
      right: (rightBar?.left ?? width - 73) - 12,
      bottom: portrait ? (card?.top ?? height - 330) - 14 : height - 62,
    }
    cx = (rect.left + rect.right) / 2
    cy = (rect.top + rect.bottom) / 2
    cam.aspect = width / height
    if (gpu) {
      gpu.setPixelRatio(
        Math.min(devicePixelRatio || 1, 1.75, Math.sqrt((low ? 1390000 : 3300000) / (width * height))),
      )
      gpu.setSize(width, height, false)
    } else {
      canvas.width = width
      canvas.height = height
    }
    aim()
    redraw()
  }
  function render() {
    pixels = height / (factor * view.distance)
    const { yaw, flatness } = view,
      s = Math.sin(yaw),
      c = Math.cos(yaw)
    const tilt = view.pitch + (Math.PI * 0.4999 - view.pitch) * flatness
    const r = Math.cos(tilt) * view.distance
    const altitude = ground(view) * (1 - flatness)
    const x = view.x - s * r,
      z = view.z + c * r
    cam.position.set(x, Math.max(ground({ x, z }) + 1, altitude + Math.sin(tilt) * view.distance), z)
    cam.lookAt(view.x, altitude, view.z)
    cam.setViewOffset(width, height, width / 2 - cx, height / 2 - cy, width, height)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    uniforms.distanceKm.value = view.distance
    uniforms.flatness.value = flatness
    gpu?.render(world, cam)
    if (ctx) {
      ctx.fillStyle = '#0f1f2a'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(
        image,
        cx - (spanX / 2 + view.x) * pixels,
        cy - (spanZ / 2 + view.z) * pixels,
        spanX * pixels,
        spanZ * pixels,
      )
    }
    const project = (p: XY): [number, number] => {
      if (!gpu) return [cx + (p.x - view.x) * pixels, cy + (p.z - view.z) * pixels]
      vector.set(p.x, ground(p) * (1 - flatness), p.z).project(cam)
      return vector.z > 1 || vector.z < -1
        ? [-10000, -10000]
        : [((vector.x + 1) * width) / 2, ((1 - vector.y) * height) / 2]
    }
    paint({ width, height, pixels, angle: yaw, rect, project })
  }
  function draw(time: number) {
    frame = 0
    const weight = reduced ? 1 : 1 - Math.exp(-clamp(time - stamp, 8, 60) / 94)
    stamp = time
    let moving = false
    for (const key of Object.keys(goal) as (keyof Pose)[]) {
      const delta = goal[key] - view[key]
      if (Math.abs(delta) < (key === 'pitch' || key === 'yaw' || key === 'flatness' ? 0.001 : 0.012))
        view[key] = goal[key]
      else {
        moving = true
        view[key] += delta * weight
      }
    }
    render()
    if (moving && !reduced) redraw()
  }
  const shift = (dx: number, dy: number) => {
    const s = Math.sin(goal.yaw),
      c = Math.cos(goal.yaw)
    const scale = (factor * goal.distance) / height
    const across = dx * scale,
      along = (dy * scale) / (goal.flatness ? 1 : Math.sin(goal.pitch))
    goal.x = clamp(goal.x - c * across + s * along, -spanX * 0.49, spanX * 0.49)
    goal.z = clamp(goal.z - s * across - c * along, -spanZ * 0.49, spanZ * 0.49)
  }
  const rotate = (dx: number, dy = 0) => {
    if (!gpu || goal.flatness) return
    mode = 'free'
    goal.yaw += dx
    goal.pitch = clamp(goal.pitch + dy, 0.56, 1.5)
    if (Math.abs(goal.yaw) > Math.PI * 2) {
      const round = Math.sign(goal.yaw) * Math.PI * 2
      view.yaw -= round
      goal.yaw -= round
    }
    redraw()
  }
  const zoom = (scale: number, x = cx, y = cy) => {
    mode = 'free'
    const next = clamp(goal.distance * scale, 10, 750)
    shift((x - cx) * (next / goal.distance - 1), (y - cy) * (next / goal.distance - 1))
    goal.distance = next
    redraw()
  }
  const pointers = new Map<number, { x: number; y: number }>()
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      canvas.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      const x = e.clientX,
        y = e.clientY
      const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)?.[1]
      mode = 'free'
      const dx = x - prev.x,
        dy = y - prev.y
      if (other) {
        const before = Math.hypot(prev.x - other.x, prev.y - other.y),
          after = Math.hypot(x - other.x, y - other.y)
        if (before > 10 && after > 10) {
          zoom(before / after, (x + other.x) / 2, (y + other.y) / 2)
          shift(dx / 2, dy / 2)
        }
      } else if (e.shiftKey || e.buttons === 2) rotate(dx * 0.006, dy * 0.005)
      else shift(dx, dy)
      pointers.set(e.pointerId, { x, y })
      redraw()
    },
    { signal },
  )
  canvas.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId), { signal })
  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal })
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom(Math.exp(clamp(e.deltaY, -180, 180) * 0.0024), e.clientX, e.clientY)
    },
    { passive: false, signal },
  )
  canvas.addEventListener('dblclick', (e) => zoom(0.54, e.clientX, e.clientY), { signal })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const card = canvas.parentElement?.querySelector('.walk-sheet')
  if (card) observer.observe(card)
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
      surface?.dispose()
      texture.dispose()
      material.dispose()
      gpu?.dispose()
    },
    { once: true },
  )
  resize()
  view = { ...goal, distance: goal.distance * (reduced ? 1 : 1.38) }
  redraw()
  return {
    gpu: !!gpu,
    zoom,
    rotate,
    north() {
      goal.yaw = 0
      goal.pitch = 0.95
      redraw()
    },
    toggle(flat: boolean) {
      if (gpu) {
        goal.flatness = Number(flat)
        goal.yaw = 0
        redraw()
      }
    },
    fly(coords: number[][]) {
      centres = coords.map(point)
      mode = coords.length === 1 ? 'focus' : 'fit'
      aim()
    },
    refresh: redraw,
  }
}
