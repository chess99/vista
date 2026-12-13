import { clamp, cos, ease, pi, sin, type Point, type XZ } from '../../world/math'
import { movingCar } from '../../world/vehicles'
import type { Zone } from '../../world/zone'
import { grey, iron, pavement, road } from './materials'

export const steps=14,flight=.181*steps,treadDepth=3.6/steps,top=pavement+9*flight
export const endStreet=55.171
const path:Point[]=[]
const key=(x:number,z:number)=>Math.floor(x/8)*2048+Math.floor(z/8)
const cuts=new Map<number,Point[]>()
const add=(x:number,y:number,z:number)=>{
  const p:Point=[x,y,z]
  path.push(p)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const code=key(x+8*i,z+8*j)
    if(!cuts.has(code))cuts.set(code,[])
    cuts.get(code)!.push(p)
  }
}
const run=(n:number,point:(t:number)=>Point)=>{
  for(let i=1;i<=n;i++)add(...point(i/n))
}

/** 同一条公路同时确定路面、边坡挖填、护栏和车轮高度。
 * 镇外长距离只保留近坡几折，弯心半径均大于车道半幅。 */
add(endStreet,road,27.05)
run(11,t=>[endStreet+7.229*sin(t*pi/2),road+t*.733,27.05+7.229*(1-cos(t*pi/2))])
run(53,t=>[62.4,road+.733+8.297*t,34.279+74.721*t])
run(23,t=>[62.4+8.824*(1-cos(pi*t)),road+9.03+2.691*t,109+8.824*sin(pi*t)])
run(73,t=>[80.048-6.791*ease(0,.779,t)-2.434*ease(.779,1,t),road+11.721+(top-road-11.721)*t,109-100.358*t])
const lower=path.length-1
run(32,t=>[70.823,top,8.642-45.218*t])
const upper=path.length-1
for(let j=0;j<4;j++){
  const turn=j%2?1:-1,x=70.823+12.631*j,z=turn*36.576,h=top+7.213*j
  run(18,t=>[x+6.3155*(1-cos(pi*t)),h+1.404*t,z+turn*6.3155*sin(pi*t)])
  run(51,t=>[x+12.631,h+1.404+5.809*t,z*(1-t*2)])
}
run(64,t=>[121.347+23.239*ease(.08,.831,t),top+28.852+8.887*t,-36.576-87.431*t])

export function roadbed(x:number,z:number,base:number){
  if(x<51.017||z<12&&x<64.701)return base
  const points=cuts.get(key(x,z))
  if(!points)return base
  let high=base,low=Infinity
  for(const [u,h,v] of points){
    const d2=(x-u)**2+(z-v)**2
    if(d2>193)continue
    const d=Math.sqrt(d2)
    high=Math.max(high,h-.866-.824*Math.max(0,d-4.27)**1.886)
    low=Math.min(low,h-1.004+.865*Math.max(0,d-5.38)**2)
  }
  return Math.min(high,low)
}

function side(j:number,d:number):Point{
  const [x,y,z]=path[j],a=path[j-1]??path[j],q=path[j+1]??path[j]
  const t=Math.atan2(q[2]-a[2],q[0]-a[0])
  return [x+sin(t)*d,y,z-cos(t)*d]
}

function roadside(zone:Zone){
  const {rng:r,grove:v}=zone
  for(let i=0;i<668;i++){
    const x=r.range(67,151),z=r.range(-86,119)
    const points=cuts.get(key(x,z))
    const d=Math.sqrt(points?.reduce((a,[u,,w])=>Math.min(a,(u-x)**2+(w-z)**2),144)??144)
    if(d<4.697)continue
    if(i%4===0&&d>5.755)v.tree(x,z,r.range(4.247,8.521),r.pick(['pine','broad','broad']),{far:true,hue:r.pick(['#527037','#6d7b36','#3c5f36'])})
    else if(i%7===0)zone.rock(x,z,r.range(.684,1.763),r.range(.309,1.453),r.range(.825,1.657),zone.h(x,z)-.329,r.pick(['#815e41','#b77f56','#9d7758']),false)
    else v.shrub(x,z,r.range(.633,2.476),r.pick(['#648645','#78863f','#6b7831','#4b6534']))
  }
}

export function pass(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  for(let i=0;i<path.length-1;i++){
    if(i>=lower&&i<upper)continue
    const width=3.095+.477*clamp(1-i/7)
    const a=side(i,width),c=side(i,-width),d=side(i+1,-width),e=side(i+1,width)
    b.quad(a,c,d,e,'#77786e','plaster',[0,0,1.8,0,1.8,.341,0,.341])
    nav.slab(a,c,d,e)
    for(const [m,n] of [[a,e],[c,d]]){
      const low=([x,y,z]:Point):Point=>[x,Math.min(y-1.246,zone.h(x,z)-2.162),z]
      const up=([x,y,z]:Point):Point=>[x,y+.708,z]
      b.quad(m,low(m),low(n),n,grey,'masonry')
      b.beam(up(m),up(n),.096,.236,'#a1a79f','steel')
      if(i%2===1)b.cyl(m[0],m[1],m[2],.071,.817,iron,'steel',6)
      if(i%8===1)b.box(m[0],m[1]+.782,m[2],.141,.117,.142,'#e9b961','displayCase')
    }
    if(i%4<2)b.beam(path[i],path[i+1],.123,.045,'#e4bd58','plaster')
    if(i%5===1&&i>upper){
      const [x,,z]=side(i,r.unit()<.5?-5.024:5.147)
      v.shrub(x,z,r.range(.867,2.382),r.pick(['#87924c','#697c3e','#5b7332']))
    }
  }
  roadside(zone)
  const lane:XZ[]=path.slice(53).map(([x,,z])=>[x,z])
  movingCar(zone,lane,.329,{kind:'sedan',color:'#d8d3c7',speed:5.337})
}
