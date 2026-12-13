import { cos, mix, pi, shade, sin, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { deck, signs } from '../heritage/technique'
import type { Builder } from '../../world/mesh'
import { azure, court, cream, dark, gray, ink, red, ring, roof, stone } from './craft'
import { windows } from './residence'

export const gardenX=-21.13,gardenZ=-28.374
const a=3.913,cut=1.644
const width=(z:number)=>Math.min(a,a+cut-Math.abs(z-gardenZ))
export const inPond=(x:number,z:number)=>Math.abs(z-gardenZ)<a&&Math.abs(x-gardenX)<width(z)
const water=court-.392

function roofOfPavilion(b:Builder){
  const roof=(u:number,t:number):Point=>[u*1.061*(1-t),2.673+.98*(.36*t+.64*t*t)+.224*u**4*(1-t)**2,1.838*(1-t)]
  const down=([x,y,z]:Point):Point=>[x,y-.104,z]
  for(let i=0;i<6;i++)b.at(0,0,0,i*pi/3,()=>{
    for(let j=0;j<11;j++){
      const u=j*2/11-1,v=(j+1)*2/11-1
      for(let l=0;l<5;l++){
        const a=roof(u,l/5),c=roof(v,l/5),q=roof(v,(l+1)/5),k=roof(u,(l+1)/5)
        b.quad(a,c,q,k,'#79746b','tileRoof',[a,c,q,k].flatMap(([x,,z])=>[x/3.6,z/3.6]))
        b.quad(down(a),down(c),down(q),down(k),dark,'timber')
        b.stick(a,k,.043*(1-.13*l),.043*(1-.13*(l+1)),'#78776e','xiuStone',7,false)
        if(j===0)b.beam(a,k,.113,.147,'#675f51','xiuStone')
        if(!l){
          b.beam(down(a),down(c),.133,.168,'#514034','timber')
          b.stick(a,roof(u,-.033),.043,.059,'#777266','xiuStone',9)
          b.beam(down(a),down(k),.072,.073,dark,'timber')
        }
      }
    }
    b.stick(roof(-1,0),roof(-1,-.073),.087,.043,'#544d43','xiuStone',8)
    b.beam([-.63,2.409,1.076],[-1.052,2.756,1.824],.094,.107,'#674636','timber')
  })
  b.turn(0,3.537,0,[[.203,0],[.21,.126],[.143,.193],[.144,.327],[.085,.391],[.102,.483],[.062,.586],[.003,.717]],'#6e665e','xiuStone',10)
}

/** 八角池内置小亭，短石板过水；外围八面短栏由灰石望柱分段。 */
function pool(zone:Zone){
  const {b,nav}=zone
  zone.channel={upstream:gardenZ-a,downstream:gardenZ+a,level:()=>water,center:()=>gardenX,halfWidth:z=>width(z)+.047}
  let tinted=false
  zone.animate.push(()=>{
    if(tinted||!zone.lake)return
    const {lightWater,deepWater,reflectance,opacity}=zone.lake.mesh.material.uniforms
    lightWater.value.set('#7e782e');deepWater.value.set('#3d451d');reflectance.value=.371;opacity.value=.791
    tinted=true
  })
  const bounds:XZ[]=[[-cut,a],[cut,a],[a,cut],[a,-cut],[cut,-a],[-cut,-a],[-a,-cut],[-a,cut]]
  const path=(x:number,z:number):Point=>[gardenX+x,court,gardenZ+z]
  const lower=([x,y,z]:Point):Point=>[x,y-1.127,z]
  const post=(x:number,z:number)=>{
    b.box(x,court+.413,z,.233,.826,.221,gray,'longxiAshlar')
    b.box(x,court+.774,z,.337,.09,.331,stone,'longxiAshlar')
    b.box(x,court+.841,z,.237,.064,.242,'#afa793','xiuStone')
    b.box(x,court+.894,z,.191,.052,.214,'#b4ad9f','xiuStone')
    nav.disk(x,z,.264)
  }
  const border=(u:Point,v:Point)=>{
    const l=Math.hypot(u[0]-v[0],u[2]-v[2]),n=Math.ceil(l/.146)
    nav.rail([u[0],u[2]],[v[0],v[2]],.214)
    const at=(t:number,h:number):Point=>[mix(u[0],v[0],t),court+h,mix(u[2],v[2],t)]
    for(const h of [.148,.643])b.beam(at(0,h),at(1,h),.028,.029,ink,'steel')
    for(let i=0;i<n;i++)b.stick(at(i/n,.039),at(i/n,.687),.011,.011,'#6f5440','steel',5)
  }
  for(let i=0;i<8;i++){
    const p=path(...bounds[i]),q=path(...bounds[(i+1)%8])
    b.quad(p,q,lower(q),lower(p),'#a5957c','flagstone')
    b.beam(p,q,.232,.153,'#bcb09b','xiuStone')
    post(p[0],p[2])
    if(i%2===1){
      const x=Math.sign(p[0]-gardenX)*a,z=Math.sign(p[2]-gardenZ)*a
      b.tri(p,q,path(x,z),'#cbbca0','flagstone')
    }
    if(i%4===0){
      const s=i===0?1:-1,r=path(-s*.657,s*a),t=path(s*.657,s*a)
      post(r[0],r[2]);post(t[0],t[2])
      border(p,r);border(t,q)
    }else border(p,q)
  }
  const tubeX=gardenX-1.131
  ring(b,tubeX,court+.381,gardenZ+a+.154,.243,.063,'#dd4522')
  for(const s of signs){
    b.box(tubeX+s*.241,court+.381,gardenZ+a+.157,.122,.068,.128,'#f0e1c3')
    b.box(tubeX,court+.381+s*.237,gardenZ+a+.157,.073,.127,.121,'#f0e1c3')
    deck(zone,gardenX+s*6.831,gardenZ,5.867,7.808,court,1.073,'#c6b89d')
  }
  deck(zone,gardenX,gardenZ+7.214,19.563,6.621,court,.931,'#c4bca6')
  deck(zone,gardenX,gardenZ-6.414,19.563,5.019,court,1.044,'#c6b99f')
  deck(zone,gardenX,gardenZ,1.042,8.212,court+.067,.165,'#b7a891','xiuStone')
  b.cyl(gardenX,water-.834,gardenZ,1.417,1.373,'#98876d','flagstone',6)
  nav.platform(gardenX,gardenZ,court+.148,2.464,2.346)
  b.at(gardenX,court+.148,gardenZ,0,()=>{
    for(let j=0;j<6;j++){
      const theta=j*pi/3
      const x=1.243*cos(theta),z=1.243*sin(theta)
      b.cyl(x,0,z,.079,2.483,red,'timber',11)
      b.cyl(x,0,z,.117,.117,'#93836e','xiuStone',12)
      nav.disk(gardenX+x,gardenZ+z,.231)
      b.at(0,0,0,theta,()=>{
        b.box(0,2.299,1.074,1.337,.189,.113,dark,'timber')
        b.box(0,2.448,1.092,1.484,.099,.18,ink,'timber')
        if(j%3===0)return
        b.box(0,.689,1.175,1.275,.084,.108,red,'timber')
        b.box(0,.162,1.071,1.217,.08,.112,red,'timber')
        for(let i=-3;i<=3;i++)b.stick([i*.151,.168,1.073],[i*.151,.67,1.173],.032,.029,azure,'timber',7)
      })
    }
    b.cyl(0,2.563,0,1.229,.195,'#523427','timber',6)
    roofOfPavilion(b)
    b.cyl(0,0,0,.167,.716,'#836f59','longxiAshlar',8,.131)
    b.cyl(0,.712,0,.424,.073,'#887b6b','xiuStone',24)
    nav.disk(gardenX,gardenZ,.624)
    b.light(0,2.244,0,.832)
    b.light(0,1.262,2.811,.598)
  })
}

export function garden(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  pool(zone)
  b.light(-12.12,court+1.432,-31.602,.689)
  // 南厢房下的过道接入侧园，沿池岸能够绕亭一周。
  deck(zone,-11.006,-31.591,7.193,2.681,court,.991,'#b3a78e')
  for(const s of signs){
    b.box(-11.967,court+1.38,-31.59+s*1.29,2.943,2.77,.214,cream,'plaster')
    nav.wall(-11.967,-31.59+s*1.29,2.924,.22)
  }
  b.at(-11.835,court,-31.59,pi*.5,()=>roof(b,3.247,4.341,2.899,.69))
  for(const [x,z,yaw,w] of [[gardenX,gardenZ-9.627,0,18.332],[gardenX,gardenZ+9.29,pi,14.252],[-30.992,gardenZ,pi*.5,16.07]]){
    b.at(x,court,z,yaw,()=>{
      b.box(0,1.672,0,w,3.344,4.116,cream,'plaster')
      b.box(0,.471,2.147,w,.957,.208,'#92836b','flagstone')
      const n=Math.floor(w/3)
      for(let j=0;j<n;j++){
        const xx=w*((j+.5)/n-.5)
        windows(b,xx,1.713,2.148,2.371,1.507,5,j%3===1)
        b.cyl(xx-w/(2*n),0,2.427,.09,3.271,red,'timber',11)
      }
      b.box(0,3.073,2.428,w,.173,.174,dark,'timber')
      roof(b,w+.842,5.791,3.292,1.176)
      b.light(0,2.339,2.637,.884)
    })
    nav.wall(x,z,w,4.987,yaw)
  }
  for(const s of signs){
    const x=gardenX+s*5.943
    for(let j=0;j<11;j++){
      const z=gardenZ+(j-5)*.946
      if(s===1&&z< -30)continue
      v.shrub(x,z,r.range(.737,1.343),'#4e7030',j%3?'#d76a90':undefined,court)
    }
    v.tree(x,gardenZ+3.577,s<0?8.189:7.113,'broad',{base:court,hue:s<0?'#47642c':'#466a30'})
    v.tree(x,gardenZ-5.84,6.743,'bamboo',{base:court,hue:'#67964d'})
    b.light(x+1.084,court+.476,gardenZ+4.471,.816)
    b.light(x,court+1.312,gardenZ-3.72,.711)
  }
  for(let i=0;i<9;i++){
    const x=gardenX-4.839+.478*i
    v.shrub(x,gardenZ-5.904,r.range(.73,1.025),shade('#527438',1.051+.12*sin(i)),i%2?'#cb4778':undefined,court)
  }
}
