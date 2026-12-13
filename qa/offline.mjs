// 在独立浏览器配置中检查真实托管环境的规范网址、缓存校验与断网导航。
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const root = new URL(process.argv[2] ?? 'http://127.0.0.1:4736/')
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--enable-unsafe-swiftshader'],
})
const context = await browser.newContext({
  reducedMotion: 'reduce',
  locale: 'zh-CN',
  viewport: { width: 1230, height: 820 },
})
const p = await context.newPage()
const errors = []
const button = (name) => p.getByRole('button', { name, exact: true })
p.on('pageerror', (err) => errors.push(err.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.status(), r.url()])
})
p.setDefaultTimeout(65000)
try {
  await p.goto(new URL('?atlas', root).href, { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 100000 })
  const home = await p.evaluate(async () => {
    const hit = await caches.match(new URL('./', location.href))
    return { redirected: hit?.redirected, status: hit?.status }
  })
  assert.deepEqual(home, { redirected: false, status: 200 })
  console.log('已缓存规范首页，断网重开地图集')
  await context.setOffline(true)
  await p.reload()
  await p.locator('.atlas-cards').waitFor()
  await context.setOffline(false)
  await button('离线地图').click()
  const now = Date.now()
  await button('缓存云南玉溪').click()
  await p.waitForFunction(
    () =>
      document.querySelector('[aria-label="移除云南玉溪缓存"]') ||
      document.querySelector('.downloads [role=alert]'),
    undefined,
    { timeout: 360000 },
  )
  const result = await p.locator('.downloads [role=alert],.downloads [role=status]').textContent()
  console.log(result, (Date.now() - now) / 1000, 's')
  assert.match(result, /地点已缓存/)
  await context.setOffline(true)
  await p.goto(new URL('?place=yuxi&site=qinghua&spot=6&light=night', root).href)
  await p.locator('.region-surface').waitFor()
  await p.locator('.region-message').waitFor({ state: 'hidden' })
  await button('进入漫游').click()
  await p.locator('#curtain.gone').waitFor({ state: 'attached' })
  assert.equal(await p.locator('.spotName').innerText(), '彩灯广场')
  await p.locator('[data-action=map]').click()
  await p.getByLabel('搜索景点、区县、风物').fill('奇虾复原')
  await p.locator('.destination').first().click()
  await p.waitForFunction(() => document.querySelector('.spotName')?.textContent === '奇虾复原')
  await p.locator('a.lift').click()
  await p.locator('.walk-focus b').waitFor()
  assert.equal(await p.locator('.walk-focus b').innerText(), '奇虾复原')
  await p.locator('.region-message').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
  console.log('断网验收通过 · 区域地形、彩灯广场、澄江化石地和返回定位', root.origin)
} finally {
  await browser.close()
}
