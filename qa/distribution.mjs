// 检查实际交付的声明，避免仅在源码仓库里保留授权。
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const checks = [
  ['dist/NOTICE.txt', null],
  ['dist/yuxi/licenses/vista.txt', null],
  ['dist/vista-core.txt', 'notice'],
  ['release/远境-旅行模拟器.html', 'notice'],
  ['apps/yuxi/outputs/漫游玉溪.html', 'licenses'],
]
for (const [file, id] of checks) {
  const body = await readFile(file, 'utf8')
  const start = id ? body.indexOf('id="' + id + '"') : 0
  const end = id ? body.indexOf('</script>', start) : body.length
  assert(start >= 0 && end > start, '缺少许可段 ' + file)
  const notice = body.slice(start, end)
  for (const phrase of [
    'MIT License',
    'chess99 and Vista contributors',
    'Attribution-ShareAlike 4.0 International',
    'SIL OPEN FONT LICENSE',
    'Poly Haven',
    'Mapzen Terrain Tiles',
  ]) {
    assert(notice.includes(phrase), file + ' 缺少 ' + phrase)
  }
  if (id === 'notice' || file === 'dist/NOTICE.txt') {
    for (const phrase of [
      'swisstopo',
      'OpenStreetMap contributors',
      'Jean-Marie Hullot',
      'Cogburn CC',
      'Sentinel data 2025',
    ]) {
      assert(notice.includes(phrase), file + ' 缺少 ' + phrase)
    }
  }
  console.log(file + ' · 授权与署名完整')
}
