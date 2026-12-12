import { build } from 'vite'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// 单文件包无服务端、无外部脚本，不注册 Service Worker。
const out = await build({
  logLevel: 'error',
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
if (bundles.length !== 1) throw new Error('Expected one standalone JavaScript bundle')
const style = files.find((f) => f.fileName.endsWith('.css')).source
const code = bundles[0].code.replace(/<\/script/gi, '<\\/script')
const assets = []
for (const folder of ['geo', 'views']) {
  for (const name of await readdir(join('public', folder))) {
    const body = await readFile(join('public', folder, name))
    const mime = name.endsWith('.webp') ? 'image/webp' : 'application/octet-stream'
    assets.push(
      '<script type="application/octet-stream" data-mime="' +
        mime +
        '" id="file:' +
        folder +
        '/' +
        name +
        '">' +
        body.toString('base64') +
        '</script>',
    )
  }
}
const svg = await readFile('public/mark.svg')
const common = await readFile('index.html', 'utf-8')
const notices = await readFile('public/NOTICE.txt', 'utf-8')
const html = common
  .replace('href="./mark.svg"', 'href="data:image/svg+xml;base64,' + svg.toString('base64') + '"')
  .replace(/<link rel="preload".+?>/, '')
  .replace('</head>', () => '<style>' + style + '</style></head>')
  .replace('<script type="module" src="/src/main.tsx"></script>', () =>
    [
      ...assets,
      '<script type="text/plain" id="notice">' +
        notices.replace(/<\/script/gi, '<\\/script') +
        '</script>',
      '<script type="module">' + code + '</script>',
    ].join('\n'),
  )
await mkdir('release', { recursive: true })
const name = 'release/远境-厄希嫩湖.html'
await writeFile(name, html)
console.log(name, (Buffer.byteLength(html) / 1024 / 1024).toFixed(1) + ' MiB')
