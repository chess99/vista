import positions from './assets/positions.json'
import early from './assets/light.webp?inline'
import gold from './assets/meili.webp?inline'
import day from './assets/peaks.webp?inline'
import south from './assets/south.webp?inline'
import north from './assets/kailash.webp?inline'
import plateau from './assets/plain.webp?inline'
import meiliMap from './assets/meili-relief.webp?inline'
import passMap from './assets/kongque-relief.webp?inline'
import westMap from './assets/kailash-relief.webp?inline'
import swissMap from '../../public/geo/relief.webp?inline'
import lake from '../../public/views/heuberg.webp?inline'
import shore from '../../public/views/shore.webp?inline'
import swiss from '../../src/data/region.json'
import SunCalc from 'suncalc'

export const photo = (name, src, by, file, license = '4.0') => ({ name, src, by, file, license })

const swissXY = (x, z) => [(x + 4000) / 6400, (z + 2800) / 4000]
const swissArea = {
  width: 6400,
  ratio: 1.6,
  nodes: [
    ['缆车上站', swiss.pois.station],
    ['厄希嫩湖', swiss.pois.lake],
    ['拉格尔', swiss.spots.lager],
  ].map(([label, p]) => {
    const [x, y] = swissXY(p.x, p.z)
    return { label, x, y, lat: p.lat, lon: p.lon }
  }),
  lines: [
    {
      type: 'walk',
      points: swiss.trails.panorama.points.filter((_, i) => i % 3 === 0).map(([x, z]) => swissXY(x, z)),
    },
  ],
}
const china = 'Asia/Shanghai'
export const places = [
  {
    id: 'meili',
    title: '梅里雪山',
    local: 'Meili Snow Mountains',
    region: '云南 · 迪庆 · 德钦',
    tag: '雪山摄影',
    sub: '飞来寺眺望卡瓦格博',
    keywords: '飞来寺 日出 日照金山 卡瓦格博 Kawagebo 滇西北 雨崩 横断山 摄影 Deqin',
    mapAction: '观景方位',
    timeZone: china,
    base: 1,
    map: meiliMap,
    area: positions.meili,
    layers: [
      {
        name: '飞来寺',
        type: 'bearing',
        key: 'feilai-temple',
        base: 1,
        caption:
          '从飞来寺观景台向西望卡瓦格博。虚线表示拍摄方向，首束阳光照到峰顶的时间还取决于山脊和云层。',
      },
      {
        name: '雨崩上村',
        type: 'bearing',
        key: 'upper-yubeng',
        base: 2,
        caption:
          '从雨崩上村对照卡瓦格博的方位。山谷内可能有山脊遮挡，虚线仅表示方向，不作为可见性或通行依据。',
      },
    ],
    photos: [
      photo(
        '金光初现',
        early,
        'Cogburn CC',
        'Kawagebo_卡瓦格博,_Meili_Snow_Mountains_梅里雪山,_Yunnan,_2009_-_51993029651.jpg',
        '2.0',
      ),
      photo(
        '日照金山',
        gold,
        'JL Cogburn',
        'Kawagebo_卡瓦格博,_Meili_Snow_Mountains_梅里雪山,_Yunnan,_2009_(51993091583).jpg',
        '2.0',
      ),
      photo('飞来寺全景', day, '瑞丽江的河水', '梅里雪山_-_核心山峰全景_-_2025-05-10_IMG_3514.jpg'),
      photo('南坡远望', south, 'Xuhaoqing995', '卡瓦格博_南坡_2016.10.18.jpg'),
    ],
  },
  {
    id: 'kongque',
    title: '孔雀山垭口',
    local: 'Kongque Pass',
    region: '云南 · 怒江 · 贡山',
    tag: '山口公路',
    sub: '德贡公路 · 老路与隧道',
    keywords: '孔雀山 公路 垭口 贡山 德钦 德贡公路 S318 隧道 倒影观景点 山地 自驾 滇西北',
    timeZone: china,
    base: 0,
    map: passMap,
    area: positions.kongque,
    photos: [],
    layers: [
      {
        name: '垭口老路',
        type: 'old',
        caption: '金线勾出老路的回头弯，孔雀山垭口位于老路南段。山口和山峰是两处不同的地理位置。',
      },
      {
        name: '隧道走向',
        type: 'tunnel',
        caption: '虚线表示孔雀山隧道的地下走向。沿隧道穿山不会经过垭口，实际通行以现场管制为准。',
      },
    ],
  },
  {
    id: 'kailash',
    title: '冈仁波齐',
    local: 'Kang Rinpoche',
    region: '西藏 · 阿里 · 普兰',
    tag: '转山外环',
    sub: '塔钦至止热寺一带',
    keywords:
      '冈仁波齐峰 冈仁波齐神山 岡仁波齊 Mount Kailash Kora 玛旁雍措 阿里 徒步 转山 外转 止热寺 塔钦 卓玛拉山口',
    mapAction: '转山外环',
    timeZone: china,
    base: 1,
    map: westMap,
    area: positions.kailash,
    layers: [
      {
        name: '全环',
        type: 'outer',
        caption:
          '从塔钦一带查看转山外环。公开路网中未核实的间断保留原状，分段仅用于看地形，出行需核实开放与高海拔适应条件。',
      },
      {
        name: '西谷',
        type: 'west',
        ways: [121518424, 1498714327, 121527810, 121528386, 279940751, 279940750, 1042346260],
        caption: '塔钦一带至止热寺附近。沿西侧河谷向北，可对照冈仁波齐的西壁、北壁和山谷开口。',
      },
      {
        name: '北坡',
        type: 'north',
        ways: [516365109, 1556709051, 1042346261, 217926640],
        caption:
          '止热寺附近至卓玛拉山口一带。这里是外转线的高海拔地段，请按当地指引和身体适应情况安排行程。',
      },
      {
        name: '东谷',
        type: 'east',
        ways: [
          372421098, 243691692, 516642232, 372421096, 372421097, 217926648, 519539553, 519539552,
          217926629,
        ],
        caption:
          '东侧山谷经尊追普寺一带回到塔钦。地图展示分段关系，实际行程需结合当时路况和补给点确认。',
      },
    ],
    photos: [
      photo('冈仁波齐北壁', north, 'Jean-Marie Hullot', 'KailashNorth.jpg'),
      photo('高原远望', plateau, 'Nirgrg', 'Highland_kailash.jpg'),
    ],
  },
  {
    id: 'lake',
    title: '厄希嫩湖',
    local: 'Oeschinensee',
    region: '瑞士 · 伯尔尼高地',
    tag: '湖畔徒步',
    sub: '拉格尔全景环线',
    keywords: '阿尔卑斯山 瑞士 伯尔尼 坎德施泰格 Kandersteg 徒步 湖泊 露营',
    timeZone: 'Europe/Zurich',
    base: 1,
    map: swissMap,
    area: swissArea,
    layers: [
      {
        name: '全景环线',
        type: 'walk',
        caption: '从缆车上站经拉格尔前往湖畔，再沿直达步道返回。图示来自厄希嫩湖场景的环线数据。',
      },
    ],
    photos: [
      photo('双树山脊', lake, 'Jean Schmitt', 'Oeschinensee_at_sunset.jpg'),
      photo('西岸码头', shore, 'Felix Brönnimann', 'Bergsee_Oeschinen.jpg'),
    ],
  },
]
export const lookup = Object.fromEntries(places.map((p) => [p.id, p]))
export function dateAt(p) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: p.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  return ['year', 'month', 'day'].map((s) => parts.find((x) => x.type === s).value).join('-')
}
export function baseAt(p, s) {
  return p.area.nodes[s?.map ? (p.layers[s.layer].base ?? p.base) : p.base]
}
export function bearingBetween(from, to) {
  const radians = Math.PI / 180
  const lat1 = from.lat * radians,
    lat2 = to.lat * radians,
    dl = (to.lon - from.lon) * radians
  const a = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dl / 2) ** 2
  const d = 2 * 6371 * Math.asin(Math.sqrt(a))
  const heading = Math.atan2(
    Math.sin(dl) * Math.cos(lat2),
    Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dl),
  )
  return { km: d.toFixed(1), az: Math.round((heading / radians + 360) % 360) }
}
export function light(p, date, s) {
  const { lat, lon, label } = baseAt(p, s)
  const times = SunCalc.getTimes(new Date(date + 'T05:00:00Z'), lat, lon)
  const format = (t) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: p.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(+t + 30000))
  return { rise: format(times.sunrise), set: format(times.sunset), label }
}
export function defaults(p) {
  return { date: dateAt(p), scene: 0, map: !p.photos.length, layer: 0 }
}
export function selection(p, s) {
  return s.map ? p.layers[s.layer].name : p.photos[s.scene].name
}
export function sourceUrl(photo) {
  return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(photo.file)
}
