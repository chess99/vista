import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  atDistance,
  initialTrip,
  keys,
  pois,
  sceneInfo,
  spots,
  trailDistance,
  trailInfo,
  trails,
} from '../src/data/place.ts'
import { cameraFit, usableRect, projectionFactor } from '../src/engine/mapFit.ts'
import { home, cropFor, moveFrame, zoomFrame, viewportRatio, ratios } from '../src/engine/framing.ts'
import { sunDay, sunlight, swissInstant, seasonOf, timeName } from '../src/sun.ts'
import { gpx, itinerary } from '../src/export.ts'
import { creditJpeg, isTrip } from '../src/storage.ts'

import { registerRegion } from '../src/data/place.ts'
import lakeSource from '../src/data/region.json' with { type: 'json' }
registerRegion('lake', lakeSource)

test('六个机位的遮挡角完整，路线数据与高程、里程连续', async () => {
  assert.equal(keys(spots).length, 6)
  const bytes = await readFile('public/geo/dem.bin')
  const dem = new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2)
  assert.equal(dem.length, 1025 ** 2)
  for (const p of Object.values(spots)) {
    assert.equal(p.horizon.length, 360)
    assert.ok(p.horizon.every((n) => n >= 0 && n <= 90))
    assert.ok(p.lat > 46.49 && p.lat < 46.521)
    assert.ok(p.lon > 7.7 && p.lon < 7.74)
    const r = Math.round((p.z / 10000 + 0.5) * 1024)
    const c = Math.round((p.x / 10000 + 0.5) * 1024)
    assert.ok(Math.abs(dem[r * 1025 + c] / 10 - p.alt) < 16)
  }
  for (const id of keys(trails)) {
    const t = trails[id]
    assert.equal(t.stops.length, trailInfo[id].waypoints.length)
    assert.equal(t.stops.at(-1), t.length)
    assert.ok(t.up > 0 && t.high < 2050 && t.low > 1500)
    let previous = 0
    for (const [x, z, alt, metres, lat, lon] of t.points) {
      assert.ok(metres >= previous && metres - previous <= 10.1)
      previous = metres
      assert.ok(Math.abs(x) < 5000 && Math.abs(z) < 5000 && alt > 1500)
      assert.ok(lat > 46.48 && lat < 46.53 && lon > 7.69 && lon < 7.75)
    }
    if (id !== 'direct') assert.deepEqual(t.points[0].slice(0, 3), t.points.at(-1).slice(0, 3))
    assert.equal(atDistance(id, 0).m, 0)
    assert.equal(atDistance(id, t.length + 1).m, t.points.at(-1)[3])
  }
  assert.ok(trailDistance('panorama', spots.shore).closest < 2)
  assert.ok(trailDistance('panorama', spots.ridge).closest > 750)
})
test('日期与太阳时间采用苏黎世时区，夏令时过渡和冬夏至均正确', () => {
  assert.equal(swissInstant('2027-07-18', 12 * 60).toISOString(), '2027-07-18T10:00:00.000Z')
  assert.equal(swissInstant('2027-01-15', 12 * 60).toISOString(), '2027-01-15T11:00:00.000Z')
  assert.equal(swissInstant('2027-03-28', 119).toISOString(), '2027-03-28T00:59:00.000Z')
  assert.equal(swissInstant('2027-03-28', 180).toISOString(), '2027-03-28T01:00:00.000Z')
  assert.equal(swissInstant('2027-10-31', 150).toISOString(), '2027-10-31T00:30:00.000Z')
  assert.equal(swissInstant('2027-10-31', 180).toISOString(), '2027-10-31T02:00:00.000Z')
  const days = ['2027-03-20', '2027-06-21', '2027-09-22', '2027-12-21']
  assert.deepEqual(days.map(seasonOf), ['spring', 'summer', 'autumn', 'winter'])
  const summer = sunDay(days[1], 'ridge'),
    winter = sunDay(days[3], 'ridge')
  assert.ok(summer.rise < 340 && summer.set > 1280)
  assert.ok(winter.rise > 475 && winter.set < 1010)
  for (const id of keys(spots)) {
    for (const date of days) {
      const s = sunDay(date, id)
      assert.equal(timeName(s.rise, s), '日出')
      assert.equal(timeName(s.set, s), '日落')
      assert.equal(timeName(s.noon, s), '正午')
      assert.equal(timeName(1, s), '夜晚')
      assert.ok(s.dawn < s.rise && s.rise < s.goldenRise && s.goldenSet < s.set && s.set < s.dusk)
      if (s.first !== null) {
        assert.ok(s.first >= s.rise && s.last <= s.set && s.first <= s.last)
        assert.ok(sunlight(swissInstant(date, s.first), id).above)
        assert.ok(!sunlight(swissInstant(date, s.first - 1), id).above)
      } else assert.equal(s.last, null)
    }
  }
})
test('相机变焦、任意画幅和越界拖动始终保留有效取景范围', () => {
  for (const id of keys(sceneInfo))
    for (const aspect of [0.41, 0.91, 1, 1.6, 16 / 9, 2.4]) {
      const base = home(id)
      let f = base
      for (let step = 0; step < 32; step++) {
        f = zoomFrame(id, f, aspect, step % 2 ? 1.81 : 0.76, 0.21, 0.89)
        f = moveFrame(id, f, aspect, Math.sin(step), Math.cos(step))
        const c = cropFor(id, f, aspect)
        assert.ok(
          c.left >= -1e-6 &&
            c.top >= -1e-6 &&
            c.left + c.width <= 1.000001 &&
            c.top + c.height <= 1.000001,
        )
        assert.ok(f.zoom >= 1 && f.zoom <= 4)
        assert.ok(Math.abs((c.width / c.height) * sceneInfo[id].aspect - aspect) < 1e-6)
      }
      for (const [key, factor] of Object.entries(ratios)) {
        const box = viewportRatio(1024 * aspect, 1024, key)
        assert.ok(box.x >= -0.0001 && box.y >= -0.0001)
        assert.ok(Math.abs(box.width / box.height - (factor || aspect)) < 1e-6)
      }
    }
})
test('横竖屏路线、营地和地形的初始视角容纳全部关键坐标', () => {
  const rad = Math.PI / 180
  for (const [w, h] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [820, 1180],
    [844, 390],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    for (const panel of [null, 'trails', 'camps'])
      for (const trail of keys(trails))
        for (const flat of [true, false]) {
          const opts = { w, h, panel, trail, flat }
          const { pose, offsetX, offsetY } = cameraFit(opts)
          const r = usableRect(opts)
          const theta = pose.heading * rad,
            phi = pose.pitch * rad
          const features =
            panel === 'trails'
              ? trails[trail].points.map(([x, z, alt]) => ({ x, z, alt }))
              : panel === 'camps'
                ? [pois.kisc, pois.rendezvous]
                : [pois.station, spots.ridge, spots.shore, spots.ober]
          for (const p of features) {
            const dx = p.x - pose.x,
              dz = p.z - pose.z,
              dy = p.alt - pose.alt
            const fwd = Math.sin(theta) * dx - Math.cos(theta) * dz
            const scale =
              h / (projectionFactor * (pose.range + fwd * Math.cos(phi) - dy * Math.sin(phi)))
            const x = w / 2 + offsetX + (dx * Math.cos(theta) + dz * Math.sin(theta)) * scale
            const y = h / 2 + offsetY - (dy * Math.cos(phi) + fwd * Math.sin(phi)) * scale
            assert.ok(
              x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1,
              JSON.stringify({ ...opts, x, y }),
            )
          }
        }
  }
})
test('导出只允许可规划的路线，保留海拔、署名和通行提醒', () => {
  for (const id of keys(trails)) {
    const t = { ...initialTrip, trail: id, camp: 'rendezvous' }
    if (id === 'summit') {
      assert.throws(() => gpx(t), /封闭/)
      assert.match(itinerary(t), /封闭/)
    } else {
      const gps = gpx(t)
      assert.ok(!trails[id].osmWays.includes(709683483) && !trails[id].osmWays.includes(532069715))
      assert.equal(gps.match(/<trkpt /g).length, trails[id].points.length)
      assert.match(gps, /version="1.1"/)
      assert.match(gps, /OpenStreetMap/)
      assert.match(gps, /<ele>\d+/)
    }
    const plan = itinerary(t)
    assert.match(plan, /Camping Rendez-vous/)
    assert.match(plan, /禁止野营/)
    assert.match(plan, /Europe\/Zurich/)
    assert.match(plan, /核实/)
  }
})
test('损坏的行程不影响启动，JPEG 中附带可读取的改编授权', async () => {
  assert.ok(isTrip(initialTrip))
  for (const broken of [
    null,
    {},
    false,
    { ...initialTrip, minute: 1440 },
    { ...initialTrip, spot: '__proto__' },
    { ...initialTrip, date: '2027-02-31' },
    { ...initialTrip, camp: 'unknown' },
  ]) {
    assert.ok(!isTrip(broken))
  }
  const bytes = new Uint8Array([255, 216, 255, 217])
  const image = creditJpeg(new Blob([bytes]), initialTrip)
  const result = Buffer.from(await image.arrayBuffer())
  assert.equal(result.readUInt16BE(0), 0xffd8)
  assert.equal(result.readUInt16BE(2), 0xffe1)
  assert.equal(result.readUInt16BE(4) + 6, result.length)
  assert.match(result.toString(), /CC BY-SA 4.0/)
  assert.match(result.toString(), /Jean Schmitt/)
})

test('拍摄倒推校验邻近机位、闭线、过午夜与夏令时', async () => {
  const { departure, nearby } = await import('../src/schedule.ts')
  const { realMinute } = await import('../src/sun.ts')
  assert.equal(realMinute('2027-03-28', 150), 210)
  assert.deepEqual(nearby('direct'), ['shore'])
  assert.deepEqual(nearby('panorama'), ['lager', 'shore'])
  assert.deepEqual(nearby('summit'), [])
  assert.equal(departure(initialTrip), null)
  assert.equal(departure({ ...initialTrip, trail: 'summit' }), null)
  const t = { ...initialTrip, spot: 'shore' }
  assert.equal(departure(t).start, '19:45')
  assert.equal(departure(t).hike + departure(t).remaining, 85)
  assert.equal(departure({ ...t, trail: 'direct', buffer: 30, minute: 1200 }).start, '18:55')
  assert.equal(departure({ ...t, trail: 'direct', minute: 21 }).start, '前一日 23:31')
  assert.equal(departure({ ...t, trail: 'direct', minute: 195, date: '2027-03-28' }).start, '01:25')
  assert.match(itinerary(t), /上站出发/)
  assert.match(gpx({ ...t, camp: 'rendezvous' }), /Camping Rendez-vous/)
})

test('高分辨率成片与屏幕取景框的光学中心一致', async () => {
  const { captureRegion } = await import('../src/engine/framing.ts')
  for (const [w, h] of [
    [1920, 1080],
    [1280, 720],
    [390, 844],
  ])
    for (const id of keys(ratios)) {
      const c = cropFor('shore', { zoom: 1.7, x: 0.35, y: 0.63 }, w / h)
      const shot = captureRegion(c, w, h, id, 3200, 2124)
      const r = shot.crop
      assert.ok(Math.abs(c.left + c.width / 2 - r.left - r.width / 2) < 0.000001)
      assert.ok(Math.abs(c.top + c.height / 2 - r.top - r.height / 2) < 0.000001)
      assert.ok(Math.max(shot.width, shot.height) >= 1280)
      assert.ok(Math.abs(shot.width / shot.height - (ratios[id] || w / h)) < 0.002)
    }
})
