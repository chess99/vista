import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import assert from 'node:assert/strict'
const digest = (body) => createHash('sha256').update(body).digest('hex')
const mime = {
  html: 'text/html;charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  txt: 'text/plain',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  gz: 'application/octet-stream',
  bin: 'application/octet-stream',
}
export async function makeWalkPack() {
  const files = []
  for (const folder of ['dist/yuxi', 'dist/regions/yuxi']) {
    const entries = await readdir(folder, { recursive: true, withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) continue
      const raw = join(entry.parentPath, entry.name)
      const name = relative('dist', raw).replaceAll('\\', '/')
      const type = mime[name.split('.').at(-1)]
      assert(
        type &&
          entry.isFile() &&
          /^(?:yuxi\/(?:assets\/|fonts\/|licenses\/|models\/|geo\/|materials\/|photos\/)?|regions\/yuxi\/(?:times\/)?)[\w.-]+$/.test(
            name,
          ),
        '未知的区域资产 ' + name,
      )
      const bytes = await readFile(raw)
      const path = name === 'yuxi/index.html' ? 'yuxi/' : name
      // 静态服务可选择以 Content-Encoding: gzip 返回模型。Fetch 可能拿到已解压的 GLB。
      const decoded = bytes[0] === 31 && bytes[1] === 139 ? digest(gunzipSync(bytes)) : undefined
      files.push({ path, size: bytes.length, type, sha256: digest(bytes), decoded })
    }
  }
  files.sort((a, b) => a.path.localeCompare(b.path, 'en'))
  assert((await readFile('dist/yuxi/index.html', 'utf8')).includes('vista-region'))
  const pack = {
    revision: digest(JSON.stringify(files)).slice(0, 14),
    size: files.reduce((t, f) => t + f.size, 0),
    files,
  }
  await writeFile('dist/regions/yuxi-pack.json', JSON.stringify(pack) + '\n')
  console.log('玉溪离线包 · ' + files.length + ' 项 · ' + (pack.size / 1048576).toFixed(1) + ' MiB')
  return pack
}
