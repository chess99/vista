import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname, relative, resolve, posix } from 'node:path'
import { sceneInfo, scenePath, licenceName } from '../src/data/place.ts'

const text = (path) => readFileSync(path, 'utf8')
const policies = [...text('ASSETS.md').matchAll(/^\| `([^`]+)` \| `([^`]+)` \| (.+) \|$/gm)].map(
  ([, pattern, license, credit]) => ({ pattern, license, credit }),
)
function policy(file) {
  const hits = policies.filter((p) => posix.matchesGlob(file, p.pattern))
  assert.equal(hits.length, 1, 'ASSETS.md 应恰好有一条规则匹配 ' + file)
  return hits[0]
}
const assets = []
for (const dir of ['public', 'apps/yuxi/public', 'docs', 'src/data', 'apps/yuxi/src/world']) {
  for (const f of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue
    const path = relative('.', join(f.parentPath, f.name)).replaceAll('\\', '/')
    if (path === 'src/data/inventory.json') continue
    if (
      /\.(?:json|jpe?g|png|svg|avif|webp|gif|bin|glb|gltf|gz|woff2?|otf|ttf|webm|mp[34]|ogg|wav|obj|fbx|tiff?)$/i.test(
        path,
      )
    )
      assets.push(path)
  }
}

test('素材的来源与许可规则完整且互不重叠', () => {
  assert(policies.length > 0)
  const used = new Set()
  for (const path of assets) {
    const row = policy(path)
    assert(row.credit.trim() && row.license.trim())
    used.add(row.pattern)
  }
  for (const rule of policies) assert(used.has(rule.pattern), '找不到素材 ' + rule.pattern)
})
test('原片、缩略图、模拟影像与署名表的许可一致', () => {
  for (const [id, info] of Object.entries(sceneInfo)) {
    const license = info.license ? licenceName(id).replaceAll(' ', '-') : 'Generated'
    for (const small of [true, false]) {
      const path = 'public/' + scenePath(id, 'summer', small)
      const rule = policy(path)
      assert.equal(rule.license, license, path)
      if (info.file) assert(rule.credit.includes(info.author), '署名与机位不符 ' + path)
    }
  }
})
test('开源文档的仓库内链接有效，软件包声明与 MIT 许可一致', () => {
  for (const file of [
    'README.md',
    'README.en.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'ASSETS.md',
    'docs/添加目的地.md',
  ]) {
    for (const [, url] of text(file).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z]+:|#)/i.test(url)) continue
      const path = resolve(dirname(file), decodeURIComponent(url.split('#')[0]))
      assert(existsSync(path), file + ' 失效链接 ' + url)
    }
  }
  for (const file of ['package.json', 'apps/yuxi/package.json'])
    assert.equal(JSON.parse(text(file)).license, 'MIT')
  assert.match(text('LICENSE'), /^MIT License/)
  assert.match(text('LICENSES/CC-BY-SA-4.0.txt'), /^Attribution-ShareAlike 4.0 International/)
})
