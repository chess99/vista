import { sceneInfo, type SpotId, type Weather } from '../data/place.ts'
import { makeMask } from './boundaries.ts'
import type { Crop } from './framing.ts'
import fragment from './landscape.frag?raw'

export interface VisualState {
  crop: Crop
  spot: SpotId
  weather: Weather
  season: string
  altitude: number
  peakAlt: number
  slopes: number[]
  bearing: number
  exposure: number
  original: boolean
}

export const weatherMatrix = {
  clear: [0, 0, 0, 0],
  cloud: [0.81, 0.08, 0, 0],
  fog: [0.85, 0.92, 0, 0],
  sea: [0.16, 0.18, 0, 0],
  rain: [1, 0.32, 1, 0],
  snow: [0.91, 0.31, 0, 1],
}
const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 coord=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  uv=vec2(coord.x,1.-coord.y);
  gl_Position=vec4(coord*2.-1.,0.,1.);
}`

export interface ScenicRenderer {
  load(id: SpotId, image: HTMLImageElement): void
  draw(state: VisualState, seconds: number): void
  dispose(): void
}

function compile(gl: WebGL2RenderingContext, type: number, text: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, text)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(shader) ?? 'Shader error')
  return shader
}
export function createRenderer(canvas: HTMLCanvasElement, force2D = false): ScenicRenderer {
  if (force2D) return cpuRenderer(canvas)
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  })
  if (!gl) return cpuRenderer(canvas)
  const program = gl.createProgram()!
  for (const shader of [
    compile(gl, gl.VERTEX_SHADER, vertex),
    compile(gl, gl.FRAGMENT_SHADER, fragment),
  ]) {
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? 'Shader link error')
  gl.useProgram(program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const tex = [gl.createTexture(), gl.createTexture()]
  const params = ['framing', 'solar', 'climate', 'season', 'lens', 'clock', 'original', 'realBase'].map(
    uniform,
  )
  const [framing, solar, climate, season, lens, clock, original, realBase] = params
  const snowLight = uniform('snowLight'),
    lightBands = uniform('lightBands'),
    basis = uniform('basis')
  gl.uniform1i(uniform('landscape'), 0)
  gl.uniform1i(uniform('regions'), 1)
  return {
    load(spot, img) {
      for (const [i, source] of [img, makeMask(spot, img)].entries()) {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, tex[i])
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.generateMipmap(gl.TEXTURE_2D)
      }
    },
    draw(state, seconds) {
      const { spot, crop: c, weather, season: s, exposure } = state
      const scene = sceneInfo[spot]
      const az = ((state.bearing - scene.heading + 540) % 360) - 180
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform4f(framing, c.left, c.top, c.width, c.height)
      gl.uniform4f(solar, state.altitude, az, +(state.bearing < 180), +(weather === 'sea'))
      gl.uniform4fv(climate, weatherMatrix[weather])
      gl.uniform4f(season, +(s === 'spring'), +(s === 'autumn'), +(s === 'winter'), exposure)
      gl.uniform3f(lens, scene.fov, scene.aspect, +(spot === 'ridge' || spot === 'reflection'))
      gl.uniform1f(clock, seconds)
      gl.uniform1f(original, +state.original)
      gl.uniform1f(realBase, +(spot !== 'ridge'))
      const calibration =
        spot === 'feilai'
          ? [0.515, 0.426, 0.585]
          : spot === 'tele'
            ? [0.525, 0.247, 0.63]
            : spot === 'panoramic'
              ? [0.507, 0.385, 0.57]
              : null
      gl.uniform4f(
        snowLight,
        calibration?.[0] ?? 0,
        calibration?.[1] ?? 0,
        calibration?.[2] ?? 0,
        state.peakAlt,
      )
      gl.uniform4f(
        lightBands,
        state.slopes[1] ?? 0,
        state.slopes[3] ?? 0,
        state.slopes[4] ?? 0,
        state.slopes[5] ?? 0,
      )
      gl.uniform1f(basis, spot === 'feilai' ? 1 : spot === 'tele' || spot === 'panoramic' ? 2 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      tex.forEach((t) => gl.deleteTexture(t))
      gl.deleteProgram(program)
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

// 关闭了硬件加速的浏览器仍可预览、平移和导出照片。
function cpuRenderer(canvas: HTMLCanvasElement): ScenicRenderer {
  const ctx = canvas.getContext('2d')!
  let img: HTMLImageElement | null = null
  return {
    load(_, image) {
      img = image
    },
    draw({ crop: c, spot, season, weather, exposure, altitude, original }, seconds) {
      if (!img) return
      if (spot === 'ridge') season = 'summer'
      const { width: w, height: h } = canvas
      const day = Math.max(0.25, Math.min(1, (altitude + 13) / 16))
      const [cloud, fog, rain, snow] = weatherMatrix[weather]
      ctx.filter = original
        ? 'none'
        : `brightness(${day * 2 ** (exposure * 0.5) * (season === 'winter' ? 1.34 : 1)}) saturate(${season === 'winter' ? 0.29 : season === 'spring' ? 1.27 : 1 - cloud * 0.6}) sepia(${season === 'autumn' ? 0.63 : 0})`
      ctx.drawImage(
        img,
        c.left * img.naturalWidth,
        c.top * img.naturalHeight,
        c.width * img.naturalWidth,
        c.height * img.naturalHeight,
        0,
        0,
        w,
        h,
      )
      ctx.filter = 'none'
      if (original) return
      ctx.fillStyle = `rgba(16,43,81,${(1 - day) * 0.43})`
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = `rgba(207,223,232,${fog * 0.47})`
      ctx.fillRect(0, 0, w, h)
      if (rain + snow > 0) {
        ctx.fillStyle = 'rgba(240,246,255,.65)'
        for (let i = 0; i < 440; i++) {
          const v = (i * 0.78 + seconds * (rain * 0.9 + snow * 0.12) * (1 + (i % 4) * 0.15)) % 1
          ctx.fillRect(w * ((i * 0.618 + 1 - v * 0.14) % 1), h * v, snow ? 3 : 1, snow ? 3 : 11)
        }
      }
    },
    dispose() {},
  }
}
