import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir, copyFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const ctx = await browser.newContext({
  offline: true,
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  reducedMotion: 'reduce',
  viewport: { width: 1440, height: 900 },
})
const p = await ctx.newPage()
const dir = './.cache/world'
await mkdir(dir, { recursive: true })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(16000)
const press = (label) => p.getByRole('button', { name: label, exact: true }).click()
const scene = () => p.locator('.scenery canvas.visible').waitFor()
const map = () => p.locator('.trail-line[d]').waitFor({ state: 'attached' })
const capture = async (name) => {
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(450)
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 93, animations: 'disabled' })
}
const arrange = async (i, day, note) => {
  await p.getByLabel('第' + i + '站到访日期').fill(day)
  await p
    .locator('.visit-card')
    .nth(i - 1)
    .getByText('编辑', { exact: true })
    .click()
  await p.getByLabel('本站备注').fill(note)
  await press('收起')
}
const target = resolve('release/远境-多站行程单示例.html')
try {
  await p.goto(pathToFileURL(resolve('release/远境-旅行模拟器.html')).href)
  await p.locator('.atlas-title h1').waitFor()
  await capture('地图集')
  await press('进入漫游')
  await scene()
  await capture('梅里雪山')
  await press('追光计划')
  await map()
  await capture('视线剖面')
  await press('预演晨光')
  await press('暂停晨光')
  await p.getByLabel('晨光时间').evaluate((el) => {
    const change = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    change.call(el, '475')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await capture('长焦取景')
  await press('退出取景')
  await press('我的行程')
  await press('加入旅程')
  await press('管理旅程')
  await press('重命名')
  await p.getByLabel('旅程名称').fill('雪山、垭口与高原 · 取景计划')
  await press('确定')
  await arrange(
    1,
    '2027-11-12',
    '飞来寺看东坡晨光。提前架好相机，切换到 200 mm 观察峰尖。雨崩徒步另择日期。',
  )
  await press('选择下一站')
  await press('预览孔雀山垭口')
  await press('进入漫游')
  await scene()
  await capture('孔雀山垭口')
  await press('公路漫游')
  await map()
  await capture('山口公路')
  await press('加入旅程')
  await arrange(2, '2028-08-19', '核对老路与隧道的差异。实际通行和观景条件待确认。')
  await p.getByLabel('第1段交通').fill('分次出行 · 德贡公路路况待查')
  await press('选择下一站')
  await press('预览冈仁波齐')
  await press('进入漫游')
  await scene()
  await capture('冈仁波齐')
  await press('转山外环')
  await map()
  await capture('外转地形')
  await press('过夜地')
  await p.locator('.camp-pick').first().click()
  await p.locator('.camp-pick').nth(1).click()
  await press('查看行程')
  await press('加入旅程')
  await arrange(3, '2028-09-12', '外转条件需提前核实，三段仅作浏览。另行安排适应高海拔与休息的时间。')
  await p.getByLabel('第2段交通').fill('跨地区另行安排 · 核对进出阿里的交通和证件要求')
  await capture('多站旅程')
  const file = p.waitForEvent('download')
  await press('整程导出')
  await (await file).saveAs(target)
  const sheet = await ctx.newPage()
  await sheet.setViewportSize({ width: 930, height: 1200 })
  await sheet.goto(pathToFileURL(target).href)
  assert.equal(await sheet.locator('main').count(), 4)
  assert.equal(
    await sheet
      .locator('img')
      .evaluateAll((images) => images.every((i) => i.complete && i.naturalWidth > 0)),
    true,
  )
  const pdf = await sheet.pdf({ preferCSSPageSize: true, printBackground: true })
  const count = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
  console.log('打印页数', count)
  assert.equal(count, 4)
  for (let i = 0; i < 4; i++)
    await sheet
      .locator('main')
      .nth(i)
      .screenshot({ path: dir + '/page' + i + '.jpg', quality: 93 })
  for (const shot of [
    '地图集',
    '视线剖面',
    '长焦取景',
    '山口公路',
    '外转地形',
    '多站旅程',
    '梅里雪山',
    '冈仁波齐',
    '孔雀山垭口',
  ])
    await copyFile(dir + '/' + shot + '.jpg', 'release/' + shot + '.jpg')
  assert.deepEqual(errors, [])
  console.log('已验证三站行程与离线预览')
} finally {
  await browser.close()
}
