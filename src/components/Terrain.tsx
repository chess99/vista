import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  CableCar,
  Camera,
  CircleDot,
  Droplets,
  Flag,
  LoaderCircle,
  MountainSnow,
  Play,
  Route,
  Tent,
} from 'lucide-react'
import { terrain, type MapSettings, type Overlay } from '../engine/terrain'
import { useApp } from '../useJourney'
import {
  atDistance,
  campInfo,
  keys,
  km,
  links,
  pois,
  sceneInfo,
  spots,
  trailInfo,
  trails,
  type Place,
} from '../data/place'
import { External } from './Interface'

interface Marker {
  id: string
  p: Place
  label: string
  kind: 'base' | 'peak' | 'spot' | 'camp' | 'lake' | 'walker' | 'end' | 'water'
  active?: boolean
  click?: () => void
}
const symbols = {
  base: CableCar,
  peak: MountainSnow,
  spot: Camera,
  camp: Tent,
  lake: CircleDot,
  walker: Play,
  end: Flag,
  water: Droplets,
}

function surfaceLine(points: number[][], project: Overlay['project'], progress: number | null) {
  let outline = '',
    done = '',
    prev = '',
    drawing = false
  for (const [x, z, alt, m] of points) {
    const [px, py] = project({ x, z, alt, lat: 0, lon: 0 })
    if (px === -5000 && py === -5000) {
      drawing = false
      prev = ''
      continue
    }
    const xy = Math.round(px * 10) / 10 + ',' + Math.round(py * 10) / 10
    if (prev === xy) continue
    outline += (drawing ? 'L' : 'M') + xy
    if (progress !== null && m <= progress) done += (drawing ? 'L' : 'M') + xy
    prev = xy
    drawing = true
  }
  return { outline, done }
}

export default function Terrain() {
  const a = useApp()
  const { mapRef, trip, panel, mobile, visual, follow, walk, flat } = a
  const [status, setStatus] = useState<'loading' | '3d' | 'fallback' | 'failed'>('loading')
  const [reload, setReload] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const line = useRef<SVGGElement>(null)
  const holder = useRef<HTMLDivElement>(null)
  const scale = useRef<HTMLDivElement>(null)
  const engine = useRef<Awaited<ReturnType<typeof terrain>>>(undefined)
  const onRotate = useRef(a.setMapHeading)
  const onMotion = useRef(() => {})
  onMotion.current = () => {
    a.clearOverlays()
    a.setFollow(false)
  }
  const settings: MapSettings = useMemo(
    () => ({ panel, trail: trip.trail, spot: trip.spot, mobile, visual, flat, walk, follow }),
    [panel, trip.trail, trip.spot, mobile, visual, flat, walk, follow],
  )
  const latest = useRef(settings)
  latest.current = settings
  const track = trails[trip.trail]
  const markers: Marker[] = []
  if (a.mapFocus) {
    const id = a.mapFocus
    const info = { waterfall: '冰川瀑布', bluemlisalp: '布吕姆利萨尔普峰', dolden: '多尔登峰' }
    markers.push({
      id,
      kind: id === 'waterfall' ? 'water' : 'peak',
      label: info[id],
      p: pois[id],
      active: true,
      click: () => {
        mapRef.current?.locate(pois[id].x, pois[id].z, 1350)
      },
    })
  }
  if (walk !== null && a.mapRoute && panel !== 'camps') {
    const p = atDistance(trip.trail, track.length * walk)
    markers.push({ id: 'walk', kind: 'walker', p, label: km(p.m), active: true })
  }
  if (a.mapCamps)
    for (const id of keys(campInfo)) {
      markers.push({
        id,
        p: pois[id],
        kind: 'camp',
        label: campInfo[id].name,
        active: id === trip.camp,
        click: () => {
          a.showPanel('camps')
          a.update({ camp: id })
        },
      })
    }
  if (panel === 'trails' || panel === 'camps' || a.mapRoute) {
    markers.push({
      id: 'start',
      kind: 'base',
      p: pois.station,
      label: '缆车上站',
      click: () => a.showPanel('trails'),
    })
    if (panel === 'camps')
      markers.push({
        id: 'lower',
        kind: 'base',
        p: pois.lower,
        label: '缆车下站',
        click: () => mapRef.current?.locate(pois.lower.x, pois.lower.z, 880),
      })
  }
  if (panel !== 'camps') {
    if (a.mapSpots)
      for (const id of [trip.spot, ...keys(spots).filter((k) => k !== trip.spot)]) {
        markers.push({
          id,
          p: spots[id],
          kind: 'spot',
          label: sceneInfo[id].name,
          active: id === trip.spot,
          click: () => a.selectSpot(id),
        })
      }
    if (a.mapRoute && panel === 'trails' && !a.mapSpots)
      markers.push({ id: 'end', kind: 'end', p: spots.shore, label: '西岸码头' })
    markers.push({
      id: 'lake',
      p: pois.lake,
      kind: 'lake',
      label: '厄希嫩湖',
      click: () => a.go('scenic'),
    })
    if (a.mapFocus !== 'dolden')
      markers.push({
        id: 'dolden',
        p: pois.dolden,
        kind: 'peak',
        label: '多尔登峰',
        click: () => mapRef.current?.locate(pois.dolden.x, pois.dolden.z, 2500),
      })
    if (a.mapFocus !== 'bluemlisalp')
      markers.push({
        id: 'bluemlisalp',
        p: pois.bluemlisalp,
        kind: 'peak',
        label: '布吕姆利萨尔普峰',
        click: () => mapRef.current?.locate(pois.bluemlisalp.x, pois.bluemlisalp.z, 2500),
      })
  }
  const paint = useRef<(o: Overlay) => void>(() => {})
  paint.current = ({ project, angle, pixels, width, height }) => {
    if (!holder.current || !line.current) return
    onRotate.current(Math.round(angle))
    if (scale.current) {
      const meters = [25, 50, 100, 200, 500, 1000, 2000].find((m) => m * pixels >= 46) ?? 2000
      scale.current.style.width = (meters * pixels).toFixed(2) + 'px'
      scale.current.textContent = meters >= 1000 ? meters / 1000 + ' km' : meters + ' m'
    }
    if (panel !== 'camps' && a.mapRoute) {
      const { outline, done } = surfaceLine(
        track.points,
        project,
        walk === null ? null : walk * track.length,
      )
      for (const p of line.current.children)
        p.setAttribute('d', p.classList.contains('completed') ? done : outline)
    } else if (panel === 'camps') {
      const from = project(pois.lower),
        to = project(pois.station)
      for (const p of line.current.children)
        p.setAttribute(
          'd',
          p.classList.contains('completed') ? '' : 'M' + from.join(',') + 'L' + to.join(','),
        )
    }
    const occupied: number[][] = []
    for (const [i, pin] of markers.entries()) {
      const el = holder.current.children[i] as HTMLElement
      if (!el) continue
      const [x, y] = project(pin.p)
      let hide =
        x < 19 || x > width - 22 || y < (mobile ? 130 : 125) || y > height - (mobile ? 155 : 112)
      const compact =
        (mobile && pin.kind !== 'camp') ||
        occupied.some(([u, v]) => Math.abs(u - x) < 126 && Math.abs(v - y) < 54)
      if (occupied.some(([u, v]) => Math.abs(u - x) < (mobile ? 36 : 44) && Math.abs(v - y) < 40))
        hide = true
      if (!hide) occupied.push([x, y])
      el.hidden = hide
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      el.classList.toggle('compact', compact && !pin.active)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    terrain(
      canvas.current!,
      latest.current,
      (o) => paint.current(o),
      controller.signal,
      () => onMotion.current(),
    )
      .then((t) => {
        if (controller.signal.aborted || !t) return
        engine.current = t
        mapRef.current = t.commands
        t.set(latest.current)
        a.setMapFallback(!t.webgl)
        setStatus(t.webgl ? '3d' : 'fallback')
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.error(err)
          setStatus('failed')
        }
      })
    return () => {
      controller.abort()
      mapRef.current = null
    }
  }, [mapRef, reload])
  useEffect(() => {
    if (a.mapFocus && (status === '3d' || status === 'fallback')) {
      const p = pois[a.mapFocus]
      mapRef.current?.locate(p.x, p.z, a.mapFocus === 'waterfall' ? 1980 : 2640)
    }
  }, [status, a.mapFocus, mapRef])
  useEffect(() => {
    engine.current?.set(settings)
  }, [settings, a.mapRoute, a.mapSpots, a.mapCamps, trip.camp, a.mapFocus])
  return (
    <div className="world">
      <canvas ref={canvas} aria-label="厄希嫩湖三维地形，可拖动旋转，按住 Shift 拖动平移" />
      {status === 'loading' && (
        <div className="loading-map">
          <LoaderCircle className="spin" size={19} />
          载入地形
        </div>
      )}
      {status === 'failed' && (
        <button className="reload" onClick={() => setReload((r) => r + 1)}>
          地形载入失败，点击重试
        </button>
      )}
      <svg
        className={
          'route-overlay' +
          (panel === 'camps' ? ' cable-line' : '') +
          (track.preview ? ' preview-route' : '')
        }
        aria-hidden="true"
      >
        <g ref={line} style={{ display: a.mapRoute || panel === 'camps' ? 'block' : 'none' }}>
          <path className="shadow-line" />
          <path className="trail-line" />
          <path className="completed" />
        </g>
      </svg>
      <div className="terrain-markers" ref={holder}>
        {markers.map((pin) => {
          const Icon = symbols[pin.kind]
          return (
            <div
              className={'map-pin ' + pin.kind + (pin.active ? ' active' : '')}
              key={pin.id}
              style={{ visibility: status === 'loading' ? 'hidden' : 'visible' }}
            >
              <button aria-label={pin.label} onClick={pin.click} title={pin.label}>
                <i>
                  <Icon size={15} />
                </i>
                <span>{pin.label}</span>
              </button>
            </div>
          )
        })}
      </div>
      <div className="credits">
        <div className="map-scale" ref={scale} />
        <External href={links.topo}>©swisstopo</External>
        <External href={links.osm}>© OpenStreetMap</External>
      </div>
      {!panel && (
        <>
          <button className="map-summary glass" onClick={() => a.showPanel('trails')}>
            <Route size={17} />
            {trailInfo[trip.trail].name}
            <span>{km(track.length)}</span>
            <ArrowUpRight size={14} />
          </button>
          <div className="map-help">
            {status === 'fallback'
              ? '二维地形图 · 拖动平移'
              : a.flat
                ? '拖动平移 · 滚轮缩放'
                : mobile
                  ? '拖动旋转 · 双指缩放'
                  : '拖动旋转 · 右键平移 · 滚轮缩放'}
          </div>
        </>
      )}
    </div>
  )
}
