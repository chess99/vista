import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('./', import.meta.url))
const target = join(root, '../../release')
const run = await build({
  root,
  configFile: false,
  base: './',
  logLevel: 'warn',
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 8_000_000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = run.output
const bundle = files.find((x) => x.type === 'chunk')
const css = files.find((x) => x.fileName.endsWith('.css'))
if (
  files.filter((f) => f.type === 'chunk').length !== 1 ||
  files.some((f) => /\.(woff2?|webp)$/.test(f.fileName))
)
  throw Error('请检查内嵌资源')
const licenses = await Promise.all(
  [
    'react',
    'react-dom',
    'scheduler',
    'suncalc',
    'lucide-react',
    '@fontsource-variable/manrope',
    '@fontsource-variable/noto-serif-sc',
    '@fontsource/cormorant-garamond',
  ].map(async (name) => {
    const path = join(root, '../../node_modules', name)
    return name + '\n' + (await readFile(join(path, 'LICENSE'), 'utf-8'))
  }),
)
const template = await readFile(join(root, 'index.html'), 'utf-8')
const file = template
  .replace('</head>', () => '<style>' + css.source + '</style></head>')
  .replace(
    '<script type="module" src="./prototype.jsx"></script>',
    () =>
      '<script type="text/plain" id="licenses">' +
      licenses.join('\n\n').replace(/<\/script/gi, '<\\/script') +
      '</script><script type="module">' +
      bundle.code.replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
if (file.includes('src="./prototype.jsx"') || !file.includes('id="licenses"'))
  throw Error('原型入口未嵌入')
await mkdir(target, { recursive: true })
await writeFile(join(target, '远境-目的地地图集.html'), file)
console.log('已构建地图集原型', (Buffer.byteLength(file) / 1024 / 1024).toFixed(2), 'MiB')
