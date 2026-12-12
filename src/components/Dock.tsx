import { useState, type CSSProperties } from 'react'
import {
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  CloudFog,
  CloudRain,
  CloudSun,
  Cloudy,
  CloudSnow,
  Flower2,
  Leaf,
  Moon,
  Pause,
  Play,
  Snowflake,
  Sprout,
  Sun,
  Sunrise,
  Sunset,
  Trees,
  X,
} from 'lucide-react'
import { keys, seasonDates, seasons, weatherLabels, type Season, type Weather } from '../data/place'
import { SolarProfile } from './SolarProfile'
import { bound, formatTime, utcOffset } from '../sun'
import { useApp } from '../useJourney'
import { IconButton } from './Interface'

const seasonIcons = { spring: Flower2, summer: Trees, autumn: Leaf, winter: Snowflake }
const weatherIcons = {
  clear: Sun,
  cloud: CloudSun,
  fog: CloudFog,
  sea: Cloudy,
  rain: CloudRain,
  snow: CloudSnow,
}
export function SeasonIcon({ season, size = 21 }: { season: Season; size?: number }) {
  const Icon = seasonIcons[season] ?? Sprout
  return <Icon size={size} className={'season-icon ' + season} />
}
export function WeatherIcon({ weather, size = 21 }: { weather: Weather; size?: number }) {
  const Icon = weatherIcons[weather]
  return <Icon size={size} className={'weather-icon ' + weather} />
}
export function DateField() {
  const a = useApp()
  return (
    <label className="date-field">
      <CalendarDays size={17} />
      <span>旅行日期</span>
      <input
        type="date"
        aria-label="旅行日期"
        value={a.trip.date}
        min="2000-01-01"
        max="2099-12-31"
        onChange={(e) => {
          if (e.currentTarget.validity.valid && /^20\d\d-\d\d-\d\d$/.test(e.target.value))
            a.update({ date: e.target.value })
        }}
      />
    </label>
  )
}
function PopHeading({ title }: { title: string }) {
  const a = useApp()
  return (
    <div className="pop-heading">
      <strong>{title}</strong>
      <IconButton label="关闭选项" onClick={a.clearOverlays}>
        <X size={16} />
      </IconButton>
    </div>
  )
}
function Selectors() {
  const a = useApp()
  const { popup, season, changeSeason, trip } = a
  return (
    <div className="selectors">
      <div className="choice-wrap" data-pop>
        <button
          className="env-choice"
          aria-label={'季节，' + seasons[season]}
          aria-expanded={popup === 'season'}
          onClick={() => a.togglePopup('season')}
        >
          <SeasonIcon season={season} />
          <span>{seasons[season]}</span>
          <ChevronDown size={14} />
        </button>
        {popup === 'season' && (
          <section className="pop season-pop glass">
            <PopHeading title="季节与日期" />
            <div className="season-grid">
              {keys(seasons).map((key) => (
                <button
                  className={'option season-option ' + key}
                  key={key}
                  aria-pressed={key === season}
                  onClick={() => changeSeason(key)}
                >
                  <SeasonIcon season={key} size={20} />
                  <span>{seasons[key]}</span>
                  <small>{Number(seasonDates[key].slice(0, 2))} 月</small>
                </button>
              ))}
            </div>
            <DateField />
          </section>
        )}
      </div>
      <div className="choice-wrap" data-pop>
        <button
          className="env-choice"
          aria-label={'天气，' + weatherLabels[trip.weather]}
          aria-expanded={popup === 'weather'}
          onClick={() => a.togglePopup('weather')}
        >
          <WeatherIcon weather={trip.weather} />
          <span>{weatherLabels[trip.weather]}</span>
          <ChevronDown size={14} />
        </button>
        {popup === 'weather' && (
          <section className="pop weather-pop glass">
            <PopHeading title="模拟天气" />
            {keys(weatherLabels).map((key) => (
              <button
                className="line-choice"
                key={key}
                aria-pressed={key === trip.weather}
                onClick={() => {
                  a.update({ weather: key })
                  a.clearOverlays()
                }}
              >
                <WeatherIcon weather={key} size={18} />
                <span>{weatherLabels[key]}</span>
                {key === trip.weather && <Check size={16} />}
              </button>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
export function SunTimes() {
  const a = useApp()
  return (
    <div className="sun-times">
      <button onClick={() => a.setMinute(a.sun.rise)} aria-label="跳到日出">
        <Sunrise size={21} />
        <span>日出</span>
        <strong>{formatTime(a.sun.rise)}</strong>
      </button>
      <button onClick={() => a.setMinute(a.sun.set)} aria-label="跳到日落">
        <Sunset size={21} />
        <span>日落</span>
        <strong>{formatTime(a.sun.set)}</strong>
      </button>
    </div>
  )
}
function ClockPopup() {
  const a = useApp()
  return (
    <section className="pop clock-pop glass">
      <PopHeading title={a.area.id === 'lake' ? '瑞士当地时间' : '北京时间'} />
      <div className="clock-input">
        <span>
          UTC+{utcOffset(a.trip.date, a.trip.minute, a.area.timeZone)} · {a.trip.date}
        </span>
        <input
          type="time"
          aria-label="当地时间"
          value={formatTime(a.trip.minute)}
          onChange={(e) => {
            const [h, m] = e.target.value.split(':').map(Number)
            if (Number.isFinite(h + m)) a.setMinute(h * 60 + m)
          }}
        />
      </div>
      <SunTimes />
      <SolarProfile />
      <div className="moments">
        {(
          [
            ['晨光', a.sun.goldenRise - 18],
            ['正午', a.sun.noon],
            ['金色夕照', a.sun.goldenSet + 12],
            ['蓝调', a.sun.dusk - 18],
          ] as const
        ).map(([n, t]) => (
          <button
            key={n}
            className="option"
            onClick={() => {
              a.setMinute(t)
              a.clearOverlays()
            }}
          >
            {n}
            <small>{formatTime(t)}</small>
          </button>
        ))}
      </div>
      <DateField />
    </section>
  )
}
export function ClockButton() {
  const a = useApp()
  return (
    <div className="time-holder" data-pop>
      <button
        className="time-display"
        aria-label={'当地时间 ' + formatTime(a.trip.minute)}
        aria-expanded={a.popup === 'clock'}
        onClick={() => a.togglePopup('clock')}
      >
        <strong>{formatTime(a.trip.minute)}</strong>
        <span>
          {a.timeTitle}
          <ChevronDown size={11} />
        </span>
      </button>
      {a.popup === 'clock' && <ClockPopup />}
    </div>
  )
}
function Timeline() {
  const a = useApp()
  const [hint, setHint] = useState<number | null>(null)
  const { trip, sun } = a
  const pct = (n: number) => n / 14.4 + '%'
  const css = {
    '--position': pct(trip.minute),
    '--rise': pct(sun.rise),
    '--set': pct(sun.set),
  } as CSSProperties
  return (
    <div className="timeline" style={css}>
      <div className="sun-stops">
        <button title="午夜" aria-label="午夜" onClick={() => a.setMinute(0)}>
          <Moon size={14} />
        </button>
        <button
          className="sun-event dawn"
          title="日出"
          aria-label={'日出 ' + formatTime(sun.rise)}
          onClick={() => a.setMinute(sun.rise)}
        >
          <Sunrise size={17} />
          <span>{formatTime(sun.rise)}</span>
        </button>
        <button className="mid" title="正午" aria-label="正午" onClick={() => a.setMinute(sun.noon)}>
          <Sun size={16} />
        </button>
        <button
          className="sun-event set"
          title="日落"
          aria-label={'日落 ' + formatTime(sun.set)}
          onClick={() => a.setMinute(sun.set)}
        >
          <Sunset size={17} />
          <span>{formatTime(sun.set)}</span>
        </button>
        <button title="深夜" aria-label="深夜" onClick={() => a.setMinute(1439)}>
          <Moon size={14} />
        </button>
      </div>
      <div className="track">
        <div className="daylight" />
        <div className="ticks">
          {Array.from({ length: 97 }, (_, i) => (
            <i key={i} className={i % 12 === 0 ? 'tall' : i % 4 === 0 ? 'medium' : ''} />
          ))}
        </div>
        <div className="time-knob" />
        {hint !== null && (
          <output className="time-hint" style={{ left: pct(hint) }}>
            {formatTime(hint)}
          </output>
        )}
        <input
          type="range"
          className="time-range"
          min="0"
          max="1439"
          step="1"
          aria-label="时间轴"
          aria-valuetext={formatTime(trip.minute)}
          value={trip.minute}
          onChange={(e) => a.setMinute(Number(e.target.value))}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            setHint(bound(Math.round(((e.clientX - rect.left) * 1440) / rect.width), 0, 1439))
          }}
          onPointerLeave={() => setHint(null)}
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') setHint(null)
          }}
        />
      </div>
    </div>
  )
}
export function Dock() {
  const a = useApp()
  return (
    <div className="dock glass">
      <Selectors />
      <div className="divider" />
      <div className="sun-control">
        <button
          className="play-time"
          aria-label={a.playing ? '暂停时间' : '播放一天'}
          title={a.playing ? '暂停时间' : '播放一天'}
          onClick={() => {
            a.clearOverlays()
            a.setOriginal(false)
            a.setPlaying(!a.playing)
          }}
        >
          {a.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <ClockButton />
        <Timeline />
      </div>
      <div className="divider last-divider" />
      <button className="shutter-link" aria-label="打开取景器" onClick={() => a.go('camera')}>
        <Camera size={21} />
        <span>取景器</span>
      </button>
    </div>
  )
}
