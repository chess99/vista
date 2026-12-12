import SunCalc from 'suncalc'
import { spots, pois, type Season, type SpotId, type Observation, type Place } from './data/place.ts'
import { areaOf } from './data/catalog.ts'

export const pad = (n: number) => String(n).padStart(2, '0')
export const formatTime = (n: number) => pad(Math.floor(n / 60)) + ':' + pad(Math.floor(n) % 60)
export const seasonOf = (date: string): Season =>
  (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor((Number(date.slice(5, 7)) % 12) / 3)]
export const bound = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const degrees = (n: number) => (n * 180) / Math.PI
const swiss = 'Europe/Zurich'
const clocks = new Map<string, Intl.DateTimeFormat>()
const offsets = new Map<string, [number, number]>()
export function localTime(time: Date, zone = swiss) {
  let format = clocks.get(zone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    clocks.set(zone, format)
  }
  const [h, m] = format
    .format(new Date(+time + 30000))
    .split(':')
    .map(Number)
  return h * 60 + m
}
export function realMinute(date: string, minute: number, zone = swiss) {
  if (zone !== swiss || minute < 120 || minute >= 180) return minute
  return localTime(localInstant(date, minute, zone), zone)
}
export function utcOffset(date: string, minute: number, zone = swiss) {
  const utc = Date.parse(date + 'T00:00:00Z')
  return (utc + minute * 60000 - Number(localInstant(date, minute, zone))) / 36e5
}
// 目录当前支持中国和瑞士。春季跳过的小时顺移，秋季的重复时段取第一次。
export function localInstant(date: string, minute: number, zone = swiss) {
  const utc = Date.parse(date + 'T00:00:00Z')
  const key = date + zone
  let delta = offsets.get(key)
  if (!delta) {
    delta = [localTime(new Date(utc), zone), localTime(new Date(utc + 12 * 36e5), zone) - 720]
    if (offsets.size > 366) offsets.clear()
    offsets.set(key, delta)
  }
  return new Date(utc + (minute - (minute < 180 ? delta[0] : delta[1])) * 60000)
}
export const swissInstant = (date: string, minute: number) => localInstant(date, minute, swiss)
export function lightAt(instant: Date, p: Observation) {
  const pos = SunCalc.getPosition(instant, p.lat, p.lon)
  const bearing = (degrees(pos.azimuth) + 540) % 360
  const h = Math.floor(bearing)
  const ridge = p.horizon[h] + (p.horizon[(h + 1) % 360] - p.horizon[h]) * (bearing - h)
  const altitude = degrees(pos.altitude)
  return { bearing, altitude, ridge, above: altitude > ridge }
}
export function sunlight(instant: Date, spot: SpotId) {
  return lightAt(instant, spots[spot])
}
function daily(date: string, p: Observation, zone: string) {
  const times = SunCalc.getTimes(localInstant(date, 720, zone), p.lat, p.lon)
  const time = (d: Date) => localTime(d, zone)
  const rise = time(times.sunrise),
    set = time(times.sunset),
    noon = time(times.solarNoon)
  const zero = +localInstant(date, 720, zone) - 720 * 60000
  let first: number | null = null,
    last: number | null = null
  for (let m = rise; m <= set; m++) {
    if (lightAt(new Date(zero + m * 60000), p).above) {
      first ??= m
      last = m
    }
  }
  return {
    rise,
    set,
    noon,
    first,
    last,
    dawn: time(times.dawn),
    dusk: time(times.dusk),
    goldenRise: time(times.goldenHourEnd),
    goldenSet: time(times.goldenHour),
    offset: utcOffset(date, noon, zone),
  }
}
export function sunDay(date: string, spot: SpotId) {
  return daily(date, spots[spot], areaOf(spot).timeZone)
}
export function peakDay(date: string, spot: SpotId) {
  const d = areaOf(spot)
  if (!d.peak) return null
  const target = pois[d.peak] as Observation
  return {
    ...daily(date, target, d.timeZone),
    name: d.label,
    alt: target.alt,
    bands: (target.bands || []).map((p) => ({ alt: p.alt, first: daily(date, p, d.timeZone).first })),
  }
}
export function illumination(date: string, minute: number, spot: SpotId) {
  const area = areaOf(spot)
  const t = localInstant(date, minute, area.timeZone)
  const light = sunlight(t, spot)
  const peak = area.peak ? (pois[area.peak] as Observation) : null
  const lit = (p: Observation) => {
    const l = lightAt(t, p)
    return l.altitude - l.ridge
  }
  return { ...light, peakAlt: peak ? lit(peak) : light.altitude, slopes: peak?.bands?.map(lit) ?? [] }
}
export function direction(from: Place, to: Place) {
  const a = (from.lat * Math.PI) / 180,
    b = (to.lat * Math.PI) / 180,
    d = ((to.lon - from.lon) * Math.PI) / 180
  const u = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(d / 2) ** 2
  const metres = 2 * 6371008 * Math.asin(Math.sqrt(bound(u, 0, 1)))
  const bearing =
    (degrees(
      Math.atan2(
        Math.sin(d) * Math.cos(b),
        Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d),
      ),
    ) +
      360) %
    360
  return { metres, bearing, tilt: degrees(Math.atan2(to.alt - from.alt, metres)) }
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
