import {
  initialTrip,
  keys,
  weatherLabels,
  spots,
  trails,
  campInfo,
  type Trip,
  sceneInfo,
  bySa,
  bySa3,
  ridgeRefs,
  getSource,
} from './data/place.ts'
import type { Frame, Ratio } from './engine/framing.ts'
import { formatTime } from './sun.ts'

export const localKeys = { trip: 'vista.trip.v1', plans: 'vista.plans.v1' }
export type Plan = { id: string; trip: Trip; frame: Frame; name: string }
export type Picture = {
  id: string
  created: number
  trip: Trip
  frame: Frame
  ratio: Ratio
  exposure: number
  image: Blob
}
export function isTrip(v: unknown): v is Trip {
  if (typeof v !== 'object' || !v) return false
  const t = v as Trip
  return (
    (t.buffer === undefined || [0, 15, 30, 45].includes(t.buffer)) &&
    keys(spots).includes(t.spot) &&
    keys(trails).includes(t.trail) &&
    keys(weatherLabels).includes(t.weather) &&
    (t.camp === null || keys(campInfo).includes(t.camp)) &&
    Number.isInteger(t.minute) &&
    t.minute >= 0 &&
    t.minute < 1440 &&
    typeof t.date === 'string' &&
    /^20\d\d-\d\d-\d\d$/.test(t.date) &&
    Number.isFinite(Date.parse(t.date)) &&
    new Date(t.date).toISOString().slice(0, 10) === t.date
  )
}
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as unknown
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
export function getTrip() {
  const raw = read(localKeys.trip)
  return isTrip(raw) ? raw : initialTrip
}
export function getPlans(): Plan[] {
  const items = read(localKeys.plans)
  return Array.isArray(items)
    ? items.filter(
        (i) =>
          i &&
          isTrip(i.trip) &&
          typeof i.name === 'string' &&
          i.frame &&
          Number.isFinite(i.frame.zoom) &&
          Number.isFinite(i.frame.x) &&
          Number.isFinite(i.frame.y),
      )
    : []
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
    .filter((p) => p && isTrip(p.trip) && p.frame && p.image)
    .sort((a, b) => b.created - a.created)
    .map((p) => ({
      ...p,
      image: p.image instanceof Blob ? p.image : new Blob([p.image], { type: 'image/jpeg' }),
    }))
}
export async function addPhoto(photo: Picture) {
  const bytes = await photo.image.arrayBuffer()
  return usePhotos('readwrite', (s) => s.put({ ...photo, image: bytes }))
}
export const removePhoto = (id: string) => usePhotos('readwrite', (s) => s.delete(id))

export function photoLicense(spot: Trip['spot']) {
  const meta = sceneInfo[spot]
  const name = meta.license === bySa3 ? 'CC BY-SA 3.0' : 'CC BY-SA 4.0'
  const source = meta.file
    ? meta.author + ' ' + getSource(meta.file)
    : 'ImageGen, references ' +
      ridgeRefs.map((r) => r.author + ' ' + r.url + ' ' + r.license).join(' / ')
  return (
    'Alpine Vista | simulated lighting, weather, seasons and crop | ' +
    source +
    ' | ' +
    name +
    ' ' +
    (meta.license || bySa)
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
    sceneInfo[t.spot].name + ' · 厄希嫩湖模拟取景 ' + t.date + ' ' + formatTime(t.minute),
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
