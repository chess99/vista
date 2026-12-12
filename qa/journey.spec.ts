import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import sharp from 'sharp'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const start = async (p: Page, url = '/?place=lake') => {
  await p.goto(url)
  await expect(p.locator('.scenery canvas.visible')).toHaveCount(1)
  await expect(p.locator('h1')).toHaveText('厄希嫩湖')
}
const checkMap = async (p: Page) => {
  await expect(p.locator('.world canvas')).toBeVisible()
  await expect(p.locator('.trail-line')).toHaveAttribute('d', /^M/)
  await expect(p.locator('.world .reload')).toHaveCount(0)
}
const state = async (p: Page) =>
  p.evaluate(() => JSON.parse(localStorage.getItem('vista.world.v2') || 'null')?.memory?.lake?.trip)
const issues = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  issues.set(page, errors)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 240))
  })
})
test.afterEach(async ({ page }) => {
  expect(issues.get(page)).toEqual([])
})

test('四季、天气与一天的光影同步，可自由选时并控制音频', async ({ page }) => {
  await start(page)
  const image = () => page.locator('.scenery canvas.visible').screenshot({ type: 'jpeg' })
  const summer = await image()
  for (const [s, label] of [
    ['冬季', 'winter'],
    ['春季', 'spring'],
    ['秋季', 'autumn'],
    ['夏季', 'ridge'],
  ]) {
    await page.locator('.env-choice').first().click()
    await page.locator('.season-option').filter({ hasText: s }).click()
    await expect(page.locator('.scenery')).toHaveAttribute('style', new RegExp(label))
    await expect(page.locator('.env-choice').first()).toHaveText(s)
    if (s === '冬季') {
      await expect(page.locator('.time-display strong')).toHaveText('16:33')
      expect(summer.equals(await image())).toBeFalsy()
    }
  }
  for (const w of ['多云', '小雨', '飘雪', '薄雾', '晴朗']) {
    await page.locator('.env-choice').last().click()
    await page.locator('.weather-pop').getByText(w, { exact: true }).click()
    await expect(page.locator('.env-choice').last()).toHaveText(w)
  }
  await button(page, '午夜').click()
  await expect(page.locator('.time-display strong')).toHaveText('00:00')
  const night = await sharp(await image()).stats()
  const day = await sharp(summer).stats()
  expect(night.channels[0].mean).toBeLessThan(day.channels[0].mean * 0.6)
  await page.locator('.dawn').click()
  await expect(page.locator('.time-display strong')).toHaveText('05:55')
  await page.locator('.set').click()
  await expect(page.locator('.time-display strong')).toHaveText('21:18')
  await page.locator('.time-display').click()
  await page.locator('input[type=time]').fill('10:25')
  await page.locator('input[type=date]').fill('2028-02-29')
  await expect(page.locator('.time-display strong')).toHaveText('10:25')
  await button(page, '关闭选项').click()
  await button(page, '播放一天').click()
  await expect(page.locator('.time-display strong')).not.toHaveText('10:25')
  await button(page, '暂停时间').click()
  await button(page, '开启环境音').click()
  await expect(button(page, '关闭环境音')).toHaveAttribute('aria-pressed', 'true')
  await button(page, '关闭环境音').click()
  await expect.poll(async () => (await state(page))?.date).toBe('2028-02-29')
  await page.reload()
  await expect(page.locator('.env-choice').first()).toHaveText('冬季')
})

test('所有实拍机位可切换，取景器、XMP 授权、相册与本地持久化', async ({ page }) => {
  await start(page)
  await button(page, '摄影机位').click()
  for (const title of ['拉格尔观景台', '西岸码头', '双树山脊', '上牧场', '南湾倒影', '北岭全景']) {
    await page.locator('.spot-tile').filter({ hasText: title }).click()
    await expect(page.locator('.spot-caption strong')).toHaveText(title)
    await expect(page.locator('.spots-panel img')).toHaveCount(6)
    await expect
      .poll(async () =>
        page
          .locator('.spots-panel img')
          .evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0)),
      )
      .toBeTruthy()
  }
  await button(page, '查看底图').click()
  await button(page, '返回模拟').click()
  await button(page, '开始取景').click()
  await button(page, '画幅比例').click()
  await button(page, '4:5').click()
  await button(page, '曝光补偿').click()
  await page.locator('.exposure input').press('ArrowRight')
  await button(page, '关闭曝光').click()
  await button(page, '构图网格').click()
  await expect(page.locator('.thirds')).toHaveCount(0)
  await button(page, '2×').click()
  await page.mouse.move(500, 350)
  await page.mouse.down()
  await page.mouse.move(590, 395, { steps: 5 })
  await page.mouse.up()
  await button(page, '拍摄').click()
  await expect(page.locator('.album-thumb img')).toBeVisible()
  await page.reload()
  await button(page, '我的行程').click()
  await page.locator('.book-tabs button').last().click()
  await page.locator('.album-grid button').first().click()
  await expect(page.locator('.photo-meta')).toContainText('2.0×')
  const event = page.waitForEvent('download')
  await button(page, '下载照片').click()
  const result = await event
  const bytes = await readFile(await result.path())
  const { width, height } = await sharp(bytes).metadata()
  expect(width! / height!).toBeCloseTo(0.8, 2)
  expect(height).toBeGreaterThanOrEqual(1280)
  expect(bytes.toString()).toContain('CC BY-SA 4.0')
  await button(page, '还原取景').click()
  await expect(button(page, '2×')).toHaveAttribute('aria-pressed', 'true')
  await button(page, '打开相册').click()
  await page.locator('.album-grid button').first().click()
  await button(page, '删除照片').click()
  await button(page, '确认删除').click()
  await expect(page.locator('.album-grid button')).toHaveCount(0)
})

test('地图缩放、倾角、图层、闭线保护和预演进度', async ({ page }) => {
  await start(page)
  await button(page, '打开三维地形图').click()
  await checkMap(page)
  const line = page.locator('.trail-line')
  const before = await line.getAttribute('d')
  await button(page, '放大').click()
  await expect.poll(() => line.getAttribute('d')).not.toBe(before)
  await button(page, '地图复位').click()
  await button(page, '切换俯视地图').click()
  await button(page, '切换三维地形').click()
  await button(page, '地图图层').click()
  await page.locator('.layer-menu').getByText('摄影机位').click()
  await expect(page.locator('.map-pin.spot')).toHaveCount(0)
  await button(page, '地图图层').click()
  await page.locator('nav').getByText('徒步路线').click()
  await page.getByText('霍伊贝格高线', { exact: false }).first().click()
  await expect(button(page, 'GPX')).toBeDisabled()
  await expect(page.locator('.trails-panel .warning')).toContainText('封闭')
  await page.getByText('湖岸直达线', { exact: true }).click()
  await expect(button(page, 'GPX')).toBeEnabled()
  await button(page, '沿途预演').click()
  await expect(page.locator('.completed')).toHaveAttribute('d', /^M.+L/)
  await button(page, '暂停预演').click()
  await page.getByLabel('徒步进度').press('End')
  await expect(page.locator('.walk-progress')).toContainText('100%')
  const file = page.waitForEvent('download')
  await button(page, 'GPX').click()
  const gpx = await readFile(await (await file).path(), 'utf8')
  expect(gpx).toContain('<name>湖岸直达线</name>')
  const count = await page.evaluate((s) => {
    const doc = new DOMParser().parseFromString(s, 'application/xml')
    return doc.querySelector('parsererror') ? -1 : doc.querySelectorAll('trkpt').length
  }, gpx)
  expect(count).toBeGreaterThan(250)
})

test('指定营地、导出行程单、命名保存，刷新后恢复并删除', async ({ page }) => {
  await start(page)
  await button(page, '露营地').click()
  await checkMap(page)
  await page.locator('.camp-pick').last().click()
  await button(page, '查看行程').click()
  await expect(page.locator('.warning')).toContainText('仅接待童军')
  await page.locator('.plan-details button').last().click()
  await page.locator('.camp-pick').first().click()
  await button(page, '查看行程').click()
  const file = page.waitForEvent('download')
  await button(page, '行程单').click()
  const md = await readFile(await (await file).path(), 'utf8')
  expect(md).toContain('Camping Rendez-vous')
  expect(md).toContain('data:image/webp;base64,')
  expect(md).toContain('打印 / 保存 PDF')
  expect(md).toContain('开放')
  await page.getByLabel('行程名称').fill('湖边的晚霞')
  await button(page, '保存行程').click()
  await expect(page.locator('.plan-row')).toHaveCount(1)
  await button(page, '关闭面板').click()
  await page.locator('.dawn').click()
  await page.reload()
  await button(page, '我的行程').click()
  await page.locator('.book-tabs button').nth(1).click()
  await page.getByText('湖边的晚霞').click()
  await expect(page.locator('.time-display strong')).toHaveText('20:42')
  await expect.poll(async () => (await state(page))?.camp).toBe('rendezvous')
  await button(page, '我的行程').click()
  await page.locator('.book-tabs button').nth(1).click()
  await button(page, '删除行程').click()
  await button(page, '确认删除').click()
  await expect(page.locator('.plan-row')).toHaveCount(0)
})

test('竖屏地图完整，横屏取景，窄屏无横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await start(page)
  await button(page, '徒步路线').click()
  await checkMap(page)
  await expect(page.locator('.map-pin.base button').first()).toBeInViewport()
  const line = await page.locator('.trail-line').boundingBox()
  expect(line!.x).toBeGreaterThan(10)
  expect(line!.x + line!.width).toBeLessThan(385)
  expect(line!.y + line!.height).toBeLessThan(411)
  await button(page, '关闭面板').click()
  await button(page, '返回漫游').click()
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [768, 1024],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(button(page, '打开取景器')).toBeInViewport()
    const broken = await page.locator('.topbar button,.dock button').evaluateAll((btn) =>
      btn
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width && (r.left < -0.1 || r.right > innerWidth + 0.1 || r.bottom > innerHeight + 0.1)
        })
        .map((el) => el.textContent),
    )
    expect(broken).toEqual([])
    await button(page, '打开取景器').click()
    await expect(button(page, '拍摄')).toBeInViewport()
    await button(page, '退出取景').click()
  }
})

test('断网下直接打开单文件，地形、照片、重开相册无网络依赖', async ({ page, context }) => {
  const http: string[] = []
  page.on('request', (req) => {
    if (req.url().startsWith('http')) http.push(req.url())
  })
  await context.setOffline(true)
  await start(page, pathToFileURL(resolve('release/远境-厄希嫩湖.html')).href)
  await button(page, '西岸码头').click()
  await button(page, '前往机位').click()
  await button(page, '打开取景器').click()
  await button(page, '拍摄').click()
  await expect(page.locator('.album-thumb img')).toBeVisible()
  await page.reload()
  await button(page, '我的行程').click()
  await page.locator('.book-tabs button').last().click()
  await expect(page.locator('.album-grid img')).toBeVisible()
  await button(page, '关闭面板').click()
  await button(page, '打开三维地形图').click()
  await checkMap(page)
  expect(http).toEqual([])
})

test('日照曲线、拍摄倒推和独立营地路标对应当前设置', async ({ page }) => {
  await start(page)
  await page.locator('.time-display').click()
  await page.locator('.solar-key button').first().click()
  await expect(page.locator('.time-display strong')).toHaveText('07:21')
  await page.locator('.solar-key button').last().click()
  await expect(page.locator('.time-display strong')).toHaveText('17:54')
  await button(page, '关闭选项').click()
  await button(page, '我的行程').click()
  await expect(page.locator('.arrival-card')).toHaveCount(0)
  await page.locator('.suggested-spots').getByText('西岸码头').click()
  await page.getByLabel('目标拍摄时间').fill('11:00')
  await expect(page.locator('.arrival-card')).toContainText('10:03')
  await page.getByLabel('预留准备时间').selectOption('30')
  await expect(page.locator('.arrival-card')).toContainText('09:48')
  const event = page.waitForEvent('download')
  await button(page, '行程单').click()
  const data = await readFile(await (await event).path(), 'utf8')
  expect(data).toContain('09:48')
  expect(data).toContain('11:00')
  await page.keyboard.press('Escape')
  await expect(page.locator('.current-spot')).toContainText('西岸码头')
})

test('场景标记聚焦具体地形，隐藏界面与复位可逆', async ({ page }) => {
  await start(page)
  await button(page, '隐藏标记').click()
  await expect(page.locator('.pin')).toHaveCount(0)
  await button(page, '显示标记').click()
  await page.keyboard.press('h')
  await expect(button(page, '显示界面')).toBeVisible()
  await button(page, '显示界面').click()
  await button(page, '冰川瀑布').click()
  await button(page, '在地图上查看').click()
  await checkMap(page)
  await expect(page.locator('.map-pin.water.active button')).toBeInViewport()
  await button(page, '地图复位').click()
  await expect(page.locator('.map-pin.water.active')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(button(page, '打开三维地形图')).toBeVisible()
})

test('无法创建 WebGL 时仍有二维地形和可下载的模拟照片', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, context: string, ...args: unknown[]) {
        if (context === 'webgl2') return null
        return Reflect.apply(original, this, [context, ...args])
      },
    })
  })
  await start(page)
  await button(page, '打开取景器').click()
  await button(page, '拍摄').click()
  await expect(page.locator('.album-thumb img')).toBeVisible()
  await button(page, '退出取景').click()
  await button(page, '打开三维地形图').click()
  await checkMap(page)
  await expect(page.locator('.map-help')).toContainText('二维地形图')
  await expect(button(page, '切换俯视地图')).toHaveCount(0)
})
