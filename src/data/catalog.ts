import type { SpotId, TrailId, Trip, CampId } from './place.ts'
export const areaIds = ['meili', 'kongque', 'kailash', 'lake'] as const
export type AreaId = (typeof areaIds)[number]
export interface Destination {
  id: AreaId
  title: string
  local: string
  region: string
  collection: string
  theme: string
  description: string
  aliases: string[]
  timeZone: 'Asia/Shanghai' | 'Europe/Zurich'
  version: number
  spots: SpotId[]
  trails: TrailId[]
  stays: CampId[]
  subject: string
  label: string
  peak?: string
  marker: string
  rules: string
  initial: Omit<Trip, 'destination' | 'version'>
  terrain: {
    span: number
    side: number
    ratio: number
    offset: number
    relief: [number, number, number, number]
    snowline: number
    center: [number, number]
  }
  activity: 'hiking' | 'road' | 'kora'
}
const china = (
  span: number,
  side: number,
  snowline: number,
  lon: number,
  lat: number,
): Destination['terrain'] => ({
  span,
  side,
  ratio: 2.2,
  offset: 1500,
  relief: [-span / 2, -span / 2, span, span],
  snowline,
  center: [lon, lat],
})
export const destinations: Record<AreaId, Destination> = {
  meili: {
    id: 'meili',
    title: '梅里雪山',
    local: 'Meili Snow Mountains',
    collection: '滇西北',
    region: '云南 · 迪庆 · 德钦',
    description: '飞来寺眺望卡瓦格博',
    theme: '雪山摄影',
    aliases: [
      '卡瓦格博',
      '德钦',
      '雨崩',
      '飞来寺',
      '横断山',
      '日照金山',
      '冰湖',
      '神瀑',
      '明永冰川',
      'Kawagebo',
      'Yubeng',
    ],
    timeZone: 'Asia/Shanghai',
    version: 1,
    spots: ['feilai', 'tele', 'panoramic', 'yubeng', 'iceLake', 'mingyong'],
    trails: ['binghu', 'shenpu'],
    stays: ['feilaiStay', 'upperVillage', 'lowerVillage'],
    activity: 'hiking',
    subject: 'kawa',
    label: '卡瓦格博峰',
    peak: 'kawa',
    marker: '梅里',
    initial: {
      date: '2027-11-12',
      minute: 479,
      weather: 'clear',
      spot: 'feilai',
      trail: 'binghu',
      camp: null,
    },
    terrain: china(27000, 1025, 4250, 98.779, 28.44),
    rules: '飞来寺与雨崩位于峡谷两侧。拍摄方向不能作为步行路线，需单独确认交通、进村和步道开放情况。',
  },
  kongque: {
    id: 'kongque',
    title: '孔雀山垭口',
    local: 'Kongque Pass',
    region: '云南 · 怒江 · 贡山',
    collection: '滇西北',
    theme: '公路漫游',
    description: '德贡公路 · 山口与隧道',
    aliases: [
      '孔雀山',
      '老路',
      '德贡公路',
      'S318',
      '隧道',
      '垭口',
      '发卡弯',
      '倒影观景点',
      '自驾',
      '德钦',
    ],
    timeZone: 'Asia/Shanghai',
    version: 1,
    spots: ['passView', 'tarn'],
    trails: ['oldRoad', 'tunnel'],
    stays: [],
    activity: 'road',
    subject: 'saddle',
    label: '孔雀山垭口',
    marker: '孔雀山',
    initial: {
      date: '2027-08-19',
      minute: 1132,
      weather: 'clear',
      spot: 'passView',
      trail: 'oldRoad',
      camp: null,
    },
    terrain: china(10000, 513, 3600, 98.755, 28.0888),
    rules:
      '老路与隧道是不同走向。未核实道路开放、限行和停车条件，出发前请查询当地交通公告。模拟画面不能用于辨路。',
  },
  kailash: {
    id: 'kailash',
    title: '冈仁波齐',
    local: 'Kang Rinpoche',
    region: '西藏 · 阿里 · 普兰',
    collection: '阿里',
    theme: '转山外环',
    description: '塔钦 · 西谷 · 卓玛拉山口 · 东谷',
    aliases: [
      '冈仁波齐峰',
      '岡仁波齊',
      '神山',
      '转山',
      '外转',
      '止热寺',
      '塔钦',
      '卓玛拉山口',
      '尊追普寺',
      '徒步',
      'Kailash',
      'Kora',
    ],
    timeZone: 'Asia/Shanghai',
    version: 1,
    spots: ['northFace', 'plain', 'westWall', 'mani', 'dolma', 'eastValley'],
    trails: ['kora', 'western', 'northern', 'eastern'],
    stays: ['darchen', 'guestHouse', 'zutrulpuk'],
    activity: 'kora',
    subject: 'kangrinpoche',
    label: '冈仁波齐峰',
    peak: 'kangrinpoche',
    marker: '冈仁波齐',
    initial: {
      date: '2027-09-12',
      minute: 1022,
      weather: 'clear',
      spot: 'northFace',
      trail: 'kora',
      camp: null,
    },
    terrain: china(24000, 1025, 5000, 81.318, 31.044),
    rules:
      '仅展示外转已记录路段。分段不代表推荐天数，出发前请确认高海拔适应、证件、天气、补给与通行安排，并尊重当地习俗。',
  },
  lake: {
    id: 'lake',
    title: '厄希嫩湖',
    local: 'Oeschinensee',
    region: '瑞士 · 伯尔尼高地',
    collection: '瑞士',
    theme: '湖畔徒步',
    description: '拉格尔草甸与高山湖泊',
    aliases: ['坎德施泰格', '阿尔卑斯山', '露营', '徒步', '伯尔尼', 'Kandersteg', '湖泊'],
    timeZone: 'Europe/Zurich',
    version: 1,
    spots: ['ridge', 'lager', 'shore', 'heuberg', 'ober', 'reflection'],
    trails: ['direct', 'panorama', 'summit'],
    stays: ['rendezvous', 'kisc'],
    activity: 'hiking',
    subject: 'lake',
    label: '厄希嫩湖',
    marker: '厄希嫩湖',
    initial: {
      date: '2027-07-18',
      minute: 1242,
      weather: 'clear',
      spot: 'ridge',
      trail: 'panorama',
      camp: null,
    },
    terrain: {
      span: 10000,
      side: 1025,
      ratio: 2.56,
      offset: 0,
      relief: [-4000, -2800, 6400, 4000],
      snowline: 2150,
      center: [7.712, 46.492],
    },
    rules: '厄希嫩湖与坎德施泰格禁止野营。请选择指定营地，出发前核对缆车与步道开放状态。',
  },
}
export function defaultTrip(id: AreaId): Trip {
  const d = destinations[id]
  return { destination: id, version: d.version, ...d.initial }
}
export function areaOf(spot: SpotId) {
  const a = areaIds.find((k) => destinations[k].spots.includes(spot))
  if (!a) throw Error('未知机位 ' + spot)
  return destinations[a]
}
export function trailArea(trail: TrailId) {
  const a = areaIds.find((k) => destinations[k].trails.includes(trail))
  if (!a) throw Error('未知路线 ' + trail)
  return destinations[a]
}
export const restoreId = (v: unknown): AreaId | undefined => areaIds.find((k) => k === v)
export const coverPath = (id: AreaId, kind: '' | '-sm' | '-map' = '') => 'covers/' + id + kind + '.webp'
export const geoPath = (id: AreaId, key: string) =>
  id === 'lake' && key !== 'region.json' ? 'geo/' + key : 'packs/' + id + '/' + key
