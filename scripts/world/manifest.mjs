import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const digest = (body) => createHash('sha256').update(body).digest('hex')
await mkdir('public/packs/lake', { recursive: true })
const swiss = await readFile('src/data/region.json', 'utf8')
await writeFile('public/packs/lake/region.json', swiss.trimEnd() + '\n')
const manifest = {}
for (const id of ['meili', 'kongque', 'kailash', 'lake']) {
  const folders = id === 'lake' ? ['geo', 'views', 'packs/lake'] : ['packs/' + id]
  const files = []
  for (const folder of folders) {
    for (const name of (await readdir(join('public', folder))).sort()) {
      if (!/^[a-zA-Z0-9-]+\.(bin|webp|json)$/.test(name)) throw Error('请确认资源名 ' + name)
      const path = folder + '/' + name
      const bytes = await readFile(join('public', path))
      files.push({ path, size: bytes.length, sha256: digest(bytes) })
    }
  }
  manifest[id] = {
    files,
    size: files.reduce((sum, f) => sum + f.size, 0),
    revision: digest(JSON.stringify(files)).slice(0, 14),
  }
}
const filename = 'src/data/inventory.json'
const body = JSON.stringify(manifest, null, 2) + '\n'
if ((await readFile(filename, 'utf8').catch(() => '')) !== body) await writeFile(filename, body)
console.log(
  '地点包索引',
  Object.entries(manifest)
    .map(([k, p]) => k + ' ' + (p.size / 1048576).toFixed(1) + ' MiB')
    .join(' · '),
)
