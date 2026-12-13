import { clamp, cos, mix, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { letters } from '../../world/lettering'
import outlines from '../../world/outlines.json'

export const potZ=42.11
export const ridgeTop=21.463
export const terraceRise=13.811
const ochre='#e78b42',fired='#b65a2b',brown='#784124',metal='#c2c3bb',floor='#bdb39f'
const start=-.517,end=4.116
const inner=2.011,outer=3.619
const station=(a:number,r:number,h:number):Point=>[r*cos(a),ridgeTop+h,potZ+r*sin(a)]
const azimuth=(x:number,z:number)=>{
  const a=Math.atan2(z-potZ,x)
  return a< -1.199?a+tau:a
}

const outline=[
  [4.279,4.169],[4.994,4.597],[5.928,4.958],[6.847,5.116],[7.799,5.131],
  [8.987,4.976],[10.112,4.561],[11.386,4.176],[12.443,3.961],[13.627,3.961]
]
function radius(h:number){
  for(let i=1;i<outline.length;i++)if(h<=outline[i][0]){
    const [a,x]=outline[i-1],[c,u]=outline[i]
    return mix(x,u,clamp((h-a)/(c-a)))
  }
  return outline[outline.length-1][1]
}

function shell(zone:Zone){
  const {b}=zone
  const vents=[5.739,7.133,10.471,11.796]
  const hs=[...outline.map(([h])=>h),...vents.flatMap(h=>[h-.221,h+.221])].sort((a,c)=>a-c)
  const n=36
  const point=(a:number,h:number,off=0)=>station(a,radius(h)+off,h)
  for(let j=0;j<n;j++){
    const a=j*tau/n,c=(j+1)*tau/n
    const edge=(s:number)=>mix(a,c,s)
    for(let k=0;k<hs.length-1;k++){
      const low=hs[k],high=hs[k+1]
      const layer=vents.findIndex(h=>Math.abs(h-(low+high)*.5)<.012)
      const vent=layer===0?j%3===0:layer===1?j%3!==0:layer===2?j%2===1:layer===3&&j%4===2
      const fill=(lo:number,hi:number)=>{
        const u=edge(lo),v=edge(hi)
        const hue=shade(ochre,1+.032*sin(j*3.61)+.012*cos(k*.48+j))
        const uv=(s:number,h:number)=>[(j+s)*.396,(h-4)*.486+(j%2?s:1-s)*.198]
        b.quad(point(u,low),point(v,low),point(v,high),point(u,high),hue,'terracotta',[
          ...uv(lo,low),...uv(hi,low),...uv(hi,high),...uv(lo,high)
        ])
        b.quad(point(u,low,-.127),point(u,high,-.127),point(v,high,-.127),point(v,low,-.127),'#945732','plaster')
      }
      if(!vent){fill(0,1);continue}
      const u=edge(.23),v=edge(.77)
      fill(0,.23);fill(.77,1)
      for(const q of [u,v])b.quad(point(q,low),point(q,high),point(q,high,-.131),point(q,low,-.131),brown,'brick')
      for(const h of [low,high])b.quad(point(u,h),point(v,h),point(v,h,-.131),point(u,h,-.131),brown,'brick')
      b.quad(point(u,low,-.121),point(v,low,-.121),point(v,high,-.121),point(u,high,-.121),'#201d1a')
      for(let l=0;l<4;l++){
        const t=mix(u,v,(l+.33)/3.66)
        b.stick(point(t,low,-.063),point(t,high,-.063),.012,.012,'#4d3f35','steel',5)
      }
    }
  }
  // One broad ear on either side curls over the rim of the pot.
  for(const a of [.913,.913+pi]){
    const strap=[[4.213,11.821],[5.041,13.113],[5.086,13.662],[4.971,13.946],[4.641,13.997],[4.32,13.742]]
    for(let j=1;j<strap.length;j++){
      const [r0,h0]=strap[j-1],[r1,h1]=strap[j]
      b.beam(station(a,r0,h0),station(a,r1,h1),.505,.161,ochre,'terracotta')
    }
  }
}

function base(zone:Zone){
  const {b,nav}=zone
  b.cyl(0,ridgeTop-.493,potZ,5.811,.511,'#8b8071','brick',60)
  b.cyl(0,ridgeTop+.012,potZ,5.768,.138,floor,'flagstone',60)
  for(let i=0;i<6;i++){
    const a=tau*i/6+.057
    const [x,,z]=station(a,3.958,0)
    b.cyl(x,ridgeTop+.081,z,.287,4.233,ochre,'plaster',16)
    b.cyl(x,ridgeTop+.093,z,.336,.147,'#7b7770','flagstone',15)
    nav.disk(x,z,.443)
  }
  b.cyl(0,ridgeTop,potZ,.323,terraceRise-.17,ochre,'plaster',20)
  for(const h of [2.924,4.473]){
    const line:Point[]=Array.from({length:81},(_,i)=>station(i*tau/80,4.727,h))
    b.line(line,.04,metal,'steel',7)
  }
  for(let j=0;j<72;j++){
    const a=tau*j/72,c=tau*(j+1)/72,m=(a+c)*.5
    for(const [lo,hi] of [[2.941,4.486],[4.486,2.941]]){
      b.stick(station(a,4.719,lo),station(m,4.719,hi),.018,.018,metal,'steel',6,false)
      b.stick(station(m,4.719,hi),station(c,4.719,lo),.018,.018,metal,'steel',6,false)
    }
  }
  const sign='红河第一湾观景台'
  const shaped=Array.from(sign).every(c=>c in outlines)
  for(let i=0;i<sign.length;i++){
    const yaw=(i-(sign.length-1)*.5)*.221+.191
    const center=station(pi*.5-yaw,4.886,3.741)
    if(shaped)letters(zone,sign[i],center,.904,.938,yaw,'#d32719',.101)
    else zone.label(sign[i],center,1.313,1.33,yaw,'#b8291e','transparent')
  }
  for(const a of [.08,.894,1.763,2.551,3.614]){
    const [x,y,z]=station(a,3.889,3.984)
    b.light(x,y,z,.733)
    b.cyl(x,y,z,.117,.086,'#e6c682','lit#fcd58b',9)
  }
}

function stairs(zone:Zone){
  const {b,nav}=zone
  const base=.15,flight=(terraceRise-base)/3
  const sector=(end-start)/3
  const level=(a:number)=>base+clamp((a-start)/(end-start))*(terraceRise-base)
  const point=(a:number,r:number,dh=0)=>station(a,r,level(a)+dh)
  for(let k=0;k<3;k++){
    const a=start+k*sector,c=a+sector
    const n=27
    for(let j=0;j<n;j++){
      const t=mix(a,c,j/n),u=mix(a,c,(j+1)/n)
      const h=level(u)-flight*.019
      const p=(angle:number,r:number,y=h)=>station(angle,r,y)
      const paint=shade('#c6b6a2',.967+.052*cos(3.391*j))
      b.quad(p(t,inner),p(t,outer),p(u,outer),p(u,inner),paint,'flagstone')
      b.quad(p(t,inner),p(t,outer),p(t,outer,h-.186),p(t,inner,h-.186),'#a49685','flagstone')
      b.quad(p(t,inner,h-.264),p(t,outer,h-.264),p(u,outer,h-.264),p(u,inner,h-.264),'#99775a','plaster')
      for(const r of [inner,outer]){
        const rail=r===inner?inner+.047:outer-.047
        b.quad(p(t,r),p(u,r),p(u,r,h-.326),p(t,r,h-.326),fired,'plaster')
        if(j%2===0)b.stick(p(t,rail,h-.061),p(t,rail,level(t)+.937),.021,.022,metal,'steel',6)
        for(const dh of [.469,.941])b.stick(point(t,rail,dh),point(u,rail,dh),.029,.029,metal,'steel',7)
      }
      if(j%7===2){
        const [x,y,z]=point(t,outer-.11,.394)
        b.cyl(x,y,z,.074,.084,'#ddbd89','lit#ffcd80',7)
        b.light(x,y,z,.733)
      }
    }
    // Annular openings at each landing give the rising stair a full headroom.
    const h=base+flight*(k+1)
    const flat=k===2?4.777:radius(h)-.073
    const part=(r0:number,r1:number,j:number,n:number)=>{
      const t=j*tau/n,u=(j+1)*tau/n
      const p=(a:number,r:number,z=h)=>station(a,r,z)
      const color=k===2?'#d4c0a8':'#bea484'
      b.quad(p(t,r0),p(u,r0),p(u,r1),p(t,r1),color,'flagstone')
      b.quad(p(t,r0,h-.139),p(t,r1,h-.139),p(u,r1,h-.139),p(u,r0,h-.139),'#b56432','plaster')
      for(const r of [r0,r1])b.quad(p(t,r),p(u,r),p(u,r,h-.142),p(t,r,h-.142),fired,'terracotta')
    }
    const panels=120
    for(let i=0;i<panels;i++){
      const a=(i+.5)*tau/panels
      part(.031,1.921,i,panels)
      if(a<c-.952||a>c-.028)part(1.921,3.758,i,panels)
      part(3.758,flat,i,panels)
      if(k!==2)continue
      const p=(j:number,r:number,h:number)=>station(j*tau/panels,r,terraceRise+h)
      b.stick(p(i,4.624,.011),p(i,4.624,1.012),.016,.016,metal,'steel',6)
      for(const y of [.087,.946,1.031])b.stick(p(i,4.624,y),p(i+1,4.624,y),.022,.022,metal,'steel',6)
    }
  }
  for(const r of [1.909,3.772]){
    for(let i=0;i<13;i++){
      const a=end-.951+i*.076
      if(i%2===0)b.stick(station(a,r,terraceRise),station(a,r,terraceRise+.951),.024,.024,metal,'steel',6)
      b.stick(station(a,r,terraceRise+.963),station(a+.077,r,terraceRise+.963),.032,.032,metal,'steel',7)
    }
  }
  // A full storey is gained on each open sector. The flight makes a single
  // turn so no two walkable heights compete at the same plan coordinate.
  nav.decks.add(0,potZ,5.83,5.83,(x,z)=>{
    const r=Math.hypot(x,z-potZ)
    if(r>5.77)return -1e4
    const a=azimuth(x,z)
    if(r>4.784||a<start)return ridgeTop+base
    return ridgeTop+level(a)
  })
  nav.blocks.add(0,potZ,5.351,5.351,(x,z,pad=0)=>{
    const r=Math.hypot(x,z-potZ)
    if(r>5.017+pad)return false
    const a=azimuth(x,z)
    if(a<start)return r<2.203+pad
    if(a>end+.043)return r>4.39-pad||r<1.73+pad
    return r<2.221+pad||r>3.402-pad
  })
}

export function observationPot(zone:Zone){
  base(zone)
  shell(zone)
  stairs(zone)
}
