import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, sin, tau, pi, mix, shade, Random, type Point, type Paint } from '../../world/math'
import { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

const colors=['#605343','#463a2d','#675542','#493c2a','#564630','#736047']
const leaves=['#738746','#849445','#587439','#547343','#476542','#526638']
const rootColor='#564734'
type Strand='oak'|'mossyOak'|'bark'
type WoodKnot=[x:number,y:number,z:number,r:number]

/** Carry a section frame around each bend so that bark grain, knots and flutes
 * follow a branch all the way to the point where it forks. */
export function bough(b:Builder,path:WoodKnot[],hue:Paint,surface:Strand='mossyOak',n=10,flute=.091,seed=1){
  const row=b.batch(surface),start=row.count
  const spine=path.map(p=>b.point(p[0],p[1],p[2]))
  const x=new Vector3(),z=new Vector3(),v=new Vector3(),a=new Vector3(),q=new Vector3(),normal=new Vector3()
  let dist=0
  for(let j=0;j<spine.length;j++){
    const p=spine[j],lo=Math.max(0,j-1),hi=Math.min(spine.length-1,j+1)
    v.subVectors(spine[hi],spine[lo]).normalize()
    if(j===0){if(Math.abs(v.x)<.88)x.set(1,0,0);else x.set(0,0,1)}
    else dist+=p.distanceTo(spine[j-1])
    x.addScaledVector(v,-v.dot(x)).normalize()
    z.crossVectors(v,x)
    const taper=(path[lo][3]-path[hi][3])/Math.max(spine[lo].distanceTo(spine[hi]),.014)
    for(let i=0;i<=n;i++){
      const theta=i*tau/n
      const w=path[j][3]
      const wave=sin(5*theta+.921*seed+.109*j)+.48*cos(theta*3-2.477*seed)+.27*sin(7*theta-2.061*seed+j*1.403)
      const r=w*(1+flute*wave)
      a.copy(x).multiplyScalar(cos(theta)).addScaledVector(z,sin(theta))
      q.copy(p).addScaledVector(a,r)
      normal.copy(a).addScaledVector(v,taper).addScaledVector(x,-.117*cos(5*theta+seed)).normalize()
      row.put(q,normal,hue,i/n*Math.max(1,Math.round(path[0][3]*2.19)),dist*.386,.894+.167*wave)
      if(i&&j)row.grid(start+(j-1)*(n+1)+i-1,n+1)
    }
    if(j===spine.length-1&&path[j][3]>.028){
      const offset=start+j*(n+1)
      row.put(p,v,hue,.5,.5,.711)
      const cap=row.count-1
      for(let k=0;k<n;k++)row.faces.push(cap,offset+k,offset+k+1)
    }
  }
}

function fernMap(zone:Zone){
  if(zone.surfaces.has('frond'))return
  const tex=paintTexture(384,896,c=>{
    const r=new Random(7179)
    c.translate(192,886)
    c.strokeStyle='#dfdaa6';c.lineWidth=4.3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-410,0,-866);c.stroke()
    for(let i=0;i<31;i++){
      const t=i/31,w=169*(1-t*.702)*(.57+.53*Math.sin(.38+t*3.141))
      for(const s of [-1,1]){
        const x=-3.3,y=-(76+25.2*i+5.1*s)
        const width=r.range(.91,1.07)*w
        const d=r.range(.88,1.26)*(.47+.21*t)
        c.save();c.translate(x,y);c.scale(s,1);c.rotate(-d)
        c.beginPath();c.moveTo(-2,0)
        for(let k=1;k<=31;k++){
          const u=k/31
          c.lineTo(u*width,(-14*Math.sin(u*Math.PI)**.552-(k%2)*2.65)*(1-t*.54)-u*u*width*.137)
        }
        for(let k=30;k>=0;k--){
          const u=k/31
          c.lineTo(u*width,(13*Math.sin(u*Math.PI)**.553+(k%2)*2.25)*(1-t*.54)-u*u*width*.137)
        }
        c.closePath();const a=r.range(145,216)+31*t
        c.fillStyle='rgb('+a+' '+(a+5)+' '+(a*.931)+')';c.fill()
        c.lineWidth=1.28;c.strokeStyle='#edecba';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(width/2,0,width,-width*.137);c.stroke()
        c.restore()
      }
    }
  })
  zone.textures.add(tex)
  zone.surface('frond',zone.sky.lambert('frond',tex,.026))
}

export function fern(zone:Zone,x:number,y:number,z:number,size:number,amount=7,tint?:Paint){
  fernMap(zone)
  const {b,rng:r}=zone
  const a=r.angle()
  for(let i=0;i<amount;i++){
    const angle=a+i*2.39996,h=r.range(.44,1.041)*size,w=h*r.range(.158,.246)
    const height=r.range(.469,1.028),bend=r.range(.185,.681)
    const c=cos(angle),s=sin(angle)
    const pt=(t:number,sign:number):Point=>{
      const length=h*(.201*t+.836*t*t)
      return [x+length*c-sign*s*w,y+h*(t*height-bend*t*t*t),z+length*s+sign*c*w]
    }
    const col=tint??r.pick(['#7eaf3e','#8ab444','#6ca248','#648941','#abc755','#527e41'])
    const n=zone.low?2:4
    for(let j=0;j<n;j++){
      const t=j/n,u=(j+1)/n
      b.quad(pt(t,-1),pt(t,1),pt(u,1),pt(u,-1),shade(col,.901+.37*u),'frond',[0,t,1,t,1,u,0,u])
    }
  }
}

function twigMap(zone:Zone){
  if(zone.surfaces.has('smallLeaf'))return
  const tex=paintTexture(768,768,c=>{
    const r=new Random(9108)
    c.translate(381,747)
    function sprig(x:number,y:number,angle:number,len:number,w:number,level:number){
      const dx=sin(angle),dy=-cos(angle),xx=x+len*dx,yy=y+len*dy
      c.strokeStyle='#957352';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
      if(level>0){
        for(let j=0;j<4;j++){
          const u=.28+.235*j
          sprig(mix(x,xx,u),mix(y,yy,u),angle+(j%2?1:-1)*r.range(.43,.934),len*r.range(.489,.72),w*.61,level-1)
        }
      }else for(let j=0;j<7;j++){
        const u=(j+1)*.145
        const l=r.range(63,101),d=r.range(14,25)
        const a=r.range(157,247)
        c.save();c.translate(mix(x,xx,u),mix(y,yy,u));c.rotate(angle+r.range(.67,1.22)*(j%2?-1:1))
        c.fillStyle='rgb('+a+' '+(a+6)+' '+a*.957+')'
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-d,-l*.11,-d,-l*.57,2,-l)
        c.quadraticCurveTo(d*1.51,-l*.42,0,0);c.fill()
        c.beginPath();c.moveTo(0,0);c.lineTo(1,-l*.713);c.lineWidth=1.5;c.strokeStyle='#e7e1c9';c.stroke()
        c.restore()
      }
    }
    sprig(0,0,.07,394,8,2)
  })
  zone.textures.add(tex)
  zone.surface('smallLeaf',zone.sky.lambert('smallLeaf',tex,.074))
}

export function sprig(zone:Zone,x:number,y:number,z:number,theta:number,h:number,color:Paint,up=.61){
  twigMap(zone)
  const dir=cos(theta),s=sin(theta)
  const p=(u:number,t:number):Point=>{
    const half=h*(.143+.328*t)
    return [x+h*dir*t-s*half*u,y+h*(up*t-.331*t*t)+.082*h*t*u,z+h*s*t+dir*half*u]
  }
  zone.b.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),color,'smallLeaf',[0,0,1,0,1,1,0,1])
}

export function leafLitter(zone:Zone,x:number,y:number,z:number,radius=.132,amount=3){
  const {b,rng:r}=zone
  for(let i=0;i<amount;i++){
    const angle=r.angle(),h=r.range(.286,1.014)*radius,w=h*r.range(.127,.24)
    const px=x+cos(angle)*h,pz=z+sin(angle)*h
    const color=r.pick(['#a7753a','#876138','#624c34','#925632','#7a683d','#635540','#bf964c'])
    const side:Point=[mix(x,px,.581),y+h*.069,mix(z,pz,.581)]
    for(const s of [-1,1]){
      const m:Point=[mix(x,px,.489)+w*s*sin(angle),y,mix(z,pz,.489)-w*s*cos(angle)]
      b.tri([x,y,z],m,side,shade(color,s<0?.728:1.012))
      b.tri([px,y+h*.031,pz],m,side,shade(color,s<0?.762:.924))
    }
  }
}

export function forestTree(zone:Zone,x:number,z:number,h:number,options:{
  radius?:number;slope?:number;twist?:number;drop?:number;far?:boolean;rich?:boolean;stub?:boolean;angle?:number
}={}){
  const {b,grove,nav}=zone
  const r=new Random(Math.round(394528+x*7531+z*35334))
  const y=zone.h(x,z),angle=options.angle??r.angle()
  const width=options.radius??r.range(.0086,.0191)*h
  const far=options.far??false,rich=options.rich??false
  const bend=options.slope??r.range(.048,.239),twist=options.twist??r.angle()
  const tint=r.pick(colors)
  const key=rich?'mossyOak':'oak'
  const pos=(t:number):Point=>{
    const base=sin(t*pi),len=sin(t*3.24+twist)*base*h*.057
    return [x+h*bend*t*cos(angle)+len,y+t*h,z+h*bend*t*sin(angle)+cos(t*5+twist)*base*h*.052]
  }
  const radius=(t:number)=>width*(1-.703*t+.756*Math.exp(-t*23)+.081*sin(11*t+angle))
  const knots:WoodKnot[]=[]
  const n=far?5:rich?16:10
  for(let j=0;j<=n;j++){
    const t=j/n,p=pos(t)
    knots.push([p[0],p[1]-(j===0?.497:0),p[2],radius(t)])
  }
  bough(b,knots,tint,key,far?6:rich?16:9,rich?.155:.091,angle)
  if(!far){
    nav.disk(x,z,width*1.42+.191)
    grove.shadow(x,y,z,width*5.946)
    for(let i=0;i<(rich?9:5);i++){
      const a=i*2.39996+angle,length=width*r.range(2.56,5.23)
      const pts:WoodKnot[]=[]
      for(let j=0;j<=5;j++){
        const t=j/5,u=width*.66+t*length
        const xx=x+u*cos(a+t*.672),zz=z+u*sin(a+t*.672)
        const yy=zone.h(xx,zz)
        pts.push([xx,yy+width*2.652*(1-t)**4-.125*t,zz,width*(.414-.378*t+.026)])
      }
      bough(b,pts,tint,key,6,.133,a)
      if(rich&&i%2===1)fern(zone,pts[2][0],pts[2][1]+.049,pts[2][2],r.range(.292,.538))
    }
  }
  if(options.stub){
    const [x,y,z]=pos(1)
    b.cyl(x,y-.049,z,radius(1)*1.136,.058,'#80654b','bark',11)
    return
  }
  const branches=far?4:rich?11:7
  for(let j=0;j<branches;j++){
    const t=.341+.554*((j+r.unit()*.944)/branches),a=j*2.39996+angle
    const p=pos(t),span=h*r.range(.104,.27),rise=h*r.range(.128,.29)
    const rad=radius(t)*r.range(.34,.763)
    const point=(f:number):Point=>[p[0]+span*f*cos(a+f*.394),p[1]+rise*(.6*f+.401*f*f)+.129*sin(8*f),p[2]+span*f*sin(a+f*.394)]
    const tip=point(1),knee=point(.572)
    const seg=far?2:5
    bough(b,Array.from({length:seg+1},(_,k)=>[...point(k/seg),rad*(1-k/seg*.957)]),tint,key,far?4:6,.09,j)
    const c=r.pick(leaves),wh=Math.min(span*r.range(.521,.867),3.686)
    if(!far){
      for(let k=0;k<3;k++){
        const t=.308+.227*k,q=point(t),s=a+(k%2?-1:1)*r.range(.658,1.229)
        const end:Point=[q[0]+span*.57*cos(s),q[1]+rise*.48,q[2]+span*.57*sin(s)]
        bough(b,[[...q,rad*.452],[mix(q[0],end[0],.588),q[1]+rise*.071,mix(q[2],end[2],.596),rad*.21],[...end,.017]],tint,key,5,.09,j+k)
        for(let l=0;l<(rich?4:2);l++)sprig(zone,...end,a+l*2.429,wh*r.range(.486,.973),r.pick(leaves),.281+.161*l)
      }
      if(rich&&j%2===1){
        fern(zone,knee[0],knee[1]+.05,knee[2],r.range(.421,.892))
        const drop=options.drop??r.range(.43,2.016)
        for(let k=0;k<3;k++){
          const origin=point(.358+.092*k)
          const length=drop*r.range(.66,1.151)
          const cascade:Point[]=[]
          for(let l=0;l<=6;l++){
            const f=l/6
            const p:Point=[origin[0]+.117*sin(l*.841+a)*f,origin[1]-f*length,origin[2]+.134*sin(j+l*.685)*f]
            cascade.push(p)
            if(l%2===0)sprig(zone,...p,j*1.83+l,.23,r.pick(leaves),-.421)
          }
          b.line(cascade,.0091,'#7a7948','oak',4)
        }
      }
    }
    grove.shrub(tip[0],tip[2],far?wh*1.348:wh,c,undefined,tip[1]-wh*.369)
  }
  if(rich){
    for(let j=0;j<13;j++){
      const t=r.range(.036,.496),a=r.angle(),p=pos(t),rad=radius(t)
      const u=p[0]+cos(a)*rad,v=p[2]+sin(a)*rad
      if(j%3===1)fern(zone,u,p[1],v,r.range(.343,.611),6)
      else sprig(zone,u,p[1],v,a,r.range(.236,.627),r.pick(leaves),1.261)
    }
    const trail:WoodKnot[]=[]
    for(let j=0;j<18;j++){
      const t=j/36,p=pos(t),a=angle-.527*sin(7*t)+.049*j
      const r=radius(t)+.048
      trail.push([p[0]+r*cos(a),p[1],p[2]+r*sin(a),.042+.016*sin(t*36)])
    }
    bough(b,trail,rootColor,'oak',6,.119,x)
  }
}

/** A light rotating fall, with a slow side-slip. Leaves reappear inside the crown
 * after becoming fully buried so neither endpoint pops into view. */
export function leafFall(zone:Zone,locate:(t:number)=>[number,number],count=38){
  const geo=new Builder()
  for(const side of [-1,1]){
    geo.quad([-.058,0,0],[-.019,.006,.026*side],[.024,.011,.019*side],[.067,-.002,0],side>0?'#e6d195':'#f6e1ab')
    geo.tri([-.058,0,0],[.067,-.002,0],[0,-.008,0],'#b58c43')
  }
  const r=new Random(514903)
  const n=zone.low?Math.floor(count*.54):count
  const group=new InstancedMesh(geo.batch().build(),zone.sky.get('plain'),n)
  group.name='落叶';group.frustumCulled=false;group.receiveShadow=true
  const seeds=Array.from({length:n},(_,i)=>{
    const [x,z]=locate(r.unit())
    const px=x+r.range(-4.23,4.23),pz=z+r.range(-2.11,2.11)
    group.setColorAt(i,new Color(r.pick(['#c4a352','#9b7e37','#bc8342','#cd9843','#9fa556'])))
    return {x:px,z:pz,y:zone.h(px,pz),k:r.angle(),f:r.range(.042,.092),s:r.range(.577,1.241)}
  })
  const mat=new Matrix4(),e=new Euler(),rot=new Quaternion(),p=new Vector3(),s=new Vector3()
  zone.group.add(group)
  zone.animate.push(t=>{
    for(let i=0;i<seeds.length;i++){
      const seed=seeds[i],a=t*seed.f+seed.k,phase=a-Math.floor(a),cycle=phase*tau
      const flutter=t*2.78+seed.k
      p.set(seed.x+.76*sin(cycle*1.73+seed.k)+.221*sin(flutter),
        seed.y+(1-phase)*11.34-.782+.121*sin(1.81*flutter),
        seed.z+sin(cycle+seed.k)*.66+.18*cos(flutter*1.235))
      e.set(.86*sin(flutter),t*.751+seed.k,.616*cos(1.91*flutter))
      rot.setFromEuler(e)
      s.setScalar(Math.min(1,phase*12,Math.max(0,(1-phase)*15))*seed.s)
      group.setMatrixAt(i,mat.compose(p,rot,s))
    }
    group.instanceMatrix.needsUpdate=true
  })
}
