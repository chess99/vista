import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, pi, Random, shade, sin, tau, type Paint, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { surfaces, type Builder } from '../../world/mesh'

export const pavement=.64,road=.552,sides=[-1,1]
export const brick='#d58962',white='#eee8d8',grey='#aca291',wood='#743b32',green='#2d6c57',iron='#413e37'

/** 两种旧立面共用同一砖缝尺度，旧漆的锈斑和垂流则另绘。 */
export function finishes(zone:Zone){
  const r=new Random(7638)
  const add=(key:string,w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void,size=0,flutter=0)=>{
    const t=paintTexture(w,h,draw)
    if(size){t.wrapS=t.wrapT=RepeatWrapping;surfaces[key]=size}
    zone.textures.add(t)
    zone.surface(key,zone.sky.lambert(key,t,flutter))
  }
  add('lvBrick',1536,1536,c=>{
    c.fillStyle='#867964';c.fillRect(0,0,1536,1536)
    for(let i=0;i<54;i++)for(let j=-1;j<16;j++){
      const x=96*j+i%2*48,y=1536*i/54
      const k=r.range(174,254)
      c.fillStyle='rgb('+k+','+(k-r.range(-5,14))+','+(k-r.range(-6,18))+')'
      c.fillRect(x+1,y+1,94,26)
      c.fillStyle='#5b473741';c.fillRect(x+1,y+24,94,r.range(2,4))
      c.fillStyle='#ffffe675';c.fillRect(x+1,y+1,93,r.range(1.5,3))
      for(let m=0;m<21;m++){
        c.fillStyle=m%2?'#40393521':'#fff7ea35'
        c.fillRect(x+89*r.unit(),y+23*r.unit(),r.range(1.1,10.4),r.range(1.4,4.6))
      }
    }
    for(let i=0;i<314;i++){
      const x=r.unit()*1536,y=r.unit()*1536,w=r.range(9,168)
      const g=c.createRadialGradient(x,y,0,x,y,w)
      g.addColorStop(0,i%4?'#44372941':'#fffaca73');g.addColorStop(1,'#e1d5c700')
      c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2)
    }
  },3.84)
  add('lvOxide',768,768,c=>{
    c.fillStyle='#f2efe2';c.fillRect(0,0,768,768)
    for(let i=0;i<913;i++){
      const x=r.unit()*768,y=r.unit()*768
      c.fillStyle=r.pick(['#702c1422','#34180424','#e3711a29','#61331f1c'])
      c.fillRect(x,y,r.range(.43,4.9),r.range(11,171))
      if(i%4)continue
      for(let j=0;j<12;j++){
        c.fillStyle=r.pick(['#ba58137a','#531b0a91','#53360e5c','#71361c81'])
        c.fillRect(x+r.range(-6,6),y+r.range(-13,14),r.range(2,5),r.range(1,7))
      }
    }
    for(let i=0;i<16673;i++){
      c.fillStyle=i%3?'#64453544':'#fff6de5f'
      c.fillRect(r.unit()*768,r.unit()*768,r.range(.24,2.9),r.range(.4,4.7))
    }
  },2.7)
  add('lvCeramic',768,768,c=>{
    c.fillStyle='#968f82';c.fillRect(0,0,768,768)
    for(let i=0;i<12;i++)for(let j=-1;j<6;j++){
      c.fillStyle='hsl(37 8% '+r.range(87,99)+'%)'
      c.fillRect(128*j+64*(i%2)+1,64*i+1,126,62)
    }
    for(let j=0;j<775;j++){
      c.fillStyle='#4f453117';c.fillRect(r.unit()*768,r.unit()*768,r.range(.3,2.1),r.range(5,117))
    }
  },4.32)
  // 凤凰木的花序和羽状复叶各自成簇，留出冠层间的透光空隙。
  add('lvFlower',512,512,c=>{
    for(let k=0;k<16;k++){
      const a=r.angle(),d=r.range(0,166),x=256+cos(a)*d,y=244+sin(a)*d
      c.strokeStyle='#422f25';c.lineWidth=3.1
      c.beginPath();c.moveTo(254,288);c.lineTo(x,y);c.stroke()
      for(let j=0;j<28;j++){
        const angle=r.angle(),s=r.range(8,78),size=r.range(5,16)
        c.save();c.translate(x+s*cos(angle),y+s*sin(angle));c.rotate(r.angle())
        const p=r.pick(['#f72d0a','#ff4c0a','#e7190c','#fe2305','#bf160f','#ed1707'])
        for(let m=0;m<5;m++){
          c.rotate(tau/5);c.fillStyle=m===1&&j%8===0?'#ffab52':p
          c.beginPath();c.ellipse(0,size*.57,size*.42,size*.69,0,0,tau);c.fill()
        }
        c.fillStyle='#ffb92c';c.fillRect(-1.5,-1.5,3,3);c.restore()
      }
    }
  },0,.061)
  add('lvLeaf',512,512,c=>{
    for(let i=0;i<7;i++){
      c.save();c.translate(256,256);c.rotate(i*2.4)
      const h=r.range(158,287)
      c.strokeStyle='#b3b27a';c.lineWidth=3
      c.beginPath();c.moveTo(0,-22);c.lineTo(0,h);c.stroke()
      for(let j=0;j<10;j++)for(const s of sides){
        c.save();c.translate(0,j*h/10);c.rotate(s*r.range(.86,1.32))
        const n=9-j*.42
        c.strokeStyle='#ced598';c.lineWidth=1.5
        c.beginPath();c.moveTo(0,0);c.lineTo(0,n*8);c.stroke()
        for(let l=0;l<n;l++)for(const m of sides){
          c.fillStyle=r.pick(['#e1edaa','#acc188','#9bab69','#f7fbc4'])
          c.beginPath();c.ellipse(m*7,8*l+3,5,11,-m*1.04,0,tau);c.fill()
        }
        c.restore()
      }
      c.restore()
    }
  },0,.084)
}

export function panel(b:Builder,x:number,y:number,z:number,w:number,h:number,mat:string,tint:Paint='#ffffff'){
  b.quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],tint,mat,[0,0,1,0,1,1,0,1])
}

export function sash(b:Builder,x:number,y:number,z:number,w:number,h:number,color:Paint=wood,n=3,m=4,lit=false,trim=.057){
  b.box(x,y,z+.018,w+.091,h+.088,.043,'#392f28')
  b.box(x,y,z+.048,w,h,.052,lit?'#f7bc7a':'#31403c',lit?'displayCase':'glass')
  for(let i=0;i<=n;i++)b.box(x+w*(i/n-.5),y,z+.099,trim,h+.032,.063,color,'timber')
  for(let j=0;j<=m;j++)b.box(x,y+h*(j/m-.5),z+.096,w+.053,trim,.077,color,'timber')
  b.box(x,y-h*.5-.047,z+.106,w+.169,.106,.264,grey,'plaster')
}

export function plant(zone:Zone,x:number,z:number,h:number,y=pavement,block=true){
  const {b,grove:v,rng:r}=zone
  const pot=r.pick(['#986748','#9e4932','#d4c4a5','#4c8079'])
  b.at(x,y,z,0,()=>{
    b.turn(0,0,0,[[.18,0],[.24,.31],[.265,.32],[.265,.37],[.217,.37]],pot,'terracotta',12)
    b.cyl(0,.309,0,.217,.034,'#5a422a','earth',12)
  },h)
  v.shrub(x,z,.669*h,r.pick(['#426432','#6f8d36','#59803a']),r.unit()>.58?'#d5565c':undefined,y+h*.34)
  if(block)zone.nav.disk(x,z,.383*h+.22)
}

export function seat(zone:Zone,x:number,z:number,yaw:number,w=2.03,tint='#4592ad',y=pavement){
  const {b,nav}=zone
  b.at(x,y,z,yaw,()=>{
    for(const s of sides){
      for(const q of sides)b.box(s*w*.421,.219,q*.224,.05,.439,.05,iron,'steel')
      b.box(s*w*.421,.559,-.218,.044,.717,.053,iron,'steel')
      b.box(s*w*.421,.378,0,.049,.069,.533,iron,'steel')
    }
    for(let i=0;i<4;i++)b.box(0,.436,i*.131-.197,w,.054,.109,tint,'steel')
    for(let i=0;i<3;i++)b.box(0,.601+i*.128,-.205,w,.099,.051,tint,'steel')
  })
  nav.wall(x,z,w,.563,yaw)
}

/** 凤凰木成年树有向街心平展的低枝，最高几枝留在树心。 */
export function flame(zone:Zone,x:number,z:number,k=1,base=pavement,far=false){
  const {b,nav}=zone
  const r=new Random((Math.round(x*257)^Math.round(z*63))*34397)
  const bark=r.pick(['#5d4a39','#665747','#4b4038'])
  const green=r.pick(['#7d9e3d','#84b04e','#548035','#4f8830'])
  const bloom=r.range(.803,1.172),angle0=r.angle(),dx=r.range(-.24,.24)
  if(!far){
    nav.disk(x,z,.63*k+.24)
    zone.grove.shadow(x,base,z,3.17*k,2.68*k)
    b.cyl(x,base-.079,z,.659*k,.087,'#725235','earth',13)
  }
  b.at(x,base,z,0,()=>{
    const joint:Point=[dx*.43,1.78,.07],neck:Point=[dx,3.07,.128]
    b.stick([0,-.24,0],joint,.329,.197,bark,'bark',far?6:11,false)
    b.stick(joint,neck,.211,.167,bark,'bark',far?6:10,false)
    if(!far)for(let i=0;i<6;i++){
      const a=i*1.04
      b.stick([0,.47,0],[.653*cos(a),-.039,.63*sin(a)],.142,.054,bark,'bark',6)
    }
    const spray=([u,v,w]:Point,flower:boolean,size:number)=>{
      const mat=flower?'lvFlower':'lvLeaf'
      const tint=shade(flower?r.pick(['#ffefdf','#ffddaa','#f9efe5','#fff5db']):green,r.range(.82,1.247))
      const yaw=r.angle(),tilt=(r.unit()<.5?1:-1)*r.range(.15,1.485)
      const a=cos(yaw)*size*.5,d=sin(yaw)*size*.5
      const l=sin(tilt)*size*.36,h=cos(tilt)*size*.327
      const p=(s:number,t:number):Point=>[u+s*a-sin(yaw)*t*l,v+t*h,w+s*d+cos(yaw)*t*l]
      b.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),tint,mat,[0,0,1,0,1,1,0,1])
    }
    const count=far?7:9
    for(let i=0;i<count;i++){
      const a=i*2.4+angle0+r.range(-.36,.36),rad=i<2?r.range(.78,2.95):r.range(3.157,5.901)
      const y=i<2?r.range(7.51,8.73):r.range(4.325,7.066)
      const origin:Point=[dx+.244*rad*cos(a+.419),3.703+r.range(-.338,.977),.31*rad*sin(a+.385)]
      const elbow:Point=[dx+rad*.731*cos(a),y*.74+.986,rad*.73*sin(a)]
      b.stick(i%4===0?[.88*dx,2.822,.119]:neck,origin,.117,.088,bark,'bark',6,false)
      b.stick(origin,elbow,.089,.047,bark,'bark',5,false)
      for(let q=0;q<(far?2:4);q++){
        const c=a+r.range(-.409,.409),d=rad*r.range(.845,1.128),v=y+r.range(-.219,.541)
        const tip:Point=[dx+d*cos(c),v,d*sin(c)]
        b.stick(elbow,tip,.041,.013,bark,'bark',5,false)
        for(let j=0;j<(far?5:7);j++){
          const f=j>0&&r.unit()<bloom,d=f?r.range(1.326,2.814):r.range(1.652,2.652)
          spray([tip[0]+r.range(-.51,.51),v+r.range(-.26,.56)+(f?.141:-.131),tip[2]+r.range(-.65,.65)],f,d)
        }
      }
    }
  },k)
}

export function star(b:Builder,x:number,y:number,z:number,r:number,tint='#aa3027'){
  for(let i=0;i<10;i++){
    const p=(j:number):Point=>[x+sin(j*pi/5)*r*(j%2?.405:1),y+cos(j*pi/5)*r*(j%2?.405:1),z]
    b.tri([x,y,z+.041],p(i+1),p(i),tint,'steel')
  }
}
