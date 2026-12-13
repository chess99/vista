// 与远境地图集共用的浏览器记录。只依赖标准 Web API，避免给地图集引入三维引擎。
export interface WalkCamera {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  air: boolean
  zoom: number
}

export type TimeOfDay = 'day' | 'dusk' | 'night'
type Site = { id: string }
export type Stop = { site: string; index: number; light: TimeOfDay }
export type Activity = Stop & { region: string; updated: number }
// public/photos 的原始取景时光，网站按需补载另外两种真实渲染。
export function posterLight(id: string, index: number): TimeOfDay {
  if (id === 'qinghua')
    return [2, 5, 6].includes(index) ? 'night' : [4, 7].includes(index) ? 'dusk' : 'day'
  if (id === 'xie' || id === 'xiaowan' || ((id === 'park' || id === 'nieer') && index === 0))
    return 'dusk'
  return 'day'
}
export const preferredLight = (id: string, index: number): TimeOfDay =>
  id === 'nanuo' && index === 0 ? 'dusk' : posterLight(id, index)
export const recentKey = 'vista.activity.v1'
export function isLight(t: unknown): t is TimeOfDay {
  return t === 'day' || t === 'dusk' || t === 'night'
}
export function recents(): Activity[] {
  try {
    const list = JSON.parse(localStorage.getItem(recentKey) ?? '[]')
    if (Array.isArray(list))
      return list.filter(
        (v) =>
          v &&
          typeof v.region === 'string' &&
          typeof v.site === 'string' &&
          Number.isInteger(v.index) &&
          isLight(v.light) &&
          Number.isFinite(v.updated),
      )
  } catch {}
  return []
}
export function rememberStop(region: string, stop: Stop) {
  const list = recents().filter((r) => r.region !== region || r.site !== stop.site)
  list.unshift({ ...stop, region, updated: Date.now() })
  try {
    localStorage.setItem(recentKey, JSON.stringify(list.slice(0, 200)))
  } catch {}
}
type Visits = Record<string, number[]>
export interface Shot {
  kind: 'walk'
  view?: WalkCamera
  id: string
  dest: string
  place: string
  spot: string
  index: number
  time: TimeOfDay
  created: number
  image: Blob
}
export const journalKey = 'yuxi-visits-v1'
// V1 numbers refer to the old walk. Each row is indexed by its old stop,
// including the nearest equivalent for a stop whose exact subject was retired.
const previousStops: Record<string, number[]> = {
  qinghua: [0, 4, 3, 2, 6],
  ailao: [1, 3],
  nanen: [0, 4, 3, 2],
  shimen: [1, 3, 6, 4],
  mingxing: [2, 1, 0, 3],
  fuxian: [0, 1, 3, 2, 4, 5],
  nieer: [0, 1, 3, 2],
  xiushan: [2, 1, 0, 3],
  qilu: [0, 2, 1, 3],
  wanyao: [0, 2, 1, 3],
  zhega: [1, 3, 0, 2],
  fossils: [4, 2, 3, 1, 0],
  lijiashan: [3, 2, 1, 0],
  gushan: [0, 3, 1, 4, 2],
}
function updatedVisits(legacy: Visits) {
  const visits: Visits = Object.create(null)
  // Keep previously reached subjects when their stop moves within or between routes.
  const add = (place: string, index: number) => {
    const list = (visits[place] ??= [])
    if (!list.includes(index)) list.push(index)
  }
  for (const [place, list] of Object.entries(legacy)) {
    if (!Array.isArray(list)) continue
    for (const n of list) {
      if (!Number.isInteger(n) || n < 0) continue
      // Ten Mile River and its historic furnaces now have a separate walk.
      if (place === 'ailao' && (n === 2 || n === 3)) add('caravan', n === 2 ? 1 : 4)
      else add(place, previousStops[place]?.[n] ?? n)
    }
  }
  return visits
}

export function decodeJournal(store: unknown) {
  const raw = store as { version?: number; visits?: Visits; favorites?: unknown[] } | null
  const prior = raw?.visits && typeof raw.visits === 'object' ? raw.visits : {}
  const input = (raw?.version ?? 1) >= 2 ? prior : updatedVisits(prior)
  const visits: Visits = Object.create(null)
  for (const [place, indices] of Object.entries(input)) {
    if (/^[a-z][a-z0-9-]{0,63}$/.test(place) && Array.isArray(indices))
      visits[place] = [...new Set(indices.filter((i) => Number.isInteger(i) && i >= 0))]
  }
  const favorites = new Set(
    Array.isArray(raw?.favorites) ? raw.favorites.filter((v): v is string => typeof v === 'string') : [],
  )
  return { visits, favorites }
}
export class Journal {
  visits: Visits = Object.create(null)
  favorites = new Set<string>()
  saved = true
  constructor() {
    this.reload()
  }
  reload() {
    try {
      const { visits, favorites } = decodeJournal(JSON.parse(localStorage.getItem(journalKey) ?? '{}'))
      this.visits = visits
      this.favorites = favorites
      this.saved = true
    } catch {
      this.saved = false
    }
  }
  mark(dest: Site, i: number) {
    if (this.saved) this.reload()
    const entries = (this.visits[dest.id] ??= [])
    if (entries.includes(i)) return false
    entries.push(i)
    this.persist()
    return true
  }
  toggle(id: string) {
    if (this.saved) this.reload()
    if (this.favorites.has(id)) this.favorites.delete(id)
    else this.favorites.add(id)
    this.persist()
  }
  private persist() {
    try {
      localStorage.setItem(
        journalKey,
        JSON.stringify({ version: 2, visits: this.visits, favorites: [...this.favorites] }),
      )
      this.saved = true
    } catch {
      this.saved = false
    }
  }
  seen(d: Site, i?: number) {
    return i === undefined ? !!this.visits[d.id]?.length : !!this.visits[d.id]?.includes(i)
  }
  count(d: Site) {
    return this.visits[d.id]?.length ?? 0
  }
}
