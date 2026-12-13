import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { factory } from './lvzhi/factory'
import { yards } from './lvzhi/yard'
import { uphill, valley } from './lvzhi/hill'
import { cinema, department } from './lvzhi/landmarks'
import { finishes } from './lvzhi/materials'
import { exhibit } from './lvzhi/mine'
import { neighbours, street } from './lvzhi/street'

export const lvzhiTrip:Destination={
  id:'lvzhi',name:'绿汁镇',district:'易门县',area:'绿汁大街 · 易门铜矿',theme:'人文',
  coord:[101.96186,24.68092],bearing:358,elevation:1251,mist:.907,
  summary:'五月的绿汁镇，凤凰花开到老街两边。沿着红砖百货商店和电影院走，拐进小院看一列运矿车，再从家属楼旁上坡，回望山谷里的厂房。',
  taste:['绿汁牛肉','镇上有一家开了三十多年的清真牛肉馆。沿街赏完凤凰花，坐下来吃一碗热腾腾的牛肉。'],
  spots:[
    {title:'百货商店',pos:[13.18,30.372],look:[1.04,6.421,15.508],portraitPos:[14.786,33.249],portrait:[1.04,6.302,16.836],note:'十字路口这幢红砖楼有三层。以前二楼开过照相馆，三楼是办公室，一楼至今还卖日用百货。门边的老对联写着“百货百款百样品种，万问万答万人称心”。'},
    {title:'绿汁电影院',pos:[-7.348,23.461],look:[-18.736,5.611,36.89],portraitPos:[-6.517,22.183],portrait:[-12.983,5.811,36.674],note:'建于1976年的电影院有上下两层观众席，银幕下还留着乐池。顺着门前的圆柱看过去，楼上的花格栏杆在街角拐出一道弧线。'},
    {title:'矿车展场',pos:[-17.856,7.687],look:[-21.979,2.427,-.458],portraitPos:[-18.998,10.103],portrait:[-21.703,2.533,.512],note:'黄色电机车后面挂着蓝色的载人车厢和装矿石的车斗。沿短轨走到头，红星下写着“滇铜矿口”，这里是展示矿山运输的室外展场。'},
    {title:'老机修厂',pos:[2.179,-9.847],look:[-6.117,5.973,-23.753],portraitPos:[.017,-7.315],portrait:[-5.146,6.081,-23.48],note:'“让狮凤山低头，叫绿汁江让路”，这是当年建设易门铜矿的口号。沿着斑驳的铁门往左走，墙上还有一幅工人的黑白合影。'},
    {title:'绿汁大街',pos:[40.287,27.132],look:[14.432,3.298,27.441],portraitPos:[39.108,27.031],portrait:[19.63,3.783,27.241],note:'矿区建设时，工人从福建带来了凤凰花籽。每到五月，红花从街道两边伸向路心。穿过理发店旁的空地，还能看到家属楼的花格楼梯间。'},
    {title:'山道回望',pos:[65.417,-9.276],look:[-17.784,9.869,-29.941],portraitPos:[65.442,-9.45],portrait:[-8.398,10.83,-32.391],note:'从坡上看，几排弧顶厂房和烟囱在谷底排开。进镇的老公路沿山势一折又一折，当地人叫它“72道拐、108道弯”。'}
  ]
}

export function lvzhi(zone:Zone){
  valley(zone)
  finishes(zone)
  street(zone)
  department(zone)
  cinema(zone)
  exhibit(zone)
  factory(zone)
  uphill(zone)
  yards(zone)
  neighbours(zone)
  zone.via.set(1,[[6.327,29.228],[-2.807,27.449]])
  zone.via.set(2,[[-15.094,25.416],[-24.162,26.131],[-32.875,25.552],[-28.573,20.72],[-21.665,19.041],[-18.541,15.973]])
  zone.via.set(3,[[-14.32,6.029],[-12.113,-1.221],[-10.631,-7.312],[-6.276,-10.149]])
  zone.via.set(4,[[4.342,-16.14],[9.872,-18.146],[15.887,-15.909],[14.202,-2.476],[14.12,15.289],[17.93,25.697],[26.427,27.302]])
  zone.via.set(5,[[39.257,23.933],[33.473,17.137],[32.157,10.453],[40.932,9.121],[46.19,8.953],[46.201,-15.712],[65.997,-15.727]])
  // 横移经过转角时暂留立面，坡道上保留前方转弯的视线。
  zone.framing.set(1,x=>x<4.937?[-18.736,5.611,36.89]:undefined)
  zone.framing.set(2,(x,z)=>x< -22.287&&z>19.68?[-35.229,4.034,16.824]:undefined)
  zone.framing.set(3,(_x,z)=>z< -6.567?[-6.312,5.937,-23.437]:undefined)
  zone.framing.set(4,(x,z)=>{
    if(z< -13.159&&x<11.563)return [10.842,3.816,-24.427]
    if(z< -8.429&&x>12.257)return [27.354,5.64,-14.29]
    if(x>29.752&&z>24.12)return [47.08,3.728,27.018]
  })
  zone.framing.set(5,(x,z)=>{
    if(z>12.194&&z<20.412)return [30.296,5.354,6.224]
    if(x>58.871&&z< -12.917)return [84.656,26.718,6.819]
  })
  zone.framing.set(0,(x,z)=>{
    if(x>51.637&&z< -9.589)return [-15.785,7.217,-19.946]
    if(x<22.34&&z>22.839)return [1.04,6.421,15.508]
  })
  zone.via.set(0,[[66.025,-15.731],[46.203,-15.71],[46.192,9.777],[41.084,17.475],[35.833,19.733],[30.773,22.614],[25.17,25.636],[16.573,27.011]])
}
