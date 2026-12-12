import { chromium } from 'playwright'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../../', import.meta.url))
const output = join(root, '.cache/atlas')
await mkdir(output, { recursive: true })
const cli = process.argv[2]
const url = cli || pathToFileURL(resolve(root, 'release/远境-目的地地图集.html')).href
const browser = await chromium.launch({ headless: true })
const errors = []
try {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    reducedMotion: 'reduce',
    offline: !cli,
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(4400)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 240))
  })
  if (!cli)
    page.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push('外部请求 ' + r.url().slice(0, 200))
    })
  const btn = (n) => page.getByRole('button', { name: n, exact: true })
  const click = (n) => btn(n).click()
  const snap = async (file) => {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    await page.screenshot({ path: join(output, file + '.jpg'), quality: 93, animations: 'disabled' })
  }
  const show = async (n) => {
    await page.getByRole('heading', { name: n, exact: true }).waitFor()
  }
  const search = async (word, result) => {
    await page.getByLabel('搜索目的地').fill(word)
    assert.deepEqual(await page.locator('.results .loc-name strong').allTextContents(), [result])
    await click('预览' + result)
    await click('清空搜索')
  }
  await page.goto(url)
  await show('目的地')
  await snap('catalog')
  await search('飞来寺', '梅里雪山')
  await click('想去梅里雪山')
  await click('想去')
  assert.equal(await page.locator('.destination').count(), 1)
  await click('全部')
  await click('进入漫游')
  await click('日照金山')
  await page.getByLabel('预览日期').fill('2027-01-05')
  await click('观景方位')
  assert.match(await page.locator('.bearing-stats').innerText(), /269°/)
  await page.locator('.map-options').getByRole('button', { name: '雨崩上村' }).click()
  assert.ok(!(await page.locator('.bearing-stats').innerText()).includes('269°'))
  await click('飞来寺')
  await snap('angle')
  await click('返回风景')
  await click('加入旅程')
  await click('关闭弹窗')
  await click('切换目的地')
  await search('德贡公路', '孔雀山垭口')
  await click('收起目的地')
  await show('梅里雪山')
  assert.equal(await page.getByLabel('预览日期').inputValue(), '2027-01-05')
  assert.equal(await btn('日照金山').getAttribute('aria-pressed'), 'true')
  await click('切换目的地')
  await click('预览孔雀山垭口')
  await click('查看地形')
  await snap('pass-detail')
  await click('隧道走向')
  assert.match(await page.locator('.map-card p').textContent(), /隧道/)
  await click('放大地图')
  await click('地图复位')
  await click('加入旅程')
  await click('关闭弹窗')
  await click('切换目的地')
  await search('转山', '冈仁波齐')
  await click('进入漫游')
  await click('转山外环')
  for (const name of ['西谷', '北坡', '东谷', '全环']) {
    await click(name)
    assert.ok((await page.locator('.primary-line').count()) > 0)
  }
  await snap('kora')
  await click('加入旅程')
  assert.equal(await page.locator('.stop').count(), 3)
  await page.getByLabel('梅里雪山到访日期').fill('2027-04-21')
  await page.getByLabel('孔雀山垭口到访日期').fill('2027-04-19')
  assert.equal(await page.locator('.conflict').count(), 1)
  await click('上移孔雀山垭口')
  assert.equal(await page.locator('.conflict').count(), 0)
  await snap('journey')
  await click('关闭弹窗')
  await click('切换目的地')
  await click('预览厄希嫩湖')
  await click('进入漫游')
  await click('西岸码头')
  await click('区域地形')
  await snap('lake')
  await click('切换目的地')
  await click('预览梅里雪山')
  await click('继续漫游')
  await page.reload()
  await show('梅里雪山')
  assert.equal(await btn('日照金山').getAttribute('aria-pressed'), 'true')
  await click('我的旅程')
  await click('前往孔雀山垭口')
  assert.equal(await btn('隧道走向').getAttribute('aria-pressed'), 'true')
  assert.equal(await page.getByLabel('预览日期').inputValue(), '2027-04-19')
  await click('垭口老路')
  await click('更新此站')
  assert.equal(await page.locator('.stop-body small').first().textContent(), '垭口老路')
  await click('移除冈仁波齐')
  await click('确认移除')
  assert.equal(await page.locator('.stop').count(), 2)
  await click('关闭弹窗')
  await click('切换目的地')
  await click('最近')
  assert.equal(await page.locator('.results .destination').count(), 4)
  await click('全部')
  for (const [w, h] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width: w, height: h })
    await click('预览梅里雪山')
    await snap('test' + w)
    const inView = async () =>
      await page.locator('header button,.hero .action,.map-tools button').evaluateAll((list) =>
        list
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return (
              r.width &&
              (r.left < -0.5 || r.right > window.innerWidth + 0.5 || r.bottom > window.innerHeight + 0.5)
            )
          })
          .map((e) => e.textContent),
      )
    assert.deepEqual(await inView(), [])
    await click('预览孔雀山垭口')
    await page.locator('.network').waitFor()
    assert.deepEqual(await inView(), [])
    await click('查看地形')
    await page.locator('.map-card').waitFor()
    await snap('pass' + w)
    await click('切换目的地')
  }
  await click('预览冈仁波齐')
  await click('查看地形')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('kora390')
  await page.getByRole('button', { name: /地形 USGS/ }).click()
  await show('影像与地图')
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    '地图集通过 · 搜索 / 收藏 / 取消预览 / 视图记忆 / 地形分段 / 行程排序 / 日期冲突 / 重开 / 6 种视口',
  )
} catch (e) {
  console.error(errors)
  throw e
} finally {
  await browser.close()
}
