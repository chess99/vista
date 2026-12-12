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
  Route,
  Tent,
} from 'lucide-react'
import { terrain, type MapSettings, type Overlay } from '../engine/terrain'
import { BedDouble, MapPin, Navigation2 } from 'lucide-react'
import { useApp } from '../useJourney'
import {
  atDistance,
  campInfo,
  formatAlt,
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
  kind: 'base' | 'peak' | 'spot' | 'camp' | 'lake' | 'walker' | 'end' | 'water' | 'stay' | 'poi' | 'gap'
  active?: boolean
  click?: () => void
}
const symbols = {
  base: CableCar,
  peak: MountainSnow,
  spot: Camera,
  camp: Tent,
  lake: CircleDot,
  walker: Navigation2,
  stay: BedDouble,
  poi: MapPin,
  gap: Flag,
  end: Flag,
  water: Droplets,
}

function surfaceLine(
  points: number[][],
  project: Overlay['project'],
  progress: number | null,
  gaps?: { index: number }[],
) {
  const cuts = new Set(gaps?.map((g) => g.index))
  let outline = '',
    done = '',
    prev = '',
    drawing = false
  for (const [index, [x, z, alt, m]] of points.entries()) {
    if (cuts.has(index)) drawing = false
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
  const [software, setSoftware] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const line = useRef<SVGGElement>(null)
  const secondary = useRef<SVGGElement>(null)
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
  const { area } = a
  const swiss = area.id === 'lake'
  const shooting = panel === 'shoot' && area.id === 'meili'
  const tunnel = trip.trail === 'tunnel'
  const markers: Marker[] = []
  const position = (id: string) => pois[id] ?? spots[id as typeof trip.spot]
  const labels: Record<string, string> = {
    waterfall: '冰川瀑布',
    bluemlisalp: '布吕姆利萨尔普峰',
    dolden: '多尔登峰',
    peacock: '孔雀山',
    saddle: '孔雀山垭口',
    pondLookout: '倒影观景点',
    kawa: '卡瓦格博',
    kangrinpoche: '冈仁波齐峰',
    passDolma: '卓玛拉山口',
    mingyong: '明永冰川',
    iceLake: '冰湖观景区',
  }
  function pin(id: string, kind: Marker['kind'], label: string, active = false, click?: () => void) {
    const p = position(id)
    if (!p) return
    if (markers.some((m) => m.id === id)) return
    markers.push({
      id,
      p,
      kind,
      label,
      active,
      click: click ?? (() => mapRef.current?.locate(p.x, p.z, area.terrain.span * 0.18)),
    })
  }
  if (a.mapFocus) {
    const id = a.mapFocus
    pin(
      id,
      id === 'waterfall' ? 'water' : id === 'iceLake' || id === 'mingyong' ? 'spot' : 'peak',
      labels[id] ?? area.label,
      true,
    )
  }
  if (walk !== null && a.mapRoute && panel === 'trails') {
    const p = atDistance(trip.trail, track.length * walk)
    markers.push({
      id: 'walk',
      kind: 'walker',
      p,
      label: km(p.m) + (tunnel ? '' : ' · ' + formatAlt(Math.round(p.alt))),
      active: true,
      click: () => a.setWalking(!a.walking),
    })
  }
  if (a.mapCamps && panel === 'camps') {
    for (const id of area.stays) {
      pin(
        id,
        swiss ? 'camp' : 'stay',
        campInfo[id].name,
        trip.camp === id || !!trip.nights?.includes(id),
        () => {
          if (swiss) a.update({ camp: id })
          else a.toggleNight(id)
          mapRef.current?.locate(pois[id].x, pois[id].z, swiss ? 1680 : area.terrain.span * 0.23)
        },
      )
    }
    if (swiss) {
      pin('station', 'base', '缆车上站')
      pin('lower', 'base', '缆车下站')
    }
  } else {
    if (!swiss) {
      if (area.peak)
        pin(area.peak, 'peak', area.label, false, () => {
          if (area.id === 'meili') a.showPanel('shoot')
          else mapRef.current?.locate(pois[area.subject].x, pois[area.subject].z, 8500)
        })
      if (area.id === 'kongque') {
        pin('saddle', 'poi', '孔雀山垭口', false, () => a.selectSpot('passView'))
        pin('peacock', 'peak', '孔雀山')
        pin('pondLookout', 'spot', '倒影观景点', false, () => a.selectSpot('tarn'))
        if (panel === 'trails' || tunnel) {
          pin('tunnelWest', 'base', '隧道西口')
          pin('tunnelEast', 'base', '隧道东口')
        }
      }
      if (area.id === 'kailash') {
        if (trip.trail === 'kora' || trip.trail === 'northern' || !panel)
          pin('passDolma', 'poi', '卓玛拉山口', false, () => a.selectSpot('dolma'))
        pin('darchen', 'poi', '塔钦一带', false, () => a.showPanel('camps'))
        pin('dirapuk', 'poi', '止热寺', false, () => a.selectSpot('northFace'))
        pin('zutrulpuk', 'poi', '尊追普寺一带', false, () => a.showPanel('camps'))
      }
      if (track.gaps?.length && panel === 'trails' && a.mapRoute) {
        for (const g of track.gaps) {
          const p = atDistance(trip.trail, g.at)
          markers.unshift({
            id: 'gap-' + g.index,
            label: '缺口 ' + g.span + ' m',
            kind: 'gap',
            p,
            active: true,
            click: () => mapRef.current?.locate(p.x, p.z, 1350),
          })
        }
      }
      if (area.id === 'meili' && panel === 'trails') {
        if (trip.trail === 'binghu') {
          pin('upperVillage', 'base', '雨崩上村', false, () => a.selectSpot('yubeng'))
          pin('iceLake', 'spot', '冰湖观景区', false, () => a.selectSpot('iceLake'))
          pin('meadow', 'poi', '笑农牧场')
        } else {
          pin('lowerVillage', 'base', '雨崩下村')
          pin('waterfallEnd', 'end', '神瀑线终点')
        }
      }
    } else if (a.mapRoute || panel === 'trails') {
      pin('station', 'base', '缆车上站', false, () => a.showPanel('trails'))
    }
    if (a.mapSpots && area.id !== 'kongque')
      for (const key of [trip.spot, ...area.spots.filter((k) => k !== trip.spot)]) {
        pin(key, 'spot', sceneInfo[key].name, key === trip.spot, () => a.selectSpot(key))
      }
    if (swiss) {
      if (a.mapRoute && panel === 'trails' && !a.mapSpots) pin('shore', 'end', '西岸码头')
      pin('lake', 'lake', '厄希嫩湖', false, () => a.go('scenic'))
      pin('dolden', 'peak', '多尔登峰')
      pin('bluemlisalp', 'peak', '布吕姆利萨尔普峰')
    }
    if (panel === null && a.mapCamps)
      for (const key of area.stays) {
        if (swiss || trip.nights?.includes(key))
          pin(key, swiss ? 'camp' : 'stay', campInfo[key].name, key === trip.camp, () =>
            a.showPanel('camps'),
          )
      }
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
    const drawLayer = (g: SVGGElement | null, outline: string, done = '') => {
      if (!g) return
      for (const p of g.children) p.setAttribute('d', p.classList.contains('completed') ? done : outline)
    }
    const segment = (from: Place, to: Place) =>
      'M' + project(from).join(',') + 'L' + project(to).join(',')
    drawLayer(secondary.current, '')
    if (shooting) drawLayer(line.current, segment(spots[trip.spot], pois.kawa))
    else if (panel === 'camps') {
      drawLayer(line.current, swiss ? segment(pois.lower, pois.station) : '')
    } else if (a.mapRoute) {
      const { outline, done } = surfaceLine(
        track.points,
        project,
        walk === null || panel !== 'trails' ? null : walk * track.length,
        track.gaps,
      )
      drawLayer(line.current, outline, done)
      if (area.activity === 'road') {
        const other = trails[tunnel ? 'oldRoad' : 'tunnel']
        drawLayer(secondary.current, surfaceLine(other.points, project, null).outline)
      }
      if (area.activity === 'kora' && trip.trail !== 'kora') {
        drawLayer(
          secondary.current,
          surfaceLine(trails.kora.points, project, null, trails.kora.gaps).outline,
        )
      }
    } else drawLayer(line.current, '')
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
    canvas.current?.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        setSoftware(true)
      },
      { signal: controller.signal },
    )
    terrain(
      canvas.current!,
      latest.current,
      (o) => paint.current(o),
      controller.signal,
      () => onMotion.current(),
      software,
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
          if (!software) setSoftware(true)
          else {
            console.error(err)
            setStatus('failed')
          }
        }
      })
    return () => {
      controller.abort()
      mapRef.current = null
    }
  }, [mapRef, reload, software])
  useEffect(() => {
    if (a.mapFocus && (status === '3d' || status === 'fallback')) {
      const p = position(a.mapFocus)
      if (p) mapRef.current?.locate(p.x, p.z, a.area.terrain.span * 0.21)
    }
  }, [status, a.mapFocus, mapRef])
  useEffect(() => {
    engine.current?.set(settings)
  }, [settings, a.mapRoute, a.mapSpots, a.mapCamps, trip.camp, trip.nights, a.mapFocus])
  return (
    <div className="world">
      <canvas
        key={String(software) + reload}
        ref={canvas}
        aria-label={area.title + '三维地形，可拖动旋转，按住 Shift 拖动平移'}
      />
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
          (panel === 'camps' || shooting ? ' cable-line' : '') +
          (swiss && track.preview ? ' preview-route' : '') +
          (tunnel ? ' tunnel-line' : '')
        }
        aria-hidden="true"
      >
        <g
          ref={secondary}
          className={'secondary-line' + (trip.trail === 'oldRoad' ? ' underground' : '')}
        >
          <path className="shadow-line" />
          <path className="comparison-line" />
        </g>
        <g ref={line}>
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
        {swiss ? (
          <External href={links.topo}>©swisstopo</External>
        ) : (
          <External href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM">
            Copernicus DEM · Sentinel-2
          </External>
        )}
        <External href={links.osm}>© OpenStreetMap</External>
      </div>
      {!panel && (
        <>
          <button className="map-summary glass" onClick={() => a.showPanel('trails')}>
            <Route size={17} />
            {trailInfo[trip.trail].name}
            <span>
              {trip.trail === 'kora' ? '已记录 ' : ''}
              {km(track.length)}
            </span>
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
