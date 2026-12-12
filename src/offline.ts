import { asset } from './assets'
import { areaIds, coverPath, type AreaId } from './data/catalog'
import inventory from './data/inventory.json' with { type: 'json' }
import type { JourneyPlan } from './personal'
export { inventory }
export const standalone = () => Boolean(document.documentElement.dataset.packs)
export const canStore = () =>
  !standalone() && import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window
const prefix = (id: AreaId) => 'alpine-vista-area:' + id + ':'
const keyFor = (id: AreaId) => prefix(id) + inventory[id].revision
export const megabytes = (bytes: number) => (bytes / 1048576).toFixed(1) + ' MB'
type Progress = (current: number, total: number) => void
export async function localPacks() {
  if (!canStore()) return []
  const ready: AreaId[] = []
  for (const id of areaIds) {
    if (!(await caches.has(keyFor(id)))) continue
    const store = await caches.open(keyFor(id))
    const entries = await store.keys()
    if (
      inventory[id].files.every((f) =>
        entries.some((req) => req.url === new URL('./' + f.path, location.href).href),
      )
    )
      ready.push(id)
  }
  return ready
}
async function verified(path: string, hash: string | undefined, signal: AbortSignal) {
  const r = await fetch(asset(path), { signal })
  if (!r.ok) throw Error('资源不可用 · ' + path)
  const bytes = await r.arrayBuffer()
  if (hash) {
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    const actual = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
    if (actual !== hash) throw Error('资源校验失败 · ' + path)
  }
  return bytes
}
export async function clearArea(id: AreaId, olderOnly = false) {
  for (const name of await caches.keys())
    if (name.startsWith(prefix(id)) && (!olderOnly || name !== keyFor(id))) await caches.delete(name)
}
function mime(path: string) {
  return path.endsWith('.webp')
    ? 'image/webp'
    : path.endsWith('.json')
      ? 'application/json'
      : 'application/octet-stream'
}
export async function cacheArea(id: AreaId, progress: Progress, signal: AbortSignal) {
  if (!canStore()) throw Error('当前浏览器不支持缓存，请导出离线文件')
  const pack = inventory[id],
    name = keyFor(id)
  const store = await caches.open(name)
  let count = 0
  try {
    for (const file of pack.files) {
      const bytes = await verified(file.path, file.sha256, signal)
      await store.put(
        './' + file.path,
        new Response(bytes, { headers: { 'content-type': mime(file.path) } }),
      )
      progress(++count, pack.files.length)
    }
    await clearArea(id, true)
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
  if (!ids.length || plan?.stops.some((s) => !ids.includes(s.trip.destination)))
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
