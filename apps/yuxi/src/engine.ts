import {
  Color,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three'
import { PrintPass } from './render/finish'
import { preload } from './render/assets'
import { Atmosphere } from './render/appearance'
import { Zone } from './world/zone'
import { loaders } from './places/registry'
import { clamp, wrap, type Point, type XZ } from './world/math'
import type { CameraPose, Destination } from './world/types'

export async function prepareScene(dest: Destination, progress?: (v: number) => void) {
  const [{ build }] = await Promise.all([loaders[dest.id](), preload(dest, (n) => progress?.(n * 0.7))])
  return build
}
export class Engine {
  canvas: HTMLCanvasElement
  renderer: WebGLRenderer
  scene = new Scene()
  camera = new PerspectiveCamera(59, 1, 0.073, 3100)
  finish: PrintPass
  sky: Atmosphere
  low: boolean
  private software: boolean
  zone!: Zone
  onFrame?: (dt: number) => void
  afterFrame?: () => void
  xrStep?: () => void
  pose: CameraPose = { x: 0, y: 2.9, z: 19.4, yaw: 0, pitch: 0, air: false }
  private prev = 0
  private pix = 1
  private lastPos = new Vector3()
  private lastYaw = 0
  private lastPitch = 0
  private sequence = 0
  overlay = false
  private slowFrames = 0
  private lastQualityPass = 0
  private samples = 0
  private quality = 1
  busy = false
  frozen = false
  dirty = true
  frames = 0
  timings = { load: 0, prepare: 0, render: 0 }
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const mobile = innerWidth < 851 || matchMedia('(pointer:coarse)').matches
    const context = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    const driver = context?.getExtension('WEBGL_debug_renderer_info')
    this.software =
      !!driver &&
      /swiftshader|llvmpipe|software|basic render/i.test(
        String(context?.getParameter(driver.UNMASKED_RENDERER_WEBGL)),
      )
    this.low =
      this.software ||
      mobile ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4 ||
      new URLSearchParams(location.search).has('lite')
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    })
    this.renderer.setClearColor(new Color('#9ccbde'))
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap
    this.renderer.shadowMap.autoUpdate = false
    this.scene.add(this.camera)
    this.finish = new PrintPass(this.renderer, this.low)
    this.sky = new Atmosphere(this.renderer, this.scene, this.low)
    this.resize()
    addEventListener('resize', this.resize)
    this.renderer.setAnimationLoop(this.render)
  }
  resize = () => {
    if (this.renderer.xr.isPresenting || this.xrStep) return
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight
    if (!h || !w) return
    this.pix = Math.min(
      this.low ? 1.55 : 1.85,
      devicePixelRatio,
      Math.sqrt((this.software ? 370_000 : this.low ? 1_240_000 : 3_500_000) / (w * h)),
    )
    this.renderer.setPixelRatio(this.pix * this.quality)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.fov = w < h ? 73 : 58
    this.camera.updateProjectionMatrix()
    this.dirty = true
  }
  async visit(
    dest: Destination,
    spot = 0,
    progress?: (v: number) => void,
    prepared?: Awaited<ReturnType<typeof prepareScene>>,
  ) {
    const seq = ++this.sequence
    const t = performance.now()
    this.busy = true
    try {
      const build = prepared ?? (await prepareScene(dest, progress))
      if (seq !== this.sequence) return
      this.timings.load = performance.now() - t
      progress?.(0.75)
      await new Promise(requestAnimationFrame)
      const zone = new Zone(dest, this.sky, this.low)
      build(zone)
      zone.finish()
      if (seq !== this.sequence) {
        zone.dispose()
        return
      }
      this.zone?.dispose()
      this.zone = zone
      this.scene.add(zone.group)
      this.goto(spot)
      this.sync()
      this.sky.tick(this.camera.position, 0, true)
      progress?.(0.92)
      this.timings.prepare = performance.now() - t - this.timings.load
      this.busy = false
      this.dirty = true
      this.draw(0, true)
      this.timings.render = performance.now() - t - this.timings.load - this.timings.prepare
      progress?.(1)
    } finally {
      if (seq === this.sequence) this.busy = false
    }
  }
  goto(i: number) {
    const spot = this.zone.dest.spots[i]
    const narrow = this.camera.aspect < 0.86
    this.place(
      narrow && spot.portraitPos ? spot.portraitPos : spot.pos,
      narrow && spot.portrait ? spot.portrait : spot.look,
    )
  }
  place(p: XZ, look: Point, eye = 1.65, air = false) {
    const nav = this.zone.nav
    const [x, z] = air ? p : (nav.nearest(p, 2) ?? p)
    const y = (air ? 0 : nav.height(x, z)) + eye
    const yaw = Math.atan2(look[0] - x, z - look[2])
    this.pose = {
      x,
      y,
      z,
      yaw,
      pitch: Math.atan2(look[1] - y, Math.hypot(look[0] - x, look[2] - z)),
      air,
    }
    this.dirty = true
  }
  sync() {
    const p = this.pose
    p.pitch = clamp(p.pitch, -1.48, 1.44)
    p.yaw = wrap(p.yaw)
    this.camera.position.set(p.x, p.y, p.z)
    this.camera.rotation.set(p.pitch, -p.yaw, 0, 'YXZ')
    this.camera.updateMatrixWorld()
  }
  private render = (ms: number) => {
    if (!this.zone || this.busy || this.frozen || (document.hidden && !this.renderer.xr.isPresenting))
      return
    // 弹窗覆盖场景时沿用最后一帧，避免后台着色器阻塞表单与相册点击。
    if (this.overlay && !this.renderer.xr.isPresenting) {
      this.prev = ms
      return
    }
    const elapsed = ms - this.prev
    const dt = clamp(elapsed / 1000, 0, 0.075)
    this.prev = ms
    if (this.low && !this.overlay && !this.xrStep && elapsed > 0 && elapsed < 500) {
      this.samples++
      if (elapsed > 39) this.slowFrames++
      if (this.samples >= 74 && ms - this.lastQualityPass > 3120) {
        this.lastQualityPass = ms
        const factor = this.slowFrames / this.samples
        const scale = clamp(this.quality * (factor > 0.71 ? 0.81 : factor < 0.12 ? 1.08 : 1), 0.63, 1)
        if (Math.abs(scale - this.quality) > 0.025) {
          this.quality = scale
          this.renderer.setPixelRatio(this.pix * scale)
          this.dirty = true
        }
        this.samples = this.slowFrames = 0
      }
    }
    if (this.renderer.xr.isPresenting) this.xrStep?.()
    else this.onFrame?.(dt)
    this.draw(dt)
    if (!this.renderer.xr.isPresenting) this.afterFrame?.()
  }
  draw(dt = 0, force = false) {
    if (!this.xrStep) this.sync()
    const p = this.pose
    const moved =
      this.lastPos.distanceToSquared(this.camera.position) > 0.0001 ||
      Math.abs(p.yaw - this.lastYaw) + Math.abs(p.pitch - this.lastPitch) > 0.001
    const eye = this.xrStep ? this.camera.getWorldPosition(new Vector3()) : this.camera.position
    this.sky.tick(eye, dt)
    this.zone.passing.observe(eye, this.sky.shared.clock.value)
    this.zone.animate.forEach((fn) => fn(this.sky.shared.clock.value, dt))
    this.zone.visibility.update(
      this.camera,
      this.renderer.xr.isPresenting || this.renderer.shadowMap.needsUpdate || force,
      this.zone.lake?.elevation(this.camera.position.z),
    )
    this.zone.lake?.update(
      this.renderer,
      this.scene,
      this.camera,
      force || this.dirty || (!this.low && moved),
    )
    const canopy = this.zone.canopyAt?.(p.x, p.y, p.z) ?? this.zone.dest.canopy ?? 0
    this.finish.draw(this.scene, this.camera, this.sky, canopy)
    this.frames++
    this.dirty = false
    this.lastPos.copy(this.camera.position)
    this.lastYaw = p.yaw
    this.lastPitch = p.pitch
  }
  stats() {
    return {
      frames: this.frames,
      timings: this.timings,
      quality: this.low ? 'lite' : 'full',
      calls: this.finish.calls,
      triangles: this.finish.triangles,
      textures: this.renderer.info.memory.textures,
      geometries: this.renderer.info.memory.geometries,
      programs: this.renderer.info.programs?.length,
    }
  }
}
