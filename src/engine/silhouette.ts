/**
 * 在选定的山脊高度带内追踪一条左右连续的路径。雪线比天空更白，逐列独立检测会被碎云干扰。
 * 路径代价同时考虑近邻蓝色分量变化和坡度，适用于两张已标定的蓝天雪峰原片。
 */
export function snowSilhouette(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number) {
  if (w < 2 || h < 16 || rgba.length !== 4 * w * h) throw new Error('天际线采样尺寸不符')
  let previous = new Float32Array(h),
    current = new Float32Array(h)
  const back = new Int8Array(w * h)
  const first = 6,
    last = h - 6
  for (let x = 0; x < w; x++) {
    for (let y = first; y < last; y++) {
      const idx = (x + y * w) * 4,
        step = w * 4
      let blueSky = 0,
        blueSnow = 0
      for (let n = 0; n < 4; n++) {
        const a = idx - (n + 1) * step,
          b = idx + n * step
        blueSky += rgba[a + 2] - rgba[a]
        blueSnow += rgba[b + 2] - rgba[b]
      }
      const change = (blueSky - blueSnow) * 0.25
      const edge = rgba[idx] - rgba[idx - step] - (rgba[idx + 2] - rgba[idx - step + 2])
      const signal = change + 0.48 * edge + 0.22 * Math.min(blueSky * 0.25, 82)
      let best = previous[y],
        from = 0
      for (let d = -4; d <= 4; d++) {
        const p = y + d
        if (d === 0 || p < first || p >= last) continue
        const value = previous[p] - Math.abs(d) * 4.6
        if (value > best) {
          from = d
          best = value
        }
      }
      back[x * h + y] = from
      current[y] = best + signal
    }
    const tmp = previous
    previous = current
    current = tmp
  }
  let y = first
  for (let k = first + 1; k < last; k++) if (previous[k] > previous[y]) y = k
  const result = new Int32Array(w)
  for (let x = w - 1; x >= 0; x--) {
    result[x] = y
    y += back[x * h + y]
  }
  return result
}
