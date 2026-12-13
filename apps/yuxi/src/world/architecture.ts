import { Group } from 'three'
import { Builder } from './mesh'
import { along, clamp, cos, dist, mix, pi, polar, shade, sin, tau, type Point, type XZ, type Paint } from './math'
import type { Zone } from './zone'

const dark='#503125',rust='#98442c',timber='#945a35',ivory='#eee2c6',bronze='#c69242'
export function lantern(b:Builder,x:number,y:number,z:number,r=.23){
  b.light(x,y-r*1.74,z,Math.min(1.45,r*3.5))
  b.stick([x,y,z],[x,y-r*.83,z],r*.034,r*.034,dark,'plain',5)
  b.oval(x,y-r*1.74,z,r,r*1.21,r,'#fc5033','lit#df3521',16,9)
  for(const s of [-1,1]){
    b.cyl(x,y-r*1.83+s*r*1.03,z,r*.51,r*.17,bronze,'plain',10)
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8
    const pts:Point[]=[]
    for(let j=-2;j<=2;j++){
      const t=j*.522,rr=r*1.016*cos(t)
      pts.push([x+cos(a)*rr,y-r*(1.74+1.2*sin(t)),z+sin(a)*rr])
    }
    b.line(pts,r*.027,'#ffbc53','plain',4)
  }
  b.cyl(x,y-3.34*r,z,r*.036,.44*r,bronze,'plain',5)
  b.cyl(x,y-4*r,z,r*.146,.75*r,rust,'plain',7,r*.067)
}
export function railing(zone:Zone,a:XZ,b:XZ,y0:number,y1=y0,style:'wood'|'stone'|'rope'|'red'='wood',block=true){
  const g=zone.b
  const count=Math.max(1,Math.round(dist(a,b)/1.98)),stone=style==='stone',rope=style==='rope'
  const color=stone?'#c5bcaa':style==='red'?'#a63828':'#845234'
  const mat=stone?'rock':'wood'
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
  if(block)zone.nav.rail(a,b)
  const at=(t:number,h:number,side=0):Point=>{const [x,z]=along(a,b,t,side);return [x,mix(y0,y1,t)+h,z]}
  for(let i=0;i<=count;i++){
    const s=i/count,e=(i+1)/count
    const [x,y,z]=at(s,0)
    const r=rope?.074:stone?.185:.135
    if(rope){
      g.cyl(x,y-.19,z,r,.99,color,mat,9,r*.95)
      for(let j=0;j<4;j++)g.cyl(x,y+.619+j*.026,z,r+.009,.024,'#c2a87b','plain',10)
    }else{
      g.box(x,y+.409,z,r,1.043,r,color,mat,angle)
      g.box(x,y+.086,z,r+.053,.168,r+.053,stone?'#a39e90':dark,mat,angle)
      g.box(x,y+.928,z,r+.043,.073,r+.043,stone?ivory:dark,mat,angle)
      g.box(x,y+.978,z,r+.062,.034,r+.062,stone?color:bronze,'plain',angle)
      if(stone)g.oval(x,y+1.056,z,.109,.124,.109,color,'rock',8,5)
    }
    if(i===count)continue
    if(rope){
      const cord:Point[]=[]
      for(let j=0;j<=9;j++)cord.push(at((i+j/9)/count,.671-.19*sin(j*pi/9)))
      g.line(cord,.022,'#c2a785','plain',7)
    }else{
      for(const h of [.236,.83])g.beam(at(s,h),at(e,h),.107,.093,color,mat)
      g.beam(at(s,.89),at(e,.89),.14,.038,stone?ivory:'#bb8651',mat)
      if(stone)g.beam(at(s,.531),at(e,.531),.085,.47,'#ada695','rock')
      else for(let j=1;j<6;j++){
        const t=s+(e-s)*j/6
        g.beam(at(t,.26),at(t,.81),.049,.059,color,'wood')
      }
    }
  }
}
export function pier(zone:Zone,points:Point[],width:number,rails:'wood'|'stone'|'rope'|'red'|'none'='wood'){
  const g=zone.b
  const cuts:{x:number,z:number}[]=[]
  for(let i=0;i<points.length;i++){
    const a=points[Math.max(0,i-1)],p=points[i],b=points[Math.min(points.length-1,i+1)]
    const p0:XZ=[p[0],p[2]],d1=dist([a[0],a[2]],p0)||1,d2=dist([b[0],b[2]],p0)||1
    const l=[-(p[2]-a[2])/d1,(p[0]-a[0])/d1],r=[-(b[2]-p[2])/d2,(b[0]-p[0])/d2]
    const f=width*.5/Math.max(.33,1+l[0]*r[0]+l[1]*r[1])
    cuts.push({x:(l[0]+r[0])*f,z:(l[1]+r[1])*f})
  }
  for(let i=0;i<points.length-1;i++){
    const p=points[i],q=points[i+1]
    const a:XZ=[p[0],p[2]],b:XZ=[q[0],q[2]]
    const n=Math.ceil(dist(a,b)/.247)
    const edge=(t:number,s:number,h:number):Point=>[
      mix(p[0]+cuts[i].x*s,q[0]+cuts[i+1].x*s,t),mix(p[1],q[1],t)+h,
      mix(p[2]+cuts[i].z*s,q[2]+cuts[i+1].z*s,t)]
    zone.nav.path(a,b,width,p[1],q[1])
    g.quad(edge(0,-1,-.072),edge(0,1,-.072),edge(1,1,-.072),edge(1,-1,-.072),dark,'wood')
    for(let j=0;j<n;j++){
      const t=(j+.015)/n,u=(j+.985)/n,h=zone.rng.range(-.005,.004)
      const k=zone.rng.unit(),color=shade('#bd8755',zone.rng.range(.74,1.14))
      g.quad(edge(t,-1,h),edge(t,1,h),edge(u,1,h),edge(u,-1,h),color,'wood',[0,k,width/3,k,width/3,k+.071,0,k+.071])
      g.quad(edge(t,-1,h-.077),edge(t,1,h-.077),edge(t,1,h),edge(t,-1,h),timber,'wood')
      g.quad(edge(u,1,h-.077),edge(u,-1,h-.077),edge(u,-1,h),edge(u,1,h),timber,'wood')
      for(const side of [-1,1]){
        const [x,y,z]=edge((j+.5)/n,.78*side,h)
        g.cyl(x,y,z,.014,.004,'#47301f','plain',6)
      }
    }
    for(const s of [-1,1]){
      g.beam(edge(0,s,-.12),edge(1,s,-.12),.095,.219,timber,'wood')
      const count=Math.ceil(n/11)
      for(let j=0;j<count;j++){
        const [x,y,z]=edge(j/count,s*.88,-.1)
        const base=Math.max(-4,zone.h(x,z)-.44)
        if(y>base)g.cyl(x,base,z,.148,y-base,'#755036','bark',9)
      }
      const [x1,y1,z1]=edge(0,s*.946,0),[x2,y2,z2]=edge(1,s*.946,0)
      if(rails!=='none')railing(zone,[x1,z1],[x2,z2],y1,y2,rails)
    }
  }
}

export function pavilion(zone:Zone,x:number,y:number,z:number,scale=1,yaw=0,base=true){
  const g=zone.b
  zone.prop('waterside',[x,y,z],yaw,scale)
  if(base){
    g.cyl(x,y-3.42,z,3.02*scale,3.31,'#8b8173','walls',24)
    g.cyl(x,y-.246,z,3.18*scale,.246,'#ddcfaf','slate',24)
    zone.nav.decks.add(x,z,3.15*scale,3.15*scale,(a,b)=>Math.hypot(a-x,b-z)<3.15*scale?y:-1e4)
  }
  for(let i=0;i<6;i++){
    const a=i*pi/3-yaw
    const [xx,zz]=polar(x,z,2.18*scale,a)
    zone.nav.disk(xx,zz,.19+.16*scale)
    const [lx,lz]=polar(x,z,2.79*scale,a)
    lantern(g,lx,y+3.71*scale,lz,.226*scale)
  }
}
export function fishingBoat(zone:Zone,x:number,z:number,yaw:number,scale=1){
  const v=zone.prop('fishingBoat',[x,0,z],yaw,scale)
  const k=zone.rng.angle()
  zone.animate.push(t=>{
    v.position.y=.052*sin(t*1.07+k)
    v.rotation.set(.029*sin(t*.93+2*k),yaw+.019*cos(t*.63+k),.039*sin(t*1.25+k),'YXZ')
  })
  return v
}
export function sailboat(zone:Zone,x:number,z:number,yaw:number,size:number,accent='#d89951'){
  const g=new Builder()
  g.oval(0,0,0,2.46,.5,.71,'#f6edd6','plain',14,6)
  g.beam([-2.18,.28,0],[2.18,.28,0],.94,.18,timber,'wood')
  g.cyl(.32,.36,0,.046,5.89,dark,'wood',7)
  for(const [a,w,h] of [[.263,-2.38,6.14],[.387,1.92,5.3]]){
    for(let j=0;j<9;j++){
      const point=(t:number,u:number):Point=>[a+w*u*(1-t),.63+(h-.63)*t,.55*sin(u*pi)*(1-t)]
      const t=j/9,t2=(j+1)/9
      for(let k=0;k<5;k++)g.quad(point(t,k*.2),point(t,(k+1)*.2),point(t2,(k+1)*.2),point(t2,k*.2),j===1&&w<0?accent:'#fff6df')
    }
  }
  const m=new Group()
  g.finish(m,zone.sky.get,false);m.position.set(x,0,z);m.scale.setScalar(size);zone.group.add(m)
  zone.animate.push(t=>{m.position.y=.08*sin(x+t);m.rotation.set(.05*sin(t*.92+x),yaw,.027*sin(t+z))})
  return m
}

/** Curved tiled roof with extended eaves, ridge ornaments and individual drip tiles. */
export function roof(g:Builder,w:number,d:number,base:number,rise:number,tint='#3c4d50',fine=true){
  const nx=fine?Math.ceil(w/.27):8,nz=fine?6:3
  const point=(x:number,t:number,s:number,h=0):Point=>{
    const a=Math.abs(x)
    return [x*(w*.5-d*.16*t),base+rise*(.33*t+.67*t*t)+.37*a**6*(1-t)**2+h,s*(1-t)*d*.5]
  }
  for(const s of [-1,1]){
    for(let i=0;i<nx;i++){
      const x=i*2/nx-1,x2=x+2/nx
      for(let j=0;j<nz;j++){
        const t=j/nz,u=(j+1)/nz
        g.quad(point(x,t,s),point(x2,t,s),point(x2,u,s),point(x,u,s),tint,'tiles',[i*.143,j*.29,(i+1)*.143,j*.29,(i+1)*.143,(j+1)*.29,i*.143,(j+1)*.29])
        if(fine)g.stick(point(x,t,s,.02),point(x,u,s,.02),.048,.048,shade(tint,1.47),'plain',5,false)
      }
      g.beam(point(x,0,s,-.076),point(x2,0,s,-.076),.16,.153,dark,'wood')
      if(fine)g.stick(point(x,.026,s),point(x,-.012,s),.068,.073,shade(tint,1.6),'plain',8)
    }
    for(const end of [-1,1]){
      const p=point(s,0,end),top=point(s,1,end)
      g.tri(p,[s*w*.5,base,0],top,tint,'tiles')
      g.beam(p,top,.178,.203,tint,'tiles')
      if(fine)g.beam(p,[s*(w*.5+.28),base+.7,end*(d*.5+.16)],.156,.137,tint)
    }
  }
  const ridge=w*.5-d*.16
  g.beam([-ridge,base+rise+.084,0],[ridge,base+rise+.084,0],.24,.204,shade(tint,1.2),'tiles')
  if(fine)for(const s of [-1,1])g.line([[s*(ridge-.28),base+rise+.1,0],[s*ridge,base+rise+.224,0],[s*(ridge+.19),base+rise+.51,0]],.099,tint,'plain',7)
}

export type HouseSpec={
  w?:number;d?:number;floors?:number;angle?:number;y?:number;sign?:string;walls?:Paint;wood?:Paint;roof?:string;
  detail?:boolean;lanterns?:boolean;open?:boolean;scale?:number
}
export function house(zone:Zone,x:number,z:number,spec:HouseSpec={}){
  const {w=7.8,d=6.2,floors=2,angle=0,y=zone.h(x,z),sign,walls=ivory,wood=dark,detail=true,lanterns=true,open=false,scale=1}=spec
  const b=zone.b,top=floors*3.19+.17
  const f=d*.5
  b.at(x,y,z,angle,()=>{
    b.box(0,-.34,0,w+.26,.94,d+.16,'#999485','brick')
    if(!open)b.box(0,top*.5,0,w,top,d,walls,'plaster')
    else{
      for(const s of [-1,1])b.box(s*(w/2-.11),top/2,0,.22,top,d,walls,'plaster')
      b.box(0,top*.5,-f+.1,w,top,.24,walls,'plaster')
      b.box(0,.094,0,w,.12,d,'#bdb195','slate')
    }
    b.box(0,top,0,w+.24,.245,d+.27,wood,'wood')
    const modules=Math.max(2,Math.round(w/2.6))
    for(let i=0;i<=modules;i++){
      const xx=w*(i/modules-.5)
      b.box(xx,top/2,f+.07,.17,top,.187,wood,'wood')
      if(i===0||i===modules)b.box(xx,top/2,-f,.18,top,.19,wood,'wood')
      if(i===modules)continue
      for(let j=0;j<floors;j++){
        if(open&&j===0)continue
        const size=w/modules,mid=xx+size/2,door=j===0&&i===(modules>>1)
        const hh=door?2.46:1.49,cy=3.19*j+(door?1.36:1.71)
        b.box(mid,cy,f+.05,size*.79,hh,.12,wood,'wood')
        b.box(mid,cy,f+.116,size*.69,hh-.27,.032,door?'#54332a':'#27383d',door?'wood':'plain')
        if(detail){
          for(let k=-2;k<=2;k++)b.box(mid+size*.119*k,cy,f+.165,.044,hh-.12,.051,wood)
          for(let k=-1;k<=1;k++)b.box(mid,cy+hh*.265*k,f+.176,size*.745,.046,.041,wood)
          b.box(mid,cy-hh/2,f+.18,size*.83,.127,.32,wood,'wood')
          if(door)for(const side of [-1,1])b.oval(mid+side*.14,1.28,f+.218,.061,.071,.042,bronze)
        }
      }
    }
    for(let i=1;i<floors;i++){
      b.box(0,3.19*i,0,w+.24,.24,d+.19,wood,'wood')
      if(detail){
        b.box(0,3.19*i,f+.36,w+.34,.15,1.09,wood,'wood')
        b.box(0,3.19*i+.76,f+.78,w+.22,.09,.102,wood)
        for(let j=0;j<w*4;j++)b.box(j*.25-w*.5,3.19*i+.38,f+.78,.046,.77,.051,wood)
      }
    }
    roof(b,w+1.54,d+1.54,top+.226,clamp(d*.246,.94,2),spec.roof,detail)
    if(detail&&lanterns)for(const s of [-1,1])lantern(b,s*(w*.5-.64),3.08,f+.62,.265)
  },scale)
  if(detail){
    if(!open)zone.nav.wall(x,z,w*scale,(d+.43)*scale,angle)
    else {
      const a=cos(angle),s=sin(angle)
      for(const side of [-1,1])zone.nav.wall(x+side*a*w*scale*.49,z-side*s*w*scale*.49,.21,d*scale,angle)
      zone.nav.wall(x-s*f*scale,z-a*f*scale,w*scale,.22,angle)
      zone.nav.platform(x,z,y+.152*scale,w*scale,d*scale,angle)
    }
    if(sign){
      const dd=(f+.46)*scale
      zone.label(sign,[x+sin(angle)*dd,y+2.775*scale,z+cos(angle)*dd],Math.min(w-.35,sign.length*.53+.56)*scale,.688*scale,angle)
    }
  }
}

/** Wooden lattice screens, a central table, blue and gilt exposed braces. */
export function templeScreens(zone:Zone,x:number,y:number,z:number,angle:number,w:number){
  const b=zone.b
  b.at(x,y,z,angle,()=>{
    const red='#8a3422',gold='#dcab50',deep='#54251f'
    const count=Math.max(4,Math.round(w/2))
    const width=w/count
    for(let j=0;j<count;j++){
      const cx=(j+.5)*width-w*.5
      b.box(cx,1.69,0,width-.04,3.31,.17,red,'wood')
      b.box(cx,1.97,.096,width*.83,1.84,.055,'#372725')
      b.box(cx,.581,.109,width*.79,.71,.052,deep,'wood')
      b.box(cx,.598,.147,width*.62,.484,.062,red,'wood')
      for(const e of [-1,1]){
        b.box(cx+e*width*.432,1.85,.14,.052,2.42,.074,gold)
        b.box(cx+e*width*.31,1.87,.15,.048,1.57,.06,red)
      }
      for(let i=0;i<5;i++){
        b.box(cx+(i-2)*width*.105,1.98,.149,.045,1.83,.043,red)
        for(const s of [-1,1])b.box(cx+(i-2)*width*.105,1.98+s*.786,.163,.032,.32,.035,gold)
      }
      for(let i=0;i<6;i++)b.box(cx,1.215+i*.327,.157,width*.86,.043,.048,red)
      for(const h of [1,2.957])b.box(cx,h,.19,width*.9,.036,.053,gold)
      for(const h of [.171,3.14])b.box(cx,h,.18,width,.123,.142,deep,'wood')
      b.oval(cx-.5*width,1.57,.226,.078,.086,.051,gold,'plain',9,6)
    }
    for(let i=0;i<6;i++)b.box(0,3.43+i*.134,0,w,.123,.43,[deep,red,gold,'#236560','#21625b',deep][i],'wood')
    b.box(0,.94,1.54,w*.51,.146,1.11,deep,'wood')
    for(const side of [-1,1]){
      for(const e of [-1,1])b.box(w*.216*side,.417,1.54+e*.327,.194,.898,.2,red,'wood')
      b.turn(side*w*.168,1,1.54,[[.245,0],[.23,.115],[.34,.415],[.21,.61],[.101,.786],[.14,.86]],'#777f64','plain',20)
      for(let j=0;j<4;j++){
        const offset=side*(.39+j*.248)
        b.cyl(offset,1.04,1.52,.067,.404+j*.068,'#ba422e')
        b.oval(offset,1.485+j*.068,1.52,.039,.112,.039,'#ffb44a','lit#ffb64b',7,5)
      }
      lantern(b,side*w*.351,3.81,.94,.32)
    }
    const p=b.point(0,0,1.53)
    zone.nav.wall(p.x,p.z,w*.52,1.23,angle)
  })
  zone.nav.wall(x,z,w,.22,angle)
}
