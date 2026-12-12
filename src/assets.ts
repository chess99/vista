// 网页直接读取静态资源，单文件版首次用到某个资源时才解码对应的数据块。
const urls = new Map<string, string>()
export function installedAreas<T extends string>(ids: readonly T[]): T[] {
  const allow = document.documentElement.dataset.packs?.split(',')
  return ids.filter((key) => !allow || allow.includes(key))
}

export function asset(path: string) {
  if (typeof document === 'undefined') return './' + path
  const current = urls.get(path)
  if (current) return current
  const node = document.getElementById('file:' + path)
  if (!node) return './' + path
  const base64 = node.textContent ?? ''
  const data = atob(base64)
  const bytes = new Uint8Array(data.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = data.charCodeAt(i)
  const blob = new Blob([bytes], { type: node.dataset.mime })
  const url = URL.createObjectURL(blob)
  node.remove()
  urls.set(path, url)
  return url
}
