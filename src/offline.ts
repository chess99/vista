import { asset } from './assets'
import { areaIds, coverPath, type AreaId } from './data/catalog'
import inventory from './data/inventory.json' with { type: 'json' }
import type { JourneyPlan } from './personal'
export type CacheId = AreaId | 'yuxi'
export { inventory }
type FileEntry = { path: string; size: number; sha256: string; type?: string; decoded?: string }
type Pack = { revision: string; size: number; files: FileEntry[] }
const cityManifest = 'regions/yuxi-pack.json'
let walkPack: Promise<Pack> | null = null
export function cityPack() {
  walkPack ??= fetch('./' + cityManifest)
    .then(async (response) => {
      if (!response.ok) throw Error('无法获取玉溪离线清单')
      const pack: Pack = await response.json()
      if (
        !Array.isArray(pack.files) ||
        !pack.files.length ||
        !pack.files.every(
          (f) =>
            /^(?:yuxi|regions\/yuxi)\//.test(f.path) &&
            !f.path.includes('..') &&
            /^[a-f0-9]{64}$/.test(f.sha256),
        )
      )
        throw Error('玉溪离线清单异常')
      return pack
    })
    .catch((e) => {
      walkPack = null
      throw e
    })
  return walkPack
}
const lookup = async (id: CacheId): Promise<Pack> => (id === 'yuxi' ? cityPack() : inventory[id])
export const standalone = () => Boolean(document.documentElement.dataset.packs)
export const canStore = () =>
  !standalone() && import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window
const prefix = (id: CacheId) => 'alpine-vista-area:' + id + ':'
const keyFor = (id: CacheId, pack: Pack) => prefix(id) + pack.revision
export const megabytes = (bytes: number) => (bytes / 1048576).toFixed(1) + ' MB'
type Progress = (current: number, total: number) => void
export async function localPacks() {
  if (!canStore()) return []
  const ready: CacheId[] = []
  for (const id of [...areaIds, 'yuxi'] as const) {
    const pack = await lookup(id).catch(() => null)
    if (!pack || !(await caches.has(keyFor(id, pack)))) continue
    const store = await caches.open(keyFor(id, pack))
    const entries = new Set((await store.keys()).map((req) => req.url))
    if (pack.files.every((f) => entries.has(new URL('./' + f.path, location.href).href))) ready.push(id)
  }
  return ready
}
async function verified(path: string, hash: string | undefined, signal: AbortSignal, decoded?: string) {
  const r = await fetch(asset(path), { signal })
  if (!r.ok) throw Error('资源不可用 · ' + path)
  const bytes = await r.arrayBuffer()
  if (hash) {
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    const actual = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
    if (actual !== hash && actual !== decoded) throw Error('资源校验失败 · ' + path)
  }
  return bytes
}
export async function clearArea(id: CacheId, keep?: string) {
  for (const name of await caches.keys())
    if (name.startsWith(prefix(id)) && name !== keep) await caches.delete(name)
}
function mime(path: string) {
  return path.endsWith('.webp')
    ? 'image/webp'
    : path.endsWith('.json')
      ? 'application/json'
      : 'application/octet-stream'
}
export async function cacheArea(id: CacheId, progress: Progress, signal: AbortSignal) {
  if (!canStore()) throw Error('当前浏览器不支持缓存，请导出离线文件')
  const pack = await lookup(id)
  const name = keyFor(id, pack)
  const store = await caches.open(name)
  let count = 0
  try {
    const write = async (file: FileEntry) => {
      const bytes = await verified(file.path, file.sha256, signal, file.decoded)
      signal.throwIfAborted()
      await store.put(
        './' + file.path,
        new Response(bytes, { headers: { 'content-type': file.type ?? mime(file.path) } }),
      )
      progress(++count, pack.files.length)
    }
    const width = id === 'yuxi' ? 6 : 1
    for (let i = 0; i < pack.files.length; i += width) {
      const done = await Promise.allSettled(pack.files.slice(i, i + width).map(write))
      const failed = done.find((r) => r.status === 'rejected')
      if (failed) throw failed.reason
    }
    signal.throwIfAborted()
    if (id === 'yuxi') await store.put('./' + cityManifest, Response.json(pack))
    await clearArea(id, name)
  } catch (err) {
    await caches.delete(name)
    throw err
  }
}
// 文件版只提取应用脚本、样式和许可。当前用户界面、相册、表单及浏览历史不随应用分发。
async function offlineCore(signal: AbortSignal) {
  if (!standalone()) {
    const r = await fetch('./vista-core.txt', { signal })
    if (!r.ok) throw Error('无法获取离线程序')
    const text = await r.text()
    if (!text.startsWith('<!doctype html>') || !text.includes('<!--VISTA_MEDIA-->'))
      throw Error('离线程序版本不符')
    return text
  }
  const code = document.getElementById('vista-runtime')
  const style = document.getElementById('vista-css')
  const notice = document.getElementById('notice')
  const icon = document.querySelector('link[rel="icon"]')
  if (!code || !style || !notice) throw Error('此文件不能再次打包')
  return (
    '<!doctype html><html lang="zh-CN" data-packs="__PACKS__"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>远境 Vista · 旅行模拟器</title>' +
    (icon?.outerHTML ?? '') +
    style.outerHTML +
    '</head><body><div id="root"></div><!--VISTA_MEDIA-->' +
    notice.outerHTML +
    code.outerHTML +
    '</body></html>'
  )
}
function base64(bytes: ArrayBuffer) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(new Blob([bytes]))
  })
}
export async function exportPack(
  areas: AreaId[],
  plan: JourneyPlan | null,
  progress: Progress,
  signal: AbortSignal,
) {
  const ids = areaIds.filter((id) => areas.includes(id))
  if (!ids.length || plan?.stops.some((s) => 'walk' in s || !ids.includes(s.trip.destination)))
    throw Error('请包含旅程涉及的全部地点')
  const html = await offlineCore(signal)
  const files: Array<{ path: string; sha256?: string }> = ids.flatMap((k) => inventory[k].files)
  for (const id of areaIds)
    for (const variant of ['', '-sm', '-map'] as const) files.push({ path: coverPath(id, variant) })
  const page = html.replace('__PACKS__', ids.join(','))
  const tag = '<!--VISTA_MEDIA-->'
  const index = page.indexOf(tag)
  if (index < 0 || !page.endsWith('</html>')) throw Error('离线程序不完整')
  // 仅替换正文里的第一个插槽。打包程序的源代码中也包含相同字符串。
  const first = page.slice(0, index),
    last = page.slice(index + tag.length)
  const result: BlobPart[] = [first]
  if (plan) {
    const data = JSON.stringify(plan).replaceAll('<', '\\u003c')
    result.push('<script id="vista-journey" type="application/json">' + data + '</script>')
  }
  let count = 0
  for (const { path, sha256 } of files) {
    const bytes = await verified(path, sha256, signal)
    const payload = await base64(bytes)
    result.push(
      '<script type="application/octet-stream" data-mime="' +
        mime(path) +
        '" id="file:' +
        path +
        '">' +
        payload +
        '</script>',
    )
    progress(++count, files.length)
  }
  signal.throwIfAborted()
  result.push(last)
  return new Blob(result, { type: 'text/html;charset=utf-8' })
}
