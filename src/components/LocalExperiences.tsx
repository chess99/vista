import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  BedDouble,
  Camera,
  CloudSun,
  Compass,
  Focus,
  MapPin,
  MountainSnow,
  Play,
  Route,
  Sunrise,
} from 'lucide-react'
import { useApp } from '../useJourney'
import { campInfo, formatAlt, km, mapsUrl, pois, sceneInfo, spots, sceneFile } from '../data/place'
import { direction, formatTime, lightAt, localInstant } from '../sun'
import { DateField } from './Dock'
import { External, SheetHeading } from './Interface'

const stamp = (m: number | null) => (m === null ? '—' : formatTime(m))

function SightProfile() {
  const a = useApp(),
    p = spots[a.trip.spot],
    peak = pois.kawa
  const samples = p.sight!.elevations
  const floor = Math.min(...samples)
  const y = (h: number) => 82 - ((h - floor) * 73) / (peak.alt - floor)
  const line = samples
    .map((h, i) => ((i * 312) / (samples.length - 1)).toFixed(1) + ',' + y(h).toFixed(1))
    .join(' ')
  const blocked = p.sight!.obstruction > 0
  const aim = direction(p, peak)
  return (
    <section className="sight-profile">
      <div className="profile-cap">
        <span>{a.trip.spot === 'yubeng' ? '雨崩上村' : '飞来寺'} → 卡瓦格博</span>
        <b>
          {aim.bearing.toFixed(1)}° · {km(aim.metres)}
        </b>
      </div>
      <svg viewBox="0 0 312 90" role="img" aria-label="机位至峰顶视线剖面">
        {[20, 45, 70].map((n) => (
          <line key={n} x1="0" x2="312" y1={n} y2={n} stroke="#fff2" strokeDasharray="3 4" />
        ))}
        <polygon points={'0,90 ' + line + ' 312,90'} fill="#8dbaad38" />
        <polyline points={line} fill="none" stroke="#a2cabc" strokeWidth="1.3" />
        <line
          x1="0"
          y1={y(p.alt)}
          x2="312"
          y2={y(peak.alt)}
          strokeWidth="1.8"
          strokeDasharray="4 3"
          stroke={blocked ? '#ff9e83' : '#ffce87'}
        />
        {samples.map((h, i) =>
          i >= 2 &&
          i < samples.length - 2 &&
          h > p.alt + ((peak.alt - p.alt) * i) / (samples.length - 1) ? (
            <line
              key={i}
              x1={(i * 312) / (samples.length - 1)}
              x2={(i * 312) / (samples.length - 1)}
              y1={y(h)}
              y2={y(p.alt + ((peak.alt - p.alt) * i) / (samples.length - 1))}
              stroke="#ff9e83"
              strokeWidth="2"
            />
          ) : null,
        )}
        <circle cx="3" cy={y(p.alt)} r="3" fill="#ffd392" />
        <circle cx="309" cy={y(peak.alt)} r="3" fill="#ffd392" />
      </svg>
      <div className="profile-footer">
        <span>{formatAlt(p.alt)}</span>
        <span>{formatAlt(peak.alt)}</span>
      </div>
      <p className={'sight-note' + (blocked ? ' blocked' : '')}>
        <Focus size={14} />
        {blocked ? '参考点可能受前方山脊遮挡' : '沿线未发现明显地形遮挡'} · 仰角 {aim.tilt.toFixed(1)}°
      </p>
    </section>
  )
}
export function LightPanel() {
  const a = useApp(),
    { trip, peak, sun } = a
  const yb = trip.spot === 'yubeng'
  const [lens, choose] = useState(200)
  const peakFirst = peak?.first ?? sun.rise
  return (
    <aside className="side-sheet glass light-panel">
      <SheetHeading label="追光计划" icon={<Sunrise />} />
      <div className="sheet-scroll">
        <div className="split-options">
          <button className="option" aria-pressed={!yb} onClick={() => a.selectSpot('feilai', true)}>
            飞来寺观景台
          </button>
          <button className="option" aria-pressed={yb} onClick={() => a.selectSpot('yubeng', true)}>
            雨崩上村
          </button>
        </div>
        <SightProfile />
        <DateField />
        <div className="light-events">
          <button onClick={() => a.setMinute(sun.rise)}>
            <Sunrise />
            <b>{formatTime(sun.rise)}</b>天文日出
          </button>
          <button onClick={() => a.setMinute(peakFirst)}>
            <MountainSnow />
            <b>{stamp(peak?.first ?? null)}</b>峰顶初照
          </button>
          <button
            disabled={sun.first === null}
            onClick={() => sun.first !== null && a.setMinute(sun.first)}
          >
            <CloudSun />
            <b>{stamp(sun.first)}</b>机位初照
          </button>
        </div>
        <p className="fine">
          按太阳中心越过地形遮挡估算。云层、局地地平线和空气折射会影响实际见光时间。
        </p>
        {yb ? (
          <div className="warning">
            <AlertTriangle />
            雨崩上村参考点的视线受到山脊影响。拍主峰可切回飞来寺，村内适合观察附近山谷。
          </div>
        ) : (
          <>
            <div className="subline">
              取景焦段 <span>全画幅等效</span>
            </div>
            <div className="split-options lenses">
              {[52, 85, 135, 200].map((mm) => (
                <button
                  key={mm}
                  className="option"
                  onClick={() => choose(mm)}
                  aria-pressed={mm === lens}
                >
                  {mm} mm
                </button>
              ))}
            </div>
            {trip.weather !== 'clear' && (
              <div className="warning">
                <CloudSun />
                当前模拟天气可能影响山体辨识。
                <button className="text-link" onClick={() => a.update({ weather: 'clear' })}>
                  切至晴朗
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="sheet-footer">
        <button
          className="secondary"
          onClick={() => a.openLens(yb ? 'yubeng' : lens > 100 ? 'tele' : 'feilai', yb ? null : lens)}
        >
          <Camera size={16} />
          取景
        </button>
        <button
          className="primary"
          onClick={() =>
            yb ? a.selectSpot('feilai', true) : a.openLens(lens > 100 ? 'tele' : 'feilai', lens, true)
          }
        >
          {yb ? (
            <>
              <Compass size={16} />
              切到飞来寺
            </>
          ) : (
            <>
              <Play size={15} />
              预演晨光
            </>
          )}
        </button>
      </div>
    </aside>
  )
}

export function MountainPanel() {
  const a = useApp()
  return a.area.id === 'meili' ? <LightPanel /> : <RoadLookouts />
}
function RoadLookouts() {
  const a = useApp()
  return (
    <aside className="side-sheet glass">
      <SheetHeading label="山口地形" icon={<MountainSnow />} />
      <div className="sheet-scroll">
        <p className="copy">
          德贡公路跨越怒江与澜沧江水系之间的山脊。老路登上垭口，隧道在山体下方通过。
        </p>
        <div className="lookouts">
          {a.area.spots.map((id) => (
            <button key={id} className="option" onClick={() => a.selectSpot(id)}>
              <img src={sceneFile(id, a.season, true)} alt="" />
              <span>
                <b>{sceneInfo[id].name}</b>
                <small>模拟景观 · {formatAlt(spots[id].alt)}</small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
        <div className="subline">地标定位</div>
        {(
          [
            ['saddle', '孔雀山垭口'],
            ['peacock', '孔雀山'],
            ['pondLookout', '倒影观景点'],
            ['tunnelWest', '隧道西口'],
            ['tunnelEast', '隧道东口'],
          ] as const
        ).map(([key, name]) => (
          <button
            className="landmark-row"
            key={key}
            onClick={() => {
              const p = pois[key]
              a.mapRef.current?.locate(p.x, p.z, 1880)
            }}
          >
            <MapPin size={16} />
            {name}
            <span>{formatAlt(pois[key].alt)}</span>
          </button>
        ))}
        <div className="warning">
          <AlertTriangle />
          地标为地图参考点，未核实停车条件与通行状态。
        </div>
      </div>
      <div className="sheet-footer">
        <button className="primary" onClick={() => a.showPanel('trails')}>
          <Route size={16} />
          对照老路和隧道
        </button>
      </div>
    </aside>
  )
}

export function NightsPanel() {
  const a = useApp()
  return (
    <aside className="side-sheet glass nights-panel" aria-label="过夜地选择">
      <SheetHeading label="过夜地" icon={<BedDouble />} />
      <div className="sheet-scroll">
        <p className="fine">按到访顺序选取备选区域。仅记录住宿意向，入住和接待条件需另行确认。</p>
        <div className="camp-list">
          {a.area.stays.map((id) => {
            const p = pois[id],
              info = campInfo[id],
              order = (a.trip.nights ?? []).indexOf(id)
            return (
              <div key={id} className={'camp-item' + (order >= 0 ? ' selected' : '')}>
                <button
                  className="camp-pick"
                  aria-pressed={order >= 0}
                  onClick={() => {
                    a.toggleNight(id)
                    if (order < 0) a.mapRef.current?.locate(p.x, p.z, 3900)
                    else a.mapRef.current?.reset()
                  }}
                >
                  <strong>
                    {info.name}
                    <small>
                      {info.local} · {formatAlt(p.alt)}
                    </small>
                  </strong>
                  <i>{order >= 0 ? order + 1 : null}</i>
                </button>
                <div className="camp-detail">
                  <p className="copy">{info.detail}</p>
                  <div className="sheet-links">
                    <button
                      className="text-link"
                      onClick={() => a.mapRef.current?.locate(p.x, p.z, 2900)}
                    >
                      <MapPin size={14} />
                      定位
                    </button>
                    <External href={mapsUrl(p)}>公开地图</External>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="sheet-footer">
        <button
          className="secondary"
          onClick={() => {
            a.update({ nights: [], camp: null })
            a.mapRef.current?.reset()
          }}
        >
          清空选择
        </button>
        <button className="primary" onClick={() => a.showPanel('plans')}>
          查看行程
        </button>
      </div>
    </aside>
  )
}

export function DawnBar() {
  const a = useApp()
  const start = a.peak?.first ?? a.sun.rise
  const min = start - 18,
    max = start + 48
  const date = a.trip.date
  const levels = useMemo(() => {
    const peak = pois.kawa
    const instant = localInstant(date, a.trip.minute, a.area.timeZone)
    return peak.bands?.map((pt) => ({ h: pt.alt, lit: lightAt(instant, pt).above })) ?? []
  }, [date, a.trip.minute, a.area.timeZone])
  return (
    <div className="dawn-strip glass">
      <div className="dawn-events">
        <span>
          <Sunrise size={16} />
          峰顶初照 {formatTime(start)}
        </span>
        <strong>{formatTime(a.trip.minute)}</strong>
        <button onClick={() => a.setDawn(false)} aria-label="退出晨光预演">
          结束
        </button>
      </div>
      <div className="dawn-controls">
        <button
          aria-label={a.playing ? '暂停晨光' : '播放晨光'}
          onClick={() => {
            if (a.trip.minute >= max) a.setMinute(min)
            a.setPlaying(!a.playing)
          }}
        >
          {a.playing ? '暂停' : '播放'}
        </button>
        <input
          aria-label="晨光时间"
          type="range"
          min={min}
          max={max}
          value={a.trip.minute}
          onChange={(e) => a.setMinute(+e.target.value)}
        />
        <span>
          {levels.filter((x) => x.lit).length}/{levels.length} 坡面采样见光
        </span>
      </div>
    </div>
  )
}
