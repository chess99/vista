import {
  atDistance,
  highSpots,
  spots,
  trailDistance,
  trailInfo,
  trails,
  type SpotId,
  type TrailId,
  type Trip,
} from './data/place.ts'
import { bound, formatTime, localInstant, localTime } from './sun.ts'
import { destinations, trailArea } from './data/catalog.ts'

// 只在已选路线附近提供出发时间。营地到缆车、缆车排队和步道外的接驳都需另外规划。
export function nearby(id: TrailId) {
  if (trails[id].preview) return []
  return trailArea(id).spots.filter(
    (key) => !highSpots.includes(key) && trailDistance(id, spots[key]).closest <= 50,
  )
}
function approachMinutes(id: TrailId, at: number) {
  const track = trails[id]
  const minutes = trailInfo[id].minutes
  // 在约 50 m 的区段上计入爬升与距离，按权重分摊整条线路的参考时长。
  let total = 0,
    segment = 0
  let previous = track.points[0][2],
    last = 0
  for (let d = 50; d < track.length + 50; d += 50) {
    const end = Math.min(d, track.length)
    const h = atDistance(id, end).alt
    const weight = end - last + Math.max(0, h - previous) * 7
    total += weight
    segment += weight * bound((at - last) / (end - last), 0, 1)
    previous = h
    last = end
  }
  return Math.round((segment / total) * minutes)
}

export function departure(t: Trip, spot: SpotId = t.spot) {
  const trail = trails[t.trail]
  const { at, closest } = trailDistance(t.trail, spots[spot])
  if (trail.preview || closest > 50 || highSpots.includes(spot)) return null
  const hike = approachMinutes(t.trail, at)
  const buffer = t.buffer ?? 15
  function back(min: number) {
    const zone = destinations[t.destination].timeZone
    const when = new Date(+localInstant(t.date, t.minute, zone) - min * 60_000)
    const key = localTime(when, zone)
    const prev = key > t.minute + 720
    return (prev ? '前一日 ' : '') + formatTime(key)
  }
  return {
    start: back(hike + buffer),
    arrival: back(buffer),
    shoot: formatTime(t.minute),
    hike,
    buffer,
    at,
    closest,
    remaining: trailInfo[t.trail].minutes - hike,
  }
}
