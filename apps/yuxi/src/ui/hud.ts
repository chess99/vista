import { appendToJourney, atlasBrand, integrated, initialLight, syncLight, updateVista } from './vista'
import { walkHash } from '../../../../shared/navigation'
import { takeCamera } from '../../../../shared/view'
import { journalKey } from '../../../../shared/records'
import { Vector3 } from 'three'
import { type Engine } from '../engine'
import { routes } from '../routes'
import { destinations } from '../places'
import { Ambience } from '../sound'
import { type Travel } from '../travel'
import { clamp, dist, type XZ } from '../world/math'
import type { Destination, TimeOfDay } from '../world/types'
import { $, brand, btn, icon, type Icon } from './icons'
import { Dial } from './compass'
import { atlasHTML, mountAtlas, viewURL } from './map'
import { guideHTML, helpHTML, journalHTML, periods, shotHTML } from './panels'
import { capture, Journal, putShot, removeShot, shots, type Shot } from './memory'

const timeIcon = { day: 'Sun', dusk: 'Sunset', night: 'MoonStar' } as const
const actions: [string, Icon, string][] = [
  ['map', 'Map', '玉溪地图'],
  ['tour', 'Route', '自动漫游'],
  ['flight', 'Bird', '鸟瞰'],
  ['book', 'BookOpen', '旅行手记'],
]
const initial = `
 <div id="wash"></div>
 <div id="chrome">
 <header class="topBar">${atlasBrand(brand)}
 <section class="tools">
   <div class="clockWrap">
   <button id="period" data-action="time" class="pill" aria-expanded="false" title="切换时光"></button>
   <div id="clockMenu" class="menu" hidden>
     ${(Object.keys(periods) as TimeOfDay[]).map((t) => `<button data-time="${t}">${icon(timeIcon[t], 18)}${periods[t]}${icon('Check', 15)}</button>`).join('')}
   </div></div>
   ${btn('sound', 'VolumeX', '开启环境音')}${btn('camera', 'Camera', '拍照 · P')}
   ${btn('full', 'Maximize', '全屏')}${btn('help', 'CircleHelp', '漫游指南')}
 </section></header>
 <div class="location">
  <button class="identity" data-action="guide">
    <span class="region"></span>
    <span class="title"><strong></strong>${icon('Info', 21)}</span>
  </button>
  <div class="spotSwitch">
   ${btn('prev', 'ChevronLeft', '上一景', 'step', 17)}
   <button class="spotName" data-action="guide"></button>
   ${btn('next', 'ChevronRight', '下一景', 'step', 17)}
  </div>
 </div>
 <div id="guidePins"></div>
 <div id="goal" hidden></div>
 <nav class="dock" aria-label="游览方式">${actions.map(([id, ico, label]) => `<button data-action="${id}">${icon(ico)}<span>${label}</span></button>`).join('')}</nav>
 <button id="dial" aria-label="查看本地景点" data-action="guide" title="附近景点"><canvas width="324" height="324"></canvas></button>
 <div class="joy" role="img" aria-label="移动摇杆"><div></div></div>
 <div id="modeTip" hidden></div>
 <div id="altitude" role="group" aria-label="鸟瞰高度" hidden>
   ${btn('climb', 'ChevronUp', '上升 · E', 'heightControl', 22)}
   ${btn('descend', 'ChevronDown', '下降 · Q', 'heightControl', 22)}
 </div>
 <button id="ride" class="pill" data-action="ride" hidden></button>
 </div>
 <div id="toast" role="status" aria-live="polite"></div>
 <div id="flash"></div>
 <dialog id="panel" aria-label="漫游面板"></dialog>`

export function readURL() {
  const [id, segment] = location.hash.slice(1).split('/')
  const dest = destinations.find((d) => d.id === id) ?? destinations[0]
  const i = Number(segment)
  return { dest, index: Number.isInteger(i) && i >= 1 && i <= dest.spots.length ? i - 1 : 0 }
}
export class HUD {
  private host = $('#hud')
  private panel: HTMLDialogElement
  private sound = new Ambience()
  private log = new Journal()
  private dial: Dial
  private timer = 0
  private journey?: { id: number; index: number }
  private changing = false
  private photo?: Shot
  private photos: Shot[] = []
  private links: string[] = []
  private cleanup?: () => void
  private points: HTMLElement[] = []
  private needsLayout = true
  private bounds: DOMRect[] = []
  private widgets: HTMLElement[] = []
  private serial = 0
  private flyingVR?: () => void
  constructor(
    private app: Engine,
    private travel: Travel,
    initialSpot: number,
  ) {
    this.host.innerHTML = initial
    this.panel = $<HTMLDialogElement>('#panel')
    this.dial = new Dial(app, travel, $<HTMLCanvasElement>('#dial canvas'))
    this.panel.addEventListener('cancel', (e) => {
      e.preventDefault()
      this.close()
    })
    this.panel.addEventListener('click', (e) => {
      if (e.target !== this.panel) return
      const box = this.panel.getBoundingClientRect()
      if (e.clientX < box.x || e.clientX > box.right || e.clientY < box.y || e.clientY > box.bottom)
        this.close()
    })
    this.host.addEventListener('click', (e) => {
      void this.click(e)
    })
    this.app.canvas.addEventListener('pointerdown', () => {
      this.toggleMenu(false)
      if (this.host.classList.contains('clean')) this.clean(false)
    })
    document.addEventListener('fullscreenchange', () => this.syncFull())
    window.addEventListener('keydown', this.hotkeys)
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        this.log.reload()
        this.refreshLinks()
      }
    })
    window.addEventListener('storage', (e) => {
      if (e.key !== journalKey) return
      this.log.reload()
      if (this.panel.open && this.panel.classList.contains('guidePanel')) this.guide()
      if (this.panel.open && this.panel.classList.contains('bookPanel'))
        void this.book(
          this.panel.querySelector<HTMLElement>('[data-book][aria-pressed=true]')?.dataset.book as
            | 'visited'
            | 'liked'
            | 'album',
        )
    })
    window.addEventListener('popstate', () => {
      if (this.app.sky.mode !== initialLight()) void this.period(initialLight())
      const { dest, index } = readURL()
      if (dest !== this.dest || index !== this.travel.current) void this.goto(dest, index, false)
    })
    this.joystick()
    this.altitudeControls()
    this.widgets = Array.from(
      this.host.querySelectorAll<HTMLElement>(
        '.brand,.tools,#clockMenu,.location,.dock,.joy,#dial,#modeTip,#ride,#altitude',
      ),
    )
    const observer = new ResizeObserver(() => {
      this.needsLayout = true
    })
    for (const widget of [this.host, ...this.widgets]) observer.observe(widget)
    if (document.fonts)
      void document.fonts.ready.then(() => {
        this.needsLayout = true
      })
    this.travel.say = this.toast
    this.travel.change = (e) => {
      if (e.type === 'visit') this.checkIn(e.index)
      if (e.type === 'mode' || e.type === 'destination') this.modes()
    }
    travel.nextRegion = () => {
      if (!this.journey) return false
      if (!this.changing) void this.advance(1)
      return true
    }
    this.app.afterFrame = () => this.frame()
    this.bindPlace(initialSpot)
    this.clockFace()
    this.syncFull()
    const view = takeCamera({ site: this.dest.id, index: initialSpot, light: this.app.sky.mode })
    if (view) this.travel.restoreCamera(view)
    const source = new URL(location.href)
    const route = source.searchParams.get('route')
    if (
      integrated &&
      route !== null &&
      /^\d+$/.test(route) &&
      routes[+route]?.stops[0] === this.dest &&
      initialSpot === 0
    ) {
      source.searchParams.delete('route')
      history.replaceState(null, '', source)
      this.journey = { id: +route, index: 0 }
      this.travel.startTour(4.1)
    }
  }
  enableVR(start: () => void) {
    this.flyingVR = start
  }
  private refreshLinks() {
    updateVista(this.dest, this.current, this.app.sky.mode, false)
  }
  private get dest() {
    return this.app.zone.dest
  }
  private get current() {
    return this.travel.current
  }
  private get spot() {
    return this.dest.spots[this.current]
  }
  private get cleanView() {
    return this.host.classList.contains('clean')
  }
  toast = (text: string) => {
    const el = $('#toast')
    el.textContent = text
    el.classList.add('show')
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => el.classList.remove('show'), 2520)
  }
  private clean(on: boolean) {
    this.host.classList.toggle('clean', on)
    this.toggleMenu(false)
    if (on) this.toast('轻触画面或按 H 恢复界面')
  }
  private toggleMenu(open: boolean) {
    this.needsLayout = true
    $('#clockMenu').hidden = !open
    $('#period').setAttribute('aria-expanded', String(open))
  }
  private clockFace() {
    const t = this.app.sky.mode
    $('#period').innerHTML =
      icon(timeIcon[t], 20) + '<span>' + periods[t] + '</span>' + icon('ChevronDown', 14)
    $('#period').setAttribute('aria-label', '切换时光，当前' + periods[t])
    this.host
      .querySelectorAll<HTMLElement>('[data-time]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.time === t)))
  }
  private async period(t: TimeOfDay) {
    this.toggleMenu(false)
    const prev = this.app.sky.mode
    try {
      const promise = this.app.sky.change(t, matchMedia('(prefers-reduced-motion:reduce)').matches)
      this.clockFace()
      await promise
      if (this.app.sky.mode !== t) return
      this.sound.place(this.dest, t)
      syncLight(t)
      updateVista(this.dest, this.current, t)
    } catch {
      await this.app.sky.change(prev)
      this.clockFace()
      this.toast('天空加载失败，请稍后重试')
    }
  }
  private syncFull() {
    const b = $('[data-action=full]')
    const full = !!document.fullscreenElement
    b.innerHTML = icon(full ? 'Minimize' : 'Maximize')
    b.title = full ? '退出全屏' : '全屏'
    b.setAttribute('aria-label', b.title)
    b.hidden = !document.fullscreenEnabled
  }
  private async fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      this.toast('浏览器未允许全屏模式')
    }
  }
  private async ambience() {
    try {
      const on = await this.sound.toggle(this.dest, this.app.sky.mode)
      const b = $('[data-action=sound]')
      b.innerHTML = icon(on ? 'AudioLines' : 'VolumeX')
      b.setAttribute('aria-pressed', String(on))
      b.title = on ? '关闭环境音' : '开启环境音'
      b.setAttribute('aria-label', b.title)
    } catch {
      this.toast('浏览器暂时无法播放环境音')
    }
  }
  private modes() {
    const { tour } = this.travel,
      air = this.app.pose.air
    this.needsLayout = true
    $('#altitude').hidden = !air
    const a = $('[data-action=tour]'),
      f = $('[data-action=flight]')
    a.setAttribute('aria-pressed', String(tour))
    f.setAttribute('aria-pressed', String(air))
    if (!tour && !this.changing) this.journey = undefined
    a.innerHTML =
      icon(tour ? 'Square' : 'Route') + '<span>' + (tour ? '结束漫游' : '自动漫游') + '</span>'
    f.innerHTML = icon(air ? 'Footprints' : 'Bird') + '<span>' + (air ? '步行' : '鸟瞰') + '</span>'
    const ride = $('#ride')
    const active = this.travel.riding
    const info = this.app.zone.ride
    ride.hidden = !info || tour || air
    if (info) {
      ride.innerHTML =
        icon(active ? 'LogOut' : this.dest.id === 'park' ? 'FerrisWheel' : 'Ship', 19) +
        (active ? '返回步行' : info.label)
      ride.setAttribute('aria-pressed', String(active))
    }
    const tip = $('#modeTip')
    tip.classList.toggle('run', !!this.journey)
    tip.hidden = !tour && !air
    if (this.journey && tour) {
      const { id, index } = this.journey,
        r = routes[id]
      const status = this.travel.paused ? '已暂停' : this.dest.name
      tip.innerHTML =
        '<span>' +
        r.name +
        '<small>' +
        status +
        ' · ' +
        (index + 1) +
        ' / ' +
        r.stops.length +
        ' 站</small></span>' +
        btn('backStop', 'ChevronLeft', '上一站', 'skip', 18) +
        btn(
          'pauseRoute',
          this.travel.paused ? 'Play' : 'Pause',
          this.travel.paused ? '继续' : '暂停',
          'resume',
          17,
        ) +
        btn('nextStop', 'ChevronRight', index === r.stops.length - 1 ? '结束路线' : '下一站', 'skip', 18)
      return
    }
    if (!tip.hidden)
      tip.innerHTML = air
        ? icon('Bird', 17) + '鸟瞰视角'
        : icon('Footprints', 16) +
          '自动漫游 · ' +
          (this.travel.target
            ? '前往' + this.dest.spots[(this.travel.spot + 1) % this.dest.spots.length].title
            : this.spot.title)
  }
  private async advance(delta: number, route?: number) {
    if (this.changing || this.app.busy) return
    const state = route !== undefined ? { id: route, index: 0 } : this.journey
    if (!state) return
    const path = routes[state.id]
    const index = Math.max(0, state.index + delta)
    if (index >= path.stops.length) {
      this.travel.cancel()
      this.toast(path.name + ' · 全程结束')
      return
    }
    this.changing = true
    try {
      this.journey = { id: state.id, index }
      const dest = path.stops[index]
      this.travel.cancel()
      await this.goto(dest, 0)
      if (this.dest === dest) this.travel.startTour(4.1)
      else this.journey = undefined
    } finally {
      this.changing = false
      this.modes()
    }
  }
  private bindPlace(i: number) {
    const dest = this.dest
    $('.identity .region').innerHTML = icon('MapPin', 16, 2) + dest.district + '<b>·</b>' + dest.area
    $('.title strong').textContent = dest.name
    $('.title').classList.toggle('long', dest.name.length >= 5)
    $('.identity').setAttribute('aria-label', dest.name + ' · 景点介绍')
    const root = $('#guidePins')
    root.replaceChildren()
    this.points = dest.spots.map((s, j) => {
      const el = document.createElement('button')
      el.className = 'pin'
      el.dataset.walk = String(j)
      el.hidden = true
      el.title = '步行前往' + s.title
      el.setAttribute('aria-label', el.title)
      el.innerHTML = '<span>' + s.title + '</span><i></i>'
      root.appendChild(el)
      return el
    })
    this.app.zone.note = (n) => this.sound.note(n)
    this.travel.reset(i)
    this.dial.bake()
    this.sound.place(dest, this.app.sky.mode)
    document.title = dest.name + ' · 漫游玉溪' + (integrated ? ' · 远境 Vista' : '')
  }
  private checkIn(i: number) {
    this.log.mark(this.dest, i)
    updateVista(this.dest, i, this.app.sky.mode)
    const el = $('.spotName')
    el.textContent = this.dest.spots[i].title
    el.setAttribute('aria-label', '沿途风景 · ' + el.textContent)
    if (!this.app.busy) {
      const hash = walkHash(this.dest.id, i)
      if (location.hash !== hash) history.replaceState(null, '', hash)
      if (integrated) syncLight(this.app.sky.mode)
    }
    this.modes()
  }
  private async goto(d: Destination, i: number, push = true) {
    if (this.app.busy) return
    this.close()
    const travel = this.travel
    const curtain = $('#curtain'),
      progress = $<HTMLProgressElement>('progress', curtain)
    const different = d !== this.dest
    if (different) {
      travel.cancel()
      travel.enabled = false
      curtain.style.setProperty('--backdrop', 'url("' + viewURL(d, i, this.app.sky.mode) + '")')
      progress.value = 0
      $('#loadingPlace').textContent = d.name
      curtain.classList.remove('gone')
      await new Promise<void>((r) => setTimeout(r, 185))
      try {
        await this.app.visit(d, i, (v) => (progress.value = v))
      } catch (error) {
        console.error(error)
        this.toast('未能抵达，请稍后重试')
        return
      } finally {
        curtain.classList.add('gone')
        travel.enabled = true
      }
    } else {
      $('#flash').animate([{ opacity: 0.44 }, { opacity: 0 }], { duration: 275, easing: 'ease-out' })
    }
    if (push && different) history.pushState(null, '', walkHash(d.id, i))
    if (different) this.bindPlace(i)
    else travel.reset(i)
    this.frame()
  }
  private frame() {
    if (this.panel.open || this.cleanView) return
    this.dial.paint()
    const { camera, pose } = this.app
    const w = this.host.clientWidth,
      h = this.host.clientHeight
    const current: XZ = [pose.x, pose.z]
    const project = (p: XZ, raise: number) => {
      const v = new Vector3(p[0], this.app.zone.nav.height(...p) + raise, p[1]).project(camera)
      if (v.z < 0 || v.z > 1) return
      return [(1 + v.x) * w * 0.5, (1 - v.y) * h * 0.5] as XZ
    }
    const goal = $('#goal')
    const marker = this.travel.target && project(this.travel.target, 0.09)
    goal.hidden = !marker
    if (marker) goal.style.transform = 'translate(' + marker[0] + 'px,' + marker[1] + 'px)'
    let visible = 0
    if (this.needsLayout) {
      this.bounds = this.widgets
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0)
      this.needsLayout = false
    }
    const used: DOMRect[] = []
    const order = this.dest.spots
      .map(({ pos, portraitPos }, i) => ({
        pos,
        i,
        d:
          portraitPos && !pose.air && camera.aspect < 0.86
            ? Math.min(dist(pos, current), dist(portraitPos, current))
            : dist(pos, current),
      }))
      .sort((a, b) => a.d - b.d)
    for (const { pos, i, d } of order) {
      const el = this.points[i]
      const max = pose.air ? 101 : this.app.low ? 47 : 56
      const limit = pose.air ? (w < 550 ? 3 : 5) : this.app.low ? 1 : 2
      const p =
        !this.travel.riding &&
        d > 5.8 &&
        d < max &&
        visible < limit &&
        !this.travel.target &&
        project(pos, 2.21)
      if (!p) {
        el.hidden = true
        continue
      }
      const hw = Math.ceil(19 + this.dest.spots[i].title.length * 8.25)
      const rect = new DOMRect(p[0] - hw, p[1] - 69, hw * 2, 85)
      const hits = (r: DOMRect) =>
        rect.left < r.right + 9 &&
        rect.right > r.left - 9 &&
        rect.top < r.bottom + 11 &&
        rect.bottom > r.top - 11
      if (
        rect.left < 9 ||
        rect.right > w - 9 ||
        rect.top < 14 ||
        rect.bottom > h - 15 ||
        this.bounds.some(hits) ||
        used.some(hits)
      ) {
        el.hidden = true
        continue
      }
      el.hidden = false
      visible++
      used.push(rect)
      el.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'
    }
  }
  private release() {
    this.cleanup?.()
    this.cleanup = undefined
    for (const link of this.links) URL.revokeObjectURL(link)
    this.links = []
  }
  private url = (blob: Blob) => {
    const url = URL.createObjectURL(blob)
    this.links.push(url)
    return url
  }
  private show(name: string, html: string) {
    this.release()
    this.serial++
    this.travel.release()
    this.travel.enabled = false
    this.toggleMenu(false)
    this.app.overlay = true
    this.panel.className = name
    this.panel.innerHTML = html + btn('close', 'X', '关闭', 'round close', 21)
    if (html) this.refreshLinks()
    if (!this.panel.open) this.panel.showModal()
    const title = this.panel.querySelector('h2')?.textContent ?? '照片'
    this.panel.setAttribute('aria-label', title)
    $('.close', this.panel).focus({ preventScroll: true })
  }
  private close() {
    this.serial++
    if (this.panel.open) {
      this.panel.close()
      this.panel.innerHTML = ''
      this.app.canvas.focus({ preventScroll: true })
    }
    this.toggleMenu(false)
    this.release()
    this.travel.enabled = true
    this.app.overlay = false
  }
  private guide() {
    this.show('guidePanel', guideHTML(this.dest, this.current, this.log))
  }
  private map() {
    this.show('mapPanel', atlasHTML())
    this.cleanup = mountAtlas(this.panel, this.dest, this.log)
  }
  private async book(view: 'liked' | 'visited' | 'album' = 'visited') {
    const seq = ++this.serial
    if (view === 'album') {
      try {
        this.photos = await shots()
      } catch {
        this.toast('浏览器未允许读取本地相册')
        this.photos = []
      }
      if (seq !== this.serial) return
    }
    this.show('bookPanel', '')
    this.panel.innerHTML =
      journalHTML(this.log, view, this.photos, this.url) + btn('close', 'X', '关闭', 'round close')
    this.panel.setAttribute('aria-label', '旅行手记')
    this.refreshLinks()
    $('.close', this.panel).focus()
  }
  private displayPhoto(shot: Shot, saved = true) {
    this.photo = shot
    this.show('photoPanel', '')
    this.panel.innerHTML =
      shotHTML(shot, this.url(shot.image), saved) + btn('close', 'X', '关闭', 'round close')
    $('.close', this.panel).focus()
  }
  private async shoot() {
    if (this.app.busy) return
    this.travel.enabled = false
    $('#flash').animate([{ opacity: 0.88 }, { opacity: 0 }], { duration: 420 })
    try {
      const view = this.travel.cameraView()
      const shot = await capture(this.app, this.current)
      if (view) shot.view = view
      let saved = false
      try {
        await putShot(shot)
        saved = true
      } catch {
        this.toast('浏览器未保存照片，请点下载')
      }
      this.displayPhoto(shot, saved)
    } catch {
      this.travel.enabled = true
      this.toast('拍照失败，请重试')
    }
  }
  private async click(event: Event) {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!button || this.app.busy || this.changing) return
    const data = button.dataset
    const act = data.action
    if (act !== 'time') this.toggleMenu(false)
    if (data.place) {
      const d = destinations.find((v) => v.id === data.place)
      if (d) await this.goto(d, Number(data.spot ?? 0))
    }
    if (data.route !== undefined) await this.advance(0, +data.route)
    if (data.time) await this.period(data.time as TimeOfDay)
    if (data.book) await this.book(data.book as 'liked' | 'visited' | 'album')
    if (data.shot) {
      const shot = this.photos.find((v) => v.id === data.shot)
      if (shot) this.displayPhoto(shot)
    }
    if (data.reveal) {
      const el = button.closest('.entry')!,
        show = !el.classList.contains('selected')
      for (const item of this.panel.querySelectorAll('.entry')) {
        item.classList.toggle('selected', item === el && show)
        item.querySelector('button')?.setAttribute('aria-expanded', String(item === el && show))
      }
      $<HTMLImageElement>('.guideCover img', this.panel).src = viewURL(
        this.dest,
        show ? Number(data.reveal) : this.current,
      )
      if (show) el.scrollIntoView({ block: 'nearest' })
    }
    if (data.jump !== undefined) await this.goto(this.dest, +data.jump)
    if (data.walk !== undefined) {
      this.close()
      const i = Number(data.walk)
      this.travel.go(this.dest.spots[i].pos, i)
    }
    switch (act) {
      case 'time':
        this.toggleMenu($('#clockMenu').hidden)
        break
      case 'sound':
        await this.ambience()
        break
      case 'full':
        await this.fullscreen()
        break
      case 'camera':
        await this.shoot()
        break
      case 'credits': {
        const inline = document.getElementById('licenses')?.textContent
        const file = document.createElement('a')
        file.href = inline
          ? URL.createObjectURL(new Blob([inline], { type: 'text/plain;charset=utf-8' }))
          : './licenses/vista.txt'
        file.download = 'Vista-玉溪-资料来源与许可.txt'
        document.body.append(file)
        file.click()
        file.remove()
        if (inline) setTimeout(() => URL.revokeObjectURL(file.href), 30000)
        break
      }
      case 'help':
        this.show('helpPanel', helpHTML(!!this.flyingVR))
        break
      case 'close':
        this.close()
        break
      case 'guide':
        this.guide()
        break
      case 'addVista': {
        if (!integrated || button.disabled) break
        try {
          appendToJourney({ site: this.dest.id, index: this.current, light: this.app.sky.mode })
          button.innerHTML = icon('Check', 16) + '已加入旅程'
          button.disabled = true
        } catch {
          button.textContent = '未能加入，点此重试'
        }
        break
      }
      case 'map':
        this.map()
        break
      case 'book':
        await this.book()
        break
      case 'tour':
        this.travel.startTour()
        break
      case 'pauseRoute':
        this.travel.paused = !this.travel.paused
        this.modes()
        break
      case 'nextStop':
        await this.advance(1)
        break
      case 'backStop':
        await this.advance(-1)
        break
      case 'flight':
        this.travel.fly()
        break
      case 'ride':
        this.travel.toggleRide()
        break
      case 'vr':
        this.close()
        this.flyingVR?.()
        break
      case 'fav': {
        this.log.toggle(this.dest.id)
        const liked = this.log.favorites.has(this.dest.id)
        button.setAttribute('aria-pressed', String(liked))
        button.title = liked ? '取消收藏' : '收藏地点'
        button.setAttribute('aria-label', button.title)
        break
      }
      case 'prev':
      case 'next': {
        const n = this.dest.spots.length
        await this.goto(this.dest, (this.current + n + (act === 'next' ? 1 : -1)) % n)
        break
      }
      case 'remove':
        button.dataset.action = 'remove-confirm'
        button.textContent = '确认删除'
        break
      case 'remove-confirm': {
        if (this.photo)
          try {
            await removeShot(this.photo.id)
            await this.book('album')
          } catch {
            this.toast('未能删除这张照片')
          }
        break
      }
    }
  }
  private hotkeys = (e: KeyboardEvent) => {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.repeat ||
      this.app.busy ||
      this.changing ||
      e.target instanceof HTMLInputElement ||
      this.app.renderer.xr.isPresenting
    )
      return
    if (this.panel.open) {
      if (
        (e.code === 'KeyM' && this.panel.classList.contains('mapPanel')) ||
        (e.code === 'KeyJ' && this.panel.classList.contains('bookPanel'))
      )
        this.close()
      return
    }
    switch (e.code) {
      case 'KeyM':
        this.map()
        break
      case 'KeyG':
        this.travel.startTour()
        break
      case 'KeyE':
        if (this.app.zone.ride && !this.app.pose.air) {
          e.preventDefault()
          this.travel.toggleRide()
        }
        break
      case 'KeyP':
        void this.shoot()
        break
      case 'KeyF':
        this.travel.fly()
        break
      case 'KeyJ':
        void this.book()
        break
      case 'KeyH':
        this.clean(!this.cleanView)
        break
      case 'Escape':
        this.toggleMenu(false)
        this.clean(false)
        this.travel.cancel()
        break
      case 'Slash':
        this.show('helpPanel', helpHTML(!!this.flyingVR))
        break
    }
  }
  private altitudeControls() {
    for (const name of ['climb', 'descend']) {
      const el = $<HTMLButtonElement>('[data-action=' + name + ']')
      const dir = name === 'climb' ? 1 : -1
      el.onpointerdown = (e) => {
        if (e.button !== 0) return
        el.setPointerCapture(e.pointerId)
        this.travel.changeAltitude(dir, true)
      }
      el.onlostpointercapture = () => this.travel.changeAltitude(0)
      el.onclick = (e) => {
        if (e.detail === 0) this.travel.changeAltitude(dir)
      }
    }
  }
  private joystick() {
    const joy = $('.joy'),
      knob = $('div', joy)
    const move = (e: PointerEvent) => {
      const r = joy.getBoundingClientRect()
      const x = (e.clientX - r.x - r.width * 0.5) / (0.33 * r.width),
        y = (e.clientY - r.y - r.height * 0.5) / (0.33 * r.height)
      const mag = Math.max(1, Math.hypot(x, y))
      this.travel.stick = [clamp(x / mag, -1, 1), -clamp(y / mag, -1, 1)]
      knob.style.transform =
        'translate(' + (x / mag) * r.width * 0.33 + 'px,' + (y / mag) * r.height * 0.33 + 'px)'
    }
    joy.onpointerdown = (e) => {
      joy.setPointerCapture(e.pointerId)
      this.travel.cancel()
      move(e)
    }
    joy.onpointermove = (e) => {
      if (joy.hasPointerCapture(e.pointerId)) move(e)
    }
    joy.onlostpointercapture = () => {
      this.travel.stick = [0, 0]
      knob.style.transform = ''
    }
  }
}
