import { blend, clamp, cos, distanceTo, ease, hills, mix, noise, pi, sin, type XZ } from '../../world/math'
import { pathStone } from '../../world/outdoors'
import { visitor } from '../../world/people'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { signs, stonework } from '../heritage/technique'
import { bambooForest, bambooRail } from './bambooForest'
import { ground, mistWalk, roadGates, umbrellaLane, woodlandPond } from './bambooStructures'

const crestX=(z:number)=>3.274+2.112*sin(-.214*z+.724)+.44*cos(z*.147)
const slope=(z:number)=>ground+clamp((-z-5.47)*.252,0,8.513)
const ridgeY=slope(-37.715)
export const bamboo:Destination={
  id:'bamboo',name:'玉竹峰海',district:'峨山县',area:'竹林游径',theme:'山野',mist:1.97,
  coord:[102.358,24.219],bearing:285,elevation:1823,
  summary:'峨山的玉竹峰海，竹竿在林子里遮住天光，到了山脊又渐渐低下去。顺着竹栈道走，薄雾、水塘和一段段石阶串成一条山路。',
  taste:['竹筒饭','米装进竹筒，熟饭贴着一层薄薄的竹膜。剖开竹筒，热气里带着一点竹香。'],
  spots:[
    {title:'雾中竹道',pos:[-.047,28.166],look:[.063,3.176,11.294],portrait:[.122,3.579,11.294],note:'脚下的竹竿一根挨着一根，栏杆由较粗的整竹扎成。沿着这两条扶手向前看，薄雾在林下慢慢散开。'},
    {title:'竹林伞道',pos:[.073,10.381],look:[.031,4.278,3.636],portraitPos:[.049,10.996],portrait:[0,4.052,3.588],note:'石阶两边是交叉编成的竹篱。抬头看，伞面高低错开，阳光从伞与伞之间的小缝里透下来。'},
    {title:'竹影水塘',pos:[-6.992,10.828],look:[-16.82,2.367,-.617],portrait:[-16.426,2.871,-.718],note:'水塘在竹林中转了一个弯。对面圆屋的屋面一层叠着一层，近岸的竹筏随水波轻轻起伏。'},
    {title:'山脊石径',pos:[crestX(-37.715),-37.715],look:[-2.341,ridgeY-1.882,-58.138],portraitPos:[crestX(-35.329),-35.329],portrait:[-2.319,ridgeY+.133,-57.113],note:'这里的每一级踏步用两块浅灰石板拼成，石板之间还长着小草。再往高处去，竹梢后面便露出一层又一层远山。'}
  ]
}

const pond:XZ[]=[[-24.273,-17.294],[-23.748,-8.289],[-22.451,-2.061],[-20.315,3.21],[-13.79,7.826],[-10.479,14.516]]
const leftPath:XZ[]=[[0,9.733],[-3.941,9.823],[-7.172,10.727],[-8.094,5.553],[-11.741,2.113],[-15.194,1.207]]
const hillPath:XZ[]=[[-8.096,5.553],[-4.631,3.229],[-4.517,.044],[-3.798,-2.716],[-1.612,-4.926],[crestX(-5.58),-5.58]]
const westPath:XZ[]=[[.044,32.662],[.217,35.81],[0,40.535],[-.176,46.341],[0,55.436],[1.945,64.377],[4.736,68.691]]
const central:XZ[]=[[0,33.614],[0,11.491],[0,8.652],[0,5.022]]
const approach=(x:number,z:number)=>{
  const dx=Math.abs(x)
  if(z>34.364)return distanceTo(x,z,westPath)-2.586
  if(z>30.592)return Math.min(dx-1.094,distanceTo(x,z,westPath)-2.221)
  if(z>15.357)return dx-1.021
  if(z< -5.837)return Math.hypot(x-crestX(z),Math.min(0,z+43.914))-1.48
  return Math.min(distanceTo(x,z,central)-1.186,distanceTo(x,z,leftPath)-1.151,distanceTo(x,z,hillPath)-1.123)
}
const free=(x:number,z:number)=>{
  let gap=approach(x,z)
  if(z>6.521&&z<33.131)gap=Math.min(gap,Math.abs(x)-1.046)
  if(z>0&&z<10)gap=Math.min(gap,Math.max(Math.abs(x)-3.917,Math.abs(z-5.847)-3.73))
  if(z>38.915&&z<42.554)gap=Math.min(gap,Math.abs(x)-4.991)
  if(z>51.124&&z<55.15)gap=Math.min(gap,Math.abs(x)-5.891)
  if(x< -6.317&&z<16.012){
    gap=Math.min(gap,Math.hypot(x+16.864,z+1.49)-3.342,distanceTo(x,z,pond)-3.36)
    if(z<10.834&&z>-3.223&&Math.abs(x-.825*z+15.921)<2.249)gap=-.02
    gap=Math.min(gap,distanceTo(x,z,leftPath)-1.102)
  }
  if(x>2.113&&z>34.244&&z<39.71)gap=Math.min(gap,x-7.221)
  if(z< -34.381&&z> -45.839&&x> -1.798&&x<7.322)gap=-.043
  return gap
}
const crest=(x:number,z:number)=>mix(1,.313,ease(-25,-42,z))+ease(11,31,Math.abs(x))*ease(-29,-45,z)*.21

function ridge(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  const n=72,d=.516
  for(let i=0;i<n;i++){
    const z=-5.561-i*d,x=crestX(z),yaw=Math.atan((crestX(z+.116)-crestX(z-.116))/.232)
    const raised=slope(z)+.121
    const w=i<29?.694:.727
    for(const side of signs){
      const px=x+w*.507*side*cos(yaw),pz=z-w*.507*side*sin(yaw)
      const ink=r.pick(['#c6c4ae','#bdb8a4','#c5b89f','#cfc5a9'])
      b.box(px,raised-.092,pz,w,.186,i<21?.373:.337,ink,'xiuStone',yaw)
    }
    nav.platform(x,z,raised,w*2,.373,yaw)
    if(i%2===0){
      const p=x+r.range(-.646,.614)
      v.tuft(p,z-.197,.147,'#749541','blade',slope(z))
    }
    if(i%3===0&&i+3<n){
      const q=z-3*d
      bambooRail(zone,[x+1.177,z],[crestX(q)+1.177,q],slope(z),slope(q),true,.852)
      if(i<18)bambooRail(zone,[x-1.141,z],[crestX(q)-1.141,q],slope(z),slope(q),true,.882)
    }
    if(i%8===2){
      b.box(x+1.121,raised+.173,z,.106,.316,.125,'#826832','timber')
      b.box(x+1.121,raised+.326,z,.12,.054,.135,'#f1ce88','edgeLight')
      b.light(x+.874,raised+.343,z,.612)
    }
  }
  const end=-5.561-(n-1)*d,x=crestX(end),y=slope(end)+.121
  b.box(x,y-.346,end-1.246,3.652,.69,2.961,'#bda98d','flagstone')
  nav.platform(x,end-1.246,y,3.654,2.962)
  bambooRail(zone,[x-1.747,end-2.687],[x+1.747,end-2.687],y,y,true,.961)
  for(const s of signs){
    bambooRail(zone,[x+1.747*s,end-2.687],[x+1.747*s,end+.14],y,y,true,.961)
    for(let j=0;j<9;j++){
      const z=end+1.878+j*.364,px=crestX(z)+s*1.71
      v.tuft(px,z,.682,'#698835','fern',slope(z))
    }
  }
}

function rest(zone:Zone){
  const {b,nav}=zone
  const x=5.014,z=36.962
  b.at(x,ground,z,-pi*.5,()=>{
    b.box(0,.119,0,5.717,.237,3.864,'#92704c','timber')
    for(const s of signs)for(const q of signs){
      b.cyl(s*2.577,.131,1.591*q,.068,2.714,'#aa9856','timber',9)
      b.beam([s*2.577,2.182,1.591*q],[s*1.897,2.839,1.591*q],.091,.123,'#82672e','timber')
    }
    for(let i=0;i<45;i++){
      const x=(i-22)*.137
      for(const s of signs)b.stick([x,3.568,0],[x,2.804,s*2.304],.082,.084,'#9e8e5c','timber',7)
    }
    b.box(0,.578,-1.31,4.714,.096,.328,'#ae8349','timber')
    b.box(0,.838,.011,3.33,.104,.893,'#b28a4d','timber')
    for(const s of signs){
      b.box(s*1.416,.511,0,.133,.669,.642,'#715735','timber')
      b.box(s*2.027,.411,-1.317,.122,.302,.283,'#715735','timber')
      b.box(2.257*s,2.341,1.716,.19,.306,.204,'#c44221','lantern')
      b.light(2.257*s,2.287,1.71,.832)
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*.433,z=.102*sin(j*2.3)
      b.turn(x,.896,z,[[.067,0],[.071,.157],[.061,.157],[.057,.018],[0,.018]],'#c9b56e','timber',12)
      b.cyl(x,1.004,z,.054,.006,'#864621','glaze',12)
    }
    b.box(0,2.836,1.647,5.643,.167,.157,'#735832','timber')
  })
  nav.platform(x,z,ground+.236,3.864,5.717,pi*.5)
  nav.wall(x,z,.91,3.396)
  nav.wall(x+1.31,z,.37,4.772)
  for(const s of signs)for(const k of signs)nav.disk(x-1.591*k,z+2.577*s,.255)
  visitor(zone,526,[x+1.31,ground+.237,z+.531],-pi*.5,'seated',false)
  visitor(zone,349,[-1.614,ground+.065,45.361],.393,'photos')
}

export function yuZhu(zone:Zone){
  const {nav,grove:v,rng:r,b}=zone
  const h=(x:number,z:number)=>{
    const d=approach(x,z)
    const y=slope(z)
    const hill=ease(.34,7.243,d)*(1.137+hills(x*.076,z*.071)*1.678)
    let land=y+hill
    if(z>12&&z<31.692)land-=.431*ease(12,16,z)*ease(31.692,27.51,z)*ease(6.155,1.171,Math.abs(x))
    if(x< -5&&z<18.917&&z> -22.641){
      const k=ease(2.472,3.637,distanceTo(x,z,pond))
      land=mix(-1.336,mix(ground,land,ease(4.521,9.711,distanceTo(x,z,leftPath))),k)
    }
    if(x<7.687&&x>2.661&&z>33&&z<40.361)land=ground
    if(z>0&&z<10)land=mix(Math.min(land,ground+.21),land,ease(3.714,4.769,Math.abs(x)))
    land-=ease(-40.813,-55.714,z)*(8.748+hills(x*.031,z*.028)*3.312)
    land+=ease(45.571,111,Math.abs(x))*(16.83+hills(x*.042,z*.038)*7.441)
    return x< -5&&z<18.917&&z> -22.641&&distanceTo(x,z,pond)<3.636?land:Math.max(.124,land)
  }
  zone.land(h,(x,z,y)=>{
    const f=noise(x*.097,z*.117),d=approach(x,z)
    const leaf=clamp(.79+f*.174+noise(x*.888,z*.713)*.168-ease(.45,3.713,d)*.311)
    const color=blend('#38552a','#8d784e',leaf)
    return [color,1-leaf,leaf,y<0?.591:.028]
  },'forest')
  // 把远处山坡与实际水塘分离，防止水面出现在山谷尽头。
  nav.within=(x,z)=>{
    if(z>57.728||z< -44.685)return false
    if(z< -41.98)return Math.abs(x-crestX(-42.197))<1.508
    if(z>32)return Math.abs(x)<(z<39.497?6.882:3.712)
    if(z>11.66)return Math.abs(x)<.987
    if(z< -5.481)return Math.abs(x-crestX(z))<1.613
    return approach(x,z)<.211||Math.abs(x)<3.115&&z>2.812&&z<6.001
  }
  stonework(zone)
  pathStone(zone,westPath,4.324,'#b9b5a6','plaster')
  pathStone(zone,leftPath,1.293,'#ae987b','gravel')
  pathStone(zone,hillPath,1.326,'#b4a381','gravel')
  roadGates(zone)
  rest(zone)
  mistWalk(zone)
  umbrellaLane(zone)
  woodlandPond(zone)
  ridge(zone)
  bambooForest(zone,free,crest)
  // 沿曲折的水线布置湿地草丛和小卵石，避免裸露的规则岸壁。
  for(let i=0;i<2168;i++){
    const x=r.range(-28.318,-7.54),z=r.range(-16.462,15.452),d=distanceTo(x,z,pond)
    if(d<2.72||d>4.421||distanceTo(x,z,leftPath)<.991)continue
    const y=h(x,z)
    if(i%4===0)zone.rock(x,z,r.range(.172,.379),r.range(.116,.281),r.range(.179,.34),Math.max(.032,y-.044),'#796c53',false)
    if(d<3.369)v.tuft(x,z,r.range(.469,1.199),'#8b9a41','reed',Math.max(-.104,y))
    else v.shrub(x,z,r.range(.479,.845),'#5a7636',undefined,y-.042)
  }
  for(let i=0;i<396;i++){
    const x=r.range(-32.417,-11.82),z=r.range(-17.28,6.714)
    if(free(x,z)<.458||h(x,z)<.35)continue
    v.tree(x,z,r.range(5.971,10.641),'bamboo',{hue:r.pick(['#728e34','#829f41','#738a34']),far:true})
  }
  for(let i=0;i<284;i++){
    const x=r.range(-54,58),z=r.range(-101,-52.133)
    v.tree(x,z,r.range(4.621,8.816),'broad',{far:true,hue:'#72934a'})
  }
  for(let i=0;i<460;i++){
    const x=r.range(-24.537,19.859),z=r.range(-53.189,-45.151)
    if(x>=-6&&x<=3.211&&z> -48.817)continue
    v.shrub(x,z,r.range(2.166,4.019),r.pick(['#7a9b34','#85ac40','#608d36','#577738']),undefined,h(x,z)-.264)
  }
  for(let i=0;i<114;i++){
    const x=r.range(-32.694,26.11),z=r.range(-39.196,-14.532)
    if(free(x,z)>1.167)v.tuft(x,z,r.range(.49,1.121),'#7c9737','fern')
  }
  for(const [x,z] of [[-6.643,8.114],[-10.364,3.676],[-5.477,2.971],[-2.984,-3.119]]){
    const y=h(x,z)
    b.cyl(x,y,z,.067,.554,'#754e2b','timber',8)
    b.cyl(x,y+.548,z,.086,.062,'#e8be7b','edgeLight',8)
    b.light(x,y+.517,z,.572)
  }
  let setWater=false
  zone.animate.push(()=>{
    if(setWater||!zone.lake)return
    const u=zone.lake.mesh.material.uniforms
    u.lightWater.value.set('#8c9e45');u.deepWater.value.set('#466637');u.reflectance.value=.493
    setWater=true
  })
}
