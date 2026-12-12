import { useEffect, useState, type ReactNode } from 'react'
import {
  Aperture,
  ArrowUpRight,
  AudioLines,
  Bookmark,
  Camera,
  Check,
  ChevronRight,
  ChevronDown,
  BedDouble,
  Heart,
  CarFront,
  Focus,
  Compass,
  Eye,
  EyeOff,
  ExternalLink,
  Globe2,
  Info,
  Layers3,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Maximize,
  Minimize,
  Minus,
  MountainSnow,
  Plus,
  Route,
  Tent,
  VolumeX,
  X,
} from 'lucide-react'
import { useApp, type Panel } from '../useJourney'
import {
  coord,
  formatAlt,
  pois,
  sceneInfo,
  spots,
  trails,
  type SpotId,
  type TrailId,
  aerialUrl,
} from '../data/place'
import { bound } from '../sun'

export function Brand() {
  const { go } = useApp()
  return (
    <button className="brand" onClick={() => go('scenic')} aria-label="远境 · 回到漫游">
      <svg viewBox="0 0 62 42" fill="none" aria-hidden="true">
        <circle cx="45.6" cy="9.4" r="5.35" fill="#FFD192" />
        <path
          d="M2 35 22 5.5 34.8 24.6 41.4 15.4 59 38H48.7L41.2 27.6 34.8 36.4 21.9 17.4 9.1 35H2Z"
          fill="currentColor"
        />
        <path d="M15.8 35 22 25.7 28.5 35Z" fill="currentColor" />
      </svg>
      <span>远境</span>
      <em>VISTA</em>
    </button>
  )
}

export function IconButton({
  label,
  children,
  active = false,
  className = '',
  ...props
}: {
  label: string
  children: ReactNode
  active?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      title={label}
      className={'icon-button ' + className + (active ? ' is-active' : '')}
    >
      {children}
    </button>
  )
}
export function Header() {
  const a = useApp()
  const road = a.area.activity === 'road'
  const nav: Array<{ key: Panel; label: string; icon: typeof Compass }> = [
    { key: null, label: '自由漫游', icon: Compass },
    {
      key: 'trails',
      label: road ? '公路漫游' : a.area.activity === 'kora' ? '转山外环' : '徒步路线',
      icon: road ? CarFront : Route,
    },
    {
      key: a.area.id === 'lake' || a.area.id === 'kailash' ? 'camps' : 'shoot',
      label:
        a.area.id === 'lake'
          ? '露营地'
          : a.area.id === 'kailash'
            ? '过夜地'
            : road
              ? '山口地形'
              : '追光计划',
      icon: a.area.id === 'lake' ? Tent : a.area.id === 'kailash' ? BedDouble : Focus,
    },
    { key: 'spots', label: '摄影机位', icon: Aperture },
  ]
  function open(id: Panel) {
    if (!id) a.go('scenic')
    else a.showPanel(a.panel === id ? null : id)
  }
  return (
    <header className="topbar">
      <div className="world-brand">
        <Brand />
        <button
          className="open-atlas"
          aria-label="切换目的地"
          title="目的地地图集"
          onClick={a.world.open}
        >
          <Globe2 size={16} />
          <span>{a.area.marker}</span>
          <ChevronDown size={14} />
        </button>
      </div>
      <nav className="tabs glass" aria-label="探索方式">
        {nav.map(({ key, label, icon: Icon }) => {
          const active = key === null ? a.mode === 'scenic' && a.panel !== 'spots' : a.panel === key
          return (
            <button
              key={label}
              className={active ? 'selected' : ''}
              aria-pressed={active}
              onClick={() => open(key)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>
      <div className="actions">
        <IconButton
          className="glass sound"
          label={a.audio ? '关闭环境音' : '开启环境音'}
          active={a.audio}
          aria-pressed={a.audio}
          onClick={() => void a.toggleSound()}
        >
          {a.audio ? <AudioLines /> : <VolumeX />}
        </IconButton>
        <IconButton
          className="glass fullscreen"
          label={a.full ? '退出全屏' : '全屏'}
          onClick={() => void a.toggleFull()}
        >
          {a.full ? <Minimize /> : <Maximize />}
        </IconButton>
        <button
          className={'plan-link glass' + (a.panel === 'plans' ? ' is-active' : '')}
          onClick={() => open('plans')}
          aria-label="我的行程"
        >
          <Bookmark size={17} fill={a.plans.length ? 'currentColor' : 'none'} />
          <span>我的行程</span>
        </button>
      </div>
    </header>
  )
}
export function Swiss() {
  return <i className="swiss" aria-label="瑞士" />
}
export function PlaceTitle() {
  const { trip, area, world, showPanel } = useApp()
  const poi = pois[area.subject]
  const liked = world.library.hearts.includes(area.id)
  return (
    <section className="place-title">
      <button onClick={() => showPanel('info')} className="kicker" aria-label={'了解' + area.title}>
        {area.id === 'lake' ? <Swiss /> : <MapPin size={14} />}
        {area.region}
        <Info size={14} />
      </button>
      <div className="names">
        <h1>{area.title}</h1>
        <i>{area.local}</i>
      </div>
      <div className="facts">
        <span>
          <MountainSnow />
          {formatAlt(poi.alt)}
        </span>
        <i />
        <span>
          <MapPin />
          {coord(poi)}
        </span>
        <button
          className="spot-heart"
          aria-label={liked ? '取消想去' : '想去'}
          aria-pressed={liked}
          onClick={() => world.favorite(area.id)}
        >
          <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      {trip.spot !== 'ridge' && (
        <button className="current-spot" onClick={() => showPanel('spots')}>
          <Camera size={15} />
          {sceneInfo[trip.spot].name}
          {area.id === 'kongque' && <small>模拟景观</small>}
          <ChevronRight size={15} />
        </button>
      )}
    </section>
  )
}
function CompassRose({ angle }: { angle: number }) {
  return (
    <svg viewBox="0 0 48 48" className="compass-rose" aria-hidden="true">
      <g transform={'rotate(' + angle + ' 24 24)'}>
        <circle
          cx="24"
          cy="24"
          r="20.8"
          stroke="currentColor"
          fill="none"
          strokeWidth="1"
          strokeDasharray=".8 4.65"
          opacity=".38"
        />
        <text
          x="24"
          y="12.3"
          transform={'rotate(' + -angle + ' 24 9)'}
          textAnchor="middle"
          fill="currentColor"
          fontSize="8.5"
          fontWeight="700"
        >
          N
        </text>
        <path d="M24 14.8 29.25 29.2 24 26.5 18.75 29.2Z" fill="#ffcb87" />
        <path d="M24 36.4 18.75 29.2 24 26.5 29.25 29.2Z" fill="#fff" opacity=".87" />
      </g>
    </svg>
  )
}
export function Tools() {
  const a = useApp(),
    map = a.mode === 'terrain'
  return (
    <div className="tools">
      <IconButton
        className="glass compass"
        label={map ? '地图朝北' : '重置视角'}
        title={map ? '地图朝北' : '朝向 ' + Math.round(a.bearing) + '° · 重置视角'}
        onClick={() => (map ? a.mapRef.current?.north() : a.resetView())}
      >
        <CompassRose angle={map ? -a.mapHeading : -a.bearing} />
      </IconButton>
      <div className="glass zoom-set">
        <IconButton label="放大" disabled={!map && a.frame.zoom >= 3.99} onClick={() => a.zoom(1.3)}>
          <Plus />
        </IconButton>
        <i />
        <IconButton
          label="缩小"
          disabled={!map && a.frame.zoom <= 1.001}
          onClick={() => a.zoom(1 / 1.3)}
        >
          <Minus />
        </IconButton>
      </div>
      {map ? (
        <>
          <IconButton className="glass" label="地图复位" onClick={a.resetView}>
            <LocateFixed />
          </IconButton>
          <div className="layer-tool">
            <IconButton
              className="glass"
              label="地图图层"
              onClick={() => a.togglePopup('layers')}
              active={a.popup === 'layers'}
            >
              <Layers3 />
            </IconButton>
            {a.popup === 'layers' && (
              <div className="layer-menu pop glass" data-pop>
                {(
                  [
                    [
                      a.area.activity === 'road'
                        ? '公路线形'
                        : a.area.activity === 'kora'
                          ? '转山外环'
                          : '徒步路线',
                      a.mapRoute,
                      a.setMapRoute,
                    ],
                    ['摄影机位', a.mapSpots, a.setMapSpots],
                    [a.area.id === 'lake' ? '露营地' : '住宿区域', a.mapCamps, a.setMapCamps],
                  ] as const
                )
                  .filter((_, i) => i !== 2 || a.area.stays.length > 0)
                  .map(([name, v, fn]) => (
                    <button className="line-choice" key={name} aria-pressed={v} onClick={() => fn(!v)}>
                      {name}
                      {v && <Check size={16} />}
                    </button>
                  ))}
              </div>
            )}
          </div>
          {!a.mapFallback && (
            <button
              className="glass tilt"
              aria-label={a.flat ? '切换三维地形' : '切换俯视地图'}
              onClick={() => {
                a.mapRef.current?.tilt(!a.flat)
                a.setFlat(!a.flat)
              }}
            >
              {a.flat ? '3D' : '2D'}
            </button>
          )}
        </>
      ) : (
        <IconButton
          className="glass"
          label={a.labels ? '隐藏标记' : '显示标记'}
          aria-pressed={a.labels}
          onClick={() => {
            a.setLandmark(null)
            a.setLabels(!a.labels)
          }}
        >
          {a.labels ? <Eye /> : <EyeOff />}
        </IconButton>
      )}
    </div>
  )
}
export function trackPath(id: TrailId) {
  const line = trails[id]
  const breaks = new Set(line.gaps?.map((g) => g.index) ?? [])
  return line.points.map(([x, z], i) => (!i || breaks.has(i) ? 'M' : 'L') + x + ',' + z).join('')
}
export function Relief() {
  const { trip, bearing, area } = useApp()
  const spot = spots[trip.spot],
    line = trails[trip.trail].points
  const [x, z, w, h] = area.terrain.relief
  const vb =
    area.id === 'lake'
      ? [-1610, -2200, 3940, 2660]
      : area.id === 'kongque'
        ? [-4060, -2940, 8000, 5840]
        : [x, z, w, h]
  const path = trackPath(trip.trail)
  const size = vb[2] / 3940
  return (
    <svg className="relief" viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <image x={x} y={z} width={w} height={h} href={aerialUrl(area.id, 'relief.webp')} />
      <g
        strokeLinejoin="round"
        fill="none"
        strokeDasharray={trip.trail === 'tunnel' ? '5 4' : undefined}
      >
        <path d={path} strokeWidth="4" stroke="#20251dba" vectorEffect="non-scaling-stroke" />
        <path
          d={path}
          strokeWidth="2"
          stroke={trip.trail === 'tunnel' ? '#baedff' : '#ffcb71'}
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <circle
        cx={line[0][0]}
        cy={line[0][1]}
        r={50 * size}
        stroke="#fff8e6"
        strokeWidth={25 * size}
        fill="#273b33"
      />
      <g
        transform={
          'translate(' + spot.x + ' ' + spot.z + ') rotate(' + bearing + ') scale(' + size + ')'
        }
      >
        <path d="M0 0 -320 -622Q0 -780 320 -622Z" fill="#ffdc85" opacity=".45" />
        <circle r="169" fill="#fff7e0" opacity=".26" />
        <circle r="90" fill="#fff" stroke="#293833" strokeWidth="19" />
        <path d="M0 -58 43 41 0 22 -43 41Z" fill="#253931" />
      </g>
      {trip.camp && (
        <circle
          cx={pois[trip.camp].x}
          cy={pois[trip.camp].z}
          r={72 * size}
          stroke="white"
          strokeWidth={25 * size}
          fill="#ffb95e"
        />
      )}
    </svg>
  )
}
export function MiniMap() {
  const a = useApp()
  return (
    <button className="minimap glass" onClick={() => a.go('terrain')} aria-label="打开三维地形图">
      <Relief />
      <span className="mini-title">
        <MapIcon size={14} />
        地形地图
      </span>
      <span className="mini-expand">
        <ArrowUpRight size={17} />
      </span>
      <span className="mini-north">N</span>
    </button>
  )
}

export function SheetHeading({
  label,
  icon,
  extra,
  onClose,
}: {
  label: string
  icon?: ReactNode
  extra?: ReactNode
  onClose?: () => void
}) {
  const a = useApp()
  return (
    <div className="sheet-heading">
      <h2>
        {icon}
        {label}
      </h2>
      {extra}
      <IconButton className="close" label="关闭面板" onClick={onClose ?? (() => a.showPanel(null))}>
        <X size={18} />
      </IconButton>
    </div>
  )
}
export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="external" target="_blank" rel="noreferrer" href={href}>
      {children}
      <ExternalLink size={13} />
    </a>
  )
}

interface Pin {
  x: number
  y: number
  title: string
  kind: 'peak' | 'camera' | 'water' | 'hut'
  target?: SpotId
  poi?: string
  panel?: Panel
  sub: string
  text?: string
}
const dolden = {
  title: '多尔登峰',
  kind: 'peak',
  sub: '3,638 m',
  text: 'Doldenhorn · 厄希嫩湖南侧的雪峰，冰川从北坡延伸向湖谷。傍晚侧光下，雪线和岩壁的明暗层次尤为清晰。',
} as const
const bluemlisalp = {
  title: '布吕姆利萨尔普峰',
  kind: 'peak',
  sub: '3,661 m',
  text: 'Blüemlisalphorn · 伯尔尼阿尔卑斯山的冰雪主峰，位于湖的东南侧。',
} as const
const pier = { title: '西岸码头', kind: 'camera', target: 'shore', sub: '1,580 m' } as const
const lodge = { title: '拉格尔观景台', kind: 'camera', target: 'lager', sub: '1,651 m' } as const
const cas = {
  title: '冰川瀑布',
  kind: 'water',
  sub: '东岸岩壁',
  text: '融雪汇入高山溪流，从石灰岩壁跌入湖中。丰水期通常在初夏，水量随当季融雪和降水变化。',
} as const
const kawa = {
  kind: 'peak',
  poi: 'kawa',
  title: '卡瓦格博',
  sub: '6,740 m',
  text: '梅里雪山主峰。可查看飞来寺与山顶的日照差，以及面向主峰的拍摄方位。',
  panel: 'shoot',
} as const
const sacred = {
  kind: 'peak',
  poi: 'kangrinpoche',
  title: '冈仁波齐峰',
  sub: '6,638 m',
  text: '外转线环绕山体，峰顶仅作为景物标记。',
} as const
const pins: Record<SpotId, Pin[]> = {
  feilai: [
    { ...kawa, x: 0.518, y: 0.433 },
    { kind: 'camera', title: '主峰长焦', target: 'tele', x: 0.765, y: 0.53, sub: '105 mm 底图' },
  ],
  panoramic: [
    { ...kawa, x: 0.507, y: 0.39 },
    { kind: 'camera', title: '飞来寺晨光', target: 'feilai', x: 0.29, y: 0.49, sub: '日出' },
  ],
  tele: [{ ...kawa, x: 0.525, y: 0.258 }],
  yubeng: [{ kind: 'camera', title: '雨崩冰湖', target: 'iceLake', x: 0.53, y: 0.67, sub: '切换机位' }],
  iceLake: [
    {
      kind: 'water',
      title: '冰湖观景区',
      x: 0.56,
      y: 0.8,
      sub: '拍摄参考',
      poi: 'iceLake',
      text: '冰湖和周围积雪随季节变化，需确认步道开放情况。',
    },
  ],
  mingyong: [
    {
      kind: 'water',
      title: '明永冰川',
      x: 0.39,
      y: 0.56,
      sub: '历史影像',
      poi: 'mingyong',
      text: '影像记录于 2009 年，冰舌位置与当前冰川边界可能不同。',
    },
  ],
  passView: [
    {
      kind: 'hut',
      x: 0.625,
      y: 0.695,
      title: '垭口老路',
      sub: '公路漫游',
      text: '从三维地形中辨认连续回头弯和隧道的不同走向。画面中的道路经过艺术化处理。',
      panel: 'trails',
    },
  ],
  tarn: [
    {
      kind: 'peak',
      x: 0.57,
      y: 0.32,
      title: '孔雀山',
      sub: '山脊',
      text: '山顶和垭口是两个不同地点。',
      poi: 'peacock',
    },
  ],
  northFace: [{ ...sacred, x: 0.59, y: 0.3 }],
  plain: [{ ...sacred, x: 0.554, y: 0.28 }],
  westWall: [{ ...sacred, x: 0.397, y: 0.28 }],
  mani: [
    {
      kind: 'hut',
      x: 0.55,
      y: 0.62,
      title: '西侧山谷',
      sub: '外转',
      text: '经文石堆是藏地的信仰景观。请勿移动石块或干扰朝圣活动。',
      panel: 'trails',
    },
  ],
  dolma: [
    {
      kind: 'hut',
      x: 0.62,
      y: 0.5,
      title: '卓玛拉山口',
      sub: '外转北坡',
      poi: 'passDolma',
      text: '外转线的高点位于山口一带，请提前评估海拔适应情况。',
    },
  ],
  eastValley: [
    {
      kind: 'hut',
      x: 0.44,
      y: 0.63,
      title: '东谷',
      sub: '回程',
      text: '沿谷地向南回到塔钦一带。',
      panel: 'trails',
    },
  ],
  ridge: [
    { ...dolden, x: 0.554, y: 0.166 },
    { ...cas, x: 0.205, y: 0.52 },
    { ...pier, x: 0.828, y: 0.606 },
  ],
  shore: [
    { ...bluemlisalp, x: 0.55, y: 0.126 },
    { ...cas, x: 0.49, y: 0.59 },
  ],
  heuberg: [
    { ...dolden, x: 0.555, y: 0.29 },
    { ...lodge, x: 0.684, y: 0.698 },
  ],
  lager: [
    { ...bluemlisalp, x: 0.68, y: 0.11 },
    { ...cas, x: 0.602, y: 0.53 },
  ],
  reflection: [
    { ...bluemlisalp, x: 0.6, y: 0.126 },
    { ...cas, x: 0.47, y: 0.57 },
  ],
  ober: [
    { ...dolden, x: 0.124, y: 0.068 },
    { ...pier, x: 0.69, y: 0.64 },
    { ...lodge, x: 0.745, y: 0.59 },
  ],
}
export function Markers() {
  const a = useApp()
  const c = a.visual.crop
  return (
    <div className="markers">
      {pins[a.trip.spot].map((p, i) => {
        const left = ((p.x - c.left) / c.width) * a.size.width
        const top = ((p.y - c.top) / c.height) * a.size.height
        const low = p.kind !== 'peak'
        const open = a.landmark === p.title
        const mobile = a.mobile
        if (
          left < (mobile ? 30 : 85) ||
          left > a.size.width - (mobile ? 45 : 94) ||
          top < (mobile ? 96 : 108) ||
          top > a.size.height - (mobile ? 218 : 132)
        )
          return null
        const Icon =
          p.kind === 'peak'
            ? MountainSnow
            : p.kind === 'camera'
              ? Camera
              : p.kind === 'water'
                ? Globe2
                : MapPin
        return (
          <div
            className={'pin ' + p.kind + (open ? ' open' : '') + (i === 2 ? ' right-pin' : '')}
            key={p.title}
            style={{ left, top }}
          >
            <button
              className="pin-hit"
              aria-label={p.title}
              aria-expanded={open}
              onClick={() => {
                a.clearOverlays()
                if (!open) a.setLandmark(p.title)
              }}
            >
              <i className="pin-dot" />
              <i className="pin-stem" />
              {p.kind === 'peak' ? (
                <span
                  className="pin-caption"
                  style={mobile ? { marginLeft: bound(left, 82, a.size.width - 114) - left } : undefined}
                >
                  <Icon size={15} />
                  {p.title}
                  <small>{p.sub}</small>
                </span>
              ) : (
                <span className="pin-body">
                  <span className="pin-icon">
                    {p.kind === 'water' ? <MapPin size={17} /> : <Icon size={17} />}
                  </span>
                  <b>{p.title}</b>
                </span>
              )}
            </button>
            {open && (
              <div
                className="marker-info glass"
                data-pop
                style={{
                  left: bound(left - 127, 12, a.size.width - 266) - left,
                  top: bound(top + (low ? -222 : 82), 106, a.size.height - 300) - top,
                }}
              >
                <strong>
                  {p.title}
                  <small>{p.sub}</small>
                </strong>
                <IconButton label="关闭标记" onClick={a.clearOverlays}>
                  <X size={15} />
                </IconButton>
                <p>{p.text ?? (p.target && sceneInfo[p.target].hint)}</p>
                {p.target ? (
                  <button className="text-link" onClick={() => a.selectSpot(p.target!)}>
                    前往机位 <ArrowUpRight size={15} />
                  </button>
                ) : (
                  <button
                    className="text-link"
                    onClick={() => {
                      if (p.panel) {
                        a.showPanel(p.panel)
                        return
                      }
                      a.go('terrain')
                      a.setMapFocus(
                        p.poi ??
                          (p.kind === 'water'
                            ? 'waterfall'
                            : p.title === dolden.title
                              ? 'dolden'
                              : 'bluemlisalp'),
                      )
                    }}
                  >
                    {p.panel === 'shoot'
                      ? '查看追光计划'
                      : p.panel === 'trails'
                        ? '查看路线'
                        : '在地图上查看'}{' '}
                    <MapIcon size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
export function LocalImage({
  blob,
  ...props
}: { blob: Blob } & React.ImgHTMLAttributes<HTMLImageElement>) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [blob])
  return url ? <img src={url} {...props} /> : null
}
