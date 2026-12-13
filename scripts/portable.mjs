import { build } from 'vite'
import { makeWalkPack } from './world/walk-pack.mjs'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const dev = process.argv.includes('--dev')
const inventory = JSON.parse(await readFile('src/data/inventory.json', 'utf8'))
const out = await build({
  logLevel: 'error',
  publicDir: false,
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: 1_000_000,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = (Array.isArray(out) ? out : [out]).flatMap((result) => result.output)
const bundles = files.filter((f) => f.type === 'chunk')
if (bundles.length !== 1) throw new Error('需要单文件构建')
const style = files.find((f) => f.fileName.endsWith('.css')).source
const code = bundles[0].code.replace(/<\/script/gi, '<\\/script')
const svg = await readFile('public/mark.svg')
const notices = (await readFile('public/NOTICE.txt', 'utf-8')).replace(/<\/script/gi, '<\\/script')
const shell =
  '<!doctype html><html lang="zh-CN" data-packs="__PACKS__"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#152523"><title>远境 Vista · 旅行模拟器</title><link rel="icon" href="data:image/svg+xml;base64,' +
  svg.toString('base64') +
  '"><style id="vista-css">*{box-sizing:border-box}body{margin:0;background:#162320;color:white}#root{height:100dvh}' +
  style +
  '</style></head><body><div id="root"></div><!--VISTA_MEDIA--><script type="text/plain" id="notice">' +
  notices +
  '</script><script id="vista-runtime" type="module">' +
  code +
  '</script></body></html>'
const core = 'vista-core.txt'
await writeFile(join(dev ? 'public' : 'dist', core), shell)
if (!dev) {
  const covers = (await readdir('public/covers'))
    .filter((n) => n.endsWith('.webp'))
    .sort()
    .map((n) => 'covers/' + n)
  const all = Object.keys(inventory)
  const media = async (path) => {
    const body = await readFile(join('public', path))
    const mime = path.endsWith('.webp')
      ? 'image/webp'
      : path.endsWith('.json')
        ? 'application/json'
        : 'application/octet-stream'
    return (
      '<script type="application/octet-stream" data-mime="' +
      mime +
      '" id="file:' +
      path +
      '">' +
      body.toString('base64') +
      '</script>'
    )
  }
  const common = await Promise.all(covers.filter((c) => !c.startsWith('covers/yuxi')).map(media))
  const blocks = {}
  for (const id of all) blocks[id] = await Promise.all(inventory[id].files.map((f) => media(f.path)))
  await mkdir('release', { recursive: true })
  async function pack(ids, name) {
    const content = [...common, ...ids.flatMap((id) => blocks[id])].join('\n')
    const data = shell.replace('__PACKS__', ids.join(',')).replace('<!--VISTA_MEDIA-->', () => content)
    await writeFile('release/远境-' + name + '.html', data)
    console.log('远境-' + name + '.html', (Buffer.byteLength(data) / 1048576).toFixed(1) + ' MiB')
  }
  await pack(all, '旅行模拟器')
  for (const [id, name] of Object.entries({
    lake: '厄希嫩湖',
    meili: '梅里雪山',
    kongque: '孔雀山垭口',
    kailash: '冈仁波齐',
  }))
    await pack([id], name)
  const assets = (await readdir('dist/assets')).sort().map((n) => 'assets/' + n)
  const entries = ['index.html', 'mark.svg', 'NOTICE.txt', core, ...covers, ...assets]
  const hash = createHash('sha256')
  for (const file of entries) hash.update(await readFile(join('dist', file)))
  const walk = await makeWalkPack()
  hash.update(walk.revision)
  const worker = await readFile('scripts/world/worker.js', 'utf8')
  hash.update(worker)
  const sw = worker
    .replace('__REVISION__', JSON.stringify(hash.digest('hex').slice(0, 14)))
    .replace('__FILES__', JSON.stringify(entries))
    .replace('__PACKS__', JSON.stringify(inventory))
    .replace('__WALK__', JSON.stringify(walk.revision))
  await writeFile('dist/offline-sw.js', sw)
  await mkdir('dist/docs/atlas', { recursive: true })
  await writeFile(
    'dist/docs/atlas/index.html',
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../../?atlas"><title>远境 Vista</title><a href="../../?atlas">进入地图集</a></html>',
  )
}
