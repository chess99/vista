import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  Compass,
  Expand,
  Footprints,
  Heart,
  Info,
  Landmark,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  MoonStar,
  Mountain,
  Navigation2,
  Plus,
  RotateCw,
  Route,
  Search,
  Sun,
  Sunset,
  Trees,
  Waves,
  X,
} from 'lucide-react'
import { regionEngine, type RegionEngine, type Projection } from '../engine/region'
import { point, extent } from '../engine/regionGeo'
import { useWorld } from '../world'
import {
  latestWalk,
  periods,
  points,
  routes,
  searchWalks,
  siteOf,
  sites,
  walkAt,
  walkStill,
  walkUrl,
  type Walk,
} from '../walks'
import { insertStop } from '../personal'
import '../region.css'

const coordinates = new Map(sites.map((d) => [d.id, point(d.coord)]))
const districtNames = [...new Set(sites.map((d) => d.district))]
const districts = districtNames.map((name) => {
  const places = sites.filter((d) => d.district === name)
  return { name, places, center: extent(places.map((d) => coordinates.get(d.id)!)) }
})
const icons: Record<string, typeof Trees> = { 古镇: Landmark, 湖泊: Waves, 山野: Trees, 人文: Compass }
const lights = { day: Sun, dusk: Sunset, night: MoonStar }
const siteTarget = (id: string) => latestWalk(id) ?? walkAt(id)
const number = (i: number) => String(i + 1).padStart(2, '0')
const routeSites = (i: number) => routes[i].stops.map((id) => siteOf(walkAt(id)))
type Section = 'preview' | 'index' | 'routes'

function renderLabels(
  host: HTMLElement,
  projection: Projection,
  active: string,
  route: number,
  all: boolean,
) {
  const { angle, rect, pixels, project } = projection
  const arrow = host.querySelector<HTMLElement>('.north-arrow')!
  arrow.style.transform = 'rotate(' + angle + 'rad)'
  const distance = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].filter((v) => pixels * v <= 94).at(-1) ?? 0.1
  const scale = host.querySelector<HTMLElement>('.region-scale')!
  scale.textContent = distance < 1 ? Math.round(distance * 1000) + ' m' : distance + ' km'
  scale.style.width = pixels * distance + 'px'
  const routeNodes = route >= 0 ? routes[route].stops : []
  const coords = routeNodes.map((id) => project(coordinates.get(id)!))
  host
    .querySelector('.region-track')
    ?.setAttribute('points', coords.map(([x, y]) => x + ',' + y).join(' '))
  const grouped = route < 0 && all && pixels < 7.5
  const occupied: { x: number; y: number; half: number }[] = []
  const leads: string[] = []
  const small = projection.width < 761
  const rank = (id: string) => (id === active ? 0 : routeNodes.includes(id) ? 1 : 2)
  const nodes = [...host.querySelectorAll<HTMLElement>('.region-pin')].sort(
    (a, b) => rank(a.dataset.id!) - rank(b.dataset.id!),
  )
  for (const el of nodes) {
    const id = el.dataset.id!
    const district = el.dataset.district !== undefined
    if (grouped !== district || (route >= 0 && !routeNodes.includes(id))) {
      el.hidden = true
      continue
    }
    const loc = district ? districts[Number(el.dataset.district)].center : coordinates.get(id)!
    const [x, y] = project(loc)
    if (x < rect.left - 4 || x > rect.right + 4 || y < rect.top + 3 || y > rect.bottom + 12) {
      el.hidden = true
      continue
    }
    const important = active === id || district || route >= 0
    const half = district
      ? small
        ? 37
        : 47
      : (small ? 18 : 23) + (el.dataset.title?.length ?? 3) * (small ? 5.6 : 6.7)
    const hits = (px: number, py: number, hw: number, hh: number) =>
      occupied.some((p) => Math.abs(p.x - px) < p.half + hw + 4 && Math.abs(p.y - py) < hh)
    let labelX = x,
      labelY = y
    let compact = false
    if (district || route >= 0) {
      // 近邻标签向周围避让，细线仍落在原地图位置。
      let best = Infinity
      for (let r = 0; r <= 175 && r < best + 12; r += 7) {
        for (let i = 0; i < 16; i++) {
          const angle = (i * Math.PI) / 8
          const tx = Math.max(rect.left + half, Math.min(rect.right - half, x + r * Math.cos(angle)))
          const ty = Math.max(rect.top + 25, Math.min(rect.bottom, y + r * Math.sin(angle)))
          if (hits(tx, ty, half, small ? 34 : 41)) continue
          const cost = Math.hypot(tx - x, ty - y)
          if (cost < best) {
            best = cost
            labelX = tx
            labelY = ty
          }
        }
      }
      if (!Number.isFinite(best)) {
        el.hidden = true
        continue
      }
    } else {
      compact =
        !important && (hits(x, y, half, 48) || x - half < rect.left - 3 || x + half > rect.right + 6)
      if (hits(x, y, compact ? 10 : half, compact ? 29 : 39)) {
        el.hidden = true
        continue
      }
    }
    el.classList.toggle('compact', compact)
    const lead = district || route >= 0
    el.classList.toggle('has-lead', lead)
    if (lead) {
      leads.push('M' + x + ',' + y + 'L' + labelX + ',' + (labelY - 26))
      leads.push('M' + (x - 2) + ',' + y + 'a2,2 0 1,0 4,0a2,2 0 1,0 -4,0')
    }
    el.style.transform = 'translate3d(' + labelX.toFixed(1) + 'px,' + labelY.toFixed(1) + 'px,0)'
    el.hidden = false
    occupied.push({ x: labelX, y: labelY, half: compact ? 11 : half })
  }
  host.querySelector('.region-leads')?.setAttribute('d', leads.join(''))
}

export default function WalkRegion() {
  const w = useWorld()
  const walk = w.walk!
  const site = siteOf(walk)
  const active = site.spots[walk.index]
  const [section, show] = useState<Section>('preview')
  const [filter, choose] = useState('全域')
  const [q, search] = useState('')
  const [trail, setTrail] = useState(-1)
  const [whole, overview] = useState(false)
  const [flat, setFlat] = useState(false)
  const [info, about] = useState(false)
  const [fallback, soft] = useState(false)
  const [retry, repeat] = useState(0)
  const [status, state] = useState<'loading' | 'ready' | 'error'>('loading')
  const wrap = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<RegionEngine | null>(null)
  const thumbnails = useRef<HTMLDivElement>(null)
  const route = routes[trail]
  const focus = useRef({ walk, whole, trail })
  const selected = useRef<HTMLDivElement>(null)
  const [flySeq, move] = useState(0)
  const like = w.journal.favorites.has(site.id)
  const filtered = searchWalks(q).filter((row) => filter === '全域' || siteOf(row).district === filter)
  function pick(item: Walk) {
    w.map(item)
    show('preview')
    setTrail(-1)
    overview(false)
    move((v) => v + 1)
  }
  function browse(district = '全域') {
    show('index')
    choose(district)
    search('')
    setTrail(-1)
    overview(district === '全域')
    if (district !== '全域')
      engine.current?.fly(sites.filter((d) => d.district === district).map((d) => d.coord))
    else engine.current?.fly(sites.map((d) => d.coord))
  }
  function trails(index: number) {
    setTrail(index)
    show('routes')
    overview(false)
    engine.current?.fly(routeSites(index).map((d) => d.coord))
  }
  function focusCurrent() {
    pick(walk)
  }
  function change(delta: number) {
    const n = site.spots.length
    w.map({ ...walk, index: (walk.index + delta + n) % n })
  }
  function addTrail() {
    w.save(
      route.stops.reduce((journeys, id) => insertStop(journeys, { walk: siteTarget(id) }), w.journeys),
    )
    w.show('journal')
  }
  useLayoutEffect(() => {
    focus.current = { walk, trail, whole }
    engine.current?.refresh()
    const thumb = thumbnails.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (thumb && thumbnails.current) {
      const list = thumbnails.current
      list.scrollTo({
        left: thumb.offsetLeft - (list.offsetWidth - thumb.offsetWidth) / 2,
        behavior: 'instant',
      })
    }
  }, [walk, trail, whole, section])
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    const el = canvas.current!
    document.title = '玉溪地形 · 远境 Vista'
    state('loading')
    el.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        soft(true)
        setFlat(true)
      },
      { signal },
    )
    const onFrame = (p: Projection) => {
      const f = focus.current
      if (wrap.current) renderLabels(wrap.current, p, f.walk.site, f.trail, f.whole)
    }
    void regionEngine(el, signal, siteOf(focus.current.walk).coord, onFrame, fallback)
      .then((api) => {
        if (signal.aborted) return
        engine.current = api
        const { whole, trail, walk } = focus.current
        if (whole || trail >= 0) api.fly((whole ? sites : routeSites(trail)).map((d) => d.coord))
        else api.fly([siteOf(walk).coord])
        setFlat(!api.gpu)
        state('ready')
      })
      .catch(() => {
        if (!signal.aborted) state('error')
      })
    return () => {
      controller.abort()
      engine.current = null
    }
  }, [fallback, retry])
  useEffect(() => {
    if (flySeq) engine.current?.fly([site.coord])
  }, [flySeq, site])
  useEffect(() => {
    if (section === 'routes') selected.current?.scrollIntoView({ block: 'nearest' })
  }, [trail, section])
  useEffect(() => {
    if (w.overlay) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (info) about(false)
        else if (section !== 'preview') focusCurrent()
        else w.open()
        return
      }
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return
      if (e.key === '+' || e.key === '=') engine.current?.zoom(0.72)
      if (e.key === '-') engine.current?.zoom(1.38)
      if (section === 'preview') {
        if (e.key === 'ArrowRight') change(1)
        if (e.key === 'ArrowLeft') change(-1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <main ref={wrap} className="walk-region" inert={!!w.overlay}>
      <canvas
        className="region-surface"
        aria-label="玉溪地形，拖动平移，滚轮缩放，右键拖动旋转"
        key={String(fallback) + retry}
        ref={canvas}
      />
      <div className="region-shade" />
      <svg className="region-lines" width="100%" height="100%" aria-hidden="true">
        <polyline className="region-track" points="" />
        <path className="region-leads" d="" />
      </svg>
      <div className="region-pins">
        {sites.map((d) => {
          const Icon = icons[d.theme]
          const index = route?.stops.indexOf(d.id) ?? -1
          return (
            <button
              key={d.id}
              data-id={d.id}
              data-title={d.name}
              className="region-pin"
              hidden
              aria-label={'定位' + d.name}
              aria-pressed={walk.site === d.id}
              title={d.name}
              onClick={() => pick(siteTarget(d.id))}
            >
              <span>
                {index >= 0 ? <b>{index + 1}</b> : <Icon size={15} />}
                <strong>{d.name}</strong>
              </span>
              <i />
            </button>
          )
        })}
        {districts.map(({ name, places }, i) => (
          <button
            key={name}
            data-id={name}
            data-title={name}
            data-district={i}
            className="region-pin county"
            aria-label={'查看' + name}
            hidden
            onClick={() => browse(name)}
          >
            <span>
              {name}
              <b>{places.length}</b>
            </span>
            <i />
          </button>
        ))}
      </div>
      <header className="region-header">
        <div>
          <button className="glass" onClick={w.open} aria-label="返回地图集">
            <ArrowLeft size={17} />
            地图集
          </button>
          <strong>云南玉溪</strong>
          <span>区域地形</span>
        </div>
        <div>
          <button
            className="glass square region-offline"
            onClick={() => w.show('offline')}
            aria-label="离线地图"
          >
            <CloudDownload size={17} />
          </button>
          <button className="glass square" onClick={() => w.show('visits')} aria-label="旅行手记">
            <BookOpen size={17} />
          </button>
          <button className="glass" onClick={() => w.show('journal')} aria-label="我的旅程">
            <Bookmark size={17} />
            <span>我的旅程</span>
          </button>
        </div>
      </header>
      <aside className={'walk-sheet glass ' + section} aria-label="玉溪漫游">
        <div className="walk-index-head">
          {section === 'preview' ? (
            <>
              <button onClick={() => browse()}>
                <MapPin size={16} />
                全部地点 <small>{sites.length}</small>
                <ChevronDown size={14} />
              </button>
              <button onClick={() => trails(0)}>
                <Route size={16} />
                精选路线 <small>{routes.length}</small>
              </button>
            </>
          ) : (
            <>
              <button aria-pressed={section === 'index'} onClick={() => browse()}>
                <MapPin size={16} />
                地点 {sites.length}
              </button>
              <button aria-pressed={section === 'routes'} onClick={() => trails(Math.max(0, trail))}>
                <Route size={16} />
                路线 {routes.length}
              </button>
              <button className="region-dismiss" onClick={focusCurrent} aria-label="返回地点">
                <X size={17} />
              </button>
            </>
          )}
        </div>
        {section === 'preview' ? (
          <>
            <div className="walk-body">
              <div className="walk-hero">
                <img src={walkStill(walk)} key={walkStill(walk)} alt={active.title} />
                <button
                  className="walk-heart glass"
                  aria-label={'收藏' + site.name}
                  aria-pressed={like}
                  onClick={() => w.likeSite(site.id)}
                >
                  <Heart size={18} fill={like ? 'currentColor' : 'none'} />
                </button>
                <div className="walk-name">
                  <h1>{site.name}</h1>
                  <span>
                    {site.district} · {site.area}
                  </span>
                </div>
              </div>
              <div className="walk-content">
                <div className="walk-facts">
                  <span>
                    <Mountain size={15} />约 {site.elevation.toLocaleString('en-US')} m
                  </span>
                  <button onClick={() => browse(site.district)}>
                    {site.district} · {site.theme === '古镇' ? '街巷' : site.theme}
                    <ChevronRight size={14} />
                  </button>
                </div>
                <div className="walk-focus">
                  <div>
                    <button aria-label="上一景" onClick={() => change(-1)}>
                      <ChevronLeft size={17} />
                    </button>
                    <b>{active.title}</b>
                    <button aria-label="下一景" onClick={() => change(1)}>
                      <ChevronRight size={17} />
                    </button>
                  </div>
                  <small>
                    {number(walk.index)} / {number(site.spots.length - 1)}
                  </small>
                </div>
                <div ref={thumbnails} className="walk-thumbs">
                  {site.spots.map((s, index) => (
                    <button
                      key={s.title}
                      title={s.title}
                      aria-label={s.title}
                      aria-pressed={index === walk.index}
                      onClick={() => w.map({ ...walk, index })}
                    >
                      <img alt="" loading="lazy" src={walkStill({ ...walk, index })} />
                      {w.journal.seen(site, index) && <i />}
                    </button>
                  ))}
                </div>
                <p className="walk-note">{active.note}</p>
                <div className="walk-light" aria-label="漫游时光">
                  {(Object.keys(lights) as Walk['light'][]).map((light) => {
                    const Icon = lights[light]
                    return (
                      <button
                        key={light}
                        onClick={() => w.map({ ...walk, light })}
                        aria-pressed={light === walk.light}
                      >
                        <Icon size={15} />
                        {periods[light]}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="walk-enter">
              <button className="primary" onClick={() => location.assign(walkUrl(walk))}>
                <Footprints size={17} />
                进入漫游
                <ArrowUpRight size={16} />
              </button>
              <button className="secondary" onClick={() => w.add({ walk })}>
                <Plus size={16} />
                加入旅程
              </button>
            </div>
          </>
        ) : section === 'index' ? (
          <>
            <div className="index-controls">
              <label>
                <Search size={16} />
                <input
                  aria-label="搜索玉溪"
                  placeholder="搜索景区、区县或沿途风景"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing && filtered.length)
                      pick(filtered[0])
                  }}
                />
                {q && (
                  <button aria-label="清空搜索" onClick={() => search('')}>
                    <X size={15} />
                  </button>
                )}
              </label>
              <select aria-label="筛选区县" value={filter} onChange={(e) => browse(e.target.value)}>
                {['全域', ...districtNames].map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>
            <div className="region-list" key={filter + '-' + q}>
              {filtered.map((r) => {
                const d = siteOf(r)
                const next = q ? r : siteTarget(r.site)
                return (
                  <button key={d.id + r.index} className="region-row" onClick={() => pick(next)}>
                    <img alt="" loading="lazy" src={walkStill(next)} />
                    <span>
                      <b>{d.name}</b>
                      <small>
                        {d.district} · {q ? d.spots[r.index].title : d.area}
                      </small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                )
              })}
              {!filtered.length && (
                <div className="empty">
                  <p>没有找到相关景点</p>
                  <button className="text-link" onClick={() => browse()}>
                    查看全域
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="region-list">
            {routes.map((r, i) => (
              <div key={r.name} className="region-route" ref={i === trail ? selected : null}>
                <button className="region-row" aria-expanded={i === trail} onClick={() => trails(i)}>
                  <img src={walkStill(walkAt(r.stops[0]))} alt="" />
                  <span>
                    <b>{r.name}</b>
                    <small>
                      {r.stops.length} 站 · {routeSites(i).reduce((n, d) => n + d.spots.length, 0)} 景
                    </small>
                  </span>
                  <ChevronDown size={16} />
                </button>
                {i === trail && (
                  <div className="route-body">
                    <p>{r.message}</p>
                    <div>
                      {routeSites(i).map((d, j) => (
                        <button key={d.id} onClick={() => pick(siteTarget(d.id))}>
                          {j + 1} {d.name}
                        </button>
                      ))}
                    </div>
                    <button className="secondary" onClick={addTrail}>
                      <Plus size={15} />
                      整线加入旅程
                    </button>
                    <button
                      className="primary"
                      onClick={() => location.assign('./yuxi/?route=' + i + '#' + r.stops[0])}
                    >
                      整线漫游
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </aside>
      <nav className="region-controls" aria-label="地形操作">
        <button className="glass" aria-label="朝北" title="朝北" onClick={() => engine.current?.north()}>
          <Navigation2 size={21} className="north-arrow" />
        </button>
        <div className="glass">
          <button title="缩放至全域" aria-label="缩放至全域" onClick={() => browse()}>
            <Expand size={17} />
          </button>
          <button title="定位当前地点" aria-label="定位当前地点" onClick={focusCurrent}>
            <LocateFixed size={18} />
          </button>
        </div>
        <div className="glass">
          <button aria-label="放大" onClick={() => engine.current?.zoom(0.69)}>
            <Plus size={19} />
          </button>
          <button aria-label="缩小" onClick={() => engine.current?.zoom(1.45)}>
            <Minus size={19} />
          </button>
        </div>
        <div className="glass" hidden={!engine.current?.gpu}>
          <button aria-label="旋转地图" disabled={flat} onClick={() => engine.current?.rotate(0.49)}>
            <RotateCw size={17} />
          </button>
          <button
            aria-label={flat ? '切换三维地形' : '切换平面地图'}
            onClick={() => {
              engine.current?.toggle(!flat)
              setFlat(!flat)
            }}
          >
            {flat ? '3D' : '2D'}
          </button>
        </div>
      </nav>
      <div aria-hidden="true" className="region-scale" />
      <div className="region-about">
        {info && (
          <div className="glass">
            <b>
              云南玉溪 · {districts.length} 县市区 · {points} 景
            </b>
            <p>
              卫星影像取自 2025 年 11 月的 Copernicus Sentinel‑2。高程来自 Mapzen Terrain
              Tiles。三维视图垂直放大 3.65 倍。
            </p>
            <p>拖动平移，双指或滚轮缩放，右键拖动改变视角。图钉标示景区大致位置，连线仅表示游览顺序。</p>
          </div>
        )}
        <button aria-expanded={info} aria-label="地图信息" onClick={() => about(!info)}>
          <Info size={14} />
          <span>{route ? '游览顺序 · ' : ''}Copernicus Sentinel · Mapzen</span>
        </button>
      </div>
      {status === 'loading' && (
        <div className="region-message glass">
          <Layers size={16} />
          载入地形
        </div>
      )}
      {status === 'error' && (
        <div role="status" className="region-message glass">
          地形暂不可用{' '}
          <button className="text-link" onClick={() => repeat(retry + 1)}>
            重新加载
          </button>
        </div>
      )}
      {status === 'ready' && !engine.current?.gpu && <div className="flat-status">平面地图</div>}
    </main>
  )
}
