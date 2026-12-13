import { cos, sin, mix, pi, clamp, type Point, type XZ, Random } from '../../world/math'
import type { Zone } from '../../world/zone'
import { visitor } from '../../world/people'
import { movingCar, parkedCar } from '../../world/vehicles'
import { sign } from '../../world/shopfront'
import { boulder } from './stone'
import { fern } from './wood'

const radius=28.1,center=38.61,low=-.864,high=1.521
export const highwayY=4.861
export const sidewalkY=highwayY+.159
export function roadPoint(s:number,w=0,y=0):Point{
  const a=clamp(s/radius,low,high),extra=s-a*radius
  return [(radius+w)*sin(a)+extra*cos(a),y,center-(radius+w)*cos(a)+extra*sin(a)]
}
export function verge(s:number,w=5.686):XZ{
  const [x,,z]=roadPoint(s,w)
  return [x,z]
}
export function roadSection(x:number,z:number){
  const a=clamp(Math.atan2(x,center-z),low,high),c=cos(a),b=sin(a)
  const s=a*radius+x*c+(z-center)*b
  const w=x*b+(center-z)*c-radius
  return [s,w]
}
const rail='#d5d3c0',steel='#898887'
function guard(zone:Zone,s0:number,s1:number,w:number,masonry:boolean){
  const {b}=zone
  const n=Math.ceil((s1-s0)/(masonry?1.664:2.106)),base=sidewalkY
  for(let j=0;j<=n;j++){
    const s=mix(s0,s1,j/n),u=mix(s0,s1,(j+1)/n)
    const at=(t:number,h:number,d=0)=>roadPoint(mix(s,u,t),w+d,base+h)
    const [x,,z]=at(0,0)
    if(masonry){
      b.at(x,base,z,-s/radius,()=>{
        b.box(0,.491,0,.192,1.068,.196,rail,'rock')
        b.box(0,.077,0,.268,.136,.238,'#c7c6b8','rock')
        b.box(0,1.051,0,.238,.077,.231,'#e9e7da','rock')
        b.cyl(0,1.071,0,.114,.089,rail,'rock',8,.093)
      })
    }else{
      b.cyl(x,base-.133,z,.052,1.121,steel,'steel',8)
      b.cyl(x,base+.914,z,.06,.095,j%2?'#d4be77':'#d5d1b5','edgeLight',8)
    }
    if(j===n)continue
    if(masonry){
      for(const h of [.1,.533,.893])b.beam(at(0,h),at(1,h),.135,h===.893?.107:.085,rail,'rock')
      b.beam(at(0,.296),at(1,.296),.106,.451,'#bebdb3','rock')
      for(const s of [-1,1])for(const t of [.239,.741]){
        const p=at(t,.272,s*.059)
        b.at(...p,-mix(mix(s0,s1,j/n),u,t)/radius,()=>{
          b.box(0,.028,0,.653,.284,.027,'#cecdc1','rock')
          b.box(0,.022,s*.011,.577,.211,.024,'#c5c5b7','rock')
          b.line([[-.24,-.051,s*.026],[-.127,.064,s*.027],[0,-.008,s*.026],[.142,.071,s*.027],[.23,.016,s*.028]],.014,'#e2dfcf','plain',5)
        })
      }
      for(let k=1;k<=3;k++){
        const p=at(k*.25,.512)
        b.turn(...p,[[.092,0],[.101,.036],[.078,.104],[.061,.172],[.089,.237],[.085,.332]],rail,'plain',8)
      }
    }else{
      for(const h of [.317,.65,.852])b.stick(at(0,h),at(1,h),.027,.026,steel,'steel',7)
    }
  }
}

function roadsideMarket(zone:Zone,s:number,w:number,color:string,shop:number){
  const {b,nav}=zone,r=new Random(7319+shop*531)
  const x=roadPoint(s,w,sidewalkY),rot=-clamp(s/radius,low,high)
  b.at(...x,rot,()=>{
    // Folding tables, square metal tent frames, crates and baskets under the red flysheets.
    for(const a of [-1,1]){
      for(const c of [-1,1]){
        b.cyl(1.546*a,0,1.141*c,.024,2.417,steel,'steel',5)
        b.beam([a*1.54,1.911,c*1.141],[a*.518,2.266,c*1.154],.031,.044,steel,'steel')
      }
      b.quad([-1.651,2.249,a*1.222],[1.651,2.249,a*1.222],[.361,3.141,0],[-.361,3.141,0],color,'plaster')
      b.tri([a*1.651,2.249,-1.222],[a*1.651,2.249,1.222],[a*.361,3.141,0],color,'plaster')
      b.box(0,2.121,a*1.222,3.28,.262,.022,color,'plaster')
      b.box(a*1.636,2.134,0,.029,.239,2.456,color,'plaster')
    }
    b.box(0,.421,.988,3.209,.718,.116,shop%2?'#b68346':'#48665a','timber')
    b.box(0,.759,-.591,3.149,.096,.849,'#b2885b','timber')
    for(const a of [-1,1]){
      b.box(a*1.423,.346,-.606,.079,.729,.54,steel,'steel')
      b.box(a*.619,.222,-.821,.971,.387,.654,a>0?'#aa3b2e':'#215578','steel')
    }
    for(let j=-2;j<=2;j++){
      const dx=.574*j
      b.turn(dx,.809,-.581,[[.177,0],[.25,.112],[.238,.154],[.162,.095]],'#b39360','straw',11)
      const tint=r.pick(['#e9b444','#cc642b','#bb8e45','#90513a','#91aa4a'])
      for(let k=0;k<11;k++){
        const d=k%3===1?.053:.159
        b.oval(dx+d*sin(k*2.398),.96+r.range(-.023,.069),-.62+d*cos(k*2.398),.064,.067,.071,tint,'glaze',6,4,.063)
      }
    }
    b.light(0,1.985,-.961,.868)
  })
  const keeper=roadPoint(s+.374,w+.331,sidewalkY+.014)
  visitor(zone,661+shop,keeper,rot+pi,'host',false)
  nav.wall(x[0],x[2],3.326,2.428,rot)
}

function monument(zone:Zone,s:number,w:number){
  const {b,nav}=zone
  const p=roadPoint(s,w,sidewalkY)
  const rot=.217
  b.at(...p,rot,()=>{
    b.box(0,.401,0,2.652,.894,1.347,'#77756b','blackCliff')
    b.box(0,.876,0,2.727,.167,1.436,'#64645e','oxide')
    // The left shoulder of the stone sweeps out above the vertical inscription.
    const profile=[[-.738,.951],[.864,.951],[.768,2.064],[.584,2.954],[.416,3.508],[.192,3.687],[-.687,3.782],[-1.462,3.809],[-1.631,3.66],[-1.352,3.327],[-1.023,2.783],[-.819,2.266]]
    const at=(i:number,t:number):Point=>[profile[i%profile.length][0],profile[i%profile.length][1],.339-t*.84]
    for(let j=0;j<profile.length;j++){
      const a=at(j,0),d=at(j+1,0)
      b.tri(a,d,[-.163,2.051,.346],'#817c6c','oxide')
      b.tri(at(j,1),at(j+1,1),[-.163,2.148,-.476],'#6b6859','oxide')
      b.quad(a,d,at(j+1,1),at(j,1),'#635f4e','blackCliff')
    }
    sign(zone,'南恩瀑布',-.048,2.322,.361,.889,2.786,{ink:'#d44739',face:'brush',vertical:true,transparent:true})
    for(let j=0;j<6;j++){
      const q=b.point(-1.159+.386*j,.014,.876)
      zone.grove.shrub(q.x,q.z,.412,j%3?'#607633':'#7f9344',undefined,q.y)
    }
    b.light(0,2.063,1.053,1.112)
  })
  nav.wall(p[0],p[2],2.728,1.593,rot)
}

export function nanenRoad(zone:Zone){
  const {b,nav}=zone
  const y=highwayY,deck=sidewalkY
  for(let j=-109;j<159;j++){
    const strip=(u:number,v:number,h:number,c:string,m:string)=>{
      b.quad(roadPoint(j,u,h),roadPoint(j+1,u,h),roadPoint(j+1,v,h),roadPoint(j,v,h),c,m,[0,0,.333,0,.333,(v-u)/3,0,(v-u)/3])
    }
    strip(-4.107,4.107,y,'#5b6063','gravel')
    for(const side of [-1,1]){
      strip(side*3.796,side*3.901,y+.009,'#e9e1c7','plain')
      strip(4.061*side,6.995*side,deck,'#a99f8b','flagstone')
      b.beam(roadPoint(j,4.143*side,y+.041),roadPoint(j+1,4.143*side,y+.041),.146,.203,'#b4afa5','oxide')
      b.beam(roadPoint(j,6.91*side,y-.191),roadPoint(j+1,6.91*side,y-.191),.176,.681,'#938d82','oxide')
      b.quad(roadPoint(j,7*side,y-.431),roadPoint(j+1,7*side,y-.431),roadPoint(j+1,7*side,y-1.161),roadPoint(j,7*side,y-1.161),'#776d5a','oxide')
      if(side>0&&j>=-28&&j<61){
        nav.slab(roadPoint(j,4.062,deck),roadPoint(j+1,4.062,deck),roadPoint(j+1,6.998,deck),roadPoint(j,6.998,deck))
      }
    }
    if((j%8===0||j%8===1||j%8===-7)&&Math.abs(j)<41)strip(.061,4.019,y+.003,'#a16c64','gravel')
    strip(-.057,.057,y+.013,'#e7b94d','plain')
    b.quad(roadPoint(j,-7,y-1.159),roadPoint(j+1,-7,y-1.159),roadPoint(j+1,7,y-1.159),roadPoint(j,7,y-1.159),'#514c42','oxide')
    if((j>9&&j<42)||(j<-9&&j> -27)){
      strip(6.962,10.594,deck,'#9d8f77','gravel')
      b.beam(roadPoint(j,10.546,y-.319),roadPoint(j+1,10.546,y-.319),.241,.926,'#675c4e','oxide')
    }
  }
  for(let j=-79;j<109;j++){
    const ground=(s:number)=>Math.min(y-1.012,zone.h(...verge(s,-7.013))-.126)
    if(Math.abs(j)<7)continue
    const v=roadPoint(j,-6.996,y-.894),u=roadPoint(j+1,-6.996,y-.894)
    const q=roadPoint(j,-7.018,ground(j)),p=roadPoint(j+1,-7.018,ground(j+1))
    b.quad(v,u,p,q,'#625e54','oxide')
    if(j%3===0)b.box(q[0],(v[1]+q[1])/2,q[2],.287,Math.max(.21,v[1]-q[1]),.287,'#837c69','rock')
  }
  for(const k of [-1,1]){
    guard(zone,-9.187,9.142,k*6.836,true)
    guard(zone,-76,-9.187,k*6.836,false)
    if(k===1){
      guard(zone,9.142,10.842,k*6.836,false)
      guard(zone,30.621,33.122,k*6.836,false)
      guard(zone,37.321,89,k*6.836,false)
    }else guard(zone,9.142,89,k*6.836,false)
    const p=roadPoint(7.913*k,0,0)
    b.at(p[0],0,p[2],-7.913*k/radius,()=>{
      b.box(0,1.618,0,1.562,5.316,13.182,'#807d6e','oxide')
      b.box(0,3.559,0,2.566,.616,13.619,'#908d7b','rock')
      for(const u of [-1,1])b.box(0,1.918,u*6.566,1.716,4.298,.466,'#777466','oxide')
    })
  }
  const path=(side:number):XZ[]=>Array.from({length:36},(_,i)=>verge(-99+i*7.1,side))
  for(let i=0;i<4;i++){
    const route=i%2?path(-1.986):path(1.992).reverse()
    movingCar(zone,route,[.12,.41,.52,.881][i],{
      kind:i===0?'suv':i===1?'van':'sedan',speed:i%2?5.146:4.778,y,color:['#dad9d2','#dfdfd2','#343c44','#afbdc4'][i]
    })
  }
  for(const [i,s] of [-48.2,-40.9,-32.32,46.611,53.41,59.552,66.329].entries()){
    const [x,z]=verge(s,-5.473)
    parkedCar(zone,x,z,-clamp(s/radius,low,high)+pi/2,{kind:i%3?'sedan':'suv',color:['#e9e4db','#b4c6cb','#3d4246','#f2eee6'][i%4],block:false,y:deck})
  }
  for(const [i,s] of [-23.26,-20.21,-16.99,12.679,19.229,22.255,25.22,28.167].entries()){
    roadsideMarket(zone,s,8.596,i===4?'#3161a7':i===2?'#bd573a':'#c63532',i)
  }
  monument(zone,34.718,8.532)
  for(let j=0;j<13;j++){
    const [x,y,z]=roadPoint(9.65+j*2.613,10.921,deck)
    fern(zone,x,y-.133,z,.741,6)
    boulder(b,x,y-.328,z,.681,.714,.787,j%2?'#6e6253':'#817564','greenStone',.034,j)
  }
  for(const [k,s,w,yaw] of [[184,-13.131,6.253,2.587],[19,-8.481,6.261,2.914],[64,4.256,6.371,3.021],[101,5.206,6.063,-1.643],[103,21.61,6.215,2.792],[50,25.817,6.039,3.051],[456,46.841,6.291,.891]]){
    visitor(zone,k,roadPoint(s,w,deck+.013),yaw,k%3===1?'photos':'chat')
  }
}
