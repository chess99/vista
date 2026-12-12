import { areaIds, defaultTrip, destinations, restoreId, type AreaId } from './data/catalog.ts'
import { home, ratios, type Frame, type Ratio } from './engine/framing.ts'
import { localKeys, read, writeLocal, migrateTrip, validFrame, validDate } from './storage.ts'
import { sceneInfo, type TrailId, type Trip } from './data/place.ts'

export type Mode = 'scenic' | 'camera' | 'terrain'
export interface Snapshot {
  trip: Trip
  frame: Frame
  mode: Mode
  ratio: Ratio
  exposure: number
}
export interface Library {
  active: AreaId | null
  memory: Partial<Record<AreaId, Snapshot>>
  hearts: AreaId[]
  recent: AreaId[]
}
export type Visit = Snapshot & { id: string; day: string; note: string }
export type JourneyPlan = { id: string; name: string; stops: Visit[]; transfers: Record<string, string> }
export interface Journeys {
  list: JourneyPlan[]
  selected: string
}
export function snapshot(trip: Trip, settings: Partial<Omit<Snapshot, 'trip'>> = {}): Snapshot {
  return { trip, mode: 'scenic', frame: home(trip.spot), ratio: '自由', exposure: 0, ...settings }
}
export const firstScene = (id: AreaId) => snapshot(defaultTrip(id))
export const newJourney = (name: string): JourneyPlan => ({
  id: crypto.randomUUID(),
  name,
  stops: [],
  transfers: {},
})
export function validScene(raw: unknown): Snapshot | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Snapshot
  const trip = migrateTrip(item.trip)
  if (!trip || !validFrame(item.frame)) return null
  const mode = ['scenic', 'camera', 'terrain'].includes(item.mode) ? item.mode : 'scenic'
  const ratio = Object.hasOwn(ratios, item.ratio) ? item.ratio : '自由'
  const exposure = Number.isFinite(item.exposure) && Math.abs(item.exposure) <= 2 ? item.exposure : 0
  return { trip, frame: item.frame, ratio, mode, exposure }
}
interface PrototypeView {
  date?: string
  mode?: string
  photoKey?: string
  layerKey?: string
}
type Prototype = {
  heart?: AreaId[]
  recent?: AreaId[]
  memory?: Partial<Record<AreaId, PrototypeView>>
  active?: string
  stops?: { id: string; settings?: PrototypeView; day?: string }[]
}
const oldAtlas = () => read('vista.atlas.design.1') as Prototype | null
function decodePreview(id: AreaId, value?: PrototypeView) {
  const t = defaultTrip(id),
    d = destinations[id]
  const mapped: Record<string, TrailId> = {
    old: 'oldRoad',
    tunnel: 'tunnel',
    west: 'western',
    east: 'eastern',
    north: 'northern',
    outer: 'kora',
    walk: 'panorama',
  }
  const route = mapped[value?.layerKey ?? '']
  if (d.trails.includes(route)) t.trail = route
  if (validDate(value?.date)) t.date = value.date
  const key = d.spots.find((k) => value?.photoKey && sceneInfo[k].file === value.photoKey)
  if (key) t.spot = key
  if (value?.mode === 'terrain' && value.layerKey === 'upper-yubeng' && id === 'meili') t.spot = 'yubeng'
  return {
    shot: snapshot(t, { mode: value?.mode === 'terrain' ? 'terrain' : 'scenic' }),
    unmatched: Boolean(value?.mode === 'photo' && value.photoKey && !key),
  }
}
export function getLibrary(): Library {
  const state = read(localKeys.library) as Partial<Library> | null
  const result: Library = { active: null, memory: {}, recent: [], hearts: [] }
  const ids = (raw: unknown) =>
    Array.isArray(raw) ? [...new Set(raw.filter((x) => restoreId(x)) as AreaId[])] : []
  if (state && typeof state === 'object') {
    result.hearts = ids(state.hearts)
    result.recent = ids(state.recent)
    for (const id of areaIds) {
      const visit = validScene(state.memory?.[id])
      if (visit?.trip.destination === id) result.memory[id] = visit
    }
    if (state.active && restoreId(state.active) && result.memory[state.active])
      result.active = state.active
  } else {
    const legacy = migrateTrip(read(localKeys.trip))
    if (legacy) {
      result.memory.lake = snapshot(legacy)
      result.recent = ['lake']
      result.active = 'lake'
    }
    // 旧版单地点记录优先保留。地图集未收录的照片不套用到另一张实拍上。
    const previous = oldAtlas()
    result.hearts = ids(previous?.heart)
    result.recent = ids([...ids(previous?.recent), ...result.recent])
    for (const id of areaIds) {
      const view = previous?.memory?.[id]
      if (view && !result.memory[id]) {
        const { shot, unmatched } = decodePreview(id, view)
        if (!unmatched) result.memory[id] = shot
      }
    }
    const active = restoreId(previous?.active)
    if (!result.active && active && result.memory[active]) result.active = active
  }
  return result
}
function attachedJourney(): JourneyPlan | null {
  if (typeof document === 'undefined') return null
  try {
    const node = document.getElementById('vista-journey')
    const data = node?.textContent ? JSON.parse(node.textContent) : null
    return data && typeof data.id === 'string' && Array.isArray(data.stops) ? data : null
  } catch {
    return null
  }
}
export function journeyKey() {
  const supplied = attachedJourney()
  return localKeys.journeys + (supplied ? '.' + supplied.id : '')
}
export function getJourneys(): Journeys {
  const sample = attachedJourney()
  const saved =
    (read(journeyKey()) as Journeys | null) ?? (sample ? { list: [sample], selected: sample.id } : null)
  if (saved && Array.isArray(saved.list)) {
    const list = saved.list
      .filter(
        (j) => j && typeof j.id === 'string' && typeof j.name === 'string' && Array.isArray(j.stops),
      )
      .map((j) => ({
        ...j,
        transfers: j.transfers ?? {},
        stops: j.stops.flatMap((stop) => {
          const view = validScene(stop)
          return view && typeof stop.id === 'string'
            ? [
                {
                  ...view,
                  id: stop.id,
                  day: validDate(stop.day) ? stop.day : '',
                  note: typeof stop.note === 'string' ? stop.note : '',
                },
              ]
            : []
        }),
      }))
    if (list.length)
      return { list, selected: list.some((j) => j.id === saved.selected) ? saved.selected : list[0].id }
  }
  const draft = newJourney('我的旅程')
  const prior = oldAtlas()
  if (!saved && Array.isArray(prior?.stops)) {
    for (const stop of prior.stops) {
      const id = restoreId(stop?.id)
      if (!id) continue
      const { shot, unmatched } = decodePreview(id, stop.settings)
      draft.stops.push({
        ...shot,
        id: crypto.randomUUID(),
        day: validDate(stop.day) ? stop.day : '',
        note: unmatched ? '旧版取景图未收录，日期和目的地已保留，请重新选定机位。' : '',
      })
    }
  }
  return { list: [draft], selected: draft.id }
}
export function linkKey(first: Visit, next: Visit) {
  return first.id + '--' + next.id
}
export function insertStop(collection: Journeys, view: Snapshot) {
  const current = collection.list.find((item) => item.id === collection.selected)!
  const stop: Visit = { ...view, id: crypto.randomUUID(), day: '', note: '' }
  return {
    ...collection,
    list: collection.list.map((j) => (j === current ? { ...j, stops: [...j.stops, stop] } : j)),
  }
}
export function saveLibrary(next: Library) {
  return writeLocal(localKeys.library, next)
}
export function itineraryConflict(stops: Visit[], index: number) {
  const item = stops[index]
  return Boolean(item.day && stops.slice(0, index).some((s) => s.day && s.day > item.day))
}
