import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
const root = resolve(import.meta.dirname, '..')
const read = (path) => readFile(join(root, path), 'utf8')
const write = async (file, parts) => {
  const body = parts.join('\n\n').replaceAll('\r\n', '\n').trimEnd() + '\n'
  if ((await read(file).catch(() => '')) !== body) await writeFile(join(root, file), body)
}
const city = 'apps/yuxi/public/'
const common = [
  'Vista · 远境  https://github.com/chess99/vista\nRelative source links refer to the repository root.',
  await read('LICENSE'),
  await read('ASSETS.md'),
  await read('LICENSES/CC-BY-SA-4.0.txt'),
]
const region = [
  await read('apps/yuxi/docs/sources.md'),
  ...(await Promise.all(
    ['brush', 'sans', 'song'].map((name) => read(city + 'fonts/' + name + '-OFL.txt')),
  )),
]
await write(city + 'licenses/vista.txt', [
  ...common,
  ...region,
  await read(city + 'licenses/three.txt'),
  await read(city + 'licenses/lucide.txt'),
])
if (process.argv.includes('--yuxi')) process.exit(0)
const pkgs = [
  'react',
  'react-dom',
  'scheduler',
  'three',
  '@mapbox/martini',
  'lucide-react',
  'lucide',
  'suncalc',
  '@fontsource-variable/manrope',
  '@fontsource-variable/noto-serif-sc',
  '@fontsource/ibm-plex-mono',
  '@fontsource/cormorant-garamond',
]
const data = [
  ...common,
  ...region,
  await read('docs/数据来源.md'),
  await read('docs/中国目的地资料.md'),
  await read('docs/玉溪地形与漫游.md'),
  await read('docs/atlas/来源.md'),
  '\n# 第三方软件与字体\n',
]
for (const name of pkgs) {
  const folder = join(root, 'node_modules', name)
  const { version } = JSON.parse(await readFile(join(folder, 'package.json'), 'utf-8'))
  data.push('## ' + name + ' ' + version + '\n', await readFile(join(folder, 'LICENSE'), 'utf-8'))
}
await write('public/NOTICE.txt', data)
