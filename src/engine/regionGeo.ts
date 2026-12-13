import geo from '../data/yuxi-map.json' with { type: 'json' }
export const { side, bounds } = geo
const [west, south, east, north] = bounds
export const spanX = 111.32 * (east - west) * Math.cos(((north + south) * Math.PI) / 360)
export const spanZ = 110.76 * (north - south)
export const exaggeration = 3.65
export type XY = { x: number; z: number }
export function point([lon, lat]: number[]): XY {
  return {
    x: ((lon - west) / (east - west) - 0.5) * spanX,
    z: ((north - lat) / (north - south) - 0.5) * spanZ,
  }
}
export function decodeElevation(bytes: Uint8Array) {
  const total = side * side
  if (bytes.length !== 2 * total) throw Error('高程数据长度异常')
  const result = new Float32Array(total)
  for (let j = 0; j < side; j++) {
    let value = 0
    for (let i = 0; i < side; i++) {
      const k = j * side + i
      value = (value + bytes[k] + (bytes[k + total] << 8)) & 65535
      if (value < 100 || value > 4000) throw Error('高程数据异常')
      result[k] = value
    }
  }
  return result
}
export function extent(centres: XY[]) {
  const xs = centres.map((p) => p.x),
    zs = centres.map((p) => p.z)
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...zs),
    bottom = Math.max(...zs)
  return { x: (left + right) / 2, z: (top + bottom) / 2, width: right - left, height: bottom - top }
}
