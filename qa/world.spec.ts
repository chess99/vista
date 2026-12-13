import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import sharp from 'sharp'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => btn(p, name).click({ timeout: 9000 })
const visible = async (p: Page, place: string) => {
  await expect(p.locator('.place-title h1')).toHaveText(place)
  await expect(p.locator('.scenery canvas.visible')).toHaveCount(1)
}
const mapActive = async (p: Page) => {
  await expect(p.locator('.world canvas')).toBeVisible()
  await expect(p.locator('.trail-line')).toHaveAttribute('d', /^M/)
}
const choose = async (p: Page, title: string) => {
  await click(p, '预览' + title)
  await p.locator('.atlas-actions .accent').click()
  await expect(p.locator('.atlas-hub')).toHaveCount(0)
}
const issues = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  issues.set(page, errors)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('net::ERR_FAILED'))
      errors.push(m.text().slice(0, 360))
  })
})
test.afterEach(async ({ page }) => {
  expect(issues.get(page)).toEqual([])
})
test('只加载已选择的地点，收藏、取消预览和每地的状态记忆', async ({ page }) => {
  const packs: string[] = []
  page.on('request', (r) => {
    const match = /\/packs\/([^/]+)\//.exec(r.url())
    if (match) packs.push(match[1])
  })
  await page.goto('/')
  await expect(page.locator('.atlas-cards .atlas-place')).toHaveCount(5)
  expect(packs).toEqual([])
  await page.getByLabel('搜索目的地').fill('德贡公路')
  await expect(page.locator('.atlas-cards .atlas-place')).toHaveCount(1)
  await click(page, '想去孔雀山垭口')
  await click(page, '清空搜索')
  await click(page, '想去')
  await expect(page.locator('.atlas-place strong')).toHaveText('孔雀山垭口')
  await click(page, '全部')
  await choose(page, '梅里雪山')
  await visible(page, '梅里雪山')
  expect([...new Set(packs)]).toEqual(['meili'])
  await page.locator('.env-choice').last().click()
  await page.locator('.weather-pop').getByText('云海').click()
  await click(page, '摄影机位')
  await page.locator('.spot-tile').filter({ hasText: '飞来寺全景' }).click()
  await click(page, '关闭面板')
  await click(page, '切换目的地')
  await click(page, '预览孔雀山垭口')
  await click(page, '收起目的地')
  await visible(page, '梅里雪山')
  expect([...new Set(packs)]).toEqual(['meili'])
  await click(page, '切换目的地')
  await choose(page, '孔雀山垭口')
  await visible(page, '孔雀山垭口')
  await expect(page.locator('.env-choice').last()).toHaveText('晴朗')
  await click(page, '切换目的地')
  await choose(page, '梅里雪山')
  await expect(page.locator('.current-spot')).toContainText('飞来寺全景')
  await expect(page.locator('.env-choice').last()).toHaveText('云海')
  await page.reload()
  await visible(page, '梅里雪山')
  await expect(page.locator('.current-spot')).toContainText('飞来寺全景')
  await click(page, '切换目的地')
  await click(page, '预览厄希嫩湖')
  await page.getByLabel('切换时的时间').selectOption('dawn')
  await page.locator('.atlas-actions button').first().click()
  await visible(page, '厄希嫩湖')
  const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(-2))
  expect(
    minutes(await page.locator('.dawn span').innerText()) -
      minutes(await page.locator('.time-display strong').innerText()),
  ).toBe(20)
})
test('飞来寺和雨崩视线剖面、三种时刻、200 mm 晨光拍摄和还原', async ({ page }) => {
  await page.goto('/?place=meili')
  await visible(page, '梅里雪山')
  await click(page, '追光计划')
  await mapActive(page)
  await expect(page.locator('.sight-profile')).toContainText('269.4°')
  await expect(page.locator('.light-events b')).toHaveText(['07:45', '07:49', '08:20'])
  await page.locator('.split-options').getByText('雨崩上村').click()
  await expect(page.locator('.sight-note')).toContainText('遮挡')
  await click(page, '切到飞来寺')
  await page.locator('.light-panel').getByText('200 mm').click()
  await click(page, '预演晨光')
  await expect(page.locator('.camera-hud')).toContainText('200 mm')
  await click(page, '暂停晨光')
  await page.getByLabel('晨光时间').press('End')
  await expect(page.locator('.dawn-strip')).toContainText('08:37')
  await click(page, '拍摄')
  await expect(page.locator('.album-thumb img')).toBeVisible()
  await click(page, '打开相册')
  await page.locator('.album-grid button').click()
  await expect(page.locator('.photo-meta')).toContainText('梅里雪山')
  const evt = page.waitForEvent('download')
  await click(page, '下载照片')
  const bytes = await readFile(await (await evt).path())
  expect(bytes.toString()).toContain('瑞丽江的河水')
  expect((await sharp(bytes).stats()).channels[0].stdev).toBeGreaterThan(12)
  await click(page, '还原取景')
  await expect(page.locator('.camera-hud')).toContainText('200 mm')
})
test('孔雀山隧道不显示地表坡度，冈仁波齐的路网缺口会暂停预演', async ({ page }) => {
  await page.goto('/?place=kongque')
  await click(page, '公路漫游')
  await mapActive(page)
  await expect(page.locator('.comparison-line')).toHaveAttribute('d', /^M/)
  await page.locator('.route-item').filter({ hasText: '孔雀山隧道' }).click()
  await expect(page.locator('.tunnel-hint')).toContainText('无内部高程数据')
  await expect(page.locator('.profile-graph')).toHaveCount(0)
  await expect(page.getByText('GPX')).toHaveCount(0)
  await click(page, '沿途预演')
  await expect(page.locator('.walk-progress')).toBeVisible()
  await click(page, '暂停预演')
  await click(page, '切换目的地')
  await choose(page, '冈仁波齐')
  await click(page, '转山外环')
  await mapActive(page)
  await expect(page.locator('.trail-line')).toHaveAttribute('d', /^M[^M]+M/)
  await expect(page.locator('.warning')).toContainText('67')
  const slider = page.getByLabel('徒步进度')
  await slider.evaluate((e) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    set.call(e, '408')
    e.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await click(page, '继续预演')
  await expect(page.getByRole('status')).toContainText('中断')
  await expect(btn(page, '继续预演')).toBeVisible()
  await click(page, '继续预演')
  await expect(page.locator('.walk-progress')).not.toContainText('41%')
  await click(page, '暂停预演')
  await click(page, '过夜地')
  await page.locator('.camp-pick').first().click()
  await page.locator('.camp-pick').nth(1).click()
  await expect(page.locator('.camp-item.selected')).toHaveCount(2)
  await click(page, '查看行程')
  await expect(page.locator('.plan-details')).toContainText('止热寺')
  await expect(page.locator('.book-scroll')).not.toContainText('缆车')
})
test('多次到访、调整顺序、转场和备注、按站打印和随包导出旅程', async ({ page, context }, testInfo) => {
  test.setTimeout(95000)
  await page.goto('/')
  await click(page, '加入旅程')
  await click(page, '选择下一站')
  await click(page, '预览孔雀山垭口')
  await click(page, '加入旅程')
  await click(page, '选择下一站')
  await click(page, '预览梅里雪山')
  await click(page, '加入旅程')
  await expect(page.locator('.visit-card')).toHaveCount(3)
  await page.getByLabel('第1站到访日期').fill('2027-11-23')
  await page.getByLabel('第2站到访日期').fill('2027-11-22')
  await expect(page.locator('.conflict')).toHaveCount(1)
  await click(page, '上移第2站')
  await expect(page.locator('.conflict')).toHaveCount(0)
  await page.getByLabel('第1段交通').fill('核实道路和接驳')
  await page.locator('.visit-card').first().getByText('编辑').click()
  await page.getByLabel('本站备注').fill('黄昏前出发 </script><script>throw 42</script>')
  const sheet = page.waitForEvent('download')
  await click(page, '整程导出')
  const out = testInfo.outputPath('plan.html')
  await (await sheet).saveAs(out)
  const report = await context.newPage()
  await report.goto(pathToFileURL(out).href)
  await expect(report.locator('.day-sheet')).toHaveCount(3)
  await expect(report.locator('.journey-page')).toContainText('核实道路和接驳')
  await expect(report.locator('.personal-note')).toContainText('</script>')
  await expect(report.locator('script')).toHaveCount(0)
  await report.close()
  await page.locator('.travel-actions').getByRole('button', { name: '离线地图' }).click()
  await expect(page.locator('.pack-toggle[aria-pressed=true]')).toHaveCount(2)
  await page.locator('.incl-plan input').check()
  const pack = page.waitForEvent('download', { timeout: 50000 })
  await click(page, '导出离线版')
  const file = testInfo.outputPath('trip-file.html')
  await (await pack).saveAs(file)
  await context.setOffline(true)
  const app = await context.newPage()
  const errors: string[] = []
  app.on('pageerror', (e) => errors.push(e.message))
  await app.goto(pathToFileURL(file).href)
  await expect(app.locator('.atlas-place')).toHaveCount(2)
  await click(app, '我的旅程')
  await expect(app.locator('.visit-card')).toHaveCount(3)
  await click(app, '前往第1站孔雀山垭口')
  await visible(app, '孔雀山垭口')
  await click(app, '公路漫游')
  await mapActive(app)
  expect(errors).toEqual([])
  await app.close()
})
test('持久缓存单个目的地，断网重开并查看地图，移除缓存保留收藏', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await click(page, '想去孔雀山垭口')
  await click(page, '离线地图')
  await click(page, '缓存孔雀山垭口')
  await expect(btn(page, '移除孔雀山垭口缓存')).toBeVisible({ timeout: 20000 })
  await click(page, '关闭窗口')
  await choose(page, '孔雀山垭口')
  await visible(page, '孔雀山垭口')
  await context.setOffline(true)
  await page.reload()
  await visible(page, '孔雀山垭口')
  await click(page, '公路漫游')
  await mapActive(page)
  await click(page, '切换目的地')
  await click(page, '离线地图')
  await click(page, '移除孔雀山垭口缓存')
  await click(page, '确认移除')
  await expect(btn(page, '缓存孔雀山垭口')).toBeVisible()
  await click(page, '关闭窗口')
  await click(page, '想去')
  await expect(page.locator('.atlas-place strong')).toHaveText('孔雀山垭口')
})
test('旧版瑞士行程可读取且迁移不回写原始键', async ({ page }) => {
  const trip = {
    spot: 'shore',
    trail: 'direct',
    date: '2027-02-12',
    minute: 719,
    weather: 'snow',
    camp: 'rendezvous',
  }
  await page.addInitScript((t) => {
    localStorage.setItem('vista.trip.v1', JSON.stringify(t))
    localStorage.setItem(
      'vista.plans.v1',
      JSON.stringify([{ id: 'legacy', name: '旧行程', trip: t, frame: { zoom: 1, x: 0.5, y: 0.5 } }]),
    )
  }, trip)
  await page.goto('/')
  await visible(page, '厄希嫩湖')
  await expect(page.locator('.current-spot')).toContainText('西岸码头')
  await click(page, '切换目的地')
  await choose(page, '梅里雪山')
  await click(page, '我的行程')
  await page.locator('.book-tabs button').nth(1).click()
  await page.getByText('旧行程').click()
  await visible(page, '厄希嫩湖')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('vista.trip.v1')!))).toEqual(trip)
})
test('四地单文件包能在断网模式下打开并逐一拍摄', async ({ browser }) => {
  test.setTimeout(90000)
  for (const place of ['梅里雪山', '冈仁波齐', '孔雀山垭口', '厄希嫩湖']) {
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' })
    const http: string[] = []
    page.on('request', (r) => {
      if (r.url().startsWith('http')) http.push(r.url())
    })
    await page.goto(pathToFileURL(resolve('release/远境-' + place + '.html')).href)
    await visible(page, place)
    await click(page, '打开取景器')
    await click(page, '拍摄')
    await expect(page.locator('.album-thumb img')).toBeVisible()
    expect(http).toEqual([])
    await page.close()
  }
})

test('触屏切换四地并实际进入晨光、地形、露营和多站旅程', async ({ browser }) => {
  test.setTimeout(90000)
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    locale: 'zh-CN',
  })
  const p = await context.newPage()
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  const tap = async (name: string) => {
    await btn(p, name).tap({ timeout: 9000 })
  }
  await p.goto('http://127.0.0.1:4768/')
  await tap('进入漫游')
  await tap('追光计划')
  await mapActive(p)
  await expect(p.locator('.dock')).toBeHidden()
  await tap('预演晨光')
  await expect(p.locator('.camera-hud')).toContainText('200 mm')
  await tap('退出取景')
  await tap('我的行程')
  await tap('加入旅程')
  await tap('选择下一站')
  await tap('预览孔雀山垭口')
  await tap('进入漫游')
  await tap('公路漫游')
  await mapActive(p)
  await tap('加入旅程')
  await tap('选择下一站')
  await tap('预览冈仁波齐')
  await tap('进入漫游')
  await tap('过夜地')
  await p.locator('.camp-pick').first().tap()
  await tap('查看行程')
  await tap('加入旅程')
  await expect(p.locator('.visit-card')).toHaveCount(3)
  await tap('选择下一站')
  await tap('预览厄希嫩湖')
  await tap('进入漫游')
  await tap('露营地')
  await mapActive(p)
  await expect(p.locator('.camp-item')).toHaveCount(2)
  await context.close()
  expect(errors).toEqual([])
})

test('迁移地图集原型中的收藏、外转分段和安排日期', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'vista.atlas.design.1',
      JSON.stringify({
        active: 'kailash',
        recent: ['kailash', 'meili'],
        heart: ['kongque'],
        memory: { kailash: { date: '2027-07-10', mode: 'terrain', layerKey: 'north' } },
        stops: [
          {
            id: 'kailash',
            day: '2027-09-05',
            settings: { date: '2027-07-10', mode: 'terrain', layerKey: 'north' },
          },
        ],
      }),
    )
  })
  await page.goto('/')
  await mapActive(page)
  await expect(page.locator('.map-summary')).toContainText('卓玛拉')
  await click(page, '切换目的地')
  await click(page, '想去')
  await expect(page.locator('.atlas-place strong')).toHaveText('孔雀山垭口')
  await click(page, '我的旅程')
  await expect(page.locator('.visit-meta')).toContainText('2027-09-05')
  await expect(page.locator('.visit-card')).toContainText('卓玛拉')
})

test('切换资源失败后保留当前视角并允许重试', async ({ page }) => {
  await page.goto('/?place=meili')
  await visible(page, '梅里雪山')
  await click(page, '切换目的地')
  await click(page, '预览孔雀山垭口')
  // 在页面内模拟下载失败，避免把浏览器的断网诊断与应用错误混合。
  await page.evaluate(() => {
    const real = window.fetch
    window.fetch = (url, init) => {
      if (String(url).includes('packs/kongque/region.json')) {
        window.fetch = real
        return Promise.resolve(new Response('', { status: 503 }))
      }
      return real(url, init)
    }
  })
  await click(page, '进入漫游')
  await expect(page.getByRole('status')).toContainText('未能载入')
  await click(page, '收起目的地')
  await visible(page, '梅里雪山')
  await click(page, '切换目的地')
  await choose(page, '孔雀山垭口')
  await visible(page, '孔雀山垭口')
})

test('主画面 WebGL 丢失后切到保底渲染，仍可取景', async ({ page }) => {
  await page.goto('/?place=meili')
  await visible(page, '梅里雪山')
  await page.evaluate(() =>
    document
      .querySelector('.scenery canvas.visible')!
      .dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  )
  await expect
    .poll(() =>
      page
        .locator('.scenery canvas.visible')
        .evaluate((el) => !!(el as HTMLCanvasElement).getContext('2d')),
    )
    .toBeTruthy()
  await click(page, '打开取景器')
  await click(page, '拍摄')
  await expect(page.locator('.album-thumb img')).toBeVisible()
})
