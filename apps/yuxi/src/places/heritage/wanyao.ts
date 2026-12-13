import { blend, cos, ease, hills, noise, pi, shade, sin, type Point } from '../../world/math'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { pedestrian, visitor } from '../../world/people'
import { parkedCar } from '../../world/vehicles'
import { ateliers, museum, villageGate } from './ceramicVillage'
import { kilnWalk } from './dalinggeng'
import { deck, signs, stonework, xieshan } from './technique'
import { glazeTexture, saggar, ware } from './ware'

export const potters:Destination={
  id:'wanyao',name:'碗窑村',district:'华宁县',area:'宁州陶乡',theme:'人文',
  coord:[102.91,24.188],bearing:344,elevation:1719,
  summary:'华宁碗窑村，作坊和龙窑沿着坡地铺开。街边的大缸装得下日常的米和菜，掌中小盏里，也能看见一层一层淌下来的釉色。',
  taste:['窑工菜','陶罐和粗陶碗里盛着家常菜。窑火旁的饮食，和装饭盛汤的这些本地器物分不开。'],
  spots:[
    {title:'陶冶千秋',pos:[.917,38.062],look:[.639,5.083,24.537],portraitPos:[.617,41.764],portrait:[.193,5.19,24.736],note:'“陶冶千秋”四个字在蓝底上从左往右排。进村再回头，另一面写着“流光溢彩”。两旁的矮墙用烧陶的匣钵层层垒起。'},
    {title:'釉陶作坊',pos:[-.416,6.627],look:[-3.851,1.713,5.979],portraitPos:[.676,6.722],portrait:[-3.711,1.631,5.831],note:'转盘上有一件刚成形的陶坯。长桌上从碗口看到圈足，积釉厚的地方颜色深，薄的地方隐隐透出陶土的底色。'},
    {title:'华宁陶博物馆',pos:[-.734,-1.802],look:[11.311,5.412,-3.933],portraitPos:[-2.86,-6.72],portrait:[11.858,5.683,-3.075],note:'一条深色的缝沿弧形墙面转过来，把赭黄色的外立面分成三层。走回街上，朝山坡看，老窑的瓦棚就在前面。'},
    {title:'大岭埂窑',pos:[-.906,-11.356],look:[-2.783,2.701,-17.382],portraitPos:[-1.168,-10.594],portrait:[-1.584,2.678,-16.85],note:'从牌匾下走进窑棚，沿右手边的石阶往上。留意砖券上熏黑的痕迹、封住窑口的砖，以及窑板上层层摆放的罐和碗。'}
  ]
}
const deckY=.493

function clayWall(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  const x=6.937
  for(let j=0;j<12;j++){
    const z=19.675-j*.983
    const y=1.412+.676*(1+cos(j*pi/3))
    b.box(x,deckY+y*.5,z,.528,y,.996,'#bd6e41','masonry')
    b.box(x,deckY+y,z,.612,.11,1.056,'#81462e','timber')
    if(j%3===0)ware(b,x,deckY+y+.067,z,.319,.61,'#68422e','jar',false,17)
    v.shrub(x-.547,z,r.range(.581,1.011),'#4a6933',j%2?'#dd5284':undefined,deckY)
  }
  b.box(x-.567,.642,14.225,1.19,.295,12.216,'#a96842','masonry')
  nav.wall(x-.441,14.225,1.697,12.343)
  for(let i=0;i<11;i++){
    const x=i*1.671-8.302,z=43.466+.61*sin(i*1.49)
    v.shrub(x,z,1.221+.29*cos(i*2.342),'#617232',i%3===1?'#ec6e63':undefined,deckY)
    if(i%4===2)v.tree(x,z+.796,6.603,'broad',{base:deckY})
  }
  for(let j=0;j<11;j++){
    const z=19.979-j*.991
    const color=r.pick(['#714633','#94602c','#556142','#885d35','#6b573d'])
    ware(b,4.827,deckY,z,.34,r.range(.476,.863),color,'jar',false,17)
    nav.disk(4.827,z,.514)
  }
  for(const z of [-5.812,1.391,6.726]){
    b.box(5.541,deckY+.144,z,1.183,.288,.985,'#a4623d','masonry')
    b.turn(5.541,deckY+.288,z,[[.38,0],[.391,.08],[.574,.167],[.67,.422],[.705,.557],[.632,.554],[.562,.377],[0,.272]],'#4b8c7a','huaningGlaze',23)
    v.shrub(5.54,z,1.189,'#697737','#e66c94',deckY+.644)
    nav.disk(5.54,z,.93)
  }
}

function village(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  const home=(x:number,z:number,y:number,angle:number,w:number,d:number,h:number,earth=false)=>{
    b.at(x,y,z,angle,()=>{
      const col=earth?r.pick(['#d09759','#be8749','#ca8b50']):r.pick(['#dea567','#e6b878','#dbbda0','#c9905a','#d3a05f'])
      b.box(0,h*.5-.428,0,w,h+.856,d,col,earth?'earth':'plaster')
      b.box(0,.427,0,w+.119,1.1,d+.107,'#9c6b4a','masonry')
      const levels=Math.max(1,Math.round(h/3.022)),spacing=h/levels
      for(let j=0;j<levels;j++){
        const y=(j+.558)*spacing
        b.box(0,y-spacing*.459,d*.5,w+.083,.103,.222,'#b6835f','timber')
        for(let i=-1;i<=1;i++){
          const xx=i*w*.312
          if(j===0&&i===0){
            b.box(0,1.227,d*.5+.103,1.831,2.461,.225,'#633d2d','timber')
            for(let k=-3;k<=3;k++)b.box(k*.24,1.186,d*.5+.227,.032,2.382,.041,'#886244','timber')
            continue
          }
          const ww=w*(earth?.162:.253)
          b.box(xx,y,d*.5+.057,ww,1.371,.122,'#49332b','timber')
          b.box(xx,y,d*.5+.126,ww-.134,1.263,.048,earth?'#3d372e':'#567989',earth?'timber':'glass')
          for(const s of signs)b.box(xx+s*ww*.193,y,d*.5+.17,.052,1.234,.056,'#ba9c7b')
          b.box(xx,y-.682,d*.5+.112,ww+.071,.085,.236,'#b4a18a','plaster')
        }
      }
      if(angle!==0)for(const s of signs){
        b.box(s*w*.5,h-.168,0,.237,.411,d+.317,'#746557','timber')
        if(levels>1)b.box(s*w*.5,h*.666,0,.132,1.282,d*.461,'#423e35','glass')
      }
      xieshan(b,w+.994,d+1.096,h+.136,1.281,{flat:true,plain:true,flare:.192,tile:r.pick(['#656258','#796f63','#60594e'])})
    })
  }
  for(let i=0;i<4;i++){
    const z=17.693+i*7.993
    home(14.041,z,deckY,-pi*.5,7.591,7.861,i%2?7.119:8.737)
    home(-12.105,22.311+i*7.993,deckY,pi*.5,7.313,6.428,i%2?6.29:9.761)
    v.tree(11.401,z,5.812,'broad',{base:deckY,far:true})
  }
  for(let j=0;j<5;j++){
    const z=-18.344-j*6.733
    const y=zone.h(8.73,z)
    home(11.368,z,y,-pi*.5,6.386,6.183,j===2?8.49:3.867,j<3)
    home(-15.668,z,zone.h(-15.668,z),pi*.5,6.469,6.242,j%2?6.075:4.127,true)
    v.tree(6.828,z+1.21,6.442,'broad',{far:true})
    for(let i=0;i<8;i++){
      const x=7.147+r.range(-.226,.226),p=z+i*.764-3.005
      v.shrub(x,p,r.range(.526,1.221),'#677133',i%3?'#e57d71':undefined)
      if(i%3===0)saggar(b,x-.476,zone.h(x,p),p,.302,'#9e5736')
    }
  }
  for(let i=0;i<7;i++){
    const x=i*6.692-17.913,z=-47.646+r.range(-1.11,1.113)
    home(x,z,zone.h(x,z)-.892,0,6.248,5.73,r.range(5.436,9.813))
  }
  for(let j=0;j<7;j++){
    const x=j*7.315-21.635,z=50.146+.891*cos(j*3.171)
    home(x,z,.32,pi,7.081,5.83,j%3?6.271:8.317)
  }
  home(-11.716,-12.023,deckY,pi*.5,6.787,8.418,4.122,true)
  nav.wall(-11.716,-12.023,6.787,8.72,pi*.5)
  for(let i=0;i<11;i++){
    const x=i*1.671-8.302,z=43.466+.61*sin(i*1.49)
    v.shrub(x,z,1.221+.29*cos(i*2.342),'#617232',i%3===1?'#ec6e63':undefined,deckY)
    if(i%4===2)v.tree(x,z+.796,6.603,'broad',{base:deckY})
  }
  for(let j=0;j<11;j++){
    const x=j%2===0?12.884:-9.813,z=28.226+j*1.189
    v.tree(x,z,r.range(4.662,6.383),'broad',{base:deckY,far:true})
    v.shrub(x,z,r.range(1.126,1.531),'#507434',j%3?'#df7191':undefined,deckY)
  }
  for(let i=0;i<194;i++){
    const a=r.angle(),l=r.range(34.528,84.061)
    const x=cos(a)*l,z=sin(a)*l
    if(Math.abs(x)<20&&Math.abs(z)<53)continue
    v.tree(x,z,r.range(7.471,13.081),r.pick(['broad','broad','pine']),{far:true})
  }
}

function promenade(zone:Zone){
  const {b}=zone
  deck(zone,0,14.024,23.835,62.133,deckY,.527,'#cebea7')
  // 铺地在窑棚外边随村路一起缓慢上升。
  for(let k=0;k<33;k++){
    const point=(x:number,t:number):Point=>{
      const z=-16.963-(k+t)*.857
      return [x,zone.h(x,z)+.061,z]
    }
    for(const [left,right] of [[-9.824,.166],[.166,6.642],[6.642,8.243]]){
      const a=point(left,0),c=point(right,0),d=point(right,1),e=point(left,1)
      b.quad(a,c,d,e,left>0?'#c0b49d':'#ae7a57',left>0?'flagstone':'terracotta',[a,c,d,e].flatMap(([x,,z])=>[x/4.8,z/4.8]))
    }
  }
  for(const s of signs){
    b.box(4.037*s,deckY+.004,3.811,.273,.008,40.664,shade('#ab9379',.92),'flagstone')
    const p:Point[]=[]
    for(let j=0;j<=14;j++){
      const k=j/14
      p.push([s*(7.651+.188*sin(k*pi)),8.71-.841*sin(pi*k),31.761-k*20.082])
    }
    b.line(p,.016,'#4e463d')
    b.cyl(s*7.651,deckY,31.761,.104,8.425,'#746d61','plaster',9,.088)
  }
}

export function wanyao(zone:Zone){
  const h=(x:number,z:number)=>{
    const road=.289+.163*Math.max(0,-z-17.422)
    const rise=ease(12,35,Math.abs(x))*(2.94+3.883*hills(x*.081,z*.061))
    return road+rise+ease(46,79,Math.abs(z))*(8.78+4.56*hills(x*.047,z*.071))
  }
  zone.land(h,(x,z)=>{
    const f=ease(8,23,Math.abs(x)+noise(x*.144,z*.151)*3.933)
    return [blend('#bf936e','#678240',f),f,1-f,0]
  })
  zone.nav.within=(x,z)=>{
    if(z>44.89||z< -41.94)return false
    if(z>20.741)return x>-8.012&&x<8.771
    if(z> -9.207)return x> -4.896&&x<(z>8.121?6.681:11.371)
    if(z> -16.834)return x> -7.412&&x<7.447
    return x> -7.795&&x<6.683
  }
  stonework(zone)
  glazeTexture(zone)
  promenade(zone)
  villageGate(zone)
  ateliers(zone)
  museum(zone)
  kilnWalk(zone)
  clayWall(zone)
  village(zone)
  parkedCar(zone,-3.218,19.611,.03,{kind:'suv',color:'#484847',y:deckY})
  parkedCar(zone,4.981,-34.422,.012,{kind:'van',color:'#d8dadd'})
  parkedCar(zone,-5.636,40.267,-pi*.468,{color:'#bfc9c8',y:deckY})
  visitor(zone,371,[-2.357,deckY,12.242],-.938,'shopper')
  visitor(zone,275,[3.756,deckY,7.742],1.15,'photos')
  pedestrian(zone,173,[[1.816,30.816],[1.875,17.892],[2.241,11.329],[2.259,5.919],[1.953,-6.11],[2.112,-11.129],[2.829,-7.598],[2.947,2.332],[2.64,16.242],[2.014,28.619]],.126,.901)
  pedestrian(zone,953,[[-1.539,29.539],[-1.831,21.726],[-1.423,14.252],[-1.274,10.575],[-.512,13.115],[-.671,22.613],[-1.004,28.242]],.758,1.167)
}
