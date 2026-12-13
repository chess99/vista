import { blend, cos, ease, hills, pi, sin, tau } from '../../world/math'
import { visitor, pedestrian } from '../../world/people'
import { parkedCar } from '../../world/vehicles'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { signs, stonework } from '../heritage/technique'
import { cityTower, floor, laiXun, starPavilion, towerZ, wallZ } from './xieArchitecture'
import { embroidery, houseFront, lamps, pond, pools } from './xieStreet'

export const yiTown:Destination={
  id:'xie',name:'嶍峨古镇',district:'峨山县',area:'彝乡古镇',theme:'古镇',
  coord:[102.408,24.173],bearing:16,elevation:1545,
  summary:'峨山古称嶍峨。来薰门下，隔着一方浅池，能看见广场另一头的魁星阁。沿街找找绣品上的花鸟，再去看灰砖城楼。',
  taste:['峨山舂鸡','煮熟的鸡肉拆成小块，和辣椒、蒜、香草一起入臼。反复舂捣后，佐料的香气渗进肉里。'],
  spots:[
    {title:'来薰门',pos:[.411,44.927],look:[-.135,6.972,27.739],portraitPos:[.671,53.489],portrait:[0,7.291,27.432],note:'五座瓦顶高低错落，最高一层下方悬着两根短柱。透过正中的开口，远处三栋高楼把魁星阁衬了出来。'},
    {title:'白石拱桥',pos:[14.329,9.533],look:[6.715,3.63,18.079],portraitPos:[11.848,8.018],portrait:[6.606,3.669,19.617],note:'小桥分列在浅池两侧。沿栏板往下看，陶罐从岸边的叠石里探出来，回头还能看见来薰门上的层层斗拱。'},
    {title:'彝绣铺',pos:[-17.846,-3.224],look:[-22.251,2.159,-4.019],portraitPos:[-17.892,-3.629],portrait:[-22.661,1.977,-4.128],note:'彝绣用明亮的红、绿、黄勾出花叶。铺面上挂着整幅绣片，凑近看，小包和衣襟上也有同样的花样。'},
    {title:'魁星阁',pos:[-1.763,-16.973],look:[.453,9.345,-37.277],portraitPos:[-1.276,-13.249],portrait:[0,8.929,-37.384],note:'走近白石台基，抬头看三层檐口。上层的“魁星阁”从左读，下一层的“文运楼”却从右读。'},
    {title:'嶍峨城楼',pos:[32.107,-8.406],look:[56.229,7.316,-9.123],portraitPos:[28.981,-9.01],portrait:[56.841,7.361,-9.165],note:'沿灯柱间的石路看过去，灰色城墙只开了一道券门。穿过门洞，双层城楼收在身后。'}
  ]
}

function apartments(zone:Zone){
  const {b,rng:r}=zone
  // 飞檐背后的三栋白色住宅是从来薰门望向广场的稳定参照。
  for(const x of [-24.921,-7.447,10.027]){
    const z=-103.317
    b.box(x,26.382,z,10.997,59.641,10.628,'#e1dfd9','plaster')
    b.box(x,56.304,z,11.291,.328,10.783,'#aaaeb0','plaster')
    b.box(x,57.168,z,5.633,1.399,5.067,'#726b64','plaster')
    for(let j=0;j<28;j++){
      const y=1.027+j*1.969
      b.box(x,y,z+5.389,10.537,1.219,.169,'#51606a','glass')
      b.box(x,y-.631,z+5.484,10.851,.162,.556,'#e4ded8','plaster')
      for(const s of signs){
        b.box(x+s*5.503,y,z,.139,1.114,9.609,'#505863','glass')
        b.box(x+s*5.624,y-.618,z,.22,.129,10.232,'#e3dfd3','plaster')
      }
      for(let k=0;k<8;k++){
        const xx=x+(k-3.5)*1.301
        b.box(xx,y,z+5.558,.142,1.316,.121,'#e3ded1','plaster')
        if((j+k)%5===0)b.box(xx+.176,y,z+5.496,.866,.781,.083,'#846442','edgeLight')
      }
    }
    for(const s of signs){
      b.box(x+4.918*s,26.523,z+5.561,.578,59.071,.68,'#e3e1d7','plaster')
      for(let j=0;j<6;j++)b.box(x+s*5.617,27.19,z+(j-2.5)*1.671,.149,57.921,.179,'#d7d8cf','plaster')
    }
  }
  for(let i=0;i<42;i++){
    const edge=i<15
    const x=edge?(i-7)*7.327:i%2?76.394:-48.573
    const z=edge?72.766:(i-27)*5.111
    if(x>66&&Math.abs(z-wallZ)<9.373)continue
    const h=r.range(7.132,17.163)
    b.box(x,h*.5,z,7.061,h,9.779,r.pick(['#c7c1b7','#d9d6c6','#cda982']),'plaster')
    for(let k=1;k<h-1;k+=2.611){
      b.box(x,k,z-4.938,6.473,1.213,.131,'#59666b','glass')
      b.box(x,k-.698,z-4.991,6.892,.096,.356,'#998d7c','timber')
      for(let j=0;j<8;j++)b.box(x+(j-3.5)*.816,k,z-5.047,.113,1.393,.091,'#cabca5','plaster')
      if(!edge)b.box(x-3.568*Math.sign(x),k,z,.098,1.381,8.365,'#5b6c74','glass')
    }
  }
}

function forecourt(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  for(const s of signs){
    for(const w of [4.617,4.997,6.818,9.838]){
      b.box(s*w,floor+.013,43.164,.134,.018,27.415,'#65655d','xiuStone')
      b.box(0,floor+.014,32.967+w,2*w,.017,.126,'#65655d','xiuStone')
    }
    for(const z of [35.891,44.375]){
      const x=s*15.971
      b.box(x,floor+.152,z,3.568,.303,3.282,'#aea086','flagstone')
      v.tree(x,z,r.range(6.05,8.287),'broad',{base:floor+.231,hue:'#598042'})
      for(let j=0;j<8;j++){
        const a=tau*j/8
        v.shrub(x+cos(a)*1.373,z+sin(a)*1.207,.873,'#5e7e37',j%3===1?'#d9776e':undefined,floor+.29)
      }
      nav.wall(x,z,3.463,3.301)
    }
    for(let i=0;i<6;i++){
      const x=s*(14.513+i*.923),z=7.011
      v.shrub(x,z,1.034,'#647c38',i%2?'#db7598':undefined,floor)
    }
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6
    b.at(0,floor+.006,-3.565,a,()=>{
      b.box(0,.011,6.87,3.782,.018,.176,'#957857','xiuStone')
      b.box(0,.012,6.521,3.536,.021,.089,'#a37a59','xiuStone')
      b.box(0,.013,5.828,.816,.014,.797,'#a98b6d','xiuStone',pi*.25)
      b.box(0,.014,4.291,.112,.02,2.113,'#856d51','xiuStone')
    })
  }
  for(const s of signs){
    b.box(s*10.812,floor+.239,towerZ,5.947,.477,26.01,'#678339','meadow')
    for(let i=0;i<61;i++){
      const a=i*2.392,x=s*(10.571+2.978*cos(a)),z=towerZ+10.442*sin(a)
      v.shrub(x,z,r.range(.697,1.196),i%3?'#567739':'#9b5030',i%4===0?'#f08075':undefined,floor+.279)
    }
    for(const z of [towerZ-7.138,towerZ+7.668]){
      const x=s*12.221
      v.tree(x,z,8.168,'broad',{base:floor+.227})
    }
    nav.wall(s*11.803,towerZ,5.823,24.137)
  }
}

function alleys(zone:Zone){
  const {b,rng:r,grove:v}=zone
  for(const s of signs){
    for(const z of [35.842,22.559,9.371,-17.465,-30.967,-44.346]){
      if(s===1&&z<12&&z>-24)continue
      houseFront(zone,s*25.869,z,-s*pi*.5,12.974,z<15?3:2)
    }
    houseFront(zone,s*17.113,28.591,0,6.851,2,false)
    // 牌坊两端接青砖山墙，檐下小窗和腰线在侧视时可见。
    b.at(s*13.646,floor,28.591,-s*pi*.5,()=>{
      b.box(0,3.369,0,6.543,6.738,.214,'#a6a9a4','masonry')
      for(const h of [.387,3.437,6.667])b.box(0,h,.087,6.841,.127,.241,'#77736a','flagstone')
      for(const k of signs){
        b.box(k*1.793,4.966,.138,1.293,1.421,.126,'#574438','timber')
        for(let j=-2;j<=2;j++)b.box(k*1.793+j*.227,4.969,.228,.047,1.278,.065,'#99775a','timber')
      }
    })
    houseFront(zone,s*13.764,-60.778,0,22.833,2)
    for(const x of [30.891,42.968]){
      const z=wallZ+s*16.417
      houseFront(zone,x,z,s<0?0:pi,11.451,2)
    }
    for(let i=0;i<6;i++){
      const x=s*18.816,z=12.518+i*2.129
      b.box(x,2.671,z,.149,4.381,.138,'#7d2f27','timber')
      b.box(x,4.217,z,1.708,.114,.127,'#7e3d30','timber')
      for(const k of signs)b.oval(x+k*.766,3.879,z,.164,.241,.163,'#e93928','lantern',9,6)
      zone.nav.disk(x,z,.291)
    }
    for(let i=0;i<9;i++){
      const x=s*(9.31+i*1.263),z=-56.632
      v.shrub(x,z,1.574,'#647a37','#c35c67',floor)
    }
  }
  for(let i=0;i<5;i++){
    const x=-20.513,z=-11.673+i*.848
    b.box(x,floor+.169,z,.452,.271,.779,'#9b7752','timber')
    v.shrub(x,z,r.range(.857,1.321),'#5a783a','#d25871',floor+.242)
  }
  for(const s of signs){
    houseFront(zone,69.32,wallZ+s*9.708,s>0?pi:0,13.464,2,false)
    for(let j=0;j<9;j++){
      const x=s*(30+r.range(1,12)),z=r.range(-61,61)
      if(Math.abs(z-wallZ)>15)v.tree(x,z,r.range(6.534,10.71),'broad',{far:true})
    }
  }
  for(let i=0;i<160;i++){
    const angle=i*2.398,radius=r.range(73.022,115.84)
    v.tree(radius*cos(angle),radius*sin(angle),r.range(6.411,12.982),'broad',{far:true})
  }
  b.box(88.259,.312,wallZ,28.269,.316,13.763,'#c3b9a4','flagstone')
  for(let i=0;i<7;i++){
    const z=wallZ+(i-3)*4.19
    v.tree(89.972,z,r.range(5.669,8.047),'broad',{far:true})
  }
  for(let j=0;j<15;j++){
    const x=(j-7)*4.074
    b.box(x,.184,62.823,4.115,.331,8.437,'#686766','plaster')
    if(j%3!==0)v.tree(x,67.113,r.range(4.797,7.938),'broad',{far:true})
    if(j%4===2)parkedCar(zone,x,62.841,-pi*.5,{color:r.pick(['#bbbbbc','#846e5f','#455460']),y:.357,detail:false})
  }
  parkedCar(zone,-19.331,52.738,.647,{kind:'suv',color:'#56565a',y:floor})
  parkedCar(zone,17.415,51.754,-.753,{color:'#e0dedb',y:floor})
}

export function xie(zone:Zone){
  const {nav}=zone
  const ground=(x:number,z:number)=>{
    if(Math.abs(x)<16.3&&Math.abs(z-17.289)<4.17)return -1.441
    return .213+ease(71,126,Math.abs(x))*(8.36+hills(x*.063,z*.043)*5.773)+ease(107,146,Math.abs(z))*(11.425+hills(x*.068,z*.072)*5.331)
  }
  zone.land(ground,(x,z)=>[blend('#688759','#999153',.51+.21*sin(x+.243*z)),.758,.242,0],'lotus')
  nav.within=(x,z)=>{
    if(z< -55.72||z>58.612||x< -22.876||x>69.378)return false
    if(pond(x,z)&&Math.abs(Math.abs(x)-8.017)>1.564)return false
    if(x>21.846)return Math.abs(z-wallZ)<12.25
    return true
  }
  let tinted=false
  zone.animate.push(()=>{
    if(tinted||!zone.lake)return
    const u=zone.lake.mesh.material.uniforms
    u.lightWater.value.set('#a69769');u.deepWater.value.set('#655a3f');tinted=true
  })
  stonework(zone)
  pools(zone)
  forecourt(zone)
  laiXun(zone)
  starPavilion(zone)
  cityTower(zone)
  embroidery(zone)
  lamps(zone)
  alleys(zone)
  apartments(zone)
  visitor(zone,193,[5.378,floor,30.521],-2.351,'photos')
  visitor(zone,238,[-4.271,floor,25.798],1.63,'shopper')
  visitor(zone,511,[-13.873,floor,-10.174],.183,'chat')
  visitor(zone,674,[44.719,floor,-4.967],2.443,'photos')
  visitor(zone,619,[-13.764,floor,9.117],-.371,'shopper')
  visitor(zone,294,[11.64,floor,-13.414],1.297,'chat')
  visitor(zone,177,[-14.112,floor,4.479],pi,'chat')
  visitor(zone,352,[-14.092,floor,3.116],.04,'chat')
  pedestrian(zone,564,[[-11.544,40.722],[-6.522,34.961],[4.327,34.664],[10.57,39.724],[5.029,44.589],[-6.944,47.624]],.197,.852)
  pedestrian(zone,467,[[-11.771,6.522],[2.864,6.734],[14.608,1.233],[18.261,-7.014],[5.912,-14.615],[-8.552,-13.153],[-12.167,-6.785]],.559,1.053)
  pedestrian(zone,825,[[30.672,-5.87],[43.873,-6.613],[50.043,-8.133],[47.612,-11.318],[36.12,-12.948],[26.132,-10.823]],.973,1.098)
  zone.onWalk=(x,z)=>{if(Math.hypot(x,z+3.5)<7)zone.note?.(-1)}
}
