import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'

// 地点定义与场景构造函数同源。构建时提取定义，浏览器只在进入对应景区时执行构造函数。
type Entry = { place: Destination; build: (zone: Zone) => void }
const entry = (place: Destination, build: Entry['build']): Entry => ({ place, build })
export const loaders: Record<string, () => Promise<Entry>> = {
  fuxian: () => import('./luChong').then((m) => entry(m.fuxian, m.luchong)),
  ailao: () => import('./ailao/woods').then((m) => entry(m.woods, m.ailao)),
  qinghua: () => import('./porcelain').then((m) => entry(m.porcelainStreet, m.qinghua)),
  nanuo: () => import('./valley/nanuo').then((m) => entry(m.paddies, m.nanuo)),
  shimen: () => import('./ailao/ravine').then((m) => entry(m.gorge, m.shimen)),
  nieer: () => import('./city').then((m) => entry(m.music, m.nieer)),
  xiaowan: () => import('./shore/xiaowan').then((m) => entry(m.village, m.xiaowan)),
  gushan: () => import('./shore/gushan').then((m) => entry(m.island, m.gushan)),
  hongta: () => import('./city').then((m) => entry(m.redHill, m.hongta)),
  xingyun: () => import('./shore/xingyun').then((m) => entry(m.wetland, m.xingyun)),
  fossils: () => import('./museums').then((m) => entry(m.chengjiang, m.fossils)),
  lijiashan: () => import('./museums').then((m) => entry(m.bronzes, m.lijiashan)),
  xiushan: () => import('./heritage/xiushan').then((m) => entry(m.xiushanPark, m.xiushan)),
  tonghai: () => import('./heritage/tonghai').then((m) => entry(m.oldTown, m.tonghai)),
  wanyao: () => import('./heritage/wanyao').then((m) => entry(m.potters, m.wanyao)),
  longquan: () => import('./west/longquan').then((m) => entry(m.corridor, m.longquan)),
  xie: () => import('./west/xie').then((m) => entry(m.yiTown, m.xie)),
  bamboo: () => import('./west/bamboo').then((m) => entry(m.bamboo, m.yuZhu)),
  nanen: () => import('./ailao/nanen').then((m) => entry(m.highFalls, m.nanen)),
  yuanjiang: () => import('./valley/yuanjiang').then((m) => entry(m.railway, m.yuanjiang)),
  honghe: () => import('./valley/honghe').then((m) => entry(m.bend, m.honghe)),
  gasa: () => import('./villages').then((m) => entry(m.dai, m.gasa)),
  zhega: () => import('./villages').then((m) => entry(m.tropical, m.zhega)),
  xiangbi: () => import('./villages').then((m) => entry(m.springs, m.xiangbi)),
  park: () => import('./park').then((m) => entry(m.fair, m.park)),
  qilu: () => import('./shore/qilu').then((m) => entry(m.qiluLake, m.qilu)),
  mingxing: () => import('./shore/mingxing').then((m) => entry(m.springCaves, m.mingxing)),
  fuhai: () => import('./shore/fuhai').then((m) => entry(m.flowers, m.fuhai)),
  caravan: () => import('./ailao/caravan').then((m) => entry(m.trail, m.caravan)),
  sunhill: () => import('./sunhill').then((m) => entry(m.sunhillTrip, m.sunhill)),
  manor: () => import('./manor').then((m) => entry(m.manorTrip, m.manor)),
  mopan: () => import('./mopan').then((m) => entry(m.mopanTrip, m.mopan)),
  lvzhi: () => import('./lvzhi').then((m) => entry(m.lvzhiTrip, m.lvzhi)),
}
