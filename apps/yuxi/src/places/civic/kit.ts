import { ShapeUtils, Vector2 } from 'three'
import { along, cos, dist, mix, pi, polar, sin, tau, type Paint, type Point, type XZ } from '../../world/math'
import { surfaces, type Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

/** Horizontal irregular stone fields. Texture coordinates stay continuous across triangles. */
export function pavement(b:Builder, outline:XZ[], y:number, tint:Paint, mat='flagstone', depth=0){
  const pts=outline.map(([x,z])=>new Vector2(x,z))
  const k=surfaces[mat]??1,batch=b.batch(mat)
  const p=([x,z]:XZ,h=y)=>b.point(x,h,z)
  const triangles=ShapeUtils.triangulateShape(pts,[])
  for(const [a,m,c] of triangles){
    const uv=[a,c,m].flatMap(i=>[outline[i][0]/k,outline[i][1]/k])
    batch.surface(p(outline[a]),p(outline[c]),p(outline[m]),null,tint,uv)
  }
  if(!depth)return
  for(let i=0;i<outline.length;i++){
    const a=outline[i],c=outline[(i+1)%outline.length]
    batch.surface(p(a,y-depth),p(c,y-depth),p(c),p(a),tint)
  }
}

/** Keep the physical stair landing inside its mitred edges. */
export function flatDeck(zone:Zone,outline:XZ[],y:number){
  const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1])
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  zone.nav.decks.add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,(x,z)=>{
    let inside=false
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [ax,az]=outline[i],[bx,bz]=outline[j]
      if((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))inside=!inside
    }
    return inside?y:-1e4
  })
}

export function rim(b:Builder,cx:number,cz:number,y:number,inner:number,outer:number,h:number,tint:Paint,mat='plain',start=0,end=tau,steps=72){
  const at=(r:number,i:number,lift:number):Point=>{
    const a=mix(start,end,i/steps)
    return [cx+r*cos(a),y+lift,cz+r*sin(a)]
  }
  const k=surfaces[mat]??1
  for(let i=0;i<steps;i++){
    const top=[at(inner,i,h),at(inner,i+1,h),at(outer,i+1,h),at(outer,i,h)] as [Point,Point,Point,Point]
    if(inner===0)b.tri(top[0],top[2],top[3],tint,mat)
    else b.quad(...top,tint,mat,top.flatMap(([x,,z])=>[x/k,z/k]))
    if(h>.001)for(const r of [inner,outer]){
      if(r<=0)continue
      b.quad(at(r,i,0),at(r,i+1,0),at(r,i+1,h),at(r,i,h),tint,mat)
    }
  }
}

export function curbLine(zone:Zone, a:XZ, b:XZ, y:number, y2=y, size=1){
  const g=zone.b,n=Math.max(1,Math.round(dist(a,b)/(1.88*size)))
  const p=(t:number,h:number):Point=>{
    const [x,z]=along(a,b,t)
    return [x,mix(y,y2,t)+h*size,z]
  }
  const theta=Math.atan2(a[1]-b[1],b[0]-a[0])
  const chalk='#d8d9cf',tone='#e5e5dc'
  for(let j=0;j<=n;j++){
    const [x,h,z]=p(j/n,0)
    g.at(x,h,z,theta,()=>{
      g.box(0,.49,0,.172,.995,.172,chalk,'plaster')
      g.box(0,.118,0,.23,.226,.23,'#bebfb6','plaster')
      g.box(0,.977,0,.202,.07,.202,tone)
      g.box(0,1.044,0,.144,.071,.144,chalk)
      g.cyl(0,1.08,0,.115,.083,tone,'plain',8,.072)
      g.cyl(0,1.163,0,.072,.062,tone,'plain',8,.009)
    },size)
    if(j===n)continue
    const part=(q:number)=> (j+q)/n
    for(const [up,thick,wide] of [[.079,.148,.246],[.279,.145,.116],[.699,.166,.117],[.893,.082,.132]]){
      g.beam(p(part(0),up),p(part(1),up),wide*size,thick*size,up>.71?tone:chalk,'plaster')
    }
    for(const side of [-1,1]){
      const u=part(.5+side*.366)
      g.beam(p(u,.235),p(u,.712),.111*size,.23*size,chalk,'plaster')
      const pt=(k:number):Point=>p(part(.5+side*(.219+.072*cos(k))),.478+.118*sin(k))
      for(let k=0;k<7;k++){
        const lo=k*tau/7,hi=(k+1)*tau/7
        g.beam(pt(lo),pt(hi),.102*size,.084*size,chalk)
      }
      g.beam(p(part(.5+side*.203),.457),p(part(.5+side*.374),.543),.101*size,.066*size,tone)
    }
  }
  zone.nav.rail(a,b,.205*size)
}

export function stoneSteps(zone:Zone, a:XZ, b:XZ, w:number, lo:number,hi:number,count:number,rail=true){
  const g=zone.b,ang=Math.atan2(b[0]-a[0],b[1]-a[1]),d=dist(a,b)/count
  for(let i=0;i<count;i++){
    const [x,z]=along(a,b,(i+.5)/count),top=mix(lo,hi,(i+1)/count)
    const y=top-lo+.36
    g.box(x,top-y*.5,z,w,y,d+.016,'#cec2ac','flagstone',ang)
    const [xx,zz]=along(a,b,(i+.05)/count)
    g.box(xx,top-.024,zz,w+.014,.051,.055,'#eeeadf','plain',ang)
    zone.nav.platform(x,z,top,w,d+.013,ang)
  }
  if(rail)for(const s of [-1,1]){
    const left=along(a,b,0,w*s*.48),right=along(a,b,1,w*s*.48)
    curbLine(zone,left,right,lo+.07,hi,.844)
  }
}

/** Glazed bushy hedge with a dense, irregular leaf edge. */
export function hedge(zone:Zone,a:XZ,b:XZ,h:number,w:number,y:number,c='#597c31',flower?:string){
  const g=zone.b
  const d=dist(a,b),n=Math.max(2,Math.ceil(d/Math.max(.48,h*.62)))
  const tint=flower?'#4e7334':c
  g.beam([a[0],y+h*.406,a[1]],[b[0],y+h*.406,b[1]],w,h*.86,tint,'meadow')
  for(let i=0;i<n;i++){
    const [x,z]=along(a,b,(i+.5)/n,.138*w*sin(i*3.99))
    zone.grove.shrub(x,z,.71*h+.13*w,c,flower,y+.35*h)
  }
  zone.nav.rail(a,b,.476*w+.067)
}

export function cityRim(zone:Zone,min:number,amount:number,heightScale=1){
  const {b,rng:r}=zone
  for(let i=0;i<amount;i++){
    const a=tau*i/amount+r.range(-.063,.063)
    const [x,z]=polar(0,0,r.range(min,min+47),a)
    const y=zone.h(x,z)
    if(y<.11&&zone.nav.min>=0)continue
    const h=r.range(5.3,21.4)*heightScale
    const d=r.range(5,11),w=r.range(5,12)
    const wall=r.pick(['#bac4cd','#c5b6ad','#dad6c7','#e1d7ca','#acb1b6'])
    b.at(x,y,z,Math.round(a*4/pi)*pi/4,()=>{
      b.box(0,h/2-2.11,0,w,h+4.22,d,wall,'facade')
      b.box(0,h+.11,0,w+.38,.28,d+.32,'#a9a9a4')
      b.box(w*.243,h+.69,-d*.233,w*.316,1.04,d*.336,'#d0c7b6')
      for(const side of [-1,1]){
        b.box(side*w*.487,h*.5,d*.48,.32,h,.52,'#d6cfc1')
        b.box(0,h*.55,side*d*.51,w*.16,h*.93,.36,'#667f8f','glass')
      }
    })
  }
}

export function gardenLamp(zone:Zone,x:number,z:number,y:number,s=1){
  const b=zone.b
  b.cyl(x,y,z,.107*s,.42*s,'#2a403e','steel',10)
  b.cyl(x,y+.36*s,z,.063*s,3.06*s,'#445456','steel',10,.046*s)
  b.cyl(x,y+3.264*s,z,.136*s,.176*s,'#3b4242','steel',10,.216*s)
  b.oval(x,y+3.552*s,z,.193*s,.251*s,.193*s,'#fcdea2','lit#ffe3aa',12,8)
  b.cyl(x,y+3.698*s,z,.245*s,.209*s,'#283832','steel',10,.044*s)
  zone.nav.disk(x,z,.211)
  b.light(x,y+2.21*s,z,1.09*s)
}
