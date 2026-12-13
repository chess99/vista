// 由景区注册表派生索引，摄影和步行入口无需引入全部渲染代码。
import { createServer } from 'vite'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { previewPath } from '../shared/navigation.ts'
import { trails } from '../shared/routes.ts'
import geo from '../src/data/yuxi-map.json' with { type: 'json' }

const app = resolve(import.meta.dirname, '../apps/yuxi')
const root = resolve(import.meta.dirname, '..')
const server = await createServer({
  root: app,
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { loaders } = await server.ssrLoadModule('/src/places/registry.ts')
  const places = await Promise.all(
    Object.entries(loaders).map(async ([key, load]) => {
      const { place, build } = await load()
      const { id, name, district, coord, spots } = place
      assert.match(id, /^[a-z][a-z0-9]+$/)
      assert(
        key === id && spots.length && name && district && typeof build === 'function',
        '无效地点 ' + id,
      )
      const [w, s, e, n] = geo.bounds
      assert(w < coord[0] && coord[0] < e && s < coord[1] && coord[1] < n, '区域外的地点 ' + name)
      return place
    }),
  )
  const previews = []
  for (const { id, spots } of places)
    for (const i of spots.keys())
      for (const light of ['day', 'dusk', 'night']) {
        const path = previewPath({ site: id, index: i, light })
        previews.push(
          path.startsWith('yuxi/')
            ? resolve(app, 'public', path.slice(5))
            : resolve(root, 'public', path),
        )
      }
  if (!process.argv.includes('--skip-photos')) await Promise.all(previews.map((path) => access(path)))
  assert(trails.every((t) => t.stops.every((id) => Object.hasOwn(loaders, id))))
  const output = resolve(root, 'shared/generated/yuxi.json')
  const index = JSON.stringify({ places }, null, 2) + '\n'
  await mkdir(resolve(root, 'shared/generated'), { recursive: true })
  if ((await readFile(output, 'utf8').catch(() => '')) !== index) await writeFile(output, index)
  console.log(
    '云南玉溪 · ' +
      places.length +
      ' 站 · ' +
      previews.length +
      ' 张场景预览 · ' +
      trails.length +
      ' 条路线',
  )
} finally {
  await server.close()
}
