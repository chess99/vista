import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { walkUrl, walkAt } from '../src/walks'

// GitHub 托管机用 CPU 渲染交互式街景。保留所有画面和交互断言，按运行环境分配超时。
const onActions = process.env.GITHUB_ACTIONS === 'true'
test.use({
  channel: 'chromium',
  launchOptions: { args: ['--enable-gpu', '--enable-unsafe-swiftshader'] },
})
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click({ timeout: onActions ? 24000 : 8000 })
const link = (p: Page, name: string) => p.getByRole('link', { name, exact: true }).click()
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  test.setTimeout(onActions ? 330000 : 110000)
  const issues: string[] = []
  errors.set(page, issues)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('net::ERR_ABORTED'))
      issues.push(m.text().slice(0, 360))
  })
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})
async function atCity(page: Page, site: string, spot: string) {
  await expect(page.locator('#curtain.gone')).toHaveCount(1, { timeout: 43000 })
  await expect(page.locator('.identity strong')).toHaveText(site)
  await expect(page.locator('.spotName')).toHaveText(spot)
  await expect(page.locator('.vistaHome')).toHaveAttribute('href', /atlas&place=yuxi/)
}
async function mapReady(page: Page) {
  await expect(page.locator('.region-surface')).toBeVisible()
  await expect(page.locator('.region-message')).toHaveCount(0, { timeout: 20000 })
}
test('按需加载，按景点名直达青花街夜景，返回地形或地图集仍在第六景', async ({ page }) => {
  const paths = new Set<string>()
  page.on('request', (r) => paths.add(new URL(r.url()).pathname))
  await page.goto('/?place=meili')
  await expect(page.locator('.place-title h1')).toHaveText('梅里雪山')
  await click(page, '切换目的地')
  await expect(page.locator('.atlas-place')).toHaveCount(5)
  expect([...paths].filter((s) => s.startsWith('/yuxi/') || s.startsWith('/regions/yuxi'))).toEqual([])
  const input = page.getByLabel('搜索目的地')
  await input.fill('彩灯广场')
  await expect(page.locator('.atlas-place')).toHaveCount(1)
  await expect(page.locator('.atlas-caption')).toContainText('彩灯广场 · 星夜')
  expect([...paths].some((s) => s.includes('/yuxi/assets/'))).toBe(false)
  await input.press('Enter')
  await atCity(page, '青花街', '彩灯广场')
  await expect(page).toHaveURL(/\/yuxi\/#qinghua\/6$/)
  expect([...paths].some((s) => s.includes('/yuxi/assets/porcelain-'))).toBe(true)
  expect([...paths].some((s) => /\/yuxi\/assets\/(luChong|mopan|woods|caravan|nanuo)-/.test(s))).toBe(
    false,
  )
  await expect(page.locator('#period')).toContainText('星夜')
  await page.locator('#period').click()
  await page.locator('[data-time=day]').click()
  await expect(page).toHaveURL(/light=day#qinghua\/6/)
  await link(page, '玉溪区域地形')
  await mapReady(page)
  await expect(page.locator('.walk-name h1')).toHaveText('青花街')
  await expect(page.locator('.walk-focus b')).toHaveText('彩灯广场')
  await expect(button(page, '晴昼')).toHaveAttribute('aria-pressed', 'true')
  await click(page, '返回地图集')
  await expect(page.locator('.atlas-caption')).toContainText('彩灯广场 · 晴昼')
  await click(page, '最近')
  await expect(page.locator('.atlas-place strong').first()).toHaveText('青花街')
  await expect(page.locator('.atlas-place strong').last()).toHaveText('梅里雪山')
})
test('三维地形的九县市区、景点、时光、地图操作和路线按真实锚点联动', async ({ page }) => {
  await page.goto('/?place=yuxi')
  await mapReady(page)
  await expect(button(page, '切换平面地图')).toBeVisible()
  await expect(button(page, '定位抚仙湖')).toBeVisible()
  await click(page, '定位明星鱼洞')
  await expect(page.locator('.walk-name h1')).toHaveText('明星鱼洞')
  await click(page, '切换平面地图')
  await click(page, '切换三维地形')
  await click(page, '旋转地图')
  await expect(page.locator('.north-arrow')).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await click(page, '朝北')
  await click(page, '缩放至全域')
  await expect(page.locator('.region-pin.county:visible')).toHaveCount(9)
  await click(page, '查看红塔区')
  await expect(page.locator('.region-list .region-row')).toHaveCount(4)
  await page.getByLabel('搜索玉溪').fill('彩灯广场')
  await page.locator('.region-row').click()
  await expect(page.locator('.walk-focus b')).toHaveText('彩灯广场')
  await click(page, '黄昏')
  await expect(page.locator('.walk-hero img')).toHaveAttribute('src', /qinghua-6-dusk/)
  await click(page, '下一景')
  await page.reload()
  await mapReady(page)
  await expect(page.locator('.walk-focus b')).toHaveText('美食街')
  await expect(button(page, '黄昏')).toHaveAttribute('aria-pressed', 'true')
  await click(page, '精选路线 8')
  await expect(page.locator('.region-route')).toHaveCount(8)
  await page.locator('.region-row').filter({ hasText: '城里的灯' }).click()
  await expect(page.locator('.region-track')).toHaveAttribute('points', /\d,\d/)
  await click(page, '整线加入旅程')
  await expect(page.locator('.visit-body b')).toHaveText([
    '红塔山',
    '聂耳广场',
    '聂耳公园',
    '青花街',
    '嶍峨古镇',
  ])
  await click(page, '关闭窗口')
  await click(page, '整线漫游')
  await atCity(page, '红塔山', '山顶草坪')
  await expect(page.locator('#modeTip')).toContainText('城里的灯')
  await page.locator('button[data-action="pauseRoute"]').click()
  await expect(page.locator('#modeTip')).toContainText('已暂停')
})
test('摄影站与步行站共享旅程，可编辑景点、日期、时光、备注和交通并打印', async ({
  page,
  context,
}, testInfo) => {
  await page.goto('/?atlas')
  await click(page, '加入旅程')
  await click(page, '选择下一站')
  await click(page, '预览云南玉溪')
  await click(page, '青花街')
  await click(page, '加入旅程 · 青花街')
  await expect(page.locator('.visit-body b')).toHaveText(['梅里雪山', '青花街'])
  await page.getByLabel('第1段交通').fill('德钦 → 昆明 → 玉溪')
  await page.getByLabel('第2站到访日期').fill('2027-12-04')
  await page.getByRole('button', { name: '编辑', exact: true }).last().click()
  await page.getByLabel('玉溪景点').selectOption('6')
  await page.getByLabel('漫游时光').selectOption('dusk')
  await page.getByLabel('本站备注').fill('街口集合 <蓝调>')
  await click(page, '关闭窗口')
  await page.reload()
  await click(page, '我的旅程')
  await expect(page.locator('.visit-body').last()).toContainText('美食街 · 黄昏')
  const download = page.waitForEvent('download')
  await click(page, '整程导出')
  const file = testInfo.outputPath('计划.html')
  await (await download).saveAs(file)
  const text = await readFile(file, 'utf-8')
  expect(text).toContain('街口集合 &lt;蓝调&gt;')
  expect(text).toContain('德钦 → 昆明 → 玉溪')
  const report = await context.newPage()
  await report.goto(pathToFileURL(file).href)
  await expect(report.locator('.day-sheet')).toHaveCount(2)
  await expect(report.locator('.walk-page')).toContainText('2027-12-04')
  await expect(report.locator('.walk-page a')).toHaveAttribute(
    'href',
    new URL(walkUrl(walkAt('qinghua', 6, 'dusk')), 'https://vista.cearl.cc/').href,
  )
  expect(
    await report.locator('.walk-page img').evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(450)
  await report.close()
  await click(page, '前往第2站青花街')
  await atCity(page, '青花街', '美食街')
  await expect(page.locator('#period')).toContainText('黄昏')
  await page.locator('.identity').click()
  await click(page, '加入旅程')
  await link(page, '我的旅程')
  await expect(page.locator('.visit-body b')).toHaveText(['梅里雪山', '青花街', '青花街'])
  await expect(page.getByLabel('第1段交通')).toHaveValue('德钦 → 昆明 → 玉溪')
})
test('同一相册收录实景取景与步行照片，两端共享收藏足迹，照片能返回拍摄景点', async ({ page }) => {
  await page.goto('/?place=meili')
  await expect(page.locator('.place-title h1')).toHaveText('梅里雪山')
  await click(page, '追光计划')
  await page.locator('.light-panel').getByText('200 mm').click()
  await click(page, '预演晨光')
  await click(page, '暂停晨光')
  await click(page, '拍摄')
  await expect(page.locator('.album-thumb img')).toBeVisible()
  await page.goto('/yuxi/?light=dusk#fuxian/2')
  await atCity(page, '抚仙湖', '湖边船埠')
  await page.locator('.identity').click()
  await click(page, '收藏地点')
  await page.locator('#panel .close').click()
  await page.locator('[data-action=flight]').click()
  await expect(page.locator('#altitude')).toBeVisible()
  await page.locator('button[data-action=camera]').click()
  await expect(page.locator('.photograph')).toContainText('已存入旅行手记', {
    timeout: onActions ? 60000 : 20000,
  })
  await page.locator('#panel .close').click()
  await page.locator('[data-action=book]').click()
  await page.locator('[data-book=album]').click()
  await link(page, '全部照片')
  await expect(page.locator('.album-grid button')).toHaveCount(2)
  await click(page, '抚仙湖 · 湖边船埠')
  await expect(page.locator('.log-detail')).toContainText('黄昏')
  await click(page, '还原取景')
  await atCity(page, '抚仙湖', '湖边船埠')
  await expect(page.locator('#altitude')).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('vista.restore-view'))).toBeNull()
  await expect(page.locator('#period')).toContainText('黄昏')
  await link(page, '返回远境地图集')
  await click(page, '想去')
  await expect(page.locator('.atlas-place strong')).toHaveText('抚仙湖')
  await click(page, '旅行手记')
  await expect(page.locator('.log-stamp b')).toHaveText(['抚仙湖', '梅里雪山'])
  await click(page, '抚仙湖的足迹')
  await expect(page.locator('.log-points')).toContainText('湖边船埠')
  await click(page, '收藏')
  await click(page, '收藏抚仙湖')
  await expect(page.locator('.log-stamps')).toContainText('还没有收藏')
  await click(page, '相册')
  await click(page, '云南玉溪')
  await expect(page.locator('.album-grid button')).toHaveCount(1)
  await click(page, '抚仙湖 · 湖边船埠')
  await click(page, '删除照片')
  await click(page, '确认删除')
  await expect(page.locator('.album-grid button')).toHaveCount(1)
  await page.locator('.album-grid button').click()
  await click(page, '还原取景')
  await expect(page.locator('.camera-hud')).toContainText('200 mm')
})
test('窄屏地图无溢出，WebGL 不可用时平面地图和按景图册仍可双向切换', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      name: string,
      ...options: unknown[]
    ) {
      if (name.startsWith('webgl')) return null
      return Reflect.apply(original, this, [name, ...options])
    } as typeof original
  })
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [820, 390],
    [1280, 760],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/?place=yuxi&site=qinghua&spot=6&light=night')
    await mapReady(page)
    await expect(page.locator('.flat-status')).toBeVisible()
    await expect(button(page, '进入漫游')).toBeInViewport({ ratio: 0.98 })
    expect(
      await page.locator('.walk-sheet').evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThan(2)
    await click(page, '缩放至全域')
    await expect(page.locator('.region-pin.county:visible')).toHaveCount(9)
    await click(page, '返回地点')
  }
  await page.setViewportSize({ width: 393, height: 852 })
  await click(page, '进入漫游')
  await expect(page.locator('#stillPhoto')).toHaveAttribute('alt', '青花街 · 彩灯广场')
  await click(page, '晴昼')
  await expect(page.locator('#stillPhoto')).toHaveAttribute('src', /qinghua-6-day.webp/)
  await click(page, '下一景')
  await expect(page.locator('#stillPhoto')).toHaveAttribute('alt', '青花街 · 美食街')
  await link(page, '玉溪区域地形')
  await mapReady(page)
  await expect(page.locator('.walk-focus b')).toHaveText('美食街')
})
test('按需缓存玉溪后，断网可从地形进入街景、换站和返回，移除缓存保留手记', async ({ page, context }) => {
  test.setTimeout(onActions ? 330000 : 155000)
  await page.goto('/?atlas')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await click(page, '离线地图')
  const requests: string[] = []
  page.on('request', (r) => requests.push(new URL(r.url()).pathname))
  const home = await page.evaluate(async () => {
    const r = await caches.match(new URL('./', location.href))
    return [r?.status, r?.redirected]
  })
  expect(home).toEqual([200, false])
  await click(page, '缓存云南玉溪')
  await expect(button(page, '移除云南玉溪缓存')).toBeVisible({ timeout: 70000 })
  const segments = requests.filter((p) => /^\/regions\/[a-f0-9]{64}\.bin$/.test(p))
  expect(segments.length).toBeGreaterThan(0)
  expect(segments.length).toBeLessThan(10)
  expect(requests.filter((p) => p.startsWith('/yuxi/'))).toEqual([])
  await click(page, '关闭窗口')
  await context.setOffline(true)
  await page.goto('/?place=yuxi&site=fuxian&spot=2&light=dusk')
  await mapReady(page)
  await click(page, '进入漫游')
  await atCity(page, '抚仙湖', '湖边船埠')
  await page.locator('[data-action=map]').click()
  await page.getByLabel('搜索景点、区县、风物').fill('彩灯广场')
  await page.locator('.destination').first().click()
  await atCity(page, '青花街', '彩灯广场')
  await link(page, '玉溪区域地形')
  await mapReady(page)
  await expect(page.locator('.walk-focus b')).toHaveText('彩灯广场')
  await click(page, '离线地图')
  await click(page, '移除云南玉溪缓存')
  await click(page, '确认移除')
  await expect(button(page, '缓存云南玉溪')).toBeVisible()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('yuxi-visits-v1')!).visits.qinghua),
  ).toContain(5)
  await context.setOffline(false)
})
