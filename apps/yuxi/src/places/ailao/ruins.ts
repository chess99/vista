import type { Zone } from '../../world/zone'
import { cos, sin, mix, pi, tau, shade, Random, type Point } from '../../world/math'
import { sign } from '../../world/shopfront'
import { boulder, fieldstone } from './stone'
import { fern, sprig, bough } from './wood'

const rock=['#877964','#6b5c4c','#a29178','#746858','#918064','#867763']
const schist=['#746049','#8e5f41','#9f7655','#865741','#794b35','#8a5e4e']

export function stele(zone:Zone,x:number,y:number,z:number,theta:number,w:number,h:number,words:string,sub?:string,vertical=false){
  const {b}=zone
  b.at(x,y,z,theta,()=>{
    const outside=[[-.487,-.073],[-.379,-.132],[.402,-.101],[.491,.077],[.48,.62],[.46,.92],[.331,.993],[.145,.971],[-.22,1.024],[-.443,.959],[-.497,.674]]
    const n=outside.length
    const point=(i:number,t:number):Point=>{
      const [dx,dy]=outside[(i+n)%n]
      return [w*dx*(1-.077*t),dy*h,.128-.442*t-.037*dy]
    }
    for(let j=0;j<n;j++){
      b.tri(point(j,0),point(j+1,0),[0,.47*h,.109],'#a9a28b','rock')
      b.tri(point(j,1),point(j+1,1),[0,.47*h,-.326],'#786c58','rock')
      b.quad(point(j,0),point(j+1,0),point(j+1,1),point(j,1),'#898372','oxide')
      const a=point(j,0),d=point(j+1,0)
      const q=(p:Point):Point=>[p[0]*.937,(p[1]-.5*h)*.94+.5*h,p[2]+.024]
      b.quad(a,q(a),q(d),d,'#958772','rock')
    }
    sign(zone,words,0,h*(sub?.576:.529),.151,w*.909,h*(sub?.452:.785),{vertical,face:'song',ink:'#993c30',transparent:true})
    if(sub)sign(zone,sub,0,h*.291,.15,w*.891,h*.116,{ink:'#6a4033',transparent:true,weight:400})
  })
  zone.nav.wall(x,z,w*.946,.371,theta)
}

function crumbledCorner(zone:Zone,x:number,y:number,z:number,long:number,height:number,depth:number,angle:number,seed:number){
  const {b,nav}=zone
  const r=new Random(seed)
  b.at(x,y,z,angle,()=>{
    const layers=Math.max(3,Math.floor(height/.18))
    for(let j=0;j<layers;j++){
      const f=j/layers,k=height/layers
      const w=long*(1-f*r.range(.09,.29))
      const n=Math.max(2,Math.round(w/r.range(.483,.927)))
      const offsets=Array.from({length:n+1},(_,i)=>w*((i+(i===0||i===n?0:r.range(-.315,.273)))/n-.5))
      for(let i=0;i<n;i++){
        const left=offsets[i],right=offsets[i+1]
        const u=(left+right)/2
        const end=height*(1-.331*(u/long*2)**2+.081*sin(5*u+seed))
        if(f*height>end)continue
        fieldstone(b,u,k*(j+.343),r.range(-.104,.074),right-left+.022,k*1.166,depth*r.range(.873,1.141),r.pick(rock),r.angle()*4,'greenStone')
        if(j===layers-1&&i%2)fern(zone,u,height,.089,.496,4)
      }
    }
  })
  nav.wall(x,z,long*.929,depth+.117,angle)
}

/** The two hearths have different remains, opening profiles and marker locations.
 * The Ming hearth is set into the bank. The Qing masonry is exposed on all sides. */
export function smelter(zone:Zone,x:number,y:number,z:number,angle:number,ming:boolean){
  const {b,nav}=zone
  const r=new Random(ming?4017:6826)
  const width=ming?4.277:3.337,height=ming?3.694:3.119
  const spring=ming?1.086:1.238,border=ming?.541:.419,offset=ming?.332:-.076
  const half=width/2
  const colors=ming?schist:rock
  b.at(x,y,z,angle,()=>{
    const depth=ming?2.431:2.136
    const mouth=(y:number)=>Math.max(.168,border-y*(ming?.161:.172))
    const at=(s:number,y:number,q:number):Point=>[offset+s*mouth(y),y,q]
    b.box(0,height*.459,-depth*.816,width*.79,height*.924,depth*.429,'#322b23','oxide')
    b.quad(at(-1,-.162,-1.242),at(1,-.162,-1.242),at(1,spring,-1.222),at(-1,spring,-1.222),'#281f19')
    for(const s of [-1,1]){
      b.quad(at(s,-.227,.016),at(s,spring,.016),at(s,spring,-1.64),at(s,-.227,-1.64),'#433626','oxide')
      for(let j=0;j<6;j++){
        const h=j*spring/6
        for(let i=0;i<3;i++)fieldstone(b,offset+s*(mouth(h)+.091),h+.06,-i*.49-.267,.245,.247,.572,'#544636',j*i+s,'oxide')
      }
    }
    b.box(offset,spring+.111,-.838,.774,.242,1.619,'#392c1e','oxide')
    const n=ming?18:14,dh=height/n
    for(let j=0;j<n;j++){
      const h=j*dh,t=j/n
      const span=half*(1-.157*t-.039*cos(6*t))
      const z=r.range(-.062,.061)-.147*t
      const ranges=h<spring+.194?[[-span,offset-mouth(h)],[offset+mouth(h),span]]:[[-span,span]]
      for(const [a,d] of ranges){
        const m=Math.max(1,Math.round((d-a)/r.range(.407,.847)))
        const cuts=Array.from({length:m+1},(_,i)=>mix(a,d,(i+(i===0||i===m?0:r.range(-.236,.223)))/m))
        for(let i=0;i<m;i++){
          const left=cuts[i],right=cuts[i+1],u=(left+right)*.5
          if(h>height*(.973-.087*(u/span)**2+.062*sin(u*3.91)))continue
          const tint=shade(r.pick(colors),r.range(.762,1.194))
          const mat=ming&&i%4!==1?'oxide':'greenStone'
          fieldstone(b,u,h+.074,z-.121+r.range(-.06,.072),right-left+.053,dh*r.range(1.012,1.21),r.range(.551,.736),tint,17*j+i,mat)
          if((i+j)%4===1&&h>1.331)fern(zone,u,h+.083,z+.216,r.range(.162,.448),5)
          if(h<spring+.185||Math.abs(u-offset)>1.111){
            b.box(u,h+.037,z-.361,right-left+.167,dh+.098,.373,'#453731','oxide')
          }
        }
      }
      for(const s of [-1,1])for(let i=0;i<4;i++){
        fieldstone(b,s*(span-.214),h+.081,-.662-i*.452,.579,dh*1.182,.546,r.pick(colors),j+18*i+s,'greenStone')
      }
      if(h>spring+.259)b.box(0,h-.006,-.914,span*1.73,dh*1.09,1.549,'#504334','oxide')
    }
    const count=ming?9:13
    for(let i=0;i<count;i++){
      const u=(i+.5)*pi/count
      const x=offset+.333*cos(u),y=spring+.308*sin(u)
      b.beam([x-.053*cos(u),y-.038*sin(u),.074],[x+.207*cos(u),y+.219*sin(u),.056],.287,.193,r.pick(colors),'oxide')
    }
    if(ming){
      boulder(b,0,1.513,-3.531,3.751,2.156,1.494,'#68553a','greenStone',.091,3)
      for(let i=0;i<14;i++){
        const u=r.range(-1.816,1.853),h=r.range(2.581,3.621),z=r.range(-1.016,-.474)
        for(let j=0;j<3;j++)sprig(zone,u,h,z,r.angle(),r.range(.62,1.027),'#6f8148',1.134)
        const pts:Point[]=[[u,h,z],[u+.068,h-.121,.11]]
        for(let j=0;j<5;j++){
          const p:Point=[u+.113*sin(j+i),h-.637-j*.328,.227]
          pts.push(p);if((j+i)%2===0)sprig(zone,...p,j*1.418,.324,'#75834c',.014)
        }
        b.line(pts,.014,'#644831','bark',4)
      }
    }
    for(let j=0;j<13;j++){
      const u=r.range(-half*.721,half*.721)
      boulder(b,u,height-.217,r.range(-1.814,-.431),.37,.189,.401,'#81744d','greenStone',.172,j,0)
    }
  })
  const u=ming?-1.17:1.139
  const sx=x+u*cos(angle)+.444*sin(angle),sz=z-u*sin(angle)+.444*cos(angle)
  const w=ming?.863:.966,h=ming?.693:.487
  stele(zone,sx,Math.max(y,zone.h(sx,sz))+.012,sz,angle+(ming?.05:-.079),w,h,ming?'明代炼铁炉':'清代炼铁炉',ming?'Blast furnace in the Ming Dynasty':'Blast furnace in the Qing Dynasty')
  const middle=b.point(x-sin(angle)*1.07,0,z-cos(angle)*1.07)
  nav.wall(middle.x,middle.z,width+.157,2.512,angle)
  for(let i=0;i<37;i++){
    const u=r.range(-half-.34,half+.42),v=r.range(.39,1.274)
    const x0=x+u*cos(angle)+v*sin(angle),z0=z-u*sin(angle)+v*cos(angle)
    if(Math.abs(u-offset)<.688)continue
    zone.grove.tuft(x0,z0,r.range(.138,.591),r.pick(['#718a3b','#618449','#7b8748']),'fern',zone.h(x0,z0))
  }
}

export function villageWall(zone:Zone,x:number,y:number,z:number){
  const {b,nav}=zone
  crumbledCorner(zone,x-3.083,y,z,3.341,3.027,1.142,.084,517)
  crumbledCorner(zone,x+3.342,y,z-.686,3.612,2.109,.91,-.141,821)
  crumbledCorner(zone,x-4.609,y-.027,z-2.553,5.629,1.646,.779,-pi*.5-.031,238)
  crumbledCorner(zone,x+4.774,y-.017,z-2.661,4.851,1.217,.891,-pi*.5-.051,691)
  stele(zone,x-2.57,y+.003,z-1.031,pi-.069,2.422,.929,'千家寨古城遗址','Qianjiazhai ancient city ruins')
  b.at(x-.971,y,z-1.543,pi*.892,()=>{
    bough(b,[[0,0,0,.059],[.071,.65,0,.053],[0,1.62,0,.046]],'#715633','bark',6,.058)
    b.box(-.394,1.328,.061,1.612,.247,.064,'#74452c','timber')
    sign(zone,'千家寨古城遗址',-.392,1.34,.093,1.405,.21,{ink:'#e5c689',face:'brush',transparent:true})
  })
  nav.disk(x-.971,z-1.543,.257)
  for(let i=0;i<64;i++){
    const a=i*tau/64
    const dx=3.02*cos(a)
    if(Math.abs(dx)<1.531)continue
    boulder(b,x+dx,y+.036,z+1.514*sin(a),.267,.134,.218,'#817256','greenStone',.123,i,0)
  }
}
