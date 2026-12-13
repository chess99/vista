import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { cos, mix, pi, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'

/**
 * Civil dimensions are kept in metres and scaled once at the bridge root.
 * X grows from the Mohan portal to the Yuxi portal, Z follows the river.
 */
export const modelScale=.22
export const bridgeZ=-28.31
const deck=237
const steel='#c71727',under='#831522',lip='#df3838'
const granite='#c4beb5',dark='#514e4a'
const steelEnd=384
const abutments=[-409.6,422.6] as const
const breaks=[-384,-276,-124.5,124.5,276,384]
const counts=[8,11,18,11,8]
export const towerHeight=[67,154,139,51]
const widths=[9.492,10.237,10.118,9.41]
const trussDepth=(x:number)=>16+20*Math.max(0,1-Math.abs(Math.abs(x)-124.5)/91.62)**1.972
const girder=(b:Builder,a:Point,c:Point,w:number,h:number,tint=steel,mat='plain')=>b.beam(a,c,w*modelScale,h*modelScale,tint,mat)
const baseTop=(i:number)=>deck-trussDepth(breaks[i+1])-1.914-towerHeight[i]
export const foundations=towerHeight.map((_,i)=>[breaks[i+1]*modelScale,baseTop(i)*modelScale])

function pier(b:Builder,i:number){
  const x=breaks[i+1],height=towerHeight[i],low=baseTop(i)
  const w=widths[i],head=low+height
  b.box(x,low-3.06,0,w+12.171,6.13,26.96,'#9f9991','rock')
  b.box(x,low-.71,0,w+7.984,2.117,24.264,'#bcb5ac','plaster')
  // The two hollow legs sit across the width of the bridge. From the side
  // they overlap. The white lattice becomes visible when looking up the line.
  for(const s of [-1,1]){
    const outline=[[-.817,1],[.817,1],[1,.714],[1,-.714],[.817,-1],[-.817,-1],[-1,-.714],[-1,.714]]
    const section=(j:number,t:number,h=0):Point=>{
      const [u,v]=outline[j%8]
      return [x+u*(w*.5+(1-t)*.437+h),low+t*height,s*(5.497+(1-t)*.596)+v*(2.713+(1-t)*.436+h)]
    }
    const layers=Math.ceil(height/6.182)
    for(let k=0;k<layers;k++){
      const lo=k/layers,hi=(k+1)/layers
      for(let j=0;j<8;j++){
        b.quad(section(j,lo),section(j+1,lo),section(j+1,hi),section(j,hi),shade(granite,.87+.039*sin(k*1.241)),'plaster')
        if(k>0)b.quad(section(j,lo,.018),section(j+1,lo,.018),section(j+1,lo+.001,.018),section(j,lo+.001,.018),'#acaaa5')
      }
    }
  }
  const n=Math.ceil((height-5.473)/13.227)
  for(let j=0;j<n;j++){
    const a=mix(low+.53,head-4.477,j/n),c=mix(low+.53,head-4.477,(j+1)/n)
    for(const side of [-1,1]){
      b.stick([x+side*.276,a,3.239*side],[x+side*.276,c,-3.239*side],.309,.307,'#d9dcd6','steel',9)
      b.box(x,c,3.082*side,1.373,.918,1.017,'#9fa6a5','steel')
    }
  }
  b.box(x,head-2.184,0,w+.461,4.417,17.023,granite,'plaster')
  b.box(x,head-.179,0,w+.961,.536,17.616,'#bdb7ae','plaster')
  for(const s of [-1,1]){
    b.box(x,head+.627,6.141*s,5.431,1.063,4.141,'#9a938b','rock')
    b.box(x,head+1.36,6.141*s,3.614,.734,3.18,dark,'steel')
  }
}

function truss(b:Builder){
  const stations=[breaks[0]]
  for(let k=0;k<counts.length;k++){
    for(let j=1;j<=counts[k];j++)stations.push(mix(breaks[k],breaks[k+1],j/counts[k]))
  }
  const top=deck-1.313
  const p=(x:number,s:number,u=0):Point=>[x,mix(top,deck-trussDepth(x),u),s*6.147]
  for(let i=0;i<stations.length;i++){
    const x=stations[i],d=trussDepth(x)
    const deep=d>21.774
    for(const s of [-1,1]){
      const z=s*6.147,y=deck-d
      b.box(x,(top+y)*.5,z,1.122,top-y+.628,1.049,steel)
      b.box(x,(top+y)*.5,z+s*.547,.646,top-y-.827,.058,'#ae2025')
      for(const h of [top,y]){
        b.box(x,h,z,1.929,2.261,1.374,steel)
        b.box(x,h,z+s*.733,1.494,1.931,.136,lip)
      }
      if(!i)continue
      const start=stations[i-1],other=trussDepth(start)
      girder(b,p(start,s),p(x,s),1.185,1.737,steel)
      girder(b,p(start,s,1),p(x,s,1),1.171,1.266,steel)
      girder(b,p(start,s,1),p(x,-s,1),.443,.451,under)
      const a=Math.abs(start)>Math.abs(x)?start:x,c=a===start?x:start
      const peak=Math.max(d,other)
      if(peak>22.314){
        const knee=p(a,s,.503)
        girder(b,p(c,s,1),knee,.862,1.013)
        girder(b,knee,p(c,s),.862,1.012)
        b.box(knee[0],knee[1],knee[2],1.643,2.443,1.191,steel)
      }else{
        const toward=Math.abs(.5*(start+x))<124.5
        girder(b,p(start,s,toward?0:1),p(x,s,toward?1:0),.899,.936)
      }
      for(const end of [x,start]){
        const sign=end===x?-1:1
        const a:Point=[end+sign*2.117,top-.469,z+s*.609]
        const c:Point=[end,top-2.397,z+s*.609]
        b.tri(a,c,[end,top-.467,z+s*.609],steel)
      }
      if(deep&&i%2===0)girder(b,p(x,s,.57),p(x,-s,.056),.366,.396,under)
    }
    girder(b,p(x,-1,1),p(x,1,1),.933,1.321,steel)
    girder(b,p(x,-1),p(x,1),1.26,1.669,under)
    if(i<stations.length-1){
      const u=stations[i+1]
      for(const z of [-1.231,1.231]){
        const a:Point=[x,deck-d+.211,z],c:Point=[u,deck-trussDepth(u)+.211,z]
        girder(b,a,c,.187,.216,'#91383a')
        girder(b,[x,a[1]+.967,z],[u,c[1]+.967,z],.089,.082,'#9d4942')
      }
    }
  }
}

function portal(b:Builder,x:number,side:number){
  const opening=6.72,h=3.491
  const pt=(i:number,r:number,off:number):Point=>[x+side*off,deck+h+r*sin(i*pi/24),r*cos(i*pi/24)]
  // The dark bore extends behind the concrete mouth. Passing vehicles
  // are occluded by the terrain after they pass the portal.
  for(let i=0;i<24;i++){
    const a=pt(i,opening,0),c=pt(i+1,opening,0)
    b.quad(a,c,pt(i+1,8.263,0),pt(i,8.263,0),granite,'plaster')
    b.quad(a,c,pt(i+1,opening,16),pt(i,opening,16),'#434344')
    b.quad(pt(i,8.26,0),pt(i+1,8.26,0),pt(i+1,8.26,12),pt(i,8.26,12),'#888783','plaster')
    b.tri(pt(i,opening,15),pt(i+1,opening,15),[x+15*side,deck+h,0],'#17181c')
  }
  b.box(x+side*15.431,deck+1.721,0,1.1,3.617,13.719,'#202024')
  for(const s of [-1,1]){
    b.box(x+side*7.416,deck+.702,s*7.493,14.841,5.612,1.573,granite,'plaster')
    b.box(x+side*7.745,deck+3.571,s*7.443,15.36,.364,2.239,'#a09990','rock')
    b.box(x+side*9.361,deck+3.592,s*12.542,7.748,10.624,8.717,'#8e8979','brick')
    b.box(x+side*6.117,deck+7.317,s*12.563,1.81,2.91,8.819,'#aaa899','plaster')
  }
}

function rollingWay(b:Builder){
  const len=abutments[1]-abutments[0],mid=(abutments[1]+abutments[0])*.5
  b.box(mid,deck-.442,0,len,.884,13.82,'#bbb6ab','flagstone')
  b.box(mid,deck-.037,0,len,.143,10.673,'#8b8982','gravel')
  for(const side of [-1,1]){
    const end=side<0?abutments[0]:abutments[1]
    portal(b,end+side*3.837,side)
    b.box((end+side*steelEnd)*.5,deck-2.133,0,Math.abs(end)-steelEnd,3.218,13.567,'#c7c2b4','plaster')
    b.box(side*384.48,deck-20.82,0,5.067,38.79,14.614,'#bfb9ae','plaster')
    b.box(side*384.48,deck-37.316,0,8.137,8.818,16.51,'#9f978b','rock')
    b.box(end,deck-7.719,0,8.846,15.277,16.36,'#aaa89b','brick')
    const soffit=(i:number,s:number,top=false):Point=>{
      const u=i/16
      const drop=1-Math.sqrt(Math.max(0,1-(u*2-1)**2))
      return [side*mix(386.117,Math.abs(end)-2.867,u),deck-3.561-(top?0:.437+drop*10.916),s*6.713]
    }
    for(let i=0;i<16;i++){
      for(const s of [-1,1])b.quad(soffit(i,s),soffit(i+1,s),soffit(i+1,s,true),soffit(i,s,true),granite,'plaster')
      b.quad(soffit(i,-1),soffit(i,1),soffit(i+1,1),soffit(i+1,-1),'#a8a294','plaster')
    }
    const z=side*6.763
    for(let j=0;j<2;j++)b.box(mid,deck+.224,side*2.261+(j-.5)*1.435,len+.327,.184,.122,'#5c5551','steel')
    b.box(mid,deck+.477,z,len,.738,.454,'#ebe7da','plaster')
    for(const h of [.762,2.419])b.box(mid,deck+h,z,len,.116,.146,'#b9b7ab','steel')
    // Pale vertical ribs leave fine breaks in the wind screen.
    const n=487
    for(let j=0;j<n;j++){
      const x=mix(abutments[0],abutments[1],j/n)
      b.box(x,deck+1.578,z,.699,1.742,.132,'#ddd9c9','steel')
    }
  }
  const spacing=44.037
  for(let j=-9;j<=9;j++){
    const x=j*spacing
    for(const side of [-1,1]){
      const z=side*5.238
      b.cyl(x,deck+.042,z,.184,8.832,'#8e9593','steel',8,.116)
      b.cyl(x,deck+.043,z,.314,.981,'#8e8d87','steel',8)
      girder(b,[x,deck+5.812,z],[x,deck+6.897,side*2.131],.137,.116,'#a0aaa6','steel')
      if(j<9)girder(b,[x,deck+6.72,side*2.261],[x+spacing,deck+6.72,side*2.261],.048,.042,'#5a6466')
      b.box(x,deck+7.014,side*2.287,.106,.786,.132,'#6d7776','steel')
    }
    b.box(x,deck+8.427,0,.203,.229,10.647,'#a2aeae','steel')
    b.box(x,deck+7.711,0,.157,.161,10.511,'#8b9c9e','steel')
    for(let k=-4;k<=4;k++)b.box(x,deck+8.104,k*1.14,.128,.717,.127,'#98a8ab','steel')
  }
}

const green='#56cf36',bodyDark='#1c343c',band='#f3cb42',topcoat='#67797b'
const carLength=25.42
function passenger(b:Builder,x:number,length:number,power=false){
  const a=x-length*.5,c=x+length*.5
  b.box(x,2.296,0,length,2.939,3.174,green)
  b.box(x,.782,0,length-.313,.561,2.816,'#414748')
  b.box(x,3.991,0,length-.413,.488,2.897,topcoat,'steel')
  for(const s of [-1,1]){
    const z=1.607*s
    b.quad([a,3.721,1.576*s],[c,3.721,1.576*s],[c,4.21,1.327*s],[a,4.21,1.327*s],green)
    b.box(x,2.708,z,length,.918,.069,bodyDark)
    b.box(x,2.088,z,length,.151,.034,band)
    const n=Math.round(length/2.12)
    for(let j=0;j<n;j++){
      const u=(j+.5)*length/n+a
      if(j===0||j===n-1){
        b.box(u,2.601,z,1.156,2.167,.088,'#309238')
        b.box(u,2.742,z+.071*s,.591,.779,.044,bodyDark)
      }else if(power){
        for(let k=0;k<6;k++)b.box(u,2.342+k*.113,z+.044*s,1.818,.058,.038,'#4b5757')
      }else{
        b.box(u,2.669,z+.036*s,1.768,.736,.034,'#3a5d67','glass')
        b.box(u,2.697,z+.059*s,.047,.747,.024,'#344b51')
      }
    }
    for(const end of [-1,1]){
      const pos=x+end*(length*.5-3.713)
      b.box(pos,.436,s*.911,3.883,.468,.379,'#282e31')
      for(const q of [-1,1])b.stick([pos+q*1.121,.43,s*.72],[pos+q*1.121,.43,s*1.033],.411,.411,'#3a4144','plain',8)
    }
  }
}

// Cross sections taper from the passenger car down to the rounded green cab.
// The windscreen is recessed into the top surface of the sloping nose.
function cab(b:Builder,x:number,side:number){
  b.at(x,0,0,side>0?0:pi,()=>{
    const station=(t:number,k:number,s:number):Point=>{
      const w=1.586*Math.sqrt(1-.973*t**4)
      const low=.771+.327*t*t
      const h=4.217-2.549*t**1.469
      const z=w*[.826,1,1,.952,.794,.563,0][k]*s
      const f=[0,.167,.51,.731,.891,.974,1][k]
      return [7.368*t,low+(h-low)*f,z]
    }
    const t0=[0,.073,.141,.22,.297,.377,.464,.549,.612,.68,.747,.817,.884,.933,.967,.988,1]
    for(let i=1;i<t0.length;i++){
      const a=t0[i-1],c=t0[i]
      for(const s of [-1,1]){
        for(let k=0;k<6;k++){
          const screen=k>=4&&c>.073&&c<.68
          const tint=screen?bodyDark:k===5?topcoat:k===0?'#308b35':green
          b.quad(station(a,k,s),station(c,k,s),station(c,k+1,s),station(a,k+1,s),tint,screen?'glass':'plain')
        }
        if(s===1)b.quad(station(a,0,1),station(a,0,-1),station(c,0,-1),station(c,0,1),'#3c4641')
        const v=(t:number,k:number):Point=>[7.368*t,2.049+.713*sin(t*pi)-.717*t+k*.168,s*(1.594*Math.sqrt(1-.973*t**4)+.023)]
        b.quad(v(a,0),v(a,1),v(c,1),v(c,0),band)
      }
    }
    for(const s of [-1,1]){
      const point=(t:number,h:number):Point=>[7.368*t,h,s*(1.592*Math.sqrt(1-.951*t**4)+.047)]
      b.quad(point(0,2.256),point(0,3.17),point(.271,3.024),point(.432,2.374),bodyDark)
      b.oval(4.679,2.585,s*1.172,.42,.114,.099,'#fff9da','lit#ffe9b0',9,5,0,-.321)
    }
    b.oval(7.097,1.374,0,.382,.361,.629,green,'plain',14,7)
    b.box(-1.893,4.274,0,2.413,.071,1.61,'#373d40','steel')
  })
}

function train(zone:Zone){
  const b=new Builder(),cars=new Group()
  for(let j=0;j<9;j++){
    const x=(j-4)*carLength
    const end=j===0?-1:j===8?1:0
    passenger(b,x-end*3.644,carLength-.267-(end?7.287:0),j===8)
    if(end)cab(b,x+end*(carLength*.5-7.419),end)
    if(j<8)b.box(x+carLength*.5,2.313,0,.35,2.861,2.76,'#44494b')
    if(j===8){
      b.beam([x-10.237,4.172,0],[x-7.741,5.314,0],.173,.136,'#773d33')
      b.beam([x-7.741,5.314,0],[x-9.031,6.274,0],.156,.134,'#763c32')
      b.box(x-9.031,6.337,0,.168,.093,1.966,'#343c40')
    }
  }
  // A moving contact strip keeps the train out of the cached terrain shadow.
  b.box(0,-.116,0,carLength*8.88,.031,2.106,'#383533')
  b.finish(cars,zone.sky.get,false)
  cars.scale.setScalar(modelScale)
  cars.name='绿色动车组'
  zone.group.add(cars)
  const start=zone.sky.shared.clock.value
  const speed=34.67
  const move=(t:number)=>{
    const x=((t-start)*speed+366)%1340-586
    cars.visible=Math.abs(x)<556
    cars.position.set(x*modelScale,(deck+.301)*modelScale,bridgeZ+2.263*modelScale)
  }
  move(start);zone.animate.push(move)
}

export function railwayBridge(zone:Zone){
  const {b}=zone
  b.at(0,0,bridgeZ,0,()=>{
    for(let i=0;i<4;i++)pier(b,i)
    truss(b)
    rollingWay(b)
  },modelScale)
  train(zone)
}
