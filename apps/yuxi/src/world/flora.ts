import { DoubleSide, Mesh, MeshBasicMaterial, Vector3, type Object3D, type Texture } from 'three'
import { paintTexture } from '../render/assets'
import type { Atmosphere } from '../render/appearance'
import { Builder, Geometry } from './mesh'
import { Random, clamp, cos, sin, tau, pi, shade, blend, type Paint, type Point } from './math'
import type { Navigation } from './navigation'

type TreeKind='banyan'|'willow'|'broad'|'pine'|'palm'|'bamboo'|'blossom'
type Leaf='crown'|'drape'|'pine'|'reed'|'blade'|'fern'|'petal'|'spike'|'palm'|'bamboo'|'shade'
const maps=new Map<Leaf,Texture>()
function cutout(kind:Leaf){
  if(maps.has(kind))return maps.get(kind)!
  const size=kind==='shade'?96:kind==='crown'||kind==='palm'?768:512
  const tex=paintTexture(size,size,ctx=>{
    const rng=new Random(1228)
    ctx.scale(size/512,size/512)
    const tone=(g:number)=>'rgb('+g+','+g+','+g+')'
    function blade(x:number,y:number,angle:number,length:number,width:number,g:number,bend=0){
      ctx.save()
      ctx.translate(x,y);ctx.rotate(angle)
      ctx.fillStyle=tone(g)
      ctx.beginPath();ctx.moveTo(0,0)
      ctx.bezierCurveTo(width,-length*.17,width+bend,-length*.71,bend,-length)
      ctx.bezierCurveTo(-width+bend,-length*.58,-width,-length*.28,0,0)
      ctx.fill()
      if(width>3){
        ctx.strokeStyle=tone(Math.min(255,g*1.1))
        ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(0,0)
        ctx.quadraticCurveTo(0,-length*.42,bend*.77,-length*.79);ctx.stroke()
      }
      ctx.restore()
    }
    function line(x:number,y:number,xx:number,yy:number,w:number,c:string){
      ctx.strokeStyle=c;ctx.lineWidth=w
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()
    }
    function sprig(x:number,y:number,a:number,len:number,level:number){
      const x2=x+len*sin(a),y2=y-len*cos(a)
      line(x,y,x2,y2,level*1.35+.73,'#77776a')
      if(level){
        for(let j=0;j<4;j++){
          const t=.31+.225*j
          sprig(x+(x2-x)*t,y+(y2-y)*t,a+(j%2?1:-1)*rng.range(.31,1.05),len*rng.range(.54,.75),level-1)
        }
      }else{
        for(let i=0;i<7;i++){
          const t=i/6,angle=a+(i%2?1:-1)*rng.range(.37,1.17)
          const g=clamp(222-y2*.13+rng.range(-40,56),124,255)
          blade(x+(x2-x)*t,y+(y2-y)*t,angle,rng.range(20,43),rng.range(7,14),g,4)
        }
      }
    }
    if(kind==='shade'){
      const g=ctx.createRadialGradient(256,256,0,256,256,256)
      g.addColorStop(0,'rgba(24,17,29,.56)');g.addColorStop(.42,'rgba(26,26,33,.32)');g.addColorStop(1,'rgba(18,27,36,0)')
      ctx.fillStyle=g;ctx.fillRect(0,0,512,512)
    }else if(kind==='crown'){
      for(let j=-3;j<=3;j++)sprig(256,425,j*.35,123+20*cos(j*.45),2)
    }else if(kind==='bamboo'){
      for(let i=-3;i<=3;i++){
        const a=i*.434+rng.range(-.2,.2),length=235+86*cos(i*.52)
        const x2=256+sin(a)*length*.758,y2=403-cos(a)*length
        line(256,443,x2,y2,3.2,'#8b9758')
        for(let j=0;j<15;j++){
          const f=.19+.81*j/14
          const px=256+(x2-256)*f,py=443+(y2-443)*f
          const angle=a+(j%2?1:-1)*rng.range(.41,1.19)
          blade(px,py,angle,rng.range(60,123),rng.range(5,12),rng.range(124,252),rng.range(-36,36))
        }
      }
    }else if(kind==='drape'){
      for(let j=0;j<14;j++){
        let x=rng.range(27,460),y=rng.range(-50,62)
        const h=rng.range(319,498),s=rng.range(1,6)
        while(y<h){
          const xx=x+sin(y*.016+s)*2.4
          line(x,y,xx,y+11,1.55,'#968768')
          blade(xx,y,pi+rng.range(-.64,.64),rng.range(24,53),rng.range(2.7,5.7),rng.range(140,255),rng.range(-7,7))
          y+=rng.range(5,12);x=xx
        }
      }
    }else if(kind==='pine'||kind==='palm'||kind==='fern'){
      const long=kind==='palm',fern=kind==='fern',count=fern?24:44
      line(256,512,256,22,fern?5:9,'#b7b399')
      for(let i=0;i<count;i++)for(const side of [-1,1]){
        const t=i/count
        const length=(long?230:fern?145:198)*Math.pow(sin((t*.94+.06)*pi),.62)+rng.range(-11,12)
        const a=side*((long?1.69:1.12)-t*.76+rng.range(-.07,.07))
        const y=473-433*t
        blade(256,y,a,length,long?8:fern?5.1:16,rng.range(127,246),side*21)
        if(kind==='pine'){
          for(let j=0;j<16;j++){
            const r=rng.unit()*length
            blade(256+r*sin(a),y-r*cos(a),a+rng.range(-1.15,1.15),rng.range(14,61),4,rng.range(100,252))
          }
        }
      }
    }else if(kind==='reed'||kind==='blade'){
      for(let j=0;j<(kind==='reed'?22:54);j++){
        const x=rng.range(105,407),a=(x-256)*.0016+rng.range(-.15,.15)
        const h=(kind==='reed'?rng.range(228,474):rng.range(97,393))*(1-.32*Math.abs((x-256)/151))
        blade(x,520,a,h,kind==='reed'?7:rng.range(4,15),rng.range(90,247),a*173+rng.range(-42,42))
      }
      if(kind==='reed')for(let j=0;j<5;j++){
        const x=rng.range(113,361),xx=x+rng.range(-82,82),y=rng.range(82,242)
        line(x,517,xx,y,4,'#dcc888')
        blade(xx,y,(xx-x)*.002,77,8,251)
      }
    }else{
      const petal=kind==='petal'
      for(let j=0;j<(petal?28:12);j++){
        const x=rng.range(39,465),y=rng.range(49,416)
        if(!petal){
          line(250,516,x,y,3.4,'#508139')
          for(let i=0;i<6;i++){
            const t=i/8
            ctx.save();ctx.translate(x*t+250*(1-t),y*t+516*(1-t));ctx.rotate(i%2?.7:-.7)
            ctx.fillStyle='#689754';ctx.beginPath();ctx.ellipse(0,-20,8.5,25,0,0,tau);ctx.fill();ctx.restore()
          }
        }
        for(let k=0;k<7;k++)blade(x,y,k*tau/7,petal?rng.range(14,29):rng.range(10,18),petal?11:6,rng.range(156,255))
        ctx.fillStyle='#ffd462';ctx.beginPath();ctx.arc(x,y,5,0,tau);ctx.fill()
      }
    }
  })
  maps.set(kind,tex)
  return tex
}

const up=new Vector3(0,1,0)
export class Grove {
  private groups=new Map<Leaf,Geometry>()
  constructor(private b:Builder,private nav:Navigation,private random:Random,private low:boolean){}
  private card(t:Leaf,x:number,y:number,z:number,w:number,h:number,a:number,lean:number,c:Paint,lit=.72){
    if(!this.groups.has(t))this.groups.set(t,new Geometry(t))
    const g=this.groups.get(t)!,p=g.count
    const dx=cos(a)*w*.5,dz=sin(a)*w*.5
    const u=sin(lean)*h,n=new Vector3(-sin(a)*cos(lean),-sin(lean),cos(a)*cos(lean))
    const tx=x-u*sin(a),ty=y+cos(lean)*h,tz=z+u*cos(a)
    if(t==='shade')n.copy(up)
    g.put(new Vector3(x-dx,y,z-dz),n,c,0,0,lit)
    g.put(new Vector3(x+dx,y,z+dz),n,c,1,0,lit)
    g.put(new Vector3(tx+dx,ty,tz+dz),n,c,1,1,1.19)
    g.put(new Vector3(tx-dx,ty,tz-dz),n,c,0,1,1.19)
    g.faces.push(p,p+1,p+2,p,p+2,p+3)
  }
  shadow(x:number,y:number,z:number,w:number,d=w){
    this.card('shade',x,y+.022,z-d*.5,w,d,0,pi*.5,'#ffffff',1)
  }
  tuft(x:number,z:number,h:number,c:Paint,kind:Leaf='blade',base=this.nav.ground(x,z)){
    const a=this.random.angle()
    for(let i=0;i<(kind==='fern'?6:this.low?2:3);i++){
      const fern=kind==='fern'
      const k=fern?.83+.22*sin(a+i*2.46):1
      this.card(kind,x,base-.04,z,h*(kind==='reed'?.63:fern?.88:1.24),h*k,a+i*2.39,fern?.693+.51*cos(a+i*2):.16,c,.4)
    }
  }
  shrub(x:number,z:number,h:number,c:Paint,petals?:Paint,base=this.nav.ground(x,z)){
    const rng=this.random
    for(let i=0;i<(this.low?4:7);i++){
      const a=i*2.4
      const r=h*rng.range(.08,.32)
      const px=x+cos(a)*r,pz=z+sin(a)*r
      this.card('crown',px,base-h*.18,pz,h*1.49,h*1.28,a+pi*.5,rng.range(-.93,.3),shade(c,rng.range(.68,1.13)),.38)
      if(petals&&i%2===0)this.card('petal',px,base+h*.29,pz,h*.94,h*.76,a+pi*.5,-.54,petals)
    }
  }
  tree(x:number,z:number,h:number,kind:TreeKind='broad',options:{base?:number;block?:boolean;hue?:Paint;far?:boolean}={}){
    const b=this.b,rng=this.random,{far=false}=options
    const y=options.base??this.nav.ground(x,z)
    const brown=rng.pick(['#6a5244','#5b4939','#6f5540','#705438'])
    const factor=kind==='banyan'?.068:kind==='palm'?.022:kind==='bamboo'?.012:.036
    if(!far&&options.block!==false)this.nav.disk(x,z,h*factor+.21)
    if(!far)this.shadow(x,y,z,h*.54,h*.53)
    const crown=options.hue??rng.pick(['#56764a','#5d883d','#466b39','#84a84c','#739a48','#628345'])
    if(kind==='bamboo'){
      for(let j=0;j<(far?2:5);j++){
        const a=rng.angle(),dx=h*.16*cos(a),dz=h*.16*sin(a)
        const v=h*rng.range(.62,1.17),r=h*rng.range(.0031,.0068)
        const p=(t:number):Point=>[x+dx*t*t,y+v*t,z+dz*t*t]
        for(let k=0;k<10;k++){
          b.stick(p(k*.095),p((k+1)*.095),r,r*.92,k%2?'#9b9b44':'#6b863c','plain',5,false)
          if(!far)b.stick(p(k*.095),p(k*.095+.005),r*1.26,r*1.28,'#4f692a','plain',5,false)
          if(k>4)this.card('bamboo',...p(k*.092),v*.28,v*.28,rng.angle(),rng.range(-1.28,1.28),crown)
        }
      }
      return
    }
    if(kind==='palm'||kind==='pine'){
      const palm=kind==='palm'
      const dx=palm?h*rng.range(-.12,.12):0,head=h*(palm?.81:.96)
      b.stick([x,y-.32,z],[x+dx,y+head,z],h*factor,h*factor*(palm?.7:.07),brown,'bark',far?5:9)
      if(palm&&!far)for(let i=1;i<25;i++){
        const t=i/25
        b.stick([x+dx*t,y+head*t,z],[x+dx*t,y+head*t+.046,z],h*(.025-.008*t),h*(.023-.008*t),'#916a44','plain',8,false)
      }
      for(let j=0;j<(palm?17:far?20:42);j++){
        const a=j*2.4,t=palm?j/17:j/(far?20:42)
        const r=h*(palm?.32:.26-.18*t)
        const py=y+(palm?head:h*(.22+.68*t))
        const col=shade(crown,.59+t*.71)
        this.card(palm?'palm':'pine',x+dx,py,z,r*1.32,r*1.19,a,palm?(2.16-t*1.65):(1.54-t*.86),col)
      }
      if(palm)for(let i=0;i<6;i++)b.oval(x+dx+.13*cos(i),y+head-.15,z+.13*sin(i),.12,.17,.12,'#7a8538','plain',6,4)
      return
    }
    const will=kind==='willow',banyan=kind==='banyan'
    const top=h*(will?.48:banyan?.35:.45)
    const dx=rng.range(-.09,.09)*h,dz=rng.range(-.08,.08)*h
    const p0:Point=[x,y-.33,z],p1:Point=[x+dx*.23,y+top*.55,z+dz*.22],p2:Point=[x+dx,y+top,z+dz]
    b.stick(p0,p1,h*factor,h*factor*.84,brown,'bark',far?5:10,false)
    b.stick(p1,p2,h*factor*.86,h*factor*.62,brown,'bark',far?5:9,false)
    if(!far)for(let j=0;j<7;j++){
      const a=j*tau/7,x1=x+cos(a)*h*.118,z1=z+sin(a)*h*.118
      b.stick([x,y+h*.14,z],[x1,Math.min(y,this.nav.ground(x1,z1))-.08,z1],h*factor*.43,.045,brown,'bark',6)
    }
    const count=far?5:this.low?7:10
    for(let j=0;j<count;j++){
      const a=j*2.4,dir=a+rng.range(-.53,.53)
      const r=h*rng.range(.14,.34)*(banyan?1.5:will?1.24:1)*(j===0?.1:1)
      const p3:Point=[p2[0]+cos(dir)*r*.64,y+top+h*rng.range(.06,.18),p2[2]+sin(dir)*r*.64]
      const p4:Point=[p2[0]+cos(a)*r,y+h*(j===0?.91:rng.range(.58,.81)),p2[2]+sin(a)*r]
      const thick=h*factor*rng.range(.29,.55)
      b.stick(j%3?p2:p1,p3,thick,thick*.54,brown,'bark',far?4:7,false)
      b.stick(p3,p4,thick*.63,thick*.14,brown,'bark',far?4:6,false)
      if(banyan&&!far&&j%2===0)for(let k=0;k<7;k++){
        const bx=p3[0]+rng.range(-.16,.16),bz=p3[2]+rng.range(-.16,.16)
        b.stick([p3[0],p3[1],p3[2]],[bx,p3[1]-h*rng.range(.15,.48),bz],.028,.011,'#55452f','bark',4,false)
      }
      if(!far){
        for(let i=0;i<3;i++){
          const ph=dir+i*2
          const end:Point=[p4[0]+cos(ph)*h*.119,p4[1]+h*rng.range(-.04,.08),p4[2]+sin(ph)*h*.119]
          b.stick(p3,end,thick*.41,.015,brown,'bark',5,false)
        }
      }
      const w=h*(far?.63:banyan?.54:.46)
      const c=shade(crown,rng.range(.64,1.25)*(j===0?1.2:1))
      for(let k=0;k<(far?3:this.low?6:10);k++){
        const rot=a+k*2.4,dr=rng.range(.01,.29)*w
        const px=p4[0]+dr*cos(rot),pz=p4[2]+dr*sin(rot),dy=p4[1]+w*rng.range(-.4,-.1)
        this.card('crown',px,dy,pz,w,w*.88,rot,rng.range(-1.34,1.34),c,.49)
        if(kind==='blossom'&&k%2===0)this.card('petal',px,dy+w*.13,pz,w*.91,w*.75,rot,rng.range(-1,1),'#fb98ae')
      }
      if(will)for(let k=0;k<(far?2:8);k++){
        const wav=rng.range(1.75,3.1)
        const rad=rng.angle(),dr=rng.range(.04,.38)*w
        const len=rng.range(.22,.61)*h
        this.card('drape',p4[0]+cos(rad)*dr,p4[1]+h*.126,p4[2]+sin(rad)*dr,w*.38,len,wav+rad,pi+rng.range(-.24,.24),blend('#618c29','#c7d35a',rng.unit()),1)
      }
    }
  }
  finish(parent:Object3D,sky:Atmosphere){
    for(const [k,batch] of this.groups){
      const shadow=k==='shade'
      const mat=shadow?new MeshBasicMaterial({map:cutout(k),transparent:true,side:DoubleSide,depthWrite:false,opacity:.84,forceSinglePass:true}):
        sky.lambert(k,cutout(k),k==='drape'?.17:k==='blade'?.096:k==='crown'?.06:.055)
      const mesh=new Mesh(batch.build(),mat)
      mesh.name='植被 · '+k
      mesh.castShadow=!shadow&&k!=='blade'&&k!=='spike'&&k!=='reed'
      mesh.receiveShadow=!shadow
      if(shadow)mesh.renderOrder=1
      parent.add(mesh)
    }
    this.groups.clear()
  }
}
