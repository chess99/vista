import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { areaIds, defaultTrip, destinations, geoPath, areaOf } from '../src/data/catalog.ts'
import {
  registerRegion,
  spots,
  pois,
  sceneInfo,
  trails,
  atDistance,
  trailDistance,
  scenePath,
} from '../src/data/place.ts'
import { realMinute, localInstant, sunDay, peakDay, illumination, direction } from '../src/sun.ts'
import { itinerary, gpx } from '../src/export.ts'
import { isTrip, migrateTrip, validFrame } from '../src/storage.ts'
import {
  getJourneys,
  insertStop,
  firstScene,
  linkKey,
  itineraryConflict,
  validScene,
} from '../src/personal.ts'
import { lensFrame, focalLength, home } from '../src/engine/framing.ts'
import { cameraFit, usableRect, projectionFactor } from '../src/engine/mapFit.ts'
import inventory from '../src/data/inventory.json' with { type: 'json' }
const read = (path) => readFile('public/' + path)
for (const id of areaIds) {
  const payload = await read(geoPath(id, 'region.json'))
  registerRegion(id, JSON.parse(payload))
}
test('四地内容清单校验，每项资源完整，坐标不跨区', async () => {
  const totals = { spots: 0, trails: 0 }
  const files = new Set()
  for (const id of areaIds) {
    const d = destinations[id],
      pack = inventory[id]
    const { span, side, offset } = d.terrain
    assert.ok(isTrip(defaultTrip(id)))
    assert.equal(
      pack.size,
      pack.files.reduce((s, f) => s + f.size, 0),
    )
    for (const item of pack.files) {
      const body = await read(item.path)
      assert.equal(body.length, item.size)
      assert.equal(createHash('sha256').update(body).digest('hex'), item.sha256)
      assert.ok(!files.has(item.path))
      files.add(item.path)
    }
    const data = await read(geoPath(id, 'dem.bin'))
    const grid = new Uint16Array(data.buffer, data.byteOffset, data.length / 2)
    assert.equal(grid.length, side * side)
    for (const key of d.spots) {
      const pos = spots[key]
      totals.spots++
      assert.equal(areaOf(key), d)
      assert.ok(Math.abs(pos.x) < span / 2 && Math.abs(pos.z) < span / 2)
      assert.ok(pos.horizon.every((n) => n >= 0 && n < 90))
      const row = Math.round((pos.z / span + 0.5) * (side - 1))
      const col = Math.round((pos.x / span + 0.5) * (side - 1))
      assert.ok(Math.abs(grid[row * side + col] / 10 + offset - pos.alt) < 50)
      for (const w of ['spring', 'summer', 'autumn', 'winter']) {
        assert.ok(files.has(scenePath(key, w)))
        assert.ok(files.has(scenePath(key, w, true)))
      }
      assert.ok(sceneInfo[key].hint)
    }
    for (const k of d.stays) assert.ok(pois[k].lat)
    for (const k of d.trails) {
      const t = trails[k]
      totals.trails++
      assert.ok(
        t.points.every(
          ([x, z, alt, m], i) =>
            Math.abs(x) < span / 2 &&
            Math.abs(z) < span / 2 &&
            alt > 1000 &&
            (!i || m >= t.points[i - 1][3]),
        ),
      )
      assert.ok(Math.abs(atDistance(k, t.length + 10).m - t.length) < 1)
      if (id !== 'lake') assert.throws(() => gpx({ ...defaultTrip(id), trail: k }))
    }
  }
  assert.deepEqual(totals, { spots: 20, trails: 11 })
})
test('中国和瑞士时区互不影响，11 月追光区分峰顶和机位', () => {
  const t = defaultTrip('meili')
  const peak = peakDay(t.date, t.spot)
  const local = sunDay(t.date, t.spot)
  assert.ok(peak.first < local.first)
  assert.ok(peak.first >= 455 && peak.first <= 485)
  assert.ok(peak.bands.length === 6)
  const angle = direction(spots.feilai, pois.kawa)
  assert.ok(angle.metres > 18500 && angle.metres < 19000 && Math.abs(angle.bearing - 269.4) < 0.4)
  assert.ok(spots.feilai.sight.obstruction < 0 && spots.yubeng.sight.obstruction > 0)
  assert.ok(illumination(t.date, peak.first - 1, t.spot).peakAlt <= 0)
  assert.ok(illumination(t.date, peak.first, t.spot).peakAlt > 0)
  assert.equal(realMinute('2027-03-28', 150, 'Asia/Shanghai'), 150)
  assert.equal(localInstant('2027-11-12', 0, 'Asia/Shanghai').toISOString(), '2027-11-11T16:00:00.000Z')
  for (const id of areaIds) {
    const d = destinations[id]
    for (const month of ['01', '03', '06', '09', '11']) {
      for (const key of d.spots) {
        const s = sunDay('2027-' + month + '-15', key)
        assert.ok(s.rise < s.noon && s.noon < s.set)
        if (id !== 'lake') assert.equal(s.offset, 8)
      }
    }
  }
  for (const [w, h] of [
    [1440, 900],
    [1080, 1080],
    [1280, 720],
  ]) {
    const f = lensFrame('tele', home('tele'), w, h, '自由', 200)
    assert.ok(Math.abs(focalLength('tele', f, w, h, '自由') - 200) < 0.01)
  }
})
test('老路和地下隧道不同，外转缺口没有计为行走距离', () => {
  assert.ok(trailDistance('oldRoad', pois.saddle).closest < 45)
  assert.ok(trailDistance('tunnel', pois.saddle).closest > 900)
  assert.equal(trails.tunnel.high, 0)
  assert.equal(trails.kora.gaps.length, 1)
  const gap = trails.kora.gaps[0],
    prev = trails.kora.points[gap.index - 1],
    after = trails.kora.points[gap.index]
  assert.equal(after[3], prev[3])
  assert.equal(Math.round(Math.hypot(after[0] - prev[0], after[1] - prev[1])), gap.span)
  assert.ok(
    Math.abs(
      trails.kora.length - trails.western.length - trails.northern.length - trails.eastern.length,
    ) < 3,
  )
  for (const id of ['meili', 'kongque', 'kailash']) {
    const t = defaultTrip(id),
      content = itinerary(t)
    assert.ok(content.includes(destinations[id].title))
    assert.ok(!/缆车|瑞士|坎德施泰格|厄希嫩/.test(content))
  }
})
test('旧快照归入厄希嫩湖，同一地点可多次到访，交通按相邻记录保存', () => {
  const old = { ...defaultTrip('lake') }
  delete old.destination
  delete old.version
  assert.equal(migrateTrip(old).destination, 'lake')
  assert.equal(migrateTrip({ ...old, spot: 'tele' }), null)
  assert.equal(migrateTrip({ ...defaultTrip('meili'), trail: 'kora' }), null)
  assert.equal(validFrame({ x: 0, y: 1, zoom: -1 }), false)
  assert.equal(
    validScene({ ...firstScene('meili'), trip: { ...defaultTrip('meili'), version: 99 } }),
    null,
  )
  let result = getJourneys()
  for (const area of ['meili', 'kongque', 'meili']) result = insertStop(result, firstScene(area))
  const [a, b, c] = result.list[0].stops
  assert.notEqual(a.id, c.id)
  assert.notEqual(linkKey(a, b), linkKey(c, b))
  assert.ok(
    itineraryConflict(
      [
        { ...a, day: '2027-07-28' },
        { ...b, day: '2027-07-26' },
      ],
      1,
    ),
  )
  assert.equal(itineraryConflict([a, b, c], 1), false)
})
test('所有区域的地形取景对齐横、竖屏面板外的有效空间', () => {
  for (const id of areaIds) {
    const d = destinations[id]
    for (const trail of d.trails)
      for (const [w, h] of [
        [390, 844],
        [1366, 768],
        [820, 1180],
        [1440, 900],
      ]) {
        const options = { panel: 'trails', w, h, trail, spot: d.initial.spot, flat: false }
        const fit = cameraFit(options),
          pr = fit.pose,
          box = usableRect(options)
        const radians = Math.PI / 180,
          az = pr.heading * radians,
          el = pr.pitch * radians
        for (const [x, z, alt] of trails[trail].points) {
          const dx = x - pr.x,
            dz = z - pr.z,
            dy = alt - pr.alt
          const forward = Math.sin(az) * dx - Math.cos(az) * dz
          const m = h / (projectionFactor * (pr.range + forward * Math.cos(el) - dy * Math.sin(el)))
          const sx = w / 2 + fit.offsetX + (Math.cos(az) * dx + Math.sin(az) * dz) * m
          const sy = h / 2 + fit.offsetY - (forward * Math.sin(el) + dy * Math.cos(el)) * m
          assert.ok(
            sx >= box.left - 1 && sx <= box.right + 1 && sy >= box.top - 1 && sy <= box.bottom + 1,
            trail,
          )
        }
      }
  }
})

test('飞来寺全景与长焦的天空分区沿山脊连续，云隙不会穿透遮罩', async () => {
  const { snowSilhouette } = await import('../src/engine/silhouette.ts')
  const { default: sharp } = await import('sharp')
  for (const key of ['tele', 'panoramic']) {
    const { data, info } = await sharp('public/packs/meili/' + key + '.webp')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const top = Math.floor(info.height * (key === 'tele' ? 0.2 : 0.34))
    const end = Math.ceil(info.height * 0.598)
    const line = snowSilhouette(
      data.subarray(top * info.width * 4, end * info.width * 4),
      info.width,
      end - top,
    )
    for (let x = 1; x < line.length; x++) assert.ok(Math.abs(line[x] - line[x - 1]) <= 4)
    const topX = line.indexOf(Math.min(...line)) / info.width
    assert.ok(topX > 0.48 && topX < 0.55)
    if (key === 'panoramic')
      for (const t of [0.65, 0.676, 0.9])
        assert.ok((top + line[Math.floor(t * line.length)]) / info.height > 0.436)
  }
})
