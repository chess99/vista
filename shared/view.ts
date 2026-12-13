import type { Stop, WalkCamera } from './records.ts'

// 场景局部坐标仅在同一标签页交接。照片 ID 和机位参数都不写入公开链接。
const key = 'vista.restore-view'
function valid(v: WalkCamera) {
  return (
    v &&
    typeof v.air === 'boolean' &&
    [v.x, v.y, v.z, v.yaw, v.pitch, v.zoom].every(Number.isFinite) &&
    Math.max(Math.abs(v.x), Math.abs(v.z), Math.abs(v.y)) <= 200 &&
    Math.abs(v.pitch) <= 1.5 &&
    v.zoom >= 0.86 &&
    v.zoom <= 2.49
  )
}
export function stageCamera(stop: Stop, view?: WalkCamera) {
  try {
    if (view && valid(view))
      sessionStorage.setItem(key, JSON.stringify({ stop, view, created: Date.now() }))
    else sessionStorage.removeItem(key)
  } catch {
    /* 禁用存储时按网址回到景点。 */
  }
}
export function takeCamera(stop: Stop): WalkCamera | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    sessionStorage.removeItem(key)
    const data = JSON.parse(raw)
    if (data.stop.site !== stop.site || data.stop.index !== stop.index || data.stop.light !== stop.light)
      return null
    const age = Date.now() - data.created
    if (age >= 0 && age < 120000 && valid(data.view)) return data.view
  } catch {
    /* 手记缺少可用的取景位置。 */
  }
  return null
}
