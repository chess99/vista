import { Group } from 'three'
import { Builder } from '../../world/mesh'
import {
  clamp, cos, mix, pi, shade, sin, tau,
  type Point, type XZ
} from '../../world/math'
import type { Zone } from '../../world/zone'

const chine = '#123f5b'
const gunwale = '#e6e1bf'

// Planks are lofted between changing cross sections. Local −Z faces the bow.
export function hull(g:Builder, length:number, width:number, paint:string, detailed=true) {
  const sections = detailed ? 13 : 6
  const level = .39
  function station(i:number, s:number, tier:number):Point {
    const t = i / sections
    const y = [.262, .169, .022, -.218][tier]
    const r = (.96 - .07 * t - .34 * t**6 - .885 * (1-t)**3.7)
    return [
      width * .5 * s * r * [1, 1, .883, .585][tier],
      y + level * (.83 * (1-t)**5 + .33 * t**4),
      (t-.5) * length * [1, .991, .946, .841][tier]
    ]
  }
  for(let i=0;i<sections;i++) {
    for(const s of [-1,1]) {
      for(let k=0;k<3;k++) {
        g.quad(station(i,s,k),station(i+1,s,k),station(i+1,s,k+1),station(i,s,k+1),
          [gunwale, paint, chine][k], 'glaze')
      }
      if(detailed)g.beam(station(i,s,0),station(i+1,s,0),.039,.037,paint)
    }
    g.quad(station(i,-1,2),station(i,1,2),station(i+1,1,2),station(i+1,-1,2),shade(paint,.74))
    g.quad(station(i,-1,3),station(i,1,3),station(i+1,1,3),station(i+1,-1,3),chine)
  }
  for(const i of [0,sections])for(let k=0;k<3;k++){
    g.quad(station(i,-1,k),station(i,1,k),station(i,1,k+1),station(i,-1,k+1),k?paint:gunwale)
  }
}

/** Twin floats, low tubular sun canopy and bench pairs common on the Luchong shore. */
function pedal(g:Builder, paint:string, top:string, detailed:boolean) {
  for(const s of [-1,1]){
    g.at(.728*s,0,0,0,()=>hull(g,3.93,.612,paint,detailed))
  }
  g.box(0,.228,.115,1.958,.142,2.97,paint)
  g.box(0,.304,.117,1.781,.029,2.76,'#b7cabe','steel')
  for(const s of [-1,1]){
    const xx=.913*s
    for(const end of [-1,1]){
      const z=end*1.274+.104
      g.beam([xx,.293,z],[xx,1.526,z],.044,.035,paint)
      if(detailed)g.beam([xx,.286,z-end*.33],[xx,.623,z],.028,.023,paint)
    }
    g.box(xx,1.502,.11,.054,.073,3.303,paint)
    g.box(xx,.597,.12,.034,.034,2.581,paint)
  }
  for(const zz of [-.52,.696]){
    g.box(0,.499,zz,1.68,.104,.409,detailed?'#aad9db':paint)
    g.box(0,.716,zz+.172,1.617,.39,.073,paint)
    if(detailed)for(const s of [-1,1]){
      g.box(.657*s,.396,zz,.107,.223,.352,paint)
      g.box(.412*s,.317,zz-.402,.36,.051,.206,chine)
      g.box(.421*s,.737,zz+.103,.497,.342,.072,'#e26220')
      for(const belt of [-1,1])g.box(.421*s+belt*.122,.741,zz+.065,.027,.327,.016,'#503a32')
    }
  }
  const n=detailed?10:4
  const p=(i:number,end:number):Point=>{
    const s=2*i/n-1
    return [s*1.097,1.514+.163*(1-s*s),.134+end*1.671]
  }
  for(let j=0;j<n;j++){
    g.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),shade(top,.962+.038*cos(j*4)))
    if(detailed)for(const end of [-1,1])g.beam(p(j,end),p(j+1,end),.044,.042,paint)
  }
  for(const s of [-1,1])g.box(s*1.089,1.487,.13,.032,.087,3.341,top)
  if(detailed){
    g.box(0,.36,-1.314,1.346,.062,.183,paint)
    for(let i=0;i<5;i++)g.box(0,.346,-1.474+.022*i,1.164,.021,.015,'#c8dbcf')
  }
}

export function pedalo(zone:Zone,x:number,z:number,yaw:number,paint:string,top:string,detailed=false,base?:number){
  const height=base??.016
  if(base===undefined&&detailed){
    const group=new Group(),g=new Builder()
    pedal(g,paint,top,true)
    g.finish(group,zone.sky.get)
    group.position.set(x,height,z)
    zone.group.add(group)
    const phase=x*.722+z*.381
    zone.animate.push(t=>{
      group.rotation.set(.011*sin(t*1.2+phase),yaw+.032*sin(t*.73+phase),.023*cos(t*1.27+phase),'YXZ')
      group.position.y=height+.029*cos(t*1.55+phase)
    })
  }else {
    zone.b.at(x,height,z,yaw,()=>pedal(zone.b,paint,top,detailed))
  }
  if(base!==undefined)zone.nav.wall(x,z,2.19,3.77,yaw)
}

export function kayak(g:Builder,x:number,y:number,z:number,yaw:number,color:string,slope=0) {
  g.at(x,y,z,yaw,()=>{
    const rim=(i:number,s:number,h:number):Point=>{
      const t=i/12
      return [s*.386*(.063+.94*Math.max(0,sin(pi*t))**.658)*(1-h*.36),.172-.207*h+.095*(1-sin(pi*t))+(t-.5)*3.775*slope,(t-.5)*3.775]
    }
    for(let i=0;i<12;i++){
      for(const s of [-1,1])g.quad(rim(i,s,0),rim(i+1,s,0),rim(i+1,s,1),rim(i,s,1),shade(color,.774),'glaze')
      g.quad(rim(i,-1,0),rim(i,1,0),rim(i+1,1,0),rim(i+1,-1,0),color,'glaze')
    }
    for(const s of [-1,1]){
      g.oval(0,.171+s*.579*slope,.579*s,.229,.052,.454,shade(color,.353),'glaze',9,5)
      g.box(0,.226+(.579*s+.328)*slope,.579*s+.328,.346,.091,.163,'#2f3b3c')
    }
    for(const s of [-1,1]){
      g.beam([-.37,.254+s*1.24*slope,s*1.24],[.31,.254+s*.97*slope,s*.97],.022,.02,chine)
    }
  })
}

/** Boat position is a closed path; headings use its exact differential. */
export function cruise(zone:Zone,spot:number,center:XZ,rx:number,rz:number,phase:number,alpha:number,paint:string) {
  const g=new Builder(),boat=new Group()
  hull(g,5.21,1.476,paint)
  for(let i=-7;i<8;i++){
    const t=i/15+.5
    const w=1.14*(1-.42*t**6-.85*(1-t)**3.7)
    g.box(0,.126,i*.251,w,.055,.238,i%2?'#b57a43':'#956536','timber')
  }
  for(const z of [-1.43,.14,1.54]){
    const w=z<0?.8:1.107
    g.box(0,.271,z,w,.091,.27,'#855739','timber')
  }
  for(const s of [-1,1]){
    g.beam([s*.53,.261,.311],[s*.583,.38,1.89],.049,.05,'#c89663','timber')
    g.beam([s*.583,.38,1.89],[s*.53,.42,2.21],.124,.026,'#a37a53','timber')
  }
  g.cyl(0,.523,-2.571,.046,.193,'#d7a871','timber',7)
  g.finish(boat,zone.sky.get)
  zone.group.add(boat)
  const start=zone.sky.shared.clock
  let boarding:number|undefined
  function pose(t:number) {
    const a=phase+t*tau/73
    const u=rx*cos(a),v=rz*sin(a)
    const x=center[0]+u*cos(alpha)+v*sin(alpha)
    const z=center[1]-u*sin(alpha)+v*cos(alpha)
    const yaw=Math.atan2(-rx*sin(a)*cos(alpha)+rz*cos(a)*sin(alpha),-rx*sin(a)*sin(alpha)-rz*cos(a)*cos(alpha))
    return {x,z,yaw}
  }
  const elapsed=(t:number)=>boarding===undefined?0:t-boarding
  const motion=(t:number)=>{
    const p=pose(elapsed(t))
    boat.position.set(p.x,.036+.031*cos(t*1.56),p.z)
    boat.rotation.set(.013*sin(t*.81),-p.yaw,.025*sin(t*1.19),'YXZ')
  }
  motion(start.value)
  zone.animate.push(motion)
  zone.ride={
    label:'湖上泛舟',spot,yaw:pose(0).yaw,pitch:-.116,
    board:()=>{boarding=start.value},leave:()=>{boarding=undefined},
    heading:t=>pose(elapsed(t)).yaw,
    position:t=>{
      const {x,z,yaw}=pose(elapsed(t))
      return [x+.411*sin(yaw),1.39+.031*cos(t*1.56),z-.411*cos(yaw)]
    }
  }
}

export function basket(g:Builder,x:number,y:number,z:number,size:number,laid=false){
  const profile:XZ[]=[[.278,0],[.389,.074],[.445,.477],[.413,1.036],[.333,1.314],[.123,1.537],[.097,1.608]]
  const n=17
  const point=(r:number,h:number,j:number):Point=>{
    const a=j/n*tau
    return laid?[x+r*cos(a)*size,y+r*sin(a)*size,z+h*size]:[x+r*cos(a)*size,y+h*size,z+r*sin(a)*size]
  }
  for(let i=0;i<profile.length-1;i++){
    const [r0,h0]=profile[i],[r1,h1]=profile[i+1]
    for(let j=0;j<n;j++){
      g.quad(point(r0,h0,j),point(r0,h0,j+1),point(r1,h1,j+1),point(r1,h1,j),j%2?'#ae7a46':'#b78250','straw')
      g.stick(point(r0,h0,j),point(r1,h1,j),.008,.008,'#785331','plain',4,false)
    }
  }
  for(let j=0;j<n;j++){
    g.quad(point(.279,.003,j),point(.28,.003,j+1),point(.142,.149,j+1),point(.142,.149,j),'#ab804e','straw')
    g.tri(point(.148,.147,j),point(.148,.147,j+1),point(0,.197,0),'#45311d')
    g.tri(point(.1,1.592,j),point(.1,1.592,j+1),point(0,1.575,0),'#513726')
  }
  for(const h of [.06,.22,.48,.78,1.06,1.32,1.535,1.59]){
    const i=profile.findIndex(([,hh])=>hh>=h)
    const [r0,h0]=profile[i-1],[r1,h1]=profile[i]
    const rad=mix(r0,r1,(h-h0)/(h1-h0))+.005
    g.line(Array.from({length:n+1},(_,j)=>point(rad,h,j)),.012,'#805535','plain',4)
  }
}

/** Build a narrow, stone-lined fish channel with a paired, low hand-pull scoop.
 * Local −Z points down the channel. A real narrow throat continues under the plank.
 */
export function fishChannel(zone:Zone,cx:number,z0:number,z1:number,rimHeight:number){
  const {b,nav}=zone
  const wood='#815536',pale='#c79960'
  const swing=new Group(),arms=new Builder()
  const mid=z0+(z1-z0)*.476
  for(const s of [-1,1]){
    const x=cx+1.216*s
    for(let j=0;j<Math.ceil(z1-z0);j++){
      const z=z0+.5+j
      const top=rimHeight+.053*sin(j*3.63)
      const base=-.93
      b.box(x,(base+top)*.5,z,.713,top-base,1.019,'#7f7965','brick')
      b.box(x,top,z,.77,.134,.984,'#a09a85','rock')
    }
    nav.rail([x,z0],[x,z1],.282)
    const xx=cx+s*.397
    for(const a of [-1,1]){
      b.box(xx+a*.363,.283,mid,.076,.126,1.496,wood,'timber')
      b.box(xx,.25,mid+a*.71,.72,.113,.117,wood,'timber')
    }
    b.stick([xx-.389,.341,mid],[xx+.389,.341,mid],.055,.055,'#5b4534','steel')
    const lever=new Builder(),bucket=new Group()
    lever.box(0,-.063,-.235,.463,.075,.926,'#a77848','timber')
    for(const a of [-1,1])lever.box(a*.211,.038,-.238,.053,.194,.962,wood,'timber')
    lever.box(0,.017,.194,.421,.167,.057,wood,'timber')
    lever.stick([0,0,0],[0,1.454,.18],.047,.031,pale,'timber')
    lever.finish(bucket,zone.sky.get)
    bucket.position.set(xx-cx,.335,0);swing.add(bucket)
    zone.animate.push(t=>{bucket.rotation.x=.633*sin(t*1.88)*s-.087})
  }
  arms.box(0,.347,1,1.96,.115,.325,'#a49176','wood')
  arms.finish(swing,zone.sky.get)
  swing.position.set(cx,0,mid);zone.group.add(swing)
  for(let j=0;j<2;j++)basket(b,cx+(j-.5)*.735,.038,mid+1.755,.777,true)
  for(let i=0;i<4;i++){
    const x=cx+2.237+(i%2)*.864,z=mid+Math.floor(i/2)*1.029
    basket(b,x,zone.h(x,z)-.038,z,.893+.069*cos(i))
    nav.disk(x,z,.515)
  }
  // Moving glints below the paddles convey the trickle without a large mill wheel.
  const bubbles=new Group(),foam=new Builder()
  for(let j=0;j<27;j++){
    const u=(j*.61803)%1
    foam.oval((u-.5)*1.23,.028+.019*sin(j),-.29-j%9*.107,.049,.012,.021,'#bde5e1','plain',5,3)
  }
  foam.finish(bubbles,zone.sky.get,false);zone.group.add(bubbles)
  bubbles.position.set(cx,.004,mid-.267)
  zone.animate.push(t=>{bubbles.position.z=mid-.314-.388*(1+sin(t*3.76))})
}

export function handrail(zone:Zone,route:Point[],color='#3d7164',height=.912,closed=true) {
  const b=zone.b
  for(let j=1;j<route.length;j++){
    const [x,y,z]=route[j-1],[u,v,w]=route[j]
    const n=Math.ceil(Math.hypot(u-x,w-z)/1.83)
    for(let i=0;i<=n;i++){
      const t=i/n
      b.cyl(mix(x,u,t),mix(y,v,t)-.09,mix(z,w,t),.028,height+.09,color,'steel',7)
    }
    for(const h of [height*.437,height])b.stick([x,y+h,z],[u,v+h,w],.026,.026,color,'steel',7)
    if(closed)zone.nav.rail([x,z],[u,w],.175)
  }
}

export function mooring(zone:Zone,x:number,z:number,n:number){
  for(let i=0;i<n;i++){
    const xx=x+i*1.82
    zone.b.stick([xx,-.421,z],[xx,.273,z],.058,.056,'#80604b','timber',7)
    zone.b.cyl(xx,.21,z,.082,.084,'#b29675','timber',7)
  }
}
export function solarPost(zone:Zone,x:number,z:number,yaw:number,h=4.28){
  const {b,nav}=zone,y=zone.h(x,z)
  b.at(x,y,z,yaw,()=>{
    b.cyl(0,0,0,.091,h,'#abc2bf','steel',8,.057)
    b.cyl(0,-.015,0,.156,.331,'#657b7d','steel',8,.131)
    b.beam([0,h-.43,0],[.84,h-.24,0],.047,.046,'#8b9c9b','steel')
    b.box(.992,h-.249,0,.49,.061,.17,'#cbd2c8','steel')
    b.box(1.039,h-.292,0,.363,.022,.151,'#f9e8bd','lit#ffc879')
    b.box(0,h+.084,0,.938,.077,.578,'#596d7a','steel')
    b.box(0,h+.129,0,.916,.026,.563,'#20445d')
    for(let i=-4;i<=4;i++)b.box(i*.089,h+.15,0,.004,.008,.56,'#9eb9c1')
    b.light(.8,h-.48,0,1.16)
  })
  nav.disk(x,z,.282)
}

export function stoneSteps(zone:Zone,start:Point,end:Point,width:number,color='#b4af9f',register=true) {
  const [x,y,z]=start,[u,v,w]=end
  const n=Math.max(1,Math.ceil(Math.abs(v-y)/.173))
  const angle=Math.atan2(u-x,w-z)
  const run=Math.hypot(u-x,w-z)/n
  if(register)zone.nav.path([x,z],[u,w],width,y,v)
  for(let i=0;i<n;i++){
    const ratio=clamp((i+.5)/n)
    zone.b.box(mix(x,u,ratio),mix(y,v,ratio)-.093,mix(z,w,ratio),width,.237,run+.019,shade(color,.93+.036*sin(i)),'flagstone',angle)
  }
}

/** A contemporary day sailer, with a curved headsail and the boom aft. */
export function dinghy(zone:Zone,x:number,z:number,yaw:number,size=1,accent='#2877b2'){
  const g=new Builder(),boat=new Group()
  g.at(0,.054,0,0,()=>hull(g,6.14,2.028,'#e7eae8',false))
  for(const sign of [-1,1]){
    g.box(.662*sign,.274,.51,.249,.147,2.497,'#e2e3d5')
    g.beam([.708*sign,.296,.417],[.007,6.24,-.371],.016,.017,'#83887c','steel')
    g.beam([.51*sign,.371,2.924],[.01,7.451,-.372],.016,.018,'#737575','steel')
  }
  g.box(0,.282,1.299,1.173,.056,2.382,'#a8916e','timber')
  g.box(0,.349,-.426,1.273,.132,1.886,'#f5f0e4')
  g.cyl(0,.364,-.372,.043,7.194,'#697274','steel',9,.031)
  g.beam([0,.974,-.366],[0,.974,2.367],.08,.082,'#a9b6bc','steel')
  for(const sign of [-1,1]){
    const foot=sign===1?.994:.721
    const peak=sign===1?7.469:6.476
    const pt=(s:number,t:number):Point=>[
      .374*sin(pi*s)*(1-t),mix(foot,peak,t),-.377+sign*(.087+s*(1-t)*(sign>0?2.635:2.314))
    ]
    for(let i=0;i<6;i++){
      for(let j=0;j<13;j++){
        const col=sign>0&&j===1?accent:sign>0&&j===2?'#abcad4':j%3?'#f2efe4':'#e5e4dc'
        g.quad(pt(i/6,j/13),pt((i+1)/6,j/13),pt((i+1)/6,(j+1)/13),pt(i/6,(j+1)/13),col)
      }
    }
    g.stick(pt(1,0),pt(1,1),.019,.014,accent,'plain',6)
  }
  g.finish(boat,zone.sky.get)
  boat.position.set(x,0,z);boat.scale.setScalar(size)
  zone.group.add(boat)
  zone.animate.push(t=>{
    boat.position.y=.047*cos(t*.942+x)
    boat.rotation.set(.019*cos(t*1.22+z),yaw+.037*sin(t*.42+x),.032*sin(t*.93+x),'YXZ')
  })
}
