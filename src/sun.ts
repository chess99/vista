import SunCalc from 'suncalc'
import { spots, type Season, type SpotId } from './data/place.ts'

export const pad = (n: number) => String(n).padStart(2, '0')
export const formatTime = (n: number) => pad(Math.floor(n / 60)) + ':' + pad(Math.floor(n) % 60)
export const seasonOf = (date: string): Season =>
  (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor((Number(date.slice(5, 7)) % 12) / 3)]
export const bound = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const degrees = (n: number) => (n * 180) / Math.PI
const zurich = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Zurich',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function zurichTime(time: Date) {
  const [h, m] = zurich
    .format(new Date(+time + 30000))
    .split(':')
    .map(Number)
  return h * 60 + m
}

export function realMinute(date: string, minute: number) {
  if (minute < 120 || minute >= 180) return minute
  return zurichTime(swissInstant(date, minute))
}
export function utcOffset(date: string, minute: number) {
  const utc = Date.parse(date + 'T00:00:00Z')
  return (utc + minute * 60_000 - Number(swissInstant(date, minute))) / 36e5
}

// 按该日期的瑞士时区换算，避免访客电脑的时区影响日照。秋季回拨的重复时段取首次。
export function swissInstant(date: string, minute: number) {
  const utc = Date.parse(date + 'T00:00:00Z')
  const offset = zurichTime(new Date(utc + 12 * 36e5)) - 720
  const early = zurichTime(new Date(utc))
  // 春季跳过 02 点，按跳转前偏移换算到 03 点。
  return new Date(utc + (minute - (minute < 180 ? early : offset)) * 60000)
}
export function sunlight(instant: Date, spot: SpotId) {
  const { lat, lon, horizon } = spots[spot]
  const pos = SunCalc.getPosition(instant, lat, lon)
  const bearing = (degrees(pos.azimuth) + 540) % 360
  const h = Math.floor(bearing)
  const ridge = horizon[h] + (horizon[(h + 1) % 360] - horizon[h]) * (bearing - h)
  const altitude = degrees(pos.altitude)
  return { bearing, altitude, ridge, above: altitude > ridge }
}
export function sunDay(date: string, spot: SpotId) {
  const { lat, lon } = spots[spot]
  const times = SunCalc.getTimes(new Date(date + 'T12:00:00Z'), lat, lon)
  const rise = zurichTime(times.sunrise),
    set = zurichTime(times.sunset)
  const noon = zurichTime(times.solarNoon)
  const zero = +swissInstant(date, 720) - 720 * 60000
  let first: number | null = null,
    last: number | null = null
  for (let minute = rise; minute <= set; minute++) {
    if (sunlight(new Date(zero + minute * 60_000), spot).above) {
      first ??= minute
      last = minute
    }
  }
  return {
    rise,
    set,
    first,
    last,
    noon,
    dawn: zurichTime(times.dawn),
    dusk: zurichTime(times.dusk),
    goldenRise: zurichTime(times.goldenHourEnd),
    goldenSet: zurichTime(times.goldenHour),
    offset: (Date.parse(date + 'T00:00:00Z') - zero) / 36e5,
  }
}
export type SunDay = ReturnType<typeof sunDay>
export function timeName(t: number, s: SunDay) {
  if (Math.abs(t - s.rise) <= 2) return '日出'
  if (Math.abs(t - s.set) <= 2) return '日落'
  if (t < s.dawn || t > s.dusk) return '夜晚'
  if (t < s.rise || t > s.set) return '蓝调时刻'
  if (t <= s.goldenRise || t >= s.goldenSet) return '黄金时刻'
  if (Math.abs(t - s.noon) < 55) return '正午'
  if (t < s.noon) return '上午'
  return '午后'
}
