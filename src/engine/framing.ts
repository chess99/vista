import { sceneInfo, type SpotId } from '../data/place.ts'
import { bound } from '../sun.ts'

export interface Frame {
  zoom: number
  x: number
  y: number
}
export interface Crop {
  left: number
  top: number
  width: number
  height: number
}
export type Ratio = '自由' | '3:2' | '16:9' | '1:1' | '4:5'
export const ratios: Record<Ratio, number> = {
  自由: 0,
  '3:2': 3 / 2,
  '16:9': 16 / 9,
  '1:1': 1,
  '4:5': 4 / 5,
}

export function home(spot: SpotId): Frame {
  return { zoom: 1, x: 0.5, y: sceneInfo[spot].focal }
}
export function cropFor(spot: SpotId, frame: Frame, aspect: number): Crop {
  const fit = aspect / sceneInfo[spot].aspect
  const width = Math.min(fit, 1) / frame.zoom
  const height = Math.min(1 / fit, 1) / frame.zoom
  return {
    width,
    height,
    left: bound(frame.x - width / 2, 0, 1 - width),
    top: bound(frame.y - height / 2, 0, 1 - height),
  }
}
export function moveFrame(spot: SpotId, frame: Frame, aspect: number, dx: number, dy: number): Frame {
  const c = cropFor(spot, frame, aspect)
  return {
    zoom: frame.zoom,
    x: bound(c.left + c.width * (0.5 - dx), c.width / 2, 1 - c.width / 2),
    y: bound(c.top + c.height * (0.5 - dy), c.height / 2, 1 - c.height / 2),
  }
}
export function zoomFrame(
  spot: SpotId,
  frame: Frame,
  aspect: number,
  ratio: number,
  px = 0.5,
  py = 0.5,
): Frame {
  const c = cropFor(spot, frame, aspect)
  const zoom = bound(frame.zoom * ratio, 1, 4)
  const width = (c.width * frame.zoom) / zoom
  const height = (c.height * frame.zoom) / zoom
  const next = {
    zoom,
    x: c.left + px * c.width + (0.5 - px) * width,
    y: c.top + py * c.height + (0.5 - py) * height,
  }
  return moveFrame(spot, next, aspect, 0, 0)
}
export function viewportRatio(w: number, h: number, ratio: Ratio) {
  const k = ratios[ratio] || w / h
  const width = Math.min(w, h * k)
  const height = width / k
  return { x: (w - width) / 2, y: (h - height) / 2, width, height }
}
export function captureRegion(
  source: Crop,
  w: number,
  h: number,
  ratio: Ratio,
  imageWidth: number,
  imageHeight: number,
) {
  const rect = viewportRatio(w, h, ratio)
  const crop = {
    left: source.left + (rect.x / w) * source.width,
    top: source.top + (rect.y / h) * source.height,
    width: (source.width * rect.width) / w,
    height: (source.height * rect.height) / h,
  }
  const aspect = rect.width / rect.height
  // 以源图在取景框内的像素为基准，长边不低于 1280，避免手机小窗限制相片尺寸。
  const native = Math.max(imageWidth * crop.width, imageHeight * crop.height)
  const long = bound(Math.round(native), 1280, 3200)
  const height = Math.round(long / Math.max(1, aspect))
  return { crop, width: Math.round(height * aspect), height }
}
export type Shutter = (ratio: Ratio) => Promise<Blob>

export function viewBearing(spot: SpotId, c: Crop) {
  const s = sceneInfo[spot]
  const offset = (2 * c.left + c.width - 1) * Math.tan((s.fov * Math.PI) / 360)
  return (s.heading + (Math.atan(offset) * 180) / Math.PI + 360) % 360
}
export function fieldOfView(spot: SpotId, c: Crop) {
  const t = Math.tan((sceneInfo[spot].fov * Math.PI) / 360)
  return (
    ((Math.atan((2 * (c.left + c.width) - 1) * t) - Math.atan((2 * c.left - 1) * t)) * 180) / Math.PI
  )
}
export function focalLength(spot: SpotId, frame: Frame, w: number, h: number, ratio: Ratio) {
  const c = cropFor(spot, frame, w / h)
  const rect = viewportRatio(w, h, ratio)
  const angle = fieldOfView(spot, {
    ...c,
    left: c.left + (c.width * rect.x) / w,
    width: (c.width * rect.width) / w,
  })
  return 18 / Math.tan((angle * Math.PI) / 360)
}
// 按渲染画幅的水平视角反解变焦倍率，偏离光轴时也使用两侧实际夹角。
export function lensFrame(spot: SpotId, frame: Frame, w: number, h: number, ratio: Ratio, mm: number) {
  let low = 1,
    high = 4
  for (let i = 0; i < 22; i++) {
    const zoom = (low + high) * 0.5
    const candidate = zoomFrame(spot, frame, w / h, zoom / frame.zoom)
    if (focalLength(spot, candidate, w, h, ratio) < mm) low = zoom
    else high = zoom
  }
  return zoomFrame(spot, frame, w / h, ((low + high) * 0.5) / frame.zoom)
}
