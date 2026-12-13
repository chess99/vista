import catalog from '../shared/generated/yuxi.json' with { type: 'json' }
import { trails } from '../shared/routes.ts'
import { vistaQuery, previewPath } from '../shared/navigation.ts'
export { walkUrl } from '../shared/navigation.ts'
import {
  isLight,
  preferredLight,
  recents,
  type Stop,
  type Shot,
  type TimeOfDay,
} from '../shared/records.ts'

export type Walk = Stop & { region: 'yuxi' }
export const sites = catalog.places
export type Site = (typeof sites)[number]
export const routes = trails
export const points = sites.reduce((sum, d) => sum + d.spots.length, 0)
export const regionName = '云南玉溪'
export const periods = { day: '晴昼', dusk: '黄昏', night: '星夜' } as const
const byId = new Map(sites.map((d) => [d.id, d]))
export const siteOf = (walk: Walk) => byId.get(walk.site)!
export const onlineEdition = () =>
  typeof document !== 'undefined' && !document.documentElement.dataset.packs
export function validWalk(raw: unknown): Walk | null {
  if (!raw || typeof raw !== 'object') return null
  const { region, site, index, light } = raw as Walk
  const d = byId.get(site)
  return region === 'yuxi' && d && Number.isInteger(index) && d.spots[index] && isLight(light)
    ? { region, site, index, light }
    : null
}
export function walkAt(site: string, index = 0, light?: TimeOfDay): Walk {
  const d = byId.get(site) ?? sites[0]
  if (!Number.isInteger(index) || !d.spots[index]) index = 0
  const preset = preferredLight(d.id, index)
  return { region: 'yuxi', site: d.id, index, light: light ?? preset }
}
export function latestWalk(site?: string) {
  for (const r of recents()) {
    const walk = validWalk(r)
    if (walk && (!site || walk.site === site)) return walk
  }
  return null
}
export function fromQuery(params: URLSearchParams): Walk {
  const site = params.get('site'),
    light = params.get('light')
  if (!site || !byId.has(site)) return latestWalk() ?? walkAt(sites[0].id)
  return walkAt(site, Number(params.get('spot')) - 1, isLight(light) ? light : undefined)
}
export function regionUrl(w: Walk, atlas = false) {
  return './' + vistaQuery(w, atlas ? 'atlas' : 'map')
}
export const walkStill = (w: Walk) => './' + previewPath(w)
export function walkCover(w: Walk) {
  if (w.site === 'fuxian' && w.index === 0 && w.light === 'day') return './covers/yuxi.webp'
  if (
    (w.site === 'fuxian' && w.index === 0 && w.light === 'dusk') ||
    (w.site === 'qinghua' && w.index === 5 && w.light === 'night') ||
    (w.site === 'ailao' && w.index === 1 && w.light === 'day') ||
    (w.site === 'nanuo' && w.index === 0 && w.light === 'dusk')
  )
    return './regions/yuxi/' + w.site + '-' + w.light + '.webp'
  return walkStill(w)
}
export function walkForPhoto(pic: Shot) {
  const place = byId.get(pic.dest)
  if (!place) return null
  const index =
    place.spots[pic.index]?.title === pic.spot
      ? pic.index
      : place.spots.findIndex((s) => s.title === pic.spot)
  return index >= 0 ? walkAt(pic.dest, index, pic.time) : null
}
export function normalize(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·.，,、/／-]+/gu, '')
}
const aliases: Record<string, string[]> = {
  fuxian: ['禄充村', '禄充', '抚仙湖畔', 'Luchong'],
  caravan: ['十里河古道'],
  qinghua: ['青花瓷', '玉溪陶瓷厂'],
  ailao: ['金山原始森林公园'],
}
export function searchWalks(input: string) {
  const q = normalize(input).replace(/^(云南省?)?(玉溪市?)?/, '')
  if (!q) return sites.map((d) => walkAt(d.id))
  const rows: { weight: number; walk: Walk }[] = []
  for (const d of sites) {
    const fields = [d.name, d.id, d.district, d.area, d.theme, ...(aliases[d.id] ?? [])].map(normalize)
    const match = fields.some((t) => t === q)
    const prefix = normalize(d.name)
    const term = q.startsWith(prefix) ? q.slice(prefix.length) : q
    const spots = d.spots.flatMap((s, i) => (term && normalize(s.title).includes(term) ? [i] : []))
    if (match) rows.push({ weight: 0, walk: walkAt(d.id) })
    else if (spots.length)
      for (const i of spots)
        rows.push({ weight: normalize(d.spots[i].title) === term ? 1 : 2, walk: walkAt(d.id, i) })
    else if (fields.some((t) => t.includes(q)) || normalize(d.district + d.name).includes(q))
      rows.push({ weight: 3, walk: walkAt(d.id) })
  }
  return rows.sort((a, b) => a.weight - b.weight).map((r) => r.walk)
}
