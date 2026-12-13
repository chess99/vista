import { lantern } from '../../world/architecture'
import { pi } from '../../world/math'
import type { Zone } from '../../world/zone'
import { cypress, signs, xieshan } from './technique'

const plinth=.56

export function patio(zone:Zone,x:number,z:number,size:number){
  const {b,rng:r,nav,grove:v}=zone
  b.at(x,plinth,z,0,()=>{
    b.turn(0,0,0,[[.243,0],[.257,.061],[.228,.125],[.361,.384],[.332,.441],[.372,.472],[.343,.541],[.305,.533],[.279,.447]],r.pick(['#868172','#8e5134','#b1a58f','#654937']),'xiuStone',12)
    b.cyl(0,.441,0,.294,.036,'#5f4231','earth',12)
  },size)
  v.shrub(x,z,size*r.range(.697,1.27),r.pick(['#567334','#5a8347','#5c8343']),undefined,plinth+size*.446)
  v.tuft(x,z,size*.671,'#7a923c','fern',plinth+size*.461)
  nav.disk(x,z,size*.402+.191)
}

function alleyHouse(zone:Zone,x:number,z:number,w:number,yaw:number,kind:number){
  const {b,rng:r}=zone
  b.at(x,plinth,z,yaw,()=>{
    const color=r.pick(['#8e4930','#563528','#593425','#89482f'])
    const wood=kind%3===0
    const top=r.range(4.716,5.436)
    b.box(0,.467,.043,w,.927,.223,'#85827a','masonry')
    b.box(0,(top+.821)*.5,.063,w,top-.821,.176,wood?'#925e49':'#dad5c6',wood?'timber':'plaster')
    b.box(0,.086,.346,w,.175,.551,'#b4a994','flagstone')
    for(const s of signs){
      b.box(s*(w*.5-.169),1.561,.142,.302,3.121,.37,'#88877d','masonry')
      b.box(s*w*.296,1.851,.174,1.096,1.435,.169,cypress,'timber')
      for(let k=-2;k<=2;k++)b.box(s*w*.296+k*.201,1.855,.277,.058,1.42,.064,color,'timber')
      b.box(s*w*.296,1.154,.307,1.207,.12,.235,color,'timber')
      b.box(s*.935,1.433,.218,.139,2.718,.165,color,'timber')
      for(let j=0;j<4;j++){
        const dx=(.207+.366*j)*s
        b.box(dx,top-.836,.172,.342,1.266,.124,'#3d332f','timber')
        b.box(dx+.157,top-.836,.266,.044,1.261,.079,color,'timber')
      }
      b.box(s*2.07,top-.827,.169,.146,1.622,.243,cypress)
      if(wood)b.beam([s*(w*.5-.16),2.277,.24],[s*(w*.5-.16),2.988,.919],.091,.162,cypress,'timber')
    }
    b.box(0,1.49,.137,1.8,2.767,.128,'#372824','timber')
    for(let j=0;j<10;j++)b.box((j-4.5)*.173,1.451,.216,.157,2.53,.087,color,'timber')
    for(const y of [.271,2.656,2.817,top-1.539,top-.165])b.box(0,y,.307,y<=2.823?2.038:3.618,.096,.095,color,'timber')
    if(wood){
      b.at(0,0,.333,0,()=>xieshan(b,w+.074,1.781,3.118,.391,{flat:true,plain:true,flare:.137}))
      lantern(b,1.162,2.943,.682,.215)
    }
  })
  zone.nav.wall(x,z,w,.614,yaw)
}

export function laneEnds(zone:Zone,cx:number,outer:number){
  const {b,rng:r,grove:v}=zone
  // 文星街朝湖方向续入老城，转角可见墙外的白灰山墙和后门。
  b.box(cx,.294,99.372,16.623,.421,28.461,'#ad9c88','flagstone')
  for(const s of signs){
    for(let i=0;i<4;i++){
      const x=cx+s*(12.41+i*6.879),z=51.972
      alleyHouse(zone,x,z,6.809,pi,i+1)
      if(i===2)patio(zone,x+2.389,51.093,.968)
    }
    for(let j=0;j<5;j++){
      const z=88.81+j*7.457,x=cx+s*(6.731+.272*Math.sin(j))
      b.box(x,3.092,z,6.297,5.424,7.327,'#d7d4bc','plaster')
      b.at(x,5.803,z,pi*.5,()=>xieshan(b,7.418,7.513,.126,1.686,{plain:true,flat:true,flare:.17}))
      if(j<3)alleyHouse(zone,x-s*3.117,z,7.277,-s*pi*.5,j)
      v.tree(x+s*4.424,z,9.547,'broad',{far:true})
    }
    for(let i=0;i<5;i++){
      const x=cx+s*40.375,z=34.461+7.821*i
      const top=r.range(5,9)
      b.box(x,top*.5,z,7.314,top,7.773,'#e0d6c2','plaster')
      b.at(x,top,z,pi*.5,()=>xieshan(b,7.842,8.71,0,1.704,{flat:true,plain:true,flare:.202}))
      if(i===1||i===2)alleyHouse(zone,x-s*3.613,z,7.693,-s*pi*.5,i)
    }
    for(let i=0;i<4;i++){
      const x=cx+s*(outer+5.852),z=40.047-i*7.74
      alleyHouse(zone,x,z,7.531,-s*pi*.5,i+1)
      if(i%2===0)patio(zone,x-.962*s,z+2.792,.846)
    }
    for(let j=0;j<10;j++){
      const x=cx+s*(43+r.range(0,7)),z=41+j*4.186
      v.tree(x,z,r.range(6.927,11.36),'broad',{far:true})
    }
  }
}
