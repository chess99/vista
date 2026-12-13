// 资源包只收录已跟踪的源素材和显式列出的许可文件。不会打入相册、缓存或构建程序。
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, lstat } from 'node:fs/promises'
import { join } from 'node:path'
import { areaIds } from '../src/data/catalog.ts'

const dir = 'release/assets'
const ids = [...areaIds, 'yuxi']
const common = ['LICENSE', 'LICENSES/CC-BY-SA-4.0.txt', 'ASSETS.md', 'public/NOTICE.txt']
const sha256 = (body) => createHash('sha256').update(body).digest('hex')
const fileFor = (id) => 'vista-' + id + '.tar.gz'
const manifestPath = join(dir, 'manifest.json')
const output = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', ...options })
const pathsOf = (file) =>
  output('tar', ['-tf', file])
    .trim()
    .split(/\r?\n/)
    .map((s) => s.replaceAll('\\', '/'))
    .sort()
const media = /\.(?:webp|json|bin|glb\.gz|woff2|txt)$/

function belongs(id, path) {
  if (!media.test(path)) return false
  if (path.startsWith('public/covers/'))
    return [id + '.webp', id + '-sm.webp', id + '-map.webp'].includes(
      path.slice('public/covers/'.length),
    )
  if (id === 'yuxi')
    return (
      path.startsWith('public/regions/yuxi/') ||
      path.startsWith('apps/yuxi/public/') ||
      [
        'apps/yuxi/src/world/geo.json',
        'apps/yuxi/src/world/outlines.json',
        'src/data/yuxi-map.json',
      ].includes(path)
    )
  if (id === 'lake')
    return (
      path === 'src/data/region.json' ||
      path.startsWith('public/geo/') ||
      path.startsWith('public/views/')
    )
  return path.startsWith('public/packs/' + id + '/')
}

async function build() {
  await mkdir(dir, { recursive: true })
  const tracked = output('git', [
    'ls-files',
    '-z',
    '--',
    'public',
    'apps/yuxi/public',
    'src/data',
    'apps/yuxi/src/world',
  ]).split('\0')
  const { version } = JSON.parse(await readFile('package.json', 'utf8'))
  const packs = []
  for (const id of ids) {
    const sources = tracked.filter((path) => belongs(id, path))
    assert(
      sources.some((path) => !path.startsWith('public/covers/')),
      '缺少目的地数据 ' + id,
    )
    const files = [...new Set([...sources, ...common])].sort()
    for (const path of files) {
      assert(
        /^[\w][\w./-]*$/.test(path) && !path.includes('..') && (await lstat(path)).isFile(),
        '请检查打包路径 ' + path,
      )
    }
    const name = fileFor(id),
      file = join(dir, name)
    output('tar', ['-czf', file, '-T', '-'], { input: files.join('\n') + '\n' })
    assert.deepEqual(pathsOf(file), files)
    const data = await readFile(file)
    packs.push({ id, name, files: files.length, size: data.length, sha256: sha256(data) })
  }
  await writeFile(manifestPath, JSON.stringify({ version, packs }, null, 2) + '\n')
}

async function check() {
  const { packs } = JSON.parse(await readFile(manifestPath, 'utf8'))
  assert.deepEqual(
    packs.map((p) => p.id),
    ids,
  )
  for (const item of packs) {
    assert.equal(item.name, fileFor(item.id))
    const file = join(dir, item.name),
      data = await readFile(file)
    assert.equal(data.length, item.size, item.name + ' 文件长度异常')
    assert.equal(sha256(data), item.sha256, item.name + ' SHA-256 校验失败')
    const paths = pathsOf(file)
    assert.equal(paths.length, item.files)
    assert(common.every((path) => paths.includes(path)))
    assert(
      paths.every(
        (path) =>
          !path.includes('..') &&
          !path.startsWith('/') &&
          (common.includes(path) || belongs(item.id, path)),
      ),
    )
    console.log(
      item.name + ' · ' + item.files + ' 项 · ' + (item.size / 1048576).toFixed(2) + ' MiB · SHA-256 OK',
    )
  }
}
if (!process.argv.includes('--check')) await build()
await check()
