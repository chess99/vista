import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { hedge, rim } from './kit'

const ivory='#f6ebd2'
const rose='#e76760'
const steel='#8b969b'
const azur='#347aa6'
const mango='#eda243'

function fence(zone:Zone,cx:number,cz:number,w:number,d:number,y:number){
  const b=zone.b
  for(let j=0;j<4;j++){
    const angle=j*pi/2,len=j%2?d:w,depth=j%2?w:d
    b.at(cx,y,cz,angle,()=>{
      const n=Math.ceil(len/.35)
      for(let i=0;i<=n;i++){
        const x=(i/n-.5)*len
        b.box(x,.542,depth*.5,.032,.947,.034,steel,'steel')
      }
      for(const h of [.134,.929])b.box(0,h,depth*.5,len+.119,.043,.063,'#b1b7b6','steel')
    })
  }
}

function arcade(zone:Zone,cx:number,cz:number,width:number,depth:number,short=false){
  const {b,nav}=zone
  const floor=.966,roof=short?4.51:5.47
  b.at(cx,0,cz,0,()=>{
    b.box(0,.735,0,width,.43,depth,'#a75541','masonry')
    b.box(0,floor,0,width+.144,.142,depth+.144,'#94a0ab','steel')
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const z=(j/4-.5)*(depth-.291)
        b.cyl(s*(width*.5-.15),floor,z,.12,roof-floor,'#226687','steel',9)
        b.cyl(s*(width*.5-.15),floor,z,.147,.66,'#dbb262','plain',9)
      }
      b.box(0,roof-.476,s*depth*.5,width+.137,.74,.176,'#c96343','steel')
      b.box(s*width*.5,roof-.476,0,.171,.74,depth+.137,'#c85b3f','steel')
      for(let j=0;j<21;j++){
        const x=(j/20-.5)*width,z=(j/20-.5)*depth
        b.box(x,roof-.435,s*(depth*.5+.108),.196,.361,.061,j%2?'#e8ba6e':'#e69c73','edgeLight',.7071)
        b.box(s*(width*.5+.108),roof-.435,z,.061,.384,.227,j%2?'#e8ba6e':'#e69c73','edgeLight')
      }
      b.box(0,roof+.043,s*(depth*.5+.167),width+.36,.188,.22,azur,'steel')
      b.box(s*(width*.5+.167),roof+.043,0,.22,.172,depth+.33,azur,'steel')
      b.box(0,roof-.106,s*(depth*.5+.149),width+.37,.064,.051,ivory,'edgeLight')
    }
    for(let j=-2;j<=2;j++){
      const z=j*depth*.169
      b.box(0,roof-.21,z,width,.216,.116,'#35779a','steel')
      for(const s of [-1,1]){
        b.box(s*width*.234,roof-.334,z,width*.091,.052,.064,ivory,'ceilingLamp')
      }
    }
    b.box(0,roof,0,width+.184,.274,depth+.183,short?'#3978b2':'#4475b3','metalRoof')
    // Small rounded cars in the low rectangular play hall.
    const car=(x:number,z:number,angle:number,col:string)=>b.at(x,floor+.142,z,angle,()=>{
      b.oval(0,.115,0,.823,.169,1.032,'#3d4857','plain',12,5)
      b.oval(0,.298,0,.757,.214,.989,col,'plain',12,5)
      b.oval(0,.507,.406,.687,.223,.576,col,'plain',11,5)
      b.box(0,.516,-.391,.93,.151,.464,'#524d4b')
      b.box(0,.764,-.63,1,.566,.17,'#383c4c')
      b.cyl(0,.453,.129,.057,.389,'#303543','steel',6)
      b.cyl(0,.841,.129,.16,.063,'#3b3b43','plain',10)
      for(const s of [-1,1])b.oval(s*.311,.506,.915,.111,.071,.039,ivory,'edgeLight',8,4)
      if(!short)b.cyl(0,.542,-.71,.019,roof-floor-.91,'#6a767a','steel',5)
    })
    for(let i=0;i<(short?4:8);i++){
      const x=(i%3-1)*3.13+sin(i*.72),z=(Math.floor(i/3)-1)*depth*.246+.347*cos(i)
      car(x,z,i*.748,[mango,rose,'#5ab9a7',azur][i%4])
    }
    b.light(0,1.682,0,1.541)
  })
  fence(zone,cx,cz,width,depth,floor)
  nav.wall(cx,cz,width+.174,depth+.224)
}

function carousel(zone:Zone){
  const {b,nav}=zone
  const cx=5.32,cz=30.12,r=5.271
  b.at(cx,.643,cz,0,()=>{
    b.cyl(0,-.143,0,r+.316,.284,'#ac6352','masonry',36)
    b.cyl(0,.127,0,r+.227,.086,'#ebb86a','steel',36)
    b.cyl(0,.221,0,r,.127,ivory,'flagstone',36)
    b.cyl(0,.343,0,.917,3.513,'#61a8a3','plain',24)
    for(let i=0;i<16;i++){
      const a=i*tau/16,u=(i+1)*tau/16
      const color=i%2?'#ee8959':ivory
      const point=(a:number,d:number,down=0):Point=>[d*r*cos(a),5.439-1.657*d**.666-down,d*r*sin(a)]
      b.tri(point(a,0),point(a,.229),point(u,.229),color)
      for(const [lo,hi] of [[.229,.583],[.583,1]]){
        b.quad(point(a,lo),point(a,hi),point(u,hi),point(u,lo),color)
      }
      b.quad(point(a,1),point(u,1),point(u,1,.363),point(a,1,.363),shade(color,.859))
      const mid=(a+u)*.5
      b.tri(point(a,1,.363),point(u,1,.363),point(mid,.981,.563),color)
      b.beam(point(a,1,.16),point(u,1,.16),.052,.052,'#ffd07d','edgeLight')
      b.stick(point(a,1,.07),point(a,.147,.322),.031,.043,'#f7d9b3','steel',5)
      b.stick(point(a,.927,.8),point(a,.927,3.579),.036,.036,'#cb9a5f','steel',7)
      for(const h of [.324,.827]){
        b.beam(point(a,.927,3.432-h),point(u,.927,3.432-h),.05,.044,'#bfa88f','steel')
      }
    }
    b.cyl(0,5.151,0,.541,.44,azur,'plain',16,.17)
    b.oval(0,5.625,0,.161,.163,.165,mango,'edgeLight')
    for(const s of [-1,1])b.light(2.58*s,2.416,0,1.16)
  })
  const rot=new Group(),g=new Builder()
  g.cyl(0,.36,0,r-.96,.058,'#dbc4a1','timber',36)
  g.cyl(0,3.717,0,1.015,.431,'#629fa0','steel',16)
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=3.21*cos(a),z=3.21*sin(a)
    const col=[azur,'#e77072','#9fbf74','#eba449'][i%4]
    g.beam([0,3.851,0],[x,3.851,z],.091,.127,'#b77c58')
    g.at(x,1.321+.131*sin(3*a),z,-a,()=>{
      g.cyl(0,-.924,0,.033,3.584,'#b18f67','plain',7)
      g.oval(0,-.08,0,.49,.284,.812,col,'plain',12,6)
      g.oval(0,.036,.59,.435,.222,.375,ivory,'plain',10,5)
      g.oval(0,.285,-.549,.405,.372,.126,col,'plain',10,5)
      g.box(0,.187,-.173,.575,.102,.534,'#9c524c')
      for(const s of [-1,1])g.oval(.371*s,.056,.621,.061,.077,.065,azur,'plain',7,4)
    })
  }
  g.finish(rot,zone.sky.get)
  rot.position.set(cx,.642,cz);rot.name='游乐棚 · 转盘'
  zone.group.add(rot);zone.animate.push(t=>{rot.rotation.y=.094*t})
  nav.disk(cx,cz,r+.531)
}

export function entrance(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const cx=-44.2,cz=6.529
  b.at(cx,.652,cz,0,()=>{
    b.box(-6.333,1.269,0,12.657,2.541,.52,'#ac8d74','plaster')
    for(let j=0;j<34;j++){
      let x=-12.657
      while(x<-.01){
        const w=Math.min(-x,r.range(.197,.621))
        b.box(x+w*.5,.038+j*.0747,.251+r.range(0,.014),w-.003,.072,.098,
          r.pick(['#cfa787','#dfb797','#ead1ae','#d4996c','#cc9f73','#d5b087','#efe0c3']))
        x+=w
      }
    }
    b.box(-6.337,2.562,0,12.764,.065,.627,'#ddb890','slate')
    b.box(-6.411,.117,1.321,12.65,.257,.149,'#d5cbb4','flagstone')
    for(const side of [0,1]){
      const x=side?7.083:.214
      b.cyl(x,0,0,.052,1.084,'#778487','steel',8)
      b.cyl(x,1.106,0,.086,.106,'#aeada3','steel',9)
      for(let k=0;k<=10;k++)b.box(x,.407,-k*.167,.03,.777,.036,steel,'steel')
      for(const h of [.088,.782])b.box(x,h,-.834,.035,.059,1.69,steel,'steel')
    }
    for(let j=0;j<18;j++){
      const x=7.188+j*.261
      b.box(x,.613,0,.032,1.252,.053,steel,'steel')
    }
    for(const h of [.121,1.171])b.box(9.389,h,0,4.67,.057,.079,steel,'steel')
    b.light(-2.5,1.61,1.21,1.033)
  })
  for(let i=0;i<5;i++){
    zone.label('聂耳公园',[cx-2.207,2.391-.006*(4-i),cz+.324+i*.013],4.378,1.419,0,i<4?'#3e251c':'#6d3629','transparent')
  }
  nav.wall(cx-6.33,cz,12.67,.685);nav.wall(cx+9.391,cz,4.691,.206)
  nav.rail([cx+.23,cz],[cx+.23,cz-1.784]);nav.rail([cx+7.08,cz],[cx+7.08,cz-1.72])
  hedge(zone,[cx-12.352,cz+.758],[cx-.412,cz+.758],.904,1.033,.66,'#98ab42')
  for(let j=0;j<27;j++)g.tuft(cx-.36-.453*j,cz+1.159,.424,'#679133')
  for(let j=0;j<8;j++)g.tree(cx+r.range(-15.41,-1.52),cz-r.range(1.8,4.784),r.range(6.622,9.714),'broad',{far:j>3})
}

export function funfair(zone:Zone){
  const {b}=zone
  b.box(1.72,.418,16.25,64.21,.446,30.21,'#ccc0ac','flagstone')
  zone.nav.platform(1.72,16.25,.641,64.21,30.21)
  rim(b,0,10,.643,9.17,9.61,.014,'#b3a08e','plain')
  arcade(zone,-23.86,11.92,12.81,17.77)
  arcade(zone,26.33,15.24,11.16,13,true)
  carousel(zone)
}
