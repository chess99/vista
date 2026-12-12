import { asset } from '../assets.ts'
import source from './region.json' with { type: 'json' }

export type SpotId = keyof typeof source.spots
export type TrailId = keyof typeof source.trails
export type CampId = 'rendezvous' | 'kisc'
export type PoiId = keyof typeof source.pois
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type Weather = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow'
export interface Trip {
  date: string
  minute: number
  weather: Weather
  spot: SpotId
  trail: TrailId
  camp: CampId | null
  buffer?: number
}
export interface Place {
  alt: number
  x: number
  z: number
  lat: number
  lon: number
}
export const region = source
export const spots = source.spots
export const trails = source.trails
export const pois = source.pois
export const initialTrip: Trip = {
  date: '2027-07-18',
  minute: 1242,
  weather: 'clear',
  spot: 'ridge',
  trail: 'panorama',
  camp: null,
}
export const seasons = { spring: '春季', summer: '夏季', autumn: '秋季', winter: '冬季' }
export const seasonDates = { spring: '05-23', summer: '07-18', autumn: '10-10', winter: '01-15' }
export const weatherLabels = { clear: '晴朗', cloud: '多云', fog: '薄雾', rain: '小雨', snow: '飘雪' }
export const campInfo = {
  rendezvous: {
    name: '山谷营地',
    local: 'Camping Rendez-vous',
    link: 'https://www.camping-kandersteg.ch/en/',
    detail: '缆车下站旁，接近登山口。接待帐篷与房车，部分时段休营。',
    type: '帐篷 · 房车',
  },
  kisc: {
    name: '童军中心营地',
    local: 'Kandersteg International Scout Centre',
    link: 'https://www.kisc.ch/tips-plan-your-stay',
    detail: '村庄南侧的河谷营地。6 至 8 月只接待童军，其他月份需确认帐篷营位和团体要求。',
    type: '帐篷 · 预约制',
  },
}
export const trailInfo = {
  direct: {
    name: '湖岸直达线',
    local: 'Direttissima',
    number: 'C',
    level: '轻松',
    type: '单程',
    minutes: 35,
    detail: '从缆车上站沿宽阔的碎石路缓降，穿过林地到达湖畔旅馆和码头。原路返程需另留爬坡时间。',
    waypoints: ['缆车上站', '林间步道', '湖畔旅馆', '西岸码头'],
  },
  panorama: {
    name: '拉格尔全景环线',
    local: 'Läger Panorama',
    number: 'D + C',
    level: '轻松',
    type: '环线',
    minutes: 85,
    detail: '去程穿过拉格尔草甸，在林缘俯瞰蓝绿色湖面。沿旅馆旁的小路走到码头，再由直达线返回上站。',
    waypoints: [
      '缆车上站',
      '高线岔口',
      '拉格尔草甸',
      '湖畔旅馆',
      '西岸码头',
      '湖畔旅馆',
      '林间步道',
      '缆车上站',
    ],
  },
  summit: {
    name: '霍伊贝格高线',
    local: 'Heuberg Rundweg',
    number: 'G',
    level: '挑战',
    type: '环线',
    minutes: 225,
    detail: '从拉格尔岔口攀升至北侧山脊，经过上、下牧场后沿湖返回。山路陡窄，部分路段临崖。',
    waypoints: [
      '缆车上站',
      '高线岔口',
      '霍伊贝格',
      '上牧场',
      '下牧场',
      '北岸林地',
      '西岸码头',
      '湖畔旅馆',
      '林间步道',
      '缆车上站',
    ],
  },
}
export const links = {
  live: 'https://www.oeschinensee.ch/en/live/',
  hike: 'https://www.oeschinensee.ch/en/wandern/',
  rules: 'https://www.oeschinensee.ch/en/faq/',
  lift: 'https://www.oeschinensee.ch/en/tarife-fahrplan/',
  topo: 'https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices',
  osm: 'https://www.openstreetmap.org/copyright',
}
export const notice = '高线含封闭路段，仅供模拟。出发前请查阅景区公告。'
export const getSource = (file: string) => 'https://commons.wikimedia.org/wiki/File:' + file
export const bySa = 'https://creativecommons.org/licenses/by-sa/4.0/'
export const bySa3 = 'https://creativecommons.org/licenses/by-sa/3.0/'
export const ridgeRefs = [
  {
    author: 'Günter Seggebäing',
    url: getSource('20190725_Oeschinensee-Panorama,_Kandersteg_(06540-42_stitch).jpg'),
    license: bySa3,
  },
  { author: 'Jean Schmitt', url: getSource('Oeschinensee_at_sunset.jpg'), license: bySa },
]
export const sceneInfo = {
  ridge: {
    name: '北岭全景',
    local: 'Heuberg Panorama',
    aspect: 1672 / 941,
    heading: 155,
    fov: 105,
    focal: 0.52,
    author: 'ImageGen · 模拟全景',
    file: '',
    license: bySa,
    hint: '雪峰和右侧山径构成对角线。傍晚留一点天空，等山顶染上暖色。',
  },
  lager: {
    name: '拉格尔观景台',
    local: 'Läger',
    aspect: 4 / 3,
    heading: 109,
    fov: 70,
    focal: 0.4,
    author: 'Adrian Michael',
    file: 'Oeschinensee_2022.JPG',
    license: bySa3,
    hint: '用冷杉框住湖面。多云时山壁光比较柔和，适合保留林间层次。',
  },
  shore: {
    name: '西岸码头',
    local: 'Bootsvermietung',
    aspect: 3200 / 2124,
    heading: 105,
    fov: 77,
    focal: 0.36,
    author: 'Felix Brönnimann',
    file: 'Bergsee_Oeschinen.jpg',
    license: bySa,
    hint: '视线贴近水面，用小船衬托崖壁的尺度。偏振镜可以减轻日间反光。',
  },
  heuberg: {
    name: '双树山脊',
    local: 'Heuberg',
    aspect: 3200 / 2136,
    heading: 170,
    fov: 104,
    focal: 0.66,
    author: 'Jean Schmitt',
    file: 'Oeschinensee_at_sunset.jpg',
    license: bySa,
    hint: '以山脊双树为前景，让树冠落在湖水的蓝色里。高线路段需先确认开放。',
  },
  ober: {
    name: '上牧场',
    local: 'Oberbärgli',
    aspect: 3200 / 2134,
    heading: 217,
    fov: 74,
    focal: 0.64,
    author: 'jschmitt7',
    file: 'Coucher_du_soleil_Oeschinensee.jpg',
    license: bySa,
    hint: '溪流从山坡通向湖岸，逆光时向右取景，留住远谷的空气感。属于高线路段。',
  },
  reflection: {
    name: '南湾倒影',
    local: 'Südufer',
    aspect: 3200 / 2133,
    heading: 101,
    fov: 68,
    focal: 0.3,
    author: 'Miguel Angel Lopez Rojas',
    file: 'Morning_Rise_in_Lake_Oeschinensee.jpg',
    license: bySa,
    hint: '在西南岸寻找平静水面。用水平线平分画面，拍下峭壁和倒影。',
  },
}
export function sceneFile(id: SpotId, season: string, small = false) {
  const variant = id === 'ridge' && season !== 'summer' ? '-' + season : ''
  return asset('views/' + id + variant + (small ? '-sm' : '') + '.webp')
}
export const keys = <T extends object>(obj: T) => Object.keys(obj) as Array<keyof T>
export const formatAlt = (n: number) => n.toLocaleString('en-US') + ' m'
export const km = (m: number) => (m / 1000).toFixed(1) + ' km'
export const duration = (n: number) =>
  (n >= 60 ? Math.floor(n / 60) + ' 时 ' : '') + (n % 60 ? (n % 60) + ' 分' : '')
export const coord = (p: Place) => p.lat.toFixed(4) + '° N  ' + p.lon.toFixed(4) + '° E'
export const mapsUrl = (p: Place) =>
  'https://www.openstreetmap.org/?mlat=' + p.lat + '&mlon=' + p.lon + '#map=16/' + p.lat + '/' + p.lon
export const highSpots: SpotId[] = ['ridge', 'heuberg', 'ober']
export function atDistance(id: TrailId, distance: number) {
  const line = trails[id].points
  let low = 0,
    high = line.length - 1
  while (low < high) {
    const mid = (low + high) >> 1
    if (line[mid][3] < distance) low = mid + 1
    else high = mid
  }
  const [x, z, alt, m, lat, lon] = line[low]
  return { x, z, alt, m, lat, lon }
}
export function trailDistance(id: TrailId, place: Place) {
  let closest = Infinity,
    at = 0
  for (const [x, z, , m] of trails[id].points) {
    const delta = Math.hypot(place.x - x, place.z - z)
    if (delta < closest) {
      closest = delta
      at = m
    }
  }
  return { closest, at }
}
