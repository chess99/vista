import { Vector3 } from 'three'
import type { WalkCamera } from '../../../shared/records'
import { aerial } from './world/aerial'
import type { CameraPose } from './world/types'
import type { Engine } from './engine'
import { clamp, cos, dist, mix, sin, wrap, type Point, type XZ } from './world/math'

export type Message = (s: string) => void
const manualKeys = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'KeyQ',
  'KeyE',
  'Space',
]
type Trigger =
  | { type: 'visit'; index: number }
  | { type: 'mode' }
  | { type: 'destination'; p: XZ | null }
export class Travel {
  readonly keys = new Set<string>()
  stick: XZ = [0, 0]
  enabled = true
  tour = false
  paused = false
  nextRegion?: () => boolean
  spot = 0
  current = 0
  path: XZ[] = []
  target: XZ | null = null
  private returnTo?: CameraPose
  private rideYaw = 0
  get riding() {
    return this.returnTo !== undefined
  }
  private drift = 0
  private stride = 0
  private guide: number | null = null
  private pauseTime = 0
  private restLook: Point | null = null
  private drag = new Map<number, XZ>()
  private blocked = 0
  private hold = 0
  private zoom = 1
  private airHeight = 0
  private lift = 0
  private departure?: { view: CameraPose; zoom: number }
  private panRate = 0
  private tiltRate = 0
  private lastNotice = -10
  private tap?: XZ
  private tapTime = 0
  private reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  change?: (e: Trigger) => void
  constructor(
    public app: Engine,
    public say: Message,
  ) {
    const c = app.canvas
    c.addEventListener('contextmenu', (e) => e.preventDefault())
    c.addEventListener('pointerdown', (e) => {
      if (!this.live() || e.button > 0) return
      c.focus({ preventScroll: true })
      c.setPointerCapture(e.pointerId)
      this.drag.set(e.pointerId, [e.clientX, e.clientY])
      this.tapTime = performance.now()
      this.tap = this.drag.size === 1 ? [e.clientX, e.clientY] : undefined
    })
    c.addEventListener('pointermove', (e) => {
      if (!this.live()) return
      const pos = this.drag.get(e.pointerId)
      if (!pos) return
      const current: XZ = [e.clientX, e.clientY]
      if (this.drag.size === 2) {
        const other = [...this.drag.values()].find((v) => v !== pos)!
        this.zoom = clamp((this.zoom * dist(current, other)) / Math.max(2, dist(pos, other)), 0.87, 2.48)
        this.tap = undefined
      } else {
        if (this.tap && dist(current, this.tap) > 6) this.tap = undefined
        const k = ((this.app.camera.fov * Math.PI) / 180 / c.clientHeight) * 1.58
        this.turn(-(current[0] - pos[0]) * k, (current[1] - pos[1]) * k)
      }
      this.drag.set(e.pointerId, current)
    })
    c.addEventListener('pointerup', (e) => {
      if (
        this.tap &&
        this.live() &&
        performance.now() - this.tapTime < 380 &&
        dist(this.tap, [e.clientX, e.clientY]) < 8
      )
        this.tapGround(e.clientX, e.clientY)
      this.drag.delete(e.pointerId)
      this.tap = undefined
    })
    c.addEventListener('pointercancel', (e) => {
      this.drag.delete(e.pointerId)
      this.tap = undefined
    })
    c.addEventListener(
      'wheel',
      (e) => {
        if (!this.live()) return
        e.preventDefault()
        this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.0013), 0.87, 2.48)
      },
      { passive: false },
    )
    addEventListener('keydown', (e) => {
      if (!this.live() || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement)
        return
      if (e.code === 'KeyE' && !this.app.pose.air && this.app.zone.ride) return
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return
      if (manualKeys.includes(e.code) || e.code.startsWith('Shift')) {
        e.preventDefault()
        if (manualKeys.includes(e.code)) this.cancel()
        this.keys.add(e.code)
      }
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    addEventListener('blur', () => this.release())
    app.onFrame = (dt) => this.tick(dt)
  }
  live() {
    return !!this.app.zone && !this.app.busy && this.enabled
  }
  release() {
    this.keys.clear()
    this.drag.clear()
    this.tap = undefined
    this.stick = [0, 0]
    this.lift = 0
  }
  changeAltitude(direction: number, held = false) {
    if (!this.app.pose.air || !this.enabled) {
      this.lift = 0
      return
    }
    this.lift = held ? direction : 0
    if (direction) {
      const p = this.app.pose,
        lowest = Math.max(0, this.nav.height(p.x, p.z)) + 6
      this.airHeight = Math.max(lowest, Math.min(98, this.airHeight + direction * 2.46))
    }
  }
  private get xy(): XZ {
    return [this.app.pose.x, this.app.pose.z]
  }
  private get nav() {
    return this.app.zone.nav
  }
  private get spots() {
    return this.app.zone.dest.spots
  }
  private get time() {
    return this.app.sky.shared.clock.value
  }
  private get input() {
    return (key: string) => +this.keys.has(key)
  }
  private turn(yaw: number, pitch: number) {
    this.app.pose.yaw += yaw
    this.app.pose.pitch += pitch
    if (Math.abs(yaw) + Math.abs(pitch) > 0.001) {
      this.hold = 2
      this.restLook = null
      this.panRate = this.tiltRate = 0
    }
  }
  private tapGround(px: number, py: number) {
    if (this.riding) return
    const { camera, canvas } = this.app
    const bounds = canvas.getBoundingClientRect()
    const dir = new Vector3(
      ((px - bounds.left) / bounds.width) * 2 - 1,
      1 - ((py - bounds.top) / bounds.height) * 2,
      0.75,
    )
      .unproject(camera)
      .sub(camera.position)
      .normalize()
    for (let t = 0.35; t < 82; t += 0.12 + 0.006 * t) {
      const x = camera.position.x + t * dir.x,
        z = camera.position.z + t * dir.z
      if (camera.position.y + t * dir.y > Math.max(this.nav.min, this.nav.height(x, z)) + 0.02) continue
      if (this.app.pose.air) {
        const land = this.nav.nearest([x, z], 2.2)
        if (land) this.fly(false, land)
        else this.say('请落在陆地或步道上')
      } else this.go([x, z])
      return
    }
    this.cancel()
  }
  private orient(p: Point, dt: number, speed = 4.8, focus = false) {
    const s = this.app.pose
    const d = Math.hypot(p[0] - s.x, p[2] - s.z)
    let pan = wrap(Math.atan2(p[0] - s.x, s.z - p[2]) - s.yaw)
    const tilt = clamp(Math.atan2(p[1] - s.y, d), focus ? -1.48 : -0.63, focus ? 1.44 : 0.61) - s.pitch
    const limit = this.reduced ? 1.174 : 1.836
    // Retain the current direction when a turn through 180 degrees straddles
    // the yaw seam. Limit angular velocity and acceleration in radians per second.
    if (Math.abs(pan) > 3.073 && this.panRate * pan < -0.24) pan -= Math.sign(pan) * 2 * Math.PI
    const easeTurn = (error: number, rate: number, max: number) => {
      const accel = max * 4.768
      const target =
        Math.sign(error) *
        Math.min(Math.abs(error) * speed, max, Math.sqrt(1.743 * accel * Math.abs(error)))
      const next = rate + clamp(target - rate, -accel * dt, accel * dt)
      return next * error > 0 && Math.abs(next * dt) >= Math.abs(error)
        ? error / Math.max(0.000001, dt)
        : next
    }
    this.panRate = easeTurn(pan, this.panRate, limit)
    this.tiltRate = easeTurn(tilt, this.tiltRate, limit * 0.61)
    s.yaw += this.panRate * dt
    s.pitch += this.tiltRate * dt
  }
  private move(dx: number, dz: number) {
    const p = this.app.pose
    const length = Math.hypot(dx, dz)
    if (!length) return true
    const steps = Math.max(1, Math.ceil(length / 0.136))
    dx /= steps
    dz /= steps
    const start = this.xy
    for (let i = 0; i < steps; i++) {
      const y = this.nav.height(p.x, p.z)
      const valid = (x: number, z: number) => this.nav.walkable(x, z, y)
      if (valid(p.x + dx, p.z + dz)) {
        p.x += dx
        p.z += dz
      } else if (dx && valid(p.x + dx, p.z)) p.x += dx
      else if (dz && valid(p.x, p.z + dz)) p.z += dz
      else break
    }
    const s = dist(start, this.xy)
    this.stride += s
    if (s < 0.0001) {
      if (!this.tour && !this.target && this.time - this.lastNotice > 6) {
        this.lastNotice = this.time
        this.say('前方无法通行，可以切换到鸟瞰')
      }
      return false
    }
    return true
  }
  private stepPath(dt: number) {
    if (this.paused) return
    const p = this.app.pose
    if (!this.path.length) {
      if (this.restLook && this.hold <= 0) this.orient(this.restLook, dt, 3.65, true)
      if (this.pauseTime > 0) this.pauseTime -= dt
      else if (this.tour) {
        if (this.spot === this.spots.length - 1 && this.nextRegion?.()) return
        const next = (this.spot + 1) % this.spots.length
        if (!this.go(this.spots[next].pos, next, true)) {
          this.cancel()
          this.say('此处无法继续步行，可从地图直达')
        }
      } else this.restLook = null
      return
    }
    const q = this.path[0],
      d = dist(q, this.xy)
    if (d < 0.074 && this.nav.clear(this.xy, q)) {
      p.x = q[0]
      p.z = q[1]
      this.path.shift()
      if (!this.path.length) {
        this.target = null
        this.change?.({ type: 'destination', p: null })
        if (this.guide !== null) {
          this.spot = this.guide
          this.current = this.guide
          const s = this.spots[this.spot]
          this.restLook = this.app.camera.aspect < 0.86 && s.portrait ? s.portrait : s.look
          this.guide = null
          this.change?.({ type: 'visit', index: this.spot })
        }
        this.pauseTime = 4.7
      }
      return
    }
    const yaw = Math.atan2(q[0] - p.x, p.z - q[1])
    const framing =
      this.tour && this.guide !== null ? this.app.zone.framing.get(this.guide)?.(p.x, p.z) : undefined
    const turn = Math.abs(wrap(yaw - p.yaw))
    if (this.hold <= 0) {
      const slope = (this.nav.height(...q) - this.nav.height(p.x, p.z)) / Math.max(d, 2)
      if (d < 1.67 && this.path.length === 1 && this.guide !== null) {
        const spot = this.spots[this.guide]
        this.orient(
          this.app.camera.aspect < 0.86 && spot.portrait ? spot.portrait : spot.look,
          dt,
          2.5,
          true,
        )
      } else if (framing) {
        this.orient(framing, dt, 3.33, true)
      } else {
        let x = q[0],
          z = q[1]
        if (d < 2.22 && this.path.length > 1) {
          // Turn the head a little before the feet reach a switchback.
          const next = this.path[1],
            len = dist(q, next)
          const weight = Math.min(0.69, ((2.22 - d) * 0.43) / Math.max(0.01, len))
          x = mix(x, next[0], weight)
          z = mix(z, next[1], weight)
        }
        const reach = Math.max(0.1, Math.hypot(x - p.x, z - p.z))
        this.orient(
          [x, p.y + (clamp(slope * 0.74, -0.43, 0.43) - 0.115) * reach, z],
          dt,
          this.tour ? 3.17 : 5.28,
        )
      }
    }
    const halt = this.path.length === 1 && d < 1.67
    const facing = framing ? 0.727 : halt ? 0.813 : clamp(1.186 - turn * 0.497, 0.087, 1)
    const speed = (this.tour ? 3.02 : 4.3) * clamp(d * 0.64 + 0.46, 0.477, 1) * facing
    const s = Math.min(d, dt * speed)
    const advanced = this.move(s * sin(yaw), -s * cos(yaw))
    if (!advanced || d - dist(q, this.xy) < s * 0.04) this.blocked += dt
    else this.blocked = 0
    if (this.blocked > 0.48) {
      const route = this.target && this.nav.route(this.xy, this.target)
      if (!route || dist(q, route[0]) < 0.01) {
        this.cancel()
        this.say('换个方向试试')
      } else {
        this.blocked = 0
        this.path = route
      }
    }
  }
  tick(dt: number) {
    if (!this.enabled || this.app.renderer.xr.isPresenting) return
    const p = this.app.pose,
      k = this.input
    this.hold = Math.max(0, this.hold - dt)
    const target = (this.app.camera.aspect < 1 ? 73 : 58) / this.zoom
    if (Math.abs(this.app.camera.fov - target) > 0.01) {
      this.app.camera.fov = mix(this.app.camera.fov, target, 1 - Math.exp(-dt * 13))
      this.app.camera.updateProjectionMatrix()
      this.app.dirty = true
    }
    const l = k('KeyD') - k('KeyA') + this.stick[0],
      f = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') + this.stick[1]
    const vx = l * cos(p.yaw) + f * sin(p.yaw),
      vz = l * sin(p.yaw) - f * cos(p.yaw)
    const mag = Math.hypot(vx, vz)
    const pace = (p.air ? 11.5 : 3.68) * (k('ShiftLeft') + k('ShiftRight') ? 1.94 : 1)
    const scale = (pace * dt) / Math.max(1, mag)
    this.turn((k('ArrowRight') - k('ArrowLeft')) * dt * 1.81, 0)
    if (this.riding) {
      const ride = this.app.zone.ride!
      const t = this.time + dt
      const [x, y, z] = ride.position(t)
      p.x = x
      p.y = y
      p.z = z
      if (ride.heading) {
        const heading = ride.heading(t)
        p.yaw += wrap(heading - this.rideYaw)
        this.rideYaw = heading
      }
      return
    }
    if (p.air) {
      const lift = clamp(k('KeyE') + k('Space') - k('KeyQ') + this.lift, -1, 1)
      this.airHeight = clamp(this.airHeight + lift * dt * 12, 6, 98)
      p.x = clamp(p.x + vx * scale, -85, 85)
      p.z = clamp(p.z + vz * scale, -85, 85)
      const low = Math.max(0, this.nav.height(p.x, p.z)) + 6
      p.y = mix(p.y, Math.max(low, this.airHeight), 1 - Math.exp(-dt * 3.9))
    } else {
      if (mag > 0.04) {
        this.cancel()
        this.move(vx * scale, vz * scale)
      } else this.stepPath(dt)
      this.drift = mix(
        this.drift,
        (mag > 0.05 || this.path.length) && !this.reduced ? 1 : 0,
        1 - Math.exp(-dt * 10),
      )
      const ground = this.nav.height(p.x, p.z) + 1.65
      p.y = mix(p.y, ground + 0.022 * this.drift * sin(this.stride * 5.1), 1 - Math.exp(-dt * 20))
      this.app.zone.onWalk?.(p.x, p.z)
      this.markNearby(this.xy)
    }
  }
  /** Overlapping arrival circles may yield one visit at most, retaining the current stop on a tie. */
  markNearby(at: XZ, radius = 3) {
    const spots = this.spots
    let closest = this.current,
      limit = radius
    for (let i = 0; i < spots.length; i++) {
      const d = dist(at, spots[i].pos)
      if (d < limit || (d === limit && i === this.current)) {
        closest = i
        limit = d
      }
    }
    if (closest === this.current) return
    this.current = closest
    if (!this.tour) this.spot = closest
    this.change?.({ type: 'visit', index: closest })
  }
  toggleRide() {
    const ride = this.app.zone.ride
    if (!ride) return
    if (this.riding) {
      this.cancel()
      return
    }
    if (this.app.pose.air) this.fly(false)
    this.release()
    this.cancel()
    this.returnTo = { ...this.app.pose }
    this.app.pose.yaw = this.rideYaw = ride.yaw
    this.app.pose.pitch = ride.pitch
    this.zoom = 1
    ride.board?.()
    this.tick(0)
    this.app.dirty = true
    this.change?.({ type: 'mode' })
  }
  cancel() {
    if (this.returnTo) {
      Object.assign(this.app.pose, this.returnTo)
      this.app.zone.ride?.leave?.()
      this.returnTo = undefined
      this.app.dirty = true
      this.change?.({ type: 'mode' })
    }
    this.panRate = this.tiltRate = 0
    const state = this.tour || this.target
    this.tour = false
    this.paused = false
    this.path = []
    this.guide = null
    this.restLook = null
    this.target = null
    this.pauseTime = 0
    this.blocked = 0
    if (state) {
      this.change?.({ type: 'destination', p: null })
      this.change?.({ type: 'mode' })
    }
  }
  go(q: XZ, index: number | null = null, auto = false) {
    if (!auto) this.cancel()
    if (this.app.pose.air) this.fly(false)
    const via = auto && index !== null ? this.app.zone.via.get(index) : undefined
    const initial = this.spots[this.spot]
    const fromSpot =
      dist(this.xy, initial.pos) < 4 || (!!initial.portraitPos && dist(this.xy, initial.portraitPos) < 4)
    let route: XZ[] | null = null
    if (via?.length && fromSpot) {
      const guided: XZ[] = []
      let start = this.xy
      for (const corner of [...via, q]) {
        const part = this.nav.route(start, corner)
        if (!part?.length) {
          guided.length = 0
          break
        }
        guided.push(...part)
        start = part.at(-1)!
      }
      if (guided.length) route = guided
    }
    route ??= this.nav.route(this.xy, q)
    if (!route) {
      if (!auto) this.say('这里走不到，试试附近的路面')
      return false
    }
    this.guide = index
    this.hold = 0
    this.restLook = null
    this.path = route
    this.target = route.at(-1)!
    this.change?.({ type: 'destination', p: this.target })
    return true
  }
  startTour(hold = 0) {
    if (this.tour) {
      this.cancel()
      return
    }
    if (this.app.pose.air) this.fly(false)
    this.release()
    this.cancel()
    this.tour = true
    this.zoom = 1
    this.spot = this.current
    this.pauseTime = hold
    this.change?.({ type: 'mode' })
  }
  fly(on = !this.app.pose.air, landing?: XZ) {
    const p = this.app.pose
    if (on === p.air) return
    this.cancel()
    this.release()
    if (on) {
      this.departure = { view: { ...p }, zoom: this.zoom }
      this.zoom = 1
      const entry = this.spots[0]
      const close =
        dist(this.xy, entry.pos) < 5.4 || (!!entry.portraitPos && dist(this.xy, entry.portraitPos) < 5.4)
      const shot = close ? aerial(this.app.zone.dest.id, this.app.camera.aspect < 0.86) : undefined
      if (shot) {
        const [x, y, z] = shot.point
        this.airHeight = Math.max(y, this.nav.height(x, z) + 6)
        this.app.place([x, z], shot.focus, this.airHeight, true)
      } else {
        p.air = true
        const x = clamp(p.x - sin(p.yaw) * 14, -84, 84),
          z = clamp(p.z + cos(p.yaw) * 14, -84, 84)
        this.airHeight = Math.max(this.nav.height(x, z) + 6, clamp(p.y + 23, 22, 96))
        p.pitch = -0.739
        p.x = x
        p.z = z
        p.y = this.airHeight
      }
    } else {
      const at =
        landing ?? (this.departure ? ([this.departure.view.x, this.departure.view.z] as XZ) : this.xy)
      if (!landing && this.departure) {
        Object.assign(p, this.departure.view)
        this.zoom = this.departure.zoom
      } else {
        this.zoom = 1
        p.air = false
        p.x = at[0]
        p.z = at[1]
        p.y = this.nav.height(...at) + 1.65
        p.pitch = -0.084
      }
      this.departure = undefined
      if (landing) this.markNearby(at)
    }
    this.app.dirty = true
    this.change?.({ type: 'mode' })
  }
  cameraView(): WalkCamera | undefined {
    if (this.riding || this.app.renderer.xr.isPresenting) return
    const normal = this.app.camera.aspect < 1 ? 73 : 58
    return { ...this.app.pose, zoom: clamp(normal / this.app.camera.fov, 0.87, 2.48) }
  }
  restoreCamera(view: WalkCamera) {
    const { zoom, ...pose } = view
    if (!pose.air && !this.nav.open(pose.x, pose.z)) return
    if (pose.air) {
      this.departure = { view: { ...this.app.pose }, zoom: this.zoom }
      this.airHeight = clamp(pose.y, 6, 98)
    }
    this.zoom = zoom
    Object.assign(this.app.pose, pose)
    this.app.camera.fov = (this.app.camera.aspect < 1 ? 73 : 58) / zoom
    this.app.camera.updateProjectionMatrix()
    this.app.dirty = true
    this.change?.({ type: 'mode' })
  }
  reset(i = 0) {
    this.release()
    this.cancel()
    this.departure = undefined
    this.zoom = 1
    this.hold = 0
    this.current = i
    this.spot = i
    this.app.goto(i)
    this.change?.({ type: 'mode' })
    this.change?.({ type: 'visit', index: i })
  }
}
