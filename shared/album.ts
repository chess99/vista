import { isLight, type Shot } from './records.ts'
export type RawPhoto = {
  id: string
  created: number
  image: Blob
  kind?: string
  [key: string]: unknown
}
type StoredPhoto = Omit<RawPhoto, 'image'> & { image: Blob | ArrayBuffer }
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

// 保留 Blob 的读取能力。新照片存字节，兼容限制持久化 Blob 的 WebKit。
export async function allPhotos(): Promise<RawPhoto[]> {
  const rows = await usePhotos<StoredPhoto[]>('readonly', (s) => s.getAll())
  return rows
    .flatMap((row) => {
      if (
        !row ||
        typeof row.id !== 'string' ||
        !Number.isFinite(row.created) ||
        !(row.image instanceof Blob || row.image instanceof ArrayBuffer)
      )
        return []
      return [
        {
          ...row,
          id: row.id,
          created: Number(row.created),
          image: row.image instanceof Blob ? row.image : new Blob([row.image], { type: 'image/jpeg' }),
        },
      ]
    })
    .sort((a, b) => b.created - a.created)
}
export function isShot(p: RawPhoto): p is RawPhoto & Shot {
  return (
    p.kind === 'walk' &&
    typeof p.dest === 'string' &&
    typeof p.place === 'string' &&
    typeof p.spot === 'string' &&
    isLight(p.time) &&
    Number.isInteger(p.index)
  )
}
export async function savePhoto<T extends { id: string; image: Blob; created: number }>(photo: T) {
  const image = await photo.image.arrayBuffer()
  return usePhotos('readwrite', (s) => s.put({ ...photo, image }))
}
export const removePhoto = (id: string) => usePhotos('readwrite', (s) => s.delete(id))
