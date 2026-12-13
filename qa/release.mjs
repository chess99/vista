// 只用隔离的浏览器上下文检查已部署的静态站点。默认指向本地生产预览。
import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4736/')
const docs = process.argv.includes('--docs')
const path = (name) => new URL(name, base).href
const digest = (body) => createHash('sha256').update(body).digest('hex')
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--enable-unsafe-swiftshader'],
})
const context = await browser.newContext({
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  viewport: { width: 1536, height: 960 },
  serviceWorkers: 'block',
})
const page = await context.newPage()
const errors = []
const loaded = new Set()
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 280))
})
page.on('response', (r) => {
  loaded.add(new URL(r.url()).pathname)
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
})
page.setDefaultTimeout(35000)
const click = (name) => page.getByRole('button', { name, exact: true }).click()
async function shot(name) {
  if (!docs) return
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(1, 1)
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'docs/' + name + '.jpg', type: 'jpeg', quality: 93 })
}
async function checkBytes(file) {
  const local = await readFile('dist/' + file)
  const url = path(file.replace(/index\.html$/, ''))
  const response = await context.request.get(url, { timeout: 48000 })
  assert(response.ok(), url + ' HTTP ' + response.status())
  const remote = await response.body()
  const same = digest(local) === digest(remote)
  const unzipped = local[0] === 31 && local[1] === 139 && digest(gunzipSync(local)) === digest(remote)
  assert(same || unzipped, '文件与本地不匹配 ' + file)
}
try {
  const checks = [
    'index.html',
    'offline-sw.js',
    'yuxi/index.html',
    'regions/yuxi-pack.json',
    'regions/yuxi/elevation.bin',
    'regions/yuxi/aerial.webp',
    'yuxi/models/anomalocaris.glb.gz',
    'yuxi/photos/qinghua-5.webp',
  ]
  for (let i = 0; i < checks.length; i += 3) await Promise.all(checks.slice(i, i + 3).map(checkBytes))
  console.log('静态文件校验通过', checks.length)
  await page.goto(path('?place=meili'))
  await page.locator('.scenery canvas.visible').waitFor()
  await click('切换目的地')
  await page.locator('.atlas-list').waitFor()
  assert.equal(await page.locator('.atlas-place').count(), 5)
  assert(![...loaded].some((k) => k.startsWith('/yuxi/') || k.startsWith('/regions/')))
  console.log('梅里雪山独立加载通过')
  await click('预览云南玉溪')
  await shot('正式版地图集')
  await click('打开玉溪区域地形图')
  await page.locator('.region-surface').waitFor()
  await page.locator('.region-message').waitFor({ state: 'hidden' })
  await page.locator('.region-pin[data-id="fuxian"]').waitFor()
  await shot('玉溪区域地形')
  await click('下一景')
  await click('黄昏')
  await click('进入漫游')
  await page.locator('#curtain.gone').waitFor({ state: 'attached' })
  assert.equal(await page.locator('.spotName').innerText(), '湖边船埠')
  assert.match(await page.locator('#period').innerText(), /黄昏/)
  assert(![...loaded].some((k) => k.includes('/yuxi/assets/porcelain-')))
  await shot('抚仙湖黄昏')
  console.log('三维地形 → 抚仙湖黄昏通过')
  await page.locator('a.vistaHome').click()
  await page.getByLabel('搜索目的地').fill('彩灯广场')
  await page.getByLabel('搜索目的地').press('Enter')
  await page.locator('#curtain.gone').waitFor({ state: 'attached' })
  assert.equal(new URL(page.url()).hash, '#qinghua/6')
  assert.equal(await page.locator('.spotName').innerText(), '彩灯广场')
  assert.match(await page.locator('#period').innerText(), /星夜/)
  await shot('青花街彩灯广场')
  await page.locator('a.lift').click()
  await page.locator('.walk-focus b').waitFor()
  assert.equal(await page.locator('.walk-focus b').innerText(), '彩灯广场')
  await page.locator('.region-message').waitFor({ state: 'hidden' })
  console.log('主地图集 → 青花街第六景 → 区域图通过')
  await page.setViewportSize({ width: 393, height: 852 })
  await click('缩放至全域')
  await page.waitForFunction(() => document.querySelectorAll('button.county:not([hidden])').length === 9)
  await shot('玉溪九县市区')
  console.log('窄屏九县市区通过')
  assert.deepEqual(errors, [])
  console.log('验收通过', base.origin)
} finally {
  await browser.close()
}
