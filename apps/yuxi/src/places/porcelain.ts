import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { LampGrid, streetSign, pointOnLane } from './porcelain/detail'
import { visitor, pedestrian } from '../world/people'
import { shops, laneLife } from './porcelain/shops'
import { flowerKiln, workshop, chimneyPair } from './porcelain/workshop'
import { entrance } from './porcelain/arcade'
import { foodDistrict } from './porcelain/market'
import { neighbourhood, districtSurface } from './porcelain/neighbourhood'

export const porcelainStreet:Destination={
  id:'qinghua',name:'青花街',area:'陶瓷厂旧址',district:'红塔区',theme:'古镇',
  coord:[102.5512,24.3408],bearing:36,elevation:1632,
  summary:'青花街由老玉溪陶瓷厂改造而来。穿过二号门，能从砖窑圆洞里望见广场的彩灯。顺着厂房的长窗走进陶坊，看一团泥在轮盘上慢慢成形。',
  taste:['玉溪凉米线','米线上码好韭菜、豆芽和肉末，浇上酸甜的调汁，拌匀后撒一把花生碎。'],
  spots:[
    {title:'二号门砖廊',pos:[3.648,53.14],look:[-2.794,5.467,43.836],portraitPos:[4.54,64.62],portrait:[-9.67,6.26,43.8],note:'沿着楼顶的白字往下看，二、三层的每跨砖栏板上都留有五个十字孔。进街的钢架门在拱廊右侧。'},
    {title:'扭砖街标',pos:[13.217,64.404],look:[12.236,2.729,58.463],portrait:[11.6,2.64,58.32],note:'绿化带上的红砖柱一层一层转过角度，四条棱绕着字标向上盘旋。'},
    {title:'砖窑花院',pos:[11.27,33.16],look:[10.42,2.74,23.72],note:'环形砖窑是街区内的展示建筑。沿圆拱穿过去，可以看到窑身的厚度，门外的陶罐里垂着花藤。'},
    {title:'厂房陶坊',pos:[-10.418,15.876],look:[-11.964,1.302,13.987],portrait:[-11.876,1.289,14.074],note:'木板架在黑钢桌腿上，拉坯轮、釉料和素坯沿着屋架的方向一字排开。屋面的长条天窗把光引进了车间。'},
    {title:'陶艺街巷',pos:[-19.136,-20.19],look:[-28.671,2.817,-28.23],note:'黑框玻璃窗后，瓷器排上了整面木架。临街店面把一张张小桌摆到门前，青白瓷与陶土的颜色都能在这里找到。'},
    {title:'彩灯广场',pos:[.79,-11.72],look:[12.331,4.39,-13.22],note:'从四周向广场中央看，一串串同色球灯在高处汇聚，连成一顶彩色天幕。'},
    {title:'美食街',pos:[25.241,-6.82],look:[40.951,2.584,-7.582],portrait:[42.018,2.62,-7.571],note:'沿街两侧的明档前，长桌和条凳紧挨着摆开。等到傍晚灯笼亮起来，铜锅里的汤也热了。'},
    {title:'陶罐花台',pos:[32.295,20.03],look:[44.86,3.052,29.61],note:'一圈圈花台顺着砖墙转弯，矮处是开花的陶钵，高处摆着成排的黄釉罐。沿台阶上去，回头就能看到夜市和厂房。'}
  ]
}

export function qinghua(zone:Zone){
  const {b,nav}=zone
  districtSurface(zone)
  nav.within=(x,z)=>x>-53.9&&x<59&&z>-44&&z<66.21
  b.box(0,.039,0,119,.179,135,'#bd8769','terracotta')
  nav.platform(0,0,.132,114,134)
  zone.via.set(1,[[5.623,56.176],[6.212,60.394],[10.413,62.496]])
  zone.via.set(5,[-13.74,-5.478,-.9].map(s=>{
    const [x,,z]=pointOnLane(s,0,.218)
    return [x,z]
  }))
  zone.framing.set(1,(_x,z)=>[11.646,2.739,58.664-.652*Math.min(1,Math.max(0,(z-54)/7))])
  entrance(zone)
  const lamps=new LampGrid(zone)
  flowerKiln(zone,10.07,22.881)
  chimneyPair(zone)
  workshop(zone)
  shops(zone,lamps)
  streetSign(zone,-2.76,12.48)
  foodDistrict(zone,lamps)
  laneLife(zone)
  visitor(zone,725,[3.527,.14,46.288],-.913)
  visitor(zone,181,[2.497,.14,46.62],2.84)
  visitor(zone,867,[-16.729,.14,44.619],-.74)
  visitor(zone,73,[6.378,.136,31.6],.33,'photos')
  visitor(zone,813,[-13.527,.15,2.73],-2.881,'chat')
  visitor(zone,915,[-10.271,.162,20.674],-.65,'photos')
  visitor(zone,913,[-12.6,.16,21.371],2.433,'shopper')
  pedestrian(zone,901,[[-12,51.68],[-7.4,49.76],[-1.44,48.97],[.724,47.73],[.46,44.457],[-1.09,47.615],[-7.5,48.168],[-13.18,48.37]],.217,1.064)
  lamps.finish()
  neighbourhood(zone)
}
