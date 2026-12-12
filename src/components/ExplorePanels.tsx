import { useState } from 'react'
import {
  Aperture,
  ArrowDownToLine,
  ArrowUpRight,
  Ban,
  Camera,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  Eye,
  Flag,
  Footprints,
  MapPin,
  MountainSnow,
  Navigation2,
  Pause,
  Play,
  Route,
  RotateCcw,
  Sun,
  Tent,
  TriangleAlert,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../useJourney'
import {
  atDistance,
  campInfo,
  coord,
  duration,
  formatAlt,
  getSource,
  km,
  links,
  licenceName,
  mapsUrl,
  notice,
  pois,
  sceneFile,
  sceneInfo,
  spots,
  trailInfo,
  trails,
  type TrailId,
} from '../data/place'
import { formatTime } from '../sun'
import { gpx } from '../export'
import { download } from '../storage'
import { External, IconButton, SheetHeading } from './Interface'
import { SunTimes } from './Dock'

export function GpxButton({ compact = false }: { compact?: boolean }) {
  const a = useApp()
  const disabled = trails[a.trip.trail].preview
  return (
    <button
      className="secondary"
      disabled={disabled}
      title={disabled ? notice : '导出 GPX 轨迹'}
      onClick={() => {
        const data = gpx(a.trip)
        download(
          new Blob([data], { type: 'application/gpx+xml' }),
          '厄希嫩湖-' + trailInfo[a.trip.trail].name + '.gpx',
        )
        a.toastNow('已导出 GPX · 出行前请核对开放状态')
      }}
    >
      <ArrowDownToLine size={16} />
      {compact ? 'GPX' : '导出 GPX'}
    </button>
  )
}
function Elevation({ id }: { id: TrailId }) {
  const a = useApp()
  const { points, length, high, low } = trails[id]
  const gaps = trails[id].gaps ?? []
  const split = [0, ...gaps.map((g) => g.index), points.length]
  const paths = split.slice(0, -1).map((first, i) => {
    const part = points.slice(first, split[i + 1])
    const path = part
      .filter((_, i) => i % 3 === 0 || i === part.length - 1)
      .map(
        ([, , alt, d]) =>
          ((d / length) * 300).toFixed(2) +
          ',' +
          (5 + ((high - alt) / Math.max(1, high - low)) * 54).toFixed(2),
      )
      .join(' ')
    return { path, start: (part[0][3] / length) * 300, end: (part[part.length - 1][3] / length) * 300 }
  })
  const [hover, setHover] = useState<number | null>(null)
  const pos = hover ?? a.walk
  const p = pos === null ? null : atDistance(id, pos * length)
  return (
    <div className="profile">
      <div className="profile-cap">
        <span>海拔剖面</span>
        <b>{p ? km(p.m) + ' · ' + formatAlt(Math.round(p.alt)) : low + ' – ' + high + ' m'}</b>
      </div>
      <div className="profile-graph">
        <svg viewBox="0 0 300 66" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="elevation" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#fac176" offset="0" stopOpacity=".39" />
              <stop stopColor="#fac176" offset="1" stopOpacity=".015" />
            </linearGradient>
          </defs>
          {[8, 33, 58].map((i) => (
            <line
              key={i}
              x1="0"
              x2="300"
              y1={i}
              y2={i}
              stroke="#ffffff29"
              strokeWidth=".9"
              strokeDasharray="2 4"
            />
          ))}
          {paths.map(({ path, start, end }, index) => (
            <g key={index}>
              <polygon
                points={start + ',66 ' + path + ' ' + end + ',66'}
                stroke="none"
                fill="url(#elevation)"
              />
              <polyline
                points={path}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
          ))}
          {gaps.map((g) => (
            <line
              key={g.index}
              x1={(g.at / length) * 300}
              y1="0"
              x2={(g.at / length) * 300}
              y2="66"
              stroke="#e79a84"
              strokeWidth="4"
            >
              <title>缺口 {g.span} 米</title>
            </line>
          ))}
        </svg>
        {p && (
          <span className="profile-pointer" style={{ left: (pos ?? 0) * 100 + '%' }}>
            <i style={{ top: (5 + ((high - p.alt) / (high - low)) * 54) / 0.66 + '%' }} />
          </span>
        )}
        <input
          aria-label={a.area.activity === 'road' ? '公路进度' : '徒步进度'}
          type="range"
          min="0"
          max="1000"
          value={Math.round((a.walk ?? 0) * 1000)}
          aria-valuetext={km((a.walk ?? 0) * length)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setHover(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)))
          }}
          onPointerLeave={() => setHover(null)}
          onChange={(e) => {
            a.setWalking(false)
            a.setWalk(Number(e.target.value) / 1000)
          }}
        />
      </div>
      <div className="profile-footer">
        <span>0 km</span>
        <span>{km(length)}</span>
      </div>
    </div>
  )
}
export function TrailsPanel() {
  const a = useApp()
  const id = a.trip.trail,
    track = trails[id],
    info = trailInfo[id]
  const road = a.area.activity === 'road',
    kora = a.area.activity === 'kora',
    lake = a.area.id === 'lake'
  const segment = track.stops.filter((n) => n <= (a.walk ?? 0) * track.length).length - 1
  const title = road ? '公路漫游' : kora ? '转山外环' : '徒步路线'
  return (
    <aside className="side-sheet glass trails-panel" aria-label={title + '面板'}>
      <SheetHeading label={title} icon={<Route />} />
      <div className="sheet-scroll">
        <div className="route-list">
          {a.area.trails.map((key) => {
            const item = trailInfo[key],
              data = trails[key]
            return (
              <button
                className="route-item option"
                key={key}
                aria-pressed={id === key}
                onClick={() => {
                  a.update({ trail: key })
                  if (id === key) a.mapRef.current?.reset()
                }}
              >
                <span className="route-index">{item.number}</span>
                <span className="route-copy">
                  <strong>
                    {item.name}
                    {data.preview && lake && <em>仅预演</em>}
                  </strong>
                  <small>
                    {key === 'kora' ? '已记录' : item.type}
                    <i /> {km(data.length)}
                    {item.minutes > 0 ? (
                      <>
                        <i />
                        {duration(item.minutes)}
                      </>
                    ) : key === 'tunnel' ? (
                      <>
                        <i />
                        地面投影
                      </>
                    ) : (
                      <>
                        <i />
                        {data.low} – {data.high} m
                      </>
                    )}
                  </small>
                </span>
                <span className="difficulty">{item.level}</span>
              </button>
            )
          })}
        </div>
        {id === 'tunnel' ? (
          <div className="tunnel-hint">
            <span>地下路段 · 无内部高程数据</span>
            <b>投影 {km(track.length)}</b>
          </div>
        ) : (
          <>
            <div className="stats">
              <span>
                <Footprints />
                {km(track.length)}
              </span>
              <span>
                <TrendingUp />
                爬升 {track.up} m
              </span>
              <span>
                {info.minutes > 0 ? (
                  <>
                    <Clock3 />
                    {duration(info.minutes)}
                  </>
                ) : (
                  <>下降 {track.down} m</>
                )}
              </span>
            </div>
            <Elevation id={id} />
          </>
        )}
        {a.walk !== null && (
          <div className="walk-progress">
            <span>
              <Flag size={13} />
              {a.walk < 0.01
                ? info.waypoints[0]
                : a.walk >= 1
                  ? info.waypoints.at(-1)
                  : lake
                    ? info.waypoints[Math.max(0, segment)]
                    : km(a.walk * track.length)}
            </span>
            <small>{Math.round(a.walk * 100)}%</small>
            <button
              className="route-speed"
              aria-label="预演速度"
              onClick={() => a.setPace(a.pace === 1 ? 2 : a.pace === 2 ? 0.5 : 1)}
            >
              {a.pace}×
            </button>
            <IconButton
              label="从起点重新预演"
              onClick={() => {
                a.setWalking(false)
                a.setWalk(0)
                a.mapRef.current?.reset()
                a.setFollow(false)
              }}
            >
              <RotateCcw />
            </IconButton>
          </div>
        )}
        {!!track.gaps?.length && (
          <div className="warning">
            <TriangleAlert />
            北坡路网缺口约 {track.gaps[0].span} 米，里程不计缺口。预演将在此暂停。
          </div>
        )}
        {track.preview && lake && (
          <div className="warning">
            <TriangleAlert />
            {notice}
          </div>
        )}
        <p className="copy">{info.detail}</p>
        {lake ? (
          <div className="sheet-links">
            <External href={links.live}>开放状态</External>
            <External href={links.lift}>缆车时刻</External>
          </div>
        ) : (
          <>
            {road && (
              <div className="map-legend">
                <i />
                垭口老路 <i />
                隧道投影
              </div>
            )}
            <p className="fine">{a.area.rules}</p>
            <button
              className="text-link route-more"
              onClick={() => a.showPanel(road ? 'shoot' : kora ? 'camps' : 'spots')}
            >
              {road ? '山口地标' : kora ? '安排过夜地' : '沿线取景'}
              <ChevronRight size={14} />
            </button>
          </>
        )}
      </div>
      <div className="sheet-footer">
        <button
          className="primary"
          onClick={() => {
            if (a.walk === null || a.walk >= 1) {
              a.setWalk(0)
              a.setFollow(true)
            }
            a.setMapRoute(true)
            a.setWalking(!a.walking)
          }}
        >
          {a.walking ? (
            <>
              <Pause size={16} />
              暂停预演
            </>
          ) : (
            <>
              <Play size={16} />
              {a.walk === null || a.walk >= 1 ? '沿途预演' : '继续预演'}
            </>
          )}
        </button>
        <IconButton
          className="secondary"
          label={a.follow ? '退出跟随' : '跟随行进位置'}
          active={a.follow}
          onClick={() => {
            if (a.follow) a.mapRef.current?.reset()
            if (a.walk === null) a.setWalk(0)
            a.setFollow(!a.follow)
          }}
        >
          <Navigation2 size={16} />
        </IconButton>
        {lake ? (
          <GpxButton compact />
        ) : (
          <button className="secondary" onClick={() => a.world.add(a.shot)}>
            加入旅程
          </button>
        )}
      </div>
    </aside>
  )
}

export function CampsPanel() {
  const a = useApp()
  const { camp } = a.trip
  return (
    <aside className="side-sheet glass camps-panel" aria-label="露营地面板">
      <SheetHeading label="山谷露营地" icon={<Tent />} />
      <div className="sheet-scroll">
        <div className="warning">
          <Ban />
          厄希嫩湖和坎德施泰格全境禁止野营。请在指定营地过夜，入住前向营地确认开放期和余位。
        </div>
        <div className="camp-list">
          {a.area.stays.map((key) => {
            const p = pois[key],
              info = campInfo[key]
            const d = Math.round(Math.hypot(p.x - pois.lower.x, p.z - pois.lower.z))
            return (
              <div key={key} className={'camp-item' + (camp === key ? ' selected' : '')}>
                <button
                  className="camp-pick"
                  aria-pressed={camp === key}
                  onClick={() => {
                    a.update({ camp: key })
                    a.setMapCamps(true)
                    a.mapRef.current?.locate(p.x, p.z, 1680)
                  }}
                >
                  <strong>
                    {info.name}
                    <small>{info.local}</small>
                  </strong>
                  <i>{camp === key ? <Check size={15} /> : null}</i>
                </button>
                <div className="camp-detail">
                  <div className="tagline">
                    <span>{info.type}</span>
                    <span>距缆车站约 {d < 1000 ? Math.round(d / 10) * 10 + ' m' : km(d)}</span>
                  </div>
                  <p className="copy">{info.detail}</p>
                  <div className="sheet-links">
                    <button
                      className="text-link"
                      onClick={() => a.mapRef.current?.locate(p.x, p.z, 1100)}
                    >
                      <MapPin size={14} />
                      定位
                    </button>
                    <External href={info.link}>营地官网</External>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="sheet-links">
          <External href={links.rules}>保护区规定</External>
          <small>距缆车下站的直线距离</small>
        </div>
      </div>
      <div className="sheet-footer">
        <button
          className={'secondary' + (camp === null ? ' is-active' : '')}
          onClick={() => {
            a.update({ camp: null })
            a.mapRef.current?.reset()
          }}
        >
          {!camp && <Check size={14} />}不露营
        </button>
        <button className="primary" onClick={() => a.showPanel('plans')}>
          查看行程 <ChevronRight size={16} />
        </button>
      </div>
    </aside>
  )
}

export function SpotsPanel() {
  const a = useApp()
  const id = a.trip.spot,
    meta = sceneInfo[id],
    pos = spots[id]
  return (
    <aside className="side-sheet glass spots-panel" aria-label="摄影机位面板">
      <SheetHeading label="摄影机位" icon={<Aperture />} />
      <div className="sheet-scroll">
        <div className="spot-grid">
          {a.area.spots.map((key) => (
            <button
              className="spot-tile"
              key={key}
              aria-pressed={id === key}
              onClick={() => a.selectSpot(key, true)}
            >
              <img src={sceneFile(key, a.season, true)} alt="" />
              {id === key && (
                <i>
                  <Check size={13} />
                </i>
              )}
              <span>{sceneInfo[key].name}</span>
            </button>
          ))}
        </div>
        <div className="spot-caption">
          <strong>{meta.name}</strong>
          <em>{!meta.file ? '模拟景观' : '实拍基底'}</em>
          <span>
            <MountainSnow size={14} />
            {formatAlt(pos.alt)}
          </span>
        </div>
        <p className="copy">{meta.hint}</p>
        <SunTimes />
        {a.peak && (
          <div className="direct-light">
            <span>
              <MountainSnow size={14} />
              {a.peak.name}初照
            </span>
            <strong>{a.peak.first === null ? '—' : formatTime(a.peak.first)}</strong>
          </div>
        )}
        <div className="direct-light">
          <span>
            <Sun size={14} />
            首末直射光
          </span>
          <strong>
            {a.sun.first !== null && a.sun.last !== null
              ? formatTime(a.sun.first) + ' – ' + formatTime(a.sun.last)
              : '全天山影'}
          </strong>
        </div>
        <div className="direct-light">
          <span>
            <Compass size={14} />
            太阳方位 / 高度
          </span>
          <strong>
            {a.light.bearing.toFixed(1)}° / {a.light.altitude.toFixed(1)}°
          </strong>
        </div>
        <p className="fine">按附近山脊估算，未计树木、建筑和天气。机位位置为近似值。</p>
        <div className="source-line">
          <External href={mapsUrl(pos)}>{coord(pos)}</External>
        </div>
        {meta.file && (
          <div className="source-line">
            <External href={getSource(meta.file)}>© {meta.author}</External> ·{' '}
            <External href={meta.license}>{licenceName(id)}</External>
          </div>
        )}
        <button className="text-link source-line" onClick={() => a.showPanel('info')}>
          查看资料与许可 <ArrowUpRight size={13} />
        </button>
      </div>
      <div className="sheet-footer">
        <button
          className="secondary"
          aria-pressed={a.original}
          onClick={() => {
            a.setOriginal(!a.original)
            a.setPlaying(false)
          }}
        >
          <Eye size={16} />
          {a.original ? '返回模拟' : '查看底图'}
        </button>
        <button className="primary" onClick={() => a.go('camera')}>
          <Camera size={16} />
          开始取景
        </button>
      </div>
    </aside>
  )
}
