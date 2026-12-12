import {
  keys,
  weatherLabels,
  type Trip,
  sceneInfo,
  licenceName,
  ridgeRefs,
  getSource,
} from './data/place.ts'
import { destinations, restoreId } from './data/catalog.ts'
import { ratios, type Frame, type Ratio } from './engine/framing.ts'
import { formatTime } from './sun.ts'

export const localKeys = {
  trip: 'vista.trip.v1',
  legacyPlans: 'vista.plans.v1',
  plans: 'vista.plans.v2',
  library: 'vista.world.v2',
  journeys: 'vista.journeys.v2',
}
export type Plan = {
  id: string
  trip: Trip
  frame: Frame
  name: string
  ratio?: Ratio
  exposure?: number
}
export type Picture = {
  id: string
  created: number
  trip: Trip
  frame: Frame
  ratio: Ratio
  exposure: number
  image: Blob
}
export function validDate(date: unknown): date is string {
  return (
    typeof date === 'string' &&
    /^20\d\d-\d\d-\d\d$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  )
}
export function isTrip(v: unknown): v is Trip {
  if (!v || typeof v !== 'object') return false
  const t = v as Trip
  const id = restoreId(t.destination)
  if (!id) return false
  const d = destinations[id]
  return (
    t.version === d.version &&
    (t.buffer === undefined || [0, 15, 30, 45].includes(t.buffer)) &&
    d.spots.includes(t.spot) &&
    d.trails.includes(t.trail) &&
    keys(weatherLabels).includes(t.weather) &&
    (t.camp === null || d.stays.includes(t.camp)) &&
    (!t.nights || (Array.isArray(t.nights) && t.nights.every((n) => d.stays.includes(n)))) &&
    Number.isInteger(t.minute) &&
    t.minute >= 0 &&
    t.minute < 1440 &&
    validDate(t.date)
  )
}
export function migrateTrip(input: unknown): Trip | null {
  if (!input || typeof input !== 'object') return null
  const migrated = 'destination' in input ? input : { ...input, destination: 'lake', version: 1 }
  return isTrip(migrated) ? migrated : null
}
export function validFrame(f: unknown): f is Frame {
  if (!f || typeof f !== 'object') return false
  const frame = f as Frame
  return (
    [frame.x, frame.y, frame.zoom].every(Number.isFinite) &&
    frame.zoom >= 1 &&
    frame.zoom <= 4 &&
    frame.x >= 0 &&
    frame.x <= 1 &&
    frame.y >= 0 &&
    frame.y <= 1
  )
}
export function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}
export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function getPlans(): Plan[] {
  const stored = read(localKeys.plans)
  const source = stored ?? read(localKeys.legacyPlans)
  if (!Array.isArray(source)) return []
  return source.flatMap((item) => {
    const t = migrateTrip(item?.trip)
    if (!t || typeof item.id !== 'string' || typeof item.name !== 'string' || !validFrame(item.frame))
      return []
    return [{ ...item, trip: t }]
  })
}
let database: Promise<IDBDatabase> | undefined
function db() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('vista.album', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('photos', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(new Error('blocked'))
  })
  return database
}
async function usePhotos<T>(
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const connection = await db()
  return new Promise((resolve, reject) => {
    const tx = connection.transaction('photos', mode)
    const r = fn(tx.objectStore('photos'))
    tx.oncomplete = () => resolve(r.result)
    tx.onabort = () => reject(tx.error)
    tx.onerror = () => reject(tx.error)
  })
}
// 部分 WebKit 环境不允许 IndexedDB 直接持久化 Blob。按字节存储，保留已有记录的读取能力。
type StoredPicture = Omit<Picture, 'image'> & { image: ArrayBuffer | Blob }
export async function readPhotos(): Promise<Picture[]> {
  const photos = await usePhotos<StoredPicture[]>('readonly', (s) => s.getAll())
  return photos
    .flatMap((p) => {
      const trip = migrateTrip(p?.trip)
      if (!trip || !validFrame(p.frame) || !p.image || !Object.hasOwn(ratios, p.ratio)) return []
      return [
        {
          ...p,
          trip,
          image: p.image instanceof Blob ? p.image : new Blob([p.image], { type: 'image/jpeg' }),
        },
      ]
    })
    .sort((a, b) => b.created - a.created)
}
export async function addPhoto(photo: Picture) {
  const bytes = await photo.image.arrayBuffer()
  return usePhotos('readwrite', (s) => s.put({ ...photo, image: bytes }))
}
export const removePhoto = (id: string) => usePhotos('readwrite', (s) => s.delete(id))

export function photoLicense(spot: Trip['spot']) {
  const meta = sceneInfo[spot]
  const credit = meta.file
    ? meta.author + ' ' + getSource(meta.file)
    : spot === 'ridge'
      ? 'ImageGen, references ' +
        ridgeRefs.map((r) => r.author + ' ' + r.url + ' ' + r.license).join(' / ')
      : 'ImageGen based on 3D terrain. Contains modified Copernicus Sentinel data 2025 and Copernicus DEM GLO-30.'
  return (
    'Alpine Vista | simulated lighting, weather, seasons and crop | ' +
    credit +
    ' | ' +
    licenceName(spot) +
    ' ' +
    meta.license
  )
}
export function xml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}
// JPEG APP1 中保存引文和许可，画面本身不覆盖 UI 或水印。
export function creditJpeg(blob: Blob, t: Trip) {
  const note = xml(photoLicense(t.spot))
  const title = xml(
    sceneInfo[t.spot].name +
      ' · ' +
      destinations[t.destination].title +
      '模拟取景 ' +
      t.date +
      ' ' +
      formatTime(t.minute),
  )
  const data = new TextEncoder().encode(
    'http://ns.adobe.com/xap/1.0/\0' +
      '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
      '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">' +
      '<dc:title><rdf:Alt><rdf:li xml:lang="x-default">' +
      title +
      '</rdf:li></rdf:Alt></dc:title>' +
      '<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">' +
      note +
      '</rdf:li></rdf:Alt></dc:rights>' +
      '</rdf:Description></rdf:RDF></x:xmpmeta>',
  )
  return new Blob(
    [
      blob.slice(0, 2),
      new Uint8Array([255, 225, (data.length + 2) >> 8, (data.length + 2) & 255]),
      data,
      blob.slice(2),
    ],
    { type: 'image/jpeg' },
  )
}
export function download(data: Blob, filename: string) {
  const url = URL.createObjectURL(data)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function photoName(t: Trip) {
  return (
    '远境-' +
    sceneInfo[t.spot].name +
    '-' +
    t.date +
    '-' +
    formatTime(t.minute).replace(':', '') +
    '.jpg'
  )
}
