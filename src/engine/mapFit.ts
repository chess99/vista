import { pois, spots, trails, type Place, type TrailId } from '../data/place.ts'
import { bound } from '../sun.ts'

type Input = { w: number; h: number; trail: TrailId; panel: string | null; flat: boolean }
type Target = Pick<Place, 'x' | 'z' | 'alt'>
export type Pose = Target & { range: number; pitch: number; heading: number }
const radians = Math.PI / 180
export const fov = 42
export const projectionFactor = 2 * Math.tan((fov * radians) / 2)

// 将左右侧栏、底部抽屉和浮动按钮排除在有效视区之外。
export function usableRect({ w, h, panel }: Input) {
  const opened = panel === 'trails' || panel === 'camps'
  const short = h <= 540 && w > h
  const narrow = w <= 760 && !short
  if (narrow && opened) {
    const top = h <= 700 ? 112 : 145
    const bottom = Math.max(top + 68, h * 0.51 - 47)
    return { left: 29, right: w - 48, top, bottom }
  }
  if (short)
    return {
      left: opened ? Math.min(325, w * 0.48) + 44 : 38,
      right: w - 54,
      top: 83,
      bottom: h - (opened ? 42 : 101),
    }
  if (narrow) return { left: 32, right: w - 65, top: 161, bottom: h - 225 }
  const panelWidth = w <= 1020 ? 320 : bound(w * 0.27, 345, 425)
  const inset = w <= 1020 ? 20 : w <= 1200 ? 28 : w * 0.031
  return {
    left: opened ? inset + panelWidth + 66 : inset + 64,
    right: w - inset - 99,
    top: h <= 780 ? 115 : 135,
    bottom: h - (h <= 780 ? 133 : 176),
  }
}

// 从相机坐标的水平、垂直投影反解距离下限，逐点保证路线落在可见窗口中。
export function cameraFit(options: Input) {
  const { w, h, panel, trail, flat } = options
  const valley = panel === 'camps',
    route = panel === 'trails'
  const r = usableRect(options)
  const width = Math.max(80, r.right - r.left),
    height = Math.max(60, r.bottom - r.top)
  const centerX = (r.left + r.right) * 0.5
  const centerY = (r.top + r.bottom) * 0.5
  const portrait = width < height * 0.9
  const samples: Target[] = valley
    ? [pois.kisc, pois.rendezvous]
    : route
      ? trails[trail].points.map(([x, z, alt]) => ({ x, z, alt }))
      : [
          pois.station,
          spots.ridge,
          spots.ober,
          spots.shore,
          { x: 2010, z: -470, alt: 1578 },
          { x: 1290, z: -165, alt: 1578 },
        ]
  const heading = flat
    ? 0
    : valley
      ? portrait
        ? 23
        : width > height * 2
          ? 99
          : 53
      : route
        ? portrait
          ? 72
          : 22
        : portrait
          ? 91
          : 30
  const pitch = flat ? 89.95 : valley ? 55 : route ? 53 : 46
  const az = heading * radians,
    el = pitch * radians
  function midpoint(key: keyof Target) {
    const pts = samples.map((p) => p[key])
    return (Math.min(...pts) + Math.max(...pts)) * 0.5
  }
  const x = midpoint('x'),
    z = midpoint('z'),
    alt = midpoint('alt')
  let range = 0
  const focal = h / projectionFactor
  for (const p of samples) {
    const dx = p.x - x,
      dz = p.z - z,
      dy = p.alt - alt
    const transverse = dx * Math.cos(az) + dz * Math.sin(az)
    const forward = dx * Math.sin(az) - dz * Math.cos(az)
    const up = forward * Math.sin(el) + dy * Math.cos(el)
    const depth = forward * Math.cos(el) - dy * Math.sin(el)
    range = Math.max(
      range,
      Math.max((2 * Math.abs(transverse)) / width, (2 * Math.abs(up)) / height) * focal - depth,
    )
  }
  const pose: Pose = {
    x,
    z,
    alt,
    heading,
    pitch,
    range: Math.max(valley ? 3130 : route ? 2500 : 3850, range * 1.06),
  }
  return { pose, offsetX: centerX - w / 2, offsetY: centerY - h / 2 }
}
