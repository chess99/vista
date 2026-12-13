import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import {
  sites,
  points,
  routes,
  searchWalks,
  fromQuery,
  walkAt,
  walkUrl,
  walkStill,
  regionUrl,
  validWalk,
  walkForPhoto,
} from '../src/walks.ts'
import { decodeElevation, spanX, spanZ, side, point, extent } from '../src/engine/regionGeo.ts'
import { stageCamera, takeCamera } from '../shared/view.ts'
import { appendWalk, journeysKey } from '../shared/journeys.ts'
import { firstScene, insertStop, newJourney, getJourneys, linkKey } from '../src/personal.ts'

test('玉溪是一个区域，九县市区、33 站、157 景与 8 条路线共用同一份索引', () => {
  assert.equal(sites.length, 33)
  assert.equal(points, 157)
  assert.equal(new Set(sites.map((d) => d.district)).size, 9)
  assert.equal(routes.length, 8)
  assert.deepEqual(new Set(routes.flatMap((r) => r.stops)), new Set(sites.map((d) => d.id)))
  assert.equal(searchWalks('禄充村')[0].site, 'fuxian')
  assert.equal(searchWalks('彩灯广场')[0].index, 5)
  assert.equal(searchWalks(' 云南·玉溪 青花街／彩灯广场 ')[0].site, 'qinghua')
  assert.equal(searchWalks('qinghua')[0].site, 'qinghua')
  assert.equal(searchWalks('红塔区').length, 4)
  for (const d of sites) {
    assert(searchWalks(d.name).some((t) => t.site === d.id))
    for (const [i, s] of d.spots.entries()) {
      assert(
        searchWalks(s.title).some((t) => t.site === d.id && t.index === i),
        d.id + ' ' + s.title,
      )
      assert.equal(walkForPhoto({ dest: d.id, spot: s.title, time: 'night' }).index, i)
    }
  }
})
test('链接使用从 1 开始的景点编号，返回区域图保持地点和所选时光，越界输入回到安全机位', () => {
  assert.equal(walkUrl(walkAt('qinghua', 5)), './yuxi/#qinghua/6')
  assert.equal(walkUrl(walkAt('qinghua', 5, 'day')), './yuxi/?light=day#qinghua/6')
  assert.equal(walkUrl(walkAt('qinghua')), './yuxi/#qinghua')
  for (const d of sites)
    for (const index of d.spots.keys()) {
      const stills = new Set()
      for (const light of ['day', 'dusk', 'night']) {
        const target = walkAt(d.id, index, light)
        assert.deepEqual(validWalk(target), target)
        const href = new URL(regionUrl(target), 'https://vista.cearl.cc')
        assert.deepEqual(fromQuery(href.searchParams), target)
        const url = new URL(walkUrl(target), href)
        assert.equal(url.pathname, '/yuxi/')
        assert.equal(url.hash, '#' + d.id + (index ? '/' + (index + 1) : ''))
        stills.add(walkStill(target))
      }
      assert.equal(stills.size, 3)
    }
  assert.equal(validWalk({ region: 'yuxi', site: 'constructor', index: 0, light: 'day' }), null)
  assert.equal(validWalk({ region: 'yuxi', site: 'fuxian', index: -1, light: 'day' }), null)
  assert.equal(validWalk({ ...walkAt('fuxian'), light: 'unknown' }), null)
  assert.equal(fromQuery(new URLSearchParams('site=qinghua&spot=200&light=bad')).index, 0)
  assert.equal(walkForPhoto({ dest: 'qinghua', spot: '未收录' }), null)
})
test('玉溪高程与景区锚点处于同一投影，抚仙湖取样反映真实湖面高程', async () => {
  const bytes = gunzipSync(await readFile('public/regions/yuxi/elevation.bin'))
  const grid = decodeElevation(bytes)
  assert.equal(grid.length, side * side)
  const anchors = sites.map((d) => point(d.coord))
  for (const { x, z } of anchors) assert(Math.abs(x) < spanX / 2 && Math.abs(z) < spanZ / 2)
  const fitted = extent(anchors)
  assert(fitted.width > 135 && fitted.height > 140)
  const { x, z } = point([102.882, 24.545])
  const sample =
    grid[Math.round((z / spanZ + 0.5) * (side - 1)) * side + Math.round((x / spanX + 0.5) * (side - 1))]
  assert(Math.abs(sample - 1721) < 5)
  assert.throws(() => decodeElevation(bytes.subarray(2)))
})
test('相册只在匹配的场景和时光交接一次构图，拒绝无效位置', () => {
  const current = walkAt('qinghua', 5)
  const frame = { x: 1, y: 2, z: 3, yaw: -0.27, pitch: 0.78, air: true, zoom: 1.3 }
  const old = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const data = new Map()
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      setItem: (k, v) => data.set(k, v),
      getItem: (k) => data.get(k),
      removeItem: (k) => data.delete(k),
    },
  })
  try {
    stageCamera(current, frame)
    assert.deepEqual(takeCamera(current), frame)
    assert.equal(takeCamera(current), null)
    stageCamera(current, frame)
    assert.equal(takeCamera(walkAt('fuxian')), null)
    stageCamera(current, { ...frame, x: Infinity })
    assert.equal(takeCamera(current), null)
  } finally {
    if (old) Object.defineProperty(globalThis, 'sessionStorage', old)
    else delete globalThis.sessionStorage
  }
})

test('漫游端追加旅程不重建已有站点，摄影、交通和备注均可重新读取', () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const memory = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: (k, v) => memory.set(k, v), getItem: (k) => memory.get(k) ?? null },
  })
  try {
    const book = newJourney('春游')
    let journeys = insertStop({ list: [book], selected: book.id }, firstScene('meili'))
    journeys = insertStop(journeys, firstScene('kongque'))
    const j = journeys.list[0],
      key = linkKey(...j.stops)
    j.transfers[key] = '转车'
    j.stops[0].note = '带三脚架'
    localStorage.setItem(journeysKey, JSON.stringify(journeys))
    const { region, ...target } = walkAt('qinghua', 5)
    appendWalk(target)
    const restored = getJourneys().list[0]
    assert.deepEqual(restored.stops.slice(0, 2), j.stops)
    assert.equal(restored.transfers[key], '转车')
    assert.deepEqual(restored.stops[2].walk, { region, ...target })
    localStorage.setItem(journeysKey, 'bad')
    assert.throws(() => appendWalk(target))
    assert.equal(localStorage.getItem(journeysKey), 'bad')
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else delete globalThis.localStorage
  }
})
