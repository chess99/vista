import { useMemo } from 'react'
import { Sun, MountainSnow } from 'lucide-react'
import { useApp } from '../useJourney'
import { formatTime, sunlight, localInstant } from '../sun'
import { sceneInfo } from '../data/place'

const x = (min: number) => (min / 1440) * 312
const y = (elevation: number) => 80 - elevation
export function SolarProfile() {
  const a = useApp()
  const { date, spot, minute } = a.trip
  const { first, last } = a.sun
  const path = useMemo(() => {
    const horizon: string[] = [],
      sun: string[] = [],
      visible: string[] = []
    let penDown = false
    for (let m = 0; m <= 1440; m += 4) {
      const p = sunlight(localInstant(date, m, a.area.timeZone), spot)
      const px = x(m).toFixed(2)
      const pos = px + ',' + y(p.altitude).toFixed(2)
      horizon.push(px + ',' + y(p.ridge).toFixed(2))
      sun.push(pos)
      if (p.above) visible.push((penDown ? 'L' : 'M') + pos)
      penDown = p.above
    }
    return { skyline: horizon.join(' '), sun: sun.join(' '), visible: visible.join('') }
  }, [date, spot])
  return (
    <section className="solar-profile">
      <div className="solar-head">
        <b>{sceneInfo[spot].name}</b>
        <span>
          {a.light.altitude < 0 ? '地平线下' : a.light.above ? '高于山脊' : '山脊遮挡'} ·{' '}
          {a.light.altitude.toFixed(1)}°
        </span>
      </div>
      <div className="solar-graph">
        <svg viewBox="0 0 312 84" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="horizon" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#8eaba2" stopOpacity=".6" />
              <stop offset="1" stopColor="#768b88" stopOpacity=".12" />
            </linearGradient>
            <clipPath id="chart-bound">
              <rect x="0" y="0" width="312" height="80" />
            </clipPath>
          </defs>
          {[20, 50, 80].map((k) => (
            <line key={k} x1="0" y1={k} x2="312" y2={k} stroke="#ffffff1a" strokeDasharray="2 3" />
          ))}
          <g clipPath="url(#chart-bound)">
            <polygon points={'0,81 ' + path.skyline + ' 312,81'} fill="url(#horizon)" />
            <polyline points={path.skyline} stroke="#a1bbb5" strokeWidth="1" opacity=".66" fill="none" />
            <polyline
              points={path.sun}
              stroke="#ffd092"
              opacity=".6"
              fill="none"
              strokeDasharray="3 3"
            />
            <path d={path.visible} stroke="#ffcf86" fill="none" strokeWidth="2.2" />
            <line x1={x(minute)} y1="0" x2={x(minute)} y2="80" stroke="#ffecda88" strokeWidth="1" />
          </g>
          <circle
            cx={x(minute)}
            cy={Math.min(79, y(a.light.altitude))}
            r="4"
            stroke="white"
            fill={a.light.above ? '#ffb760' : '#617472'}
          />
        </svg>
        <input
          type="range"
          aria-label="日照曲线"
          min="0"
          max="1439"
          value={minute}
          aria-valuetext={formatTime(minute)}
          onChange={(e) => a.setMinute(+e.target.value)}
        />
      </div>
      <div className="solar-key">
        <small>
          <MountainSnow size={13} />
          山脊
        </small>
        {first === null || last === null ? (
          <span>地形估算全天无直射光</span>
        ) : (
          <>
            <button onClick={() => a.setMinute(first)}>
              <Sun size={13} />
              初照 {formatTime(first)}
            </button>
            <button onClick={() => a.setMinute(last)}>末照 {formatTime(last)}</button>
          </>
        )}
      </div>
    </section>
  )
}
