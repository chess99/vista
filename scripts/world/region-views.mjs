// 从玉溪真实运行时补齐每个景点的晴昼、黄昏与星夜预览。仅更新地图集资产时运行。
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { posterLight } from '../../shared/records.ts'
const root = resolve('apps/yuxi')
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
})
const dir = 'public/regions/yuxi/times'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  await server.listen()
  const page = await browser.newPage({ viewport: { width: 1440, height: 918 } })
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(() => window.app?.frames > 1)
  const sites = await page.evaluate(() => destinations.map((d) => [d.id, d.spots.length]))
  let count = 0,
    total = 0
  for (const [id, n] of sites) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue
    const skip = Array.from({ length: n }, (_, i) => posterLight(id, i))
    const frames = await page.evaluate(
      async ({ site, skip }) => {
        app.frozen = true
        const d = destinations.find((s) => s.id === site)
        if (app.zone.dest !== d) await app.visit(d, 0)
        const c = document.createElement('canvas')
        c.width = 882
        c.height = 562
        const ctx = c.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        const views = []
        for (const time of ['day', 'dusk', 'night']) {
          await app.sky.change(time, true)
          for (const i of d.spots.keys()) {
            if (skip[i] === time) continue
            app.goto(i)
            app.sky.shared.clock.value = 0.482 + i * 0.032
            app.draw(0.05, true)
            ctx.drawImage(app.canvas, 0, 0, c.width, c.height)
            views.push([
              site + '-' + (i + 1) + '-' + time + '.webp',
              c.toDataURL('image/webp', 0.76).split(',')[1],
            ])
          }
        }
        return views
      },
      { site: id, skip },
    )
    for (const [name, data] of frames) {
      const bytes = Buffer.from(data, 'base64')
      if (bytes.byteLength < 1400) throw Error('空画面 ' + name)
      await writeFile(dir + '/' + name, bytes)
      count++
      total += bytes.byteLength
    }
    console.log(id, count, (total / 1048576).toFixed(2) + ' MiB')
  }
} finally {
  await browser.close()
  await server.close()
}
