import { Group } from 'three'
import { fire, veil } from '../render/effects'
import { lantern, roof } from './architecture'
import { cos, dist, mix, pi, polar, shade, sin, type Paint, type Point, type XZ } from './math'
import { Builder } from './mesh'
import { ceramic } from './outdoors'
import type { Zone } from './zone'

export type Stand='blue'|'glaze'|'rice'|'fruit'|'mushrooms'|'weave'|'soup'|'tea'
const dark='#583821',wood='#9c6034'
export const people=['artisan','vendor','traveler']
export function local(zone:Zone,name:'artisan'|'vendor'|'traveler',x:number,z:number,yaw:number,y=zone.h(x,z),size=1){
  const mesh=zone.prop(name,[x,y,z],yaw,size),k=(x+z)*.6
  zone.nav.disk(x,z,.41)
  zone.grove.shadow(x,y,z,.99,.74)
  zone.animate.push(t=>{
    mesh.rotation.y=yaw+.18*sin(.63*t+k)+.036*sin(1.63*t-k)
    mesh.rotation.x=.019*cos(t*.73-k)
    mesh.scale.y=size*(1+.0027*cos(t*2+k))
  })
  return mesh
}
export function frontGate(zone:Zone,x:number,z:number,y:number,title:string,angle=0,color='#973425',tile='#344047'){
  const g=zone.b
  const width=7.2
  g.at(x,y,z,angle,()=>{
    for(const s of [-1,1])for(const inner of [0,1]){
      const xx=(inner?3.51:6.96)*s,top=inner?6.33:4.99
      g.cyl(xx,0,0,.249,top,color,'wood',12)
      const pos=g.point(xx,0,0)
      zone.nav.disk(pos.x,pos.z,.62)
      g.cyl(xx,0,0,.473,.431,'#96876d','rock',10)
      g.cyl(xx,.41,0,.327,.41,'#ac9b7e','rock',10)
      for(let i=0;i<4;i++){
        g.box(xx,top-i*.227,0,1.592-i*.357,.17,.55,i===2?'#a27434':'#1a635c','wood')
      }
      lantern(g,xx*.91,top-.18,.72,.325)
    }
    for(const s of [-1,1]){
      g.box(5.1*s,4.37,0,4.1,.509,.44,color,'wood')
      roofSegment(5.36*s,4.4,5.013,1.13)
      g.beam([s*3.58,3.27,0],[s*4.82,4.46,0],.23,.271,'#763325','wood')
      g.beam([s*3.45,4.31,0],[s*2.01,5.72,0],.226,.279,'#77332c','wood')
    }
    function roofSegment(x:number,w:number,base:number,h:number){g.at(x,0,0,0,()=>roof(g,w,3.18,base,h,tile))}
    g.box(0,5.74,0,width+1.07,1.12,.454,color,'wood')
    g.box(0,5.29,0,width+1.29,.158,.517,'#d28137','wood')
    g.box(0,6.14,0,width+1.46,.177,.49,'#195853','wood')
    roof(g,width+1.91,4.68,6.43,1.54,tile)
    for(const s of [-1,1]){
      const p=g.point(0,5.808,.421*s)
      zone.label(title,[p.x,p.y,p.z],Math.min(title.length*.91+1.47,6.19),1.117,angle+(s===-1?pi:0),'#f9d284','#193836')
    }
  })
}
export function catenary(zone:Zone,a:Point,b:Point,tint:'lanterns'|'bulbs'|'pennants',n=7,drop=.7){
  const g=zone.b
  const at=(f:number):Point=>[mix(a[0],b[0],f),mix(a[1],b[1],f)-4*f*(1-f)*drop,mix(a[2],b[2],f)]
  g.line(Array.from({length:2*n+1},(_,i)=>at(i/(2*n))),.015,'#493d34','plain',5)
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,[x,y,z]=at(t)
    if(tint==='lanterns')lantern(g,x,y,z,.193)
    else if(tint==='bulbs'){
      g.cyl(x,y-.124,z,.023,.139,dark,'plain',5)
      g.oval(x,y-.166,z,.071,.106,.071,'#ffe39c','lit#ffce78',7,5)
      if(j%3===0)g.light(x,y-.166,z,1.12)
    }else g.tri(at(t-.41/n),at(t+.41/n),[x,y-.62,z+.12],['#ce4325','#2e7064','#efad35','#38678a','#d66f4e'][j%5])
  }
}
export function blueWare(g:Builder,x:number,y:number,z:number,r:number,shape=0,glaze?:Paint){
  const profile:XZ[]=shape===1?
    [[.05,.01],[.314,.01],[.33,.11],[.585,.23],[.924,.61],[1,.84],[.992,.94],[.94,.978],[.872,.71],[.53,.32],[.2,.21],[.004,.19]]:
    shape===2?[[.01,0],[.64,.03],[.75,.14],[.871,.52],[.94,.86],[.94,1.03],[.861,1.08],[.828,.95],[.73,.49],[.53,.19],[.007,.14]]:
    [[.001,0],[.547,0],[.59,.109],[.517,.202],[.662,.38],[.937,.721],[1,1.067],[.93,1.268],[.694,1.52],[.336,1.765],[.315,2.085],[.447,2.325],[.492,2.391],[.457,2.46],[.391,2.41],[.307,2.233],[.24,2.082],[.037,1.8]]
  g.at(x,y,z,0,()=>{
    g.turn(0,0,0,profile,glaze??'#ffffff',glaze?'glaze':'porcelain',r>.39?32:17)
    const k=shape===1?.965:shape===2?.94:.486
    const h=shape===1?.93:shape===2?1.028:2.395
    g.cyl(0,h,0,k,.024,glaze?shade(glaze,1.47):'#3363a2','plain',18)
    g.cyl(0,h+.019,0,k*.922,.007,glaze?shade(glaze,.342):shape===0?'#303c45':'#e9e2da','plain',18)
  },r)
}
export function copperPot(g:Builder,x:number,y:number,z:number,r:number){
  g.at(x,y,z,0,()=>{
    g.turn(0,0,0,[[.61,0],[.79,.08],[.73,.31],[.82,.42],[1,.68],[.91,.99],[1,1.091],[.93,1.125],[.69,.83],[.01,.77]],'#b26d3b','glaze',26)
    g.cyl(0,.93,0,.894,.068,'#a9511b','plain',22)
    g.cyl(0,.958,0,.182,1.021,'#b56735','glaze',16,.24)
    g.cyl(0,1.978,0,.195,.013,'#402418')
    for(const s of [-1,1])g.line([[s*.94,.92,0],[s*1.27,1.08,0],[s*1.34,.88,0],[s*.92,.69,0]],.061,'#84502e')
    for(let i=0;i<17;i++){
      const [px,pz]=polar(0,0,.317+(i%3)*.211,i*2.4)
      g.oval(px,.992,pz,.151,.128,.116,['#efe0af','#7b9c39','#c84026','#e6ae61'][i%4],'plain',6,4)
    }
  },r)
}
function bowl(b:Builder,x:number,y:number,z:number){
  ceramic(b,x,y,z,.168,.138,'#e1ebe5','bowl')
  b.cyl(x,y+.116,z,.143,.008,'#b6732c')
  for(let i=0;i<10;i++)b.oval(x+.083*cos(i*2),y+.13,z+.087*sin(i*2),.038,.026,.037,['#e5d8b9','#dc4437','#50852d'][i%3],'plain',6,4)
  for(const s of [-1,1])b.stick([x,y+.142,z+s*.013],[x+.23,y+.289,z+s*.023],.006,.009,'#6b3522','plain',6)
}

export function marketStand(zone:Zone,x:number,z:number,angle:number,kind:Stand,title:string,merchant=true,y=zone.h(x,z)){
  const {b,rng:r}=zone
  const cover=({blue:'#194c7b',glaze:'#af5a32',rice:'#9c2f22',fruit:'#ca772c',mushrooms:'#6e7939',weave:'#993832',soup:'#c14a2c',tea:'#215d59'})[kind]
  const glazes=['#339575','#256d81','#dda132','#773b27','#638468','#a34424','#69b69f']
  b.at(x,y,z,angle,()=>{
    for(const s of [-1,1])for(const q of [-1,1]){
      b.cyl(s*1.69,0,q*.86,.071,2.71,dark,'wood',8)
      b.box(s*1.61,.421,.554+q*.447,.117,.97,.128,wood,'wood')
    }
    b.box(0,.851,.571,3.61,.128,.995,wood,'wood')
    b.box(0,.438,.97,3.432,.719,.106,cover,'wood')
    b.box(0,.122,.99,3.57,.142,.117,dark,'wood')
    for(const s of [-1,1]){
      b.box(0,2.551,s*.975,3.93,.149,.13,dark,'wood')
      b.beam([s*1.84,2.58,-1.26],[s*1.84,2.58,1.31],.151,.137,dark,'wood')
      lantern(b,s*1.538,2.625,1.223,.171)
    }
    for(let j=0;j<14;j++){
      const left=(j/14-.5)*4.1,right=left+.295,col=j%2?cover:'#fff1ce'
      for(const s of [-1,1])b.quad([left,3.31,0],[right,3.31,0],[right,2.57,1.39*s],[left,2.57,1.39*s],col)
      b.quad([left,2.573,1.39],[right,2.573,1.39],[right,2.324,1.39],[left,2.324,1.39],col)
    }
    const p=b.point(0,2.408,1.49)
    zone.label(title,[p.x,p.y,p.z],Math.min(2.67,.452*title.length+.492),.577,angle,'#ffefd9',cover)
    b.light(0,1.961,1.25,1.453)
    if(kind==='blue'||kind==='glaze'){
      b.box(0,.99,-.861,3.461,.092,.454,wood,'wood')
      b.box(0,1.71,-.861,3.461,.092,.454,wood,'wood')
      for(let j=0;j<7;j++)for(let k=0;k<3;k++){
        const zz=k===0?.654:-.844,yy=k===0?.929:k===1?1.04:1.763
        const size=r.range(.131,.215)
        blueWare(b,(j-3)*.47,yy,zz,size,(j+k)%3,kind==='glaze'?r.pick(glazes):undefined)
      }
    }else if(kind==='rice'||kind==='soup'||kind==='tea'){
      if(kind==='tea'){
        for(let j=-2;j<=2;j++){
          blueWare(b,j*.51,.931,.356,.17,0)
          blueWare(b,j*.5,.931,.834,.124,2)
        }
      }else{
        copperPot(b,-.92,.92,.53,.37)
        for(let j=0;j<=2;j++)for(let k=0;k<2;k++)bowl(b,.14+j*.553,.929,.326+k*.47)
      }
      for(let j=0;j<9;j++)b.stick([-1.47+j*.04,1.042,-.1],[-1.42+j*.05,2.38,-.09],.014,.014,'#d6a966','bark',5)
      b.cyl(-1.33,.93,.192,.122,.199,'#d2b073')
    }else if(kind==='weave'){
      for(let j=0;j<5;j++){
        const xx=(j-2)*.632
        b.box(xx,1.554,-.818,.589,1.553,.136,'#ffffff','brocade')
        b.box(xx,.965,.611,.554,.116,.762,'#ffffff','brocade')
        b.box(xx,.724,1.115,.555,.611,.072,'#ffffff','brocade')
      }
      b.cyl(-1.091,1.018,.56,.477,.344,'#cba86c','straw',19,.037)
    }else{
      for(let j=0;j<4;j++){
        const cx=(j-1.5)*.829
        b.turn(cx,.934,.59,[[.019,0],[.313,.009],[.395,.137],[.403,.16],[.374,.169],[.36,.125],[.021,.114]],'#be8a4f','straw',19)
        for(let i=0;i<13;i++){
          const [u,w]=polar(cx,.59,.081+.188*(i/13),i*2.4)
          const high=1.061+r.range(-.018,.031)
          if(kind==='mushrooms'){
            const s=r.range(.062,.094)
            b.cyl(u,high,w,s*.41,s*2.05,'#f1d4a0','plain',6)
            b.oval(u,high+s*1.851,w,s,s*.69,s,['#773c20','#75914b','#cfaf7a','#a97d50'][j],'plain',8,4)
          }else{
            const color=['#ffc560','#79a03c','#f3892a','#e6b333'][j]
            b.oval(u,high+.034,w,.092,.104,.086,shade(color,r.range(.87,1.1)),'glaze',7,4)
          }
        }
      }
    }
  })
  if(merchant)local(zone,kind==='blue'||kind==='glaze'?'artisan':'vendor',x-.27*sin(angle),z-.27*cos(angle),angle,y)
  zone.nav.wall(x,z,3.65,2.236,angle)
  zone.grove.shadow(x,y,z,4.31,3.51)
}

export function kiln(zone:Zone,x:number,z:number,angle:number,y=zone.h(x,z),scale=1){
  const b=zone.b
  const brick='#9c5838'
  b.at(x,y,z,angle,()=>{
    b.box(0,.816,-.23,5.416,1.741,5.82,brick,'brick')
    b.oval(0,1.371,-.231,2.736,2.249,3.213,brick,'brick',25,13)
    b.cyl(.124,1.71,-1.722,.964,7.971,brick,'brick',23,.52)
    for(const h of [4.2,6.1,8.3,9.47])b.cyl(.124,h,-1.722,1.102-.053*h,.171,dark,'brick',24)
    b.box(0,1.1,2.717,3.6,2.28,1.118,brick,'brick')
    b.box(0,.72,3.302,2.26,1.51,.119,'#351c17')
    b.oval(0,1.428,3.329,1.124,1.127,.072,'#321c17','plain',24,13)
    for(let k=0;k<21;k++){
      const p=(j:number):Point=>[1.275*cos(j*pi/21),1.412+1.272*sin(j*pi/21),3.48]
      b.beam(p(k),p(k+1),.438,.311,k%2?brick:'#bb805a','brick')
    }
    for(let j=0;j<12;j++){
      const xx=(j-5.5)*.13
      b.oval(xx,.112,3.519,.146,.121,.149,'#ffa349','lit#ff6d17',8,5)
      b.stick([xx,.114,3.21],[xx+.08,.123+.079*cos(2*j),3.696],.055,.071,'#512621','bark',7)
    }
    const flame=b.point(0,-.061,3.59),smoke=b.point(.12,12.18,-1.72)
    fire(zone,[flame.x,flame.y,flame.z],2.43*scale,2.48*scale,angle)
    veil(zone,[smoke.x,smoke.y,smoke.z],[3.1*scale,6.8*scale],angle,'#b9b8b3',.48,true)
    b.light(0,.64,3.76,2.18)
    for(let k=0;k<10;k++)b.stick([2.79+k%3*.196,.137+Math.floor(k/3)*.22,2.1],[2.79+k%3*.213,.137+Math.floor(k/3)*.215,3.76],.114,.116,'#795136','bark',9)
  },scale)
  zone.nav.wall(x,z,5.939*scale,7.411*scale,angle)
}

export function pottersWheel(zone:Zone,x:number,z:number,y:number,angle:number){
  const b=zone.b
  b.cyl(x,y,z,.49,.636,dark,'wood',17,.364)
  b.cyl(x,y+.64,z,.553,.113,wood,'cedar',28)
  const rotor=new Group(),g=new Builder()
  blueWare(g,0,.015,0,.336,0,'#c7794a')
  g.cyl(0,0,0,.38,.027,'#c38c62','plain',24)
  g.finish(rotor,zone.sky.get)
  rotor.position.set(x,y+.752,z);zone.group.add(rotor)
  zone.animate.push(t=>{rotor.rotation.y=1.76*t;rotor.scale.y=.8+.13*sin(1.1*t);rotor.scale.x=1+.071*cos(t*.94)})
  local(zone,'artisan',x-.53*sin(angle),z-.53*cos(angle),angle,y)
  zone.nav.disk(x,z,.794)
}
export function archPath(zone:Zone,a:XZ,b:XZ,h:number,step=5){
  const len=dist(a,b),n=Math.floor(len/step)
  for(let i=0;i<=n;i++){
    const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n)
    zone.b.cyl(x,zone.h(x,z),z,.083,h,dark,'wood',9)
    lantern(zone.b,x,zone.h(x,z)+h,z,.246)
  }
}
