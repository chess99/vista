// 所有入口通过同一套旅程模型追加站点。区域程序无须加载摄影引擎或改写其快照。
import type { Stop } from './records.ts'

export const journeysKey = 'vista.journeys.v2'
export type VisitDetails = { id: string; day: string; note: string }
export type Plan<T> = {
  id: string
  name: string
  stops: (T & VisitDetails)[]
  transfers: Record<string, string>
}
export type Collection<T> = { list: Plan<T>[]; selected: string }

export function createJourney<T>(name: string): Plan<T> {
  return { id: crypto.randomUUID(), name, stops: [], transfers: {} }
}
export function appendStop<T extends object>(collection: Collection<T>, view: T): Collection<T> {
  const current = collection.list.find((item) => item.id === collection.selected)
  if (!current || !Array.isArray(current.stops)) throw new Error('未找到当前旅程')
  const stop = { ...view, id: crypto.randomUUID(), day: '', note: '' }
  return {
    ...collection,
    list: collection.list.map((j) => (j === current ? { ...j, stops: [...j.stops, stop] } : j)),
  }
}
export function appendWalk(stop: Stop) {
  const raw = localStorage.getItem(journeysKey)
  let collection: Collection<object>
  if (raw === null) {
    const draft = createJourney<object>('我的旅程')
    collection = { list: [draft], selected: draft.id }
  } else collection = JSON.parse(raw)
  // 非法或未知结构由主入口处理，避免用空行程覆盖已有记录。
  const next = appendStop(collection, { walk: { region: 'yuxi', ...stop } })
  localStorage.setItem(journeysKey, JSON.stringify(next))
}
