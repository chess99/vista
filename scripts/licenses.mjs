import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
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
  await readFile('docs/数据来源.md', 'utf-8'),
  await readFile('docs/中国目的地资料.md', 'utf-8'),
  await readFile('docs/玉溪地形与漫游.md', 'utf-8'),
  await readFile('apps/yuxi/docs/sources.md', 'utf-8'),
  ...(await Promise.all(
    ['brush', 'sans', 'song'].map((name) =>
      readFile('apps/yuxi/public/fonts/' + name + '-OFL.txt', 'utf-8'),
    ),
  )),
  '\n# 第三方软件与字体\n',
]
for (const name of pkgs) {
  const folder = join('node_modules', name)
  const { version } = JSON.parse(await readFile(join(folder, 'package.json'), 'utf-8'))
  data.push('## ' + name + ' ' + version + '\n', await readFile(join(folder, 'LICENSE'), 'utf-8'))
}
await writeFile('public/NOTICE.txt', data.join('\n').replaceAll('\r\n', '\n'))
