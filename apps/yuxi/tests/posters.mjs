import { posterLight } from '../../../shared/records.ts'
import { chromium } from 'playwright'
import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
mkdirSync('.local/posters', { recursive: true })
const targets = []
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1150, height: 734 } })
page.on('pageerror', (e) => console.error(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 1200))
})
try {
  await page.goto('http://127.0.0.1:5196/', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.app?.frames > 1)
  const ids =
    process.argv.length > 2
      ? process.argv.slice(2)
      : await page.evaluate(() => destinations.map((d) => d.id))
  for (const id of ids) {
    const previews = await page.evaluate(
      async ({ key, times }) => {
        app.frozen = true
        const d = destinations.find((s) => s.id === key)
        if (app.zone.dest !== d) await app.visit(d)
        const time = (i) => times[i]
        const c = document.createElement('canvas')
        const ctx = c.getContext('2d')
        const photos = []
        for (let i = 0; i < d.spots.length; i++) {
          if (i === 0 || time(i) !== time(i - 1)) await app.sky.change(time(i), true)
          app.goto(i)
          app.sky.shared.clock.value = 0.482 + i * 0.032
          app.draw(0.05, true)
          c.width = i ? 690 : 728
          c.height = i ? 440 : 464
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(app.canvas, 0, 0, c.width, c.height)
          photos.push(c.toDataURL('image/webp', i ? 0.737 : 0.87).split(',')[1])
        }
        return photos
      },
      {
        key: id,
        times: await page
          .evaluate((key) => destinations.find((d) => d.id === key).spots.map((_, i) => i), id)
          .then((indices) => indices.map((i) => posterLight(id, i))),
      },
    )
    previews.forEach((preview, i) =>
      writeFileSync(
        '.local/posters/' + id + (i ? '-' + i : '') + '.webp',
        Buffer.from(preview, 'base64'),
      ),
    )
    for (const [i] of previews.entries()) targets.push(id + (i ? '-' + i : '') + '.webp')
    console.log(id, previews.length, 'views')
  }
} finally {
  await browser.close()
}
mkdirSync('public/photos', { recursive: true })
for (const name of targets) copyFileSync('.local/posters/' + name, 'public/photos/' + name)
