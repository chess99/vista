import { pi, sin, cos, tau, mix, shade, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { lantern } from '../../world/architecture'

const red='#9a3424',wood='#682f20',gilt='#deb460',indigo='#237976',lip='#482619'
const ochre='#d2782b'

/** A concave clay-tile surface. The ends curl upward much more than the middle
 * of each side. The exposed hip caps and soffit are geometry on both sides.
 */
export function tentRoof(b:Builder,n:number,radius:number,y:number,rise:number,tint=ochre,apex=.037) {
  const pt=(k:number,s:number,t:number,d=0):Point=>{
    const a=k*tau/n,c=(k+1)*tau/n
    const r=mix(apex,radius,t)
    const eave=radius*.172*t**2.65*Math.abs(2*s-1)**3.76
    return [r*mix(cos(a),cos(c),s),y+rise*Math.max(0,1-t)**1.788+eave+d,r*mix(sin(a),sin(c),s)]
  }
  const nx=Math.max(8,Math.ceil(2*radius*sin(pi/n)/.242)),ny=7
  for(let i=0;i<n;i++) {
    for(let j=0;j<nx;j++){
      const u=j/nx,v=(j+1)/nx
      for(let k=0;k<ny;k++){
        const t=k/ny,w=(k+1)/ny
        const tex=[j*.064,t*radius*.409,(j+1)*.064,t*radius*.409,(j+1)*.064,w*radius*.409,j*.064,w*radius*.409]
        b.quad(pt(i,u,t),pt(i,v,t),pt(i,v,w),pt(i,u,w),shade(tint,.944+.033*sin(j*1.41+k*.217)),'tileRoof',tex)
        b.quad(pt(i,u,t,-.109),pt(i,u,w,-.109),pt(i,v,w,-.109),pt(i,v,t,-.109),wood,'timber')
      }
      b.beam(pt(i,u,1,-.107),pt(i,v,1,-.107),.136,.128,lip,'timber')
      b.beam(pt(i,u,1,-.164),pt(i,v,1,-.164),.127,.032,gilt)
      b.stick(pt(i,u,.973,.017),pt(i,u,1.015,.017),.057,.062,shade(tint,1.22),'glaze',7)
      if(j%2===0)for(let k=3;k<ny;k++)b.beam(pt(i,u,k/ny,-.125),pt(i,u,(k+1)/ny,-.125),.072,.073,wood)
    }
    const a=tau*i/n
    for(let j=0;j<ny;j++)b.beam(pt(i,0,j/ny,.056),pt(i,0,(j+1)/ny,.056),.168,.17,tint,'glaze')
    const p=pt(i,0,1,.084)
    const h:Point=[p[0]+.136*cos(a),p[1]+.113,p[2]+.136*sin(a)]
    b.stick(p,h,.107,.063,tint,'glaze',8)
    b.stick(h,[p[0]+.224*cos(a),p[1]+.235,p[2]+.224*sin(a)],.064,.012,shade(tint,1.14),'glaze',7)
    b.oval(p[0],p[1]+.092,p[2],.081,.116,.081,shade(tint,1.26),'glaze',8,5)
    const root=pt(i,0,.91,.069)
    b.oval(root[0],root[1]+.04,root[2],.093,.113,.093,shade(tint,.824),'glaze',7,5)
  }
  if(apex<.16)b.turn(0,y+rise-.113,0,[[.22,0],[.18,.136],[.079,.154],[.142,.277],[.046,.396],[.012,.681]],tint,'glaze')
}

/** Ridge pavilion. A single yellow glazed roof over a six-sided column ring. */
export function summitPavilion(zone:Zone,x:number,y:number,z:number,size=1,yaw=0,tint=ochre) {
  const {b,nav}=zone
  b.at(x,y,z,yaw,()=>{
    const n=6
    const pt=(i:number,r:number,h:number):Point=>[r*cos(i*tau/n),h,r*sin(i*tau/n)]
    b.cyl(0,-1.17,0,2.36,1.019,'#8e7d6a','brick',24)
    b.cyl(0,-.173,0,2.468,.173,'#d4cbaf','flagstone',24)
    for(let i=0;i<n;i++) {
      const [xx,,zz]=pt(i,1.816,0)
      const q=b.point(xx,0,zz)
      nav.disk(q.x,q.z,.173+.119*size)
      b.cyl(xx,0,zz,.189,.184,'#a19280','rock',9)
      b.cyl(xx,.17,zz,.127,2.871,red,'timber',13,.108)
      for(const k of [.24,2.521,2.779])b.cyl(xx,k,zz,.137,.037,gilt,'plain',12)
      for(const [h,w,c] of [[2.558,.138,wood],[2.677,.127,indigo],[2.781,.047,gilt],[2.872,.121,red],[2.998,.171,wood]] as const){
        b.beam(pt(i,1.816,h),pt(i+1,1.816,h),.172,w,c,'timber')
      }
      for(let j=0;j<4;j++)b.box(xx,2.744+.135*j,zz,.26+.174*j,.126,.36+.107*j,j%2?red:indigo,'timber',-i*pi/3)
      for(const sign of [-1,1]){
        const q=pt(i+sign,1.816,2.548)
        b.beam([xx,2.079,zz],[mix(xx,q[0],.249),2.611,mix(zz,q[2],.249)],.091,.104,indigo,'timber')
      }
      b.beam([xx,2.814,zz],pt(i,2.58,3.212),.121,.162,red,'timber')
      if(i===1||i===4)continue
      for(const h of [.45,.947])b.beam(pt(i,1.826,h),pt(i+1,1.826,h),h<.5?.349:.126,.084,wood,'timber')
      const a=pt(i,1.821,.47),c=pt(i+1,1.821,.47)
      for(let j=1;j<6;j++)b.cyl(mix(a[0],c[0],j/6),.48,mix(a[2],c[2],j/6),.031,.47,red,'timber',6)
      const p=b.point(...a),q2=b.point(...c)
      nav.rail([p.x,p.z],[q2.x,q2.z],.218)
    }
    b.cyl(0,2.961,0,1.902,.192,wood,'timber',12)
    b.cyl(0,2.913,0,1.774,.076,indigo,'timber',12)
    b.cyl(0,2.881,0,.993,.064,gilt,'timber',12)
    b.light(0,2.06,0,.823)
    tentRoof(b,n,2.741,3.117,1.613,tint)
  },size)
  nav.decks.add(x,z,2.412*size,2.412*size,(a,c)=>Math.hypot(x-a,z-c)<2.411*size?y:-1e4)
}

export function tiledHall(zone:Zone,x:number,y:number,z:number,w:number,d:number,rotation:number,body:string,tiles:string,height:number,entry=false) {
  const b=zone.b
  b.at(x,y,z,rotation,()=>{
    const h=height,depth=d/2
    b.box(0,.018,0,w+.263,.746,d+.198,'#8b8377','brick')
    b.box(0,h*.5,0,w,h,d,body,'plaster')
    b.box(0,h+.118,0,w+.392,.27,d+.38,wood,'timber')
    b.box(0,h+.263,0,w+.48,.118,d+.434,indigo,'timber')
    b.box(0,h+.365,0,w+.58,.204,d+.64,wood,'timber')
    for(const sign of [-1,1]){
      for(const j of [-1,1]){
        const xx=sign*(w*.5+.041),zz=d*.226*j
        b.box(xx,h*.51,zz,.11,h*.332,d*.258,'#dac89a','flagstone')
        b.box(xx+.055*sign,h*.51,zz,.07,h*.282,d*.229,'#354441','glass')
        for(let k=-2;k<=2;k++)b.box(xx+.103*sign,h*.51,zz+d*.041*k,.068,h*.291,.037,wood)
        for(let k=-1;k<=1;k++)b.box(xx+.12*sign,h*(.506+k*.082),zz,.058,.037,d*.236,wood)
      }
      for(let j=0;j<11;j++){
        const xx=(j/10-.5)*(w-.092)
        b.beam([xx,h+.21,sign*(depth-.34)],[xx,h+.43,sign*(depth+.855)],.079,.093,wood)
      }
      b.box(sign*(w*.5-.094),h*.55,-depth,.197,h*.981,.16,red,'timber')
      b.box(sign*(w*.5-.094),h*.55,depth,.197,h*.981,.16,red,'timber')
    }
    const rearBays=w<4.37?1:3
    for(let j=0;j<rearBays;j++){
      const xx=(j-(rearBays-1)*.5)*1.576
      b.box(xx,h*.537,-depth-.057,1.181,h*.371,.128,wood,'timber')
      b.box(xx,h*.537,-depth-.139,1.044,h*.306,.063,'#302b25')
      for(let k=-2;k<=2;k++)b.box(xx+k*.183,h*.53,-depth-.186,.043,h*.337,.033,red)
    }
    const over=w/2+.851
    const pt=(a:number,t:number,s:number,dy=0):Point=>[
      a*(over-t*d*.166), h+.48+t*t*.817+.614*t+Math.abs(a)**5*(1-t)**2*.413+dy,(depth+.906)*(1-t)*s
    ]
    for(const s of [-1,1]){
      for(let i=-7;i<7;i++){
        const a=i/7,c=(i+1)/7
        for(let j=0;j<6;j++){
          b.quad(pt(a,j/6,s),pt(c,j/6,s),pt(c,(j+1)/6,s),pt(a,(j+1)/6,s),tiles,'tileRoof',
            [a*over/3.6,j*.184,c*over/3.6,j*.184,c*over/3.6,(j+1)*.184,a*over/3.6,(j+1)*.184])
        }
        b.beam(pt(a,0,s),pt(c,0,s),.184,.17,tiles,'glaze')
        b.beam(pt(a,0,s,-.151),pt(c,0,s,-.151),.118,.089,wood,'timber')
      }
      for(const end of [-1,1]){
        b.tri(pt(end,0,s),pt(end,1,s),[end*w*.5,h,0],tiles,'tileRoof')
        b.beam(pt(end,0,s),pt(end,1,s),.188,.187,tiles,'glaze')
      }
    }
    b.beam(pt(-1,1,1,.051),pt(1,1,1,.051),.287,.216,tiles,'glaze')
    for(const sign of [-1,1]){
      const p=pt(sign,1,1,.051)
      b.stick(p,[p[0]+sign*.16,p[1]+.364,0],.156,.047,tiles,'glaze',8)
    }
    if(!entry){
      const count=w<4.37?1:3
      for(let j=0;j<count;j++){
        const x=(j-(count-1)*.5)*(w/count)
        b.box(x,h*.514,depth+.069,w/count*.713,h*.804,.147,wood,'timber')
        b.box(x,h*.586,depth+.149,w/count*.672,h*.371,.073,'#332b20')
        for(let k=-3;k<=3;k++)b.box(x+k*w/count*.087,h*.585,depth+.207,.048,h*.37,.054,red,'timber')
        for(let k=-1;k<=1;k++)b.box(x,h*(.585+k*.107),depth+.225,w/count*.661,.034,.055,'#9c4d29','timber')
      }
      return
    }
    b.box(0,1.59,depth+.075,1.753,2.891,.156,'#401e13','timber')
    for(const s of [-1,1]){
      b.box(s*.421,1.525,depth+.167,.82,2.614,.092,'#6e3422','timber')
      for(const h of [.497,1.787,2.654]){
        b.box(s*.421,h,depth+.227,.81,.106,.053,'#5b2619','timber')
        for(let k=0;k<4;k++)b.oval(s*(.147+k*.183),h,depth+.269,.028,.029,.031,'#c0a16a','steel',8,4)
      }
      b.oval(s*.19,1.389,depth+.22,.117,.116,.046,'#aa884c','steel')
      const ring:Point[]=Array.from({length:12},(_,j)=>[s*.191+.075*cos(j*tau/11),1.313+.078*sin(j*tau/11),depth+.284])
      b.line(ring,.021,'#d1ae61','steel')
      b.box(1.637*s,1.829,depth+.041,.373,2.819,.148,'#6f2e21','timber')
      b.box(1.637*s,1.829,depth+.121,.284,2.698,.018,'#aa301c','timber')
      b.box(2.67*s,1.817,depth+.041,1.257,1.923,.14,'#662c1b','timber')
      b.box(2.67*s,1.844,depth+.121,1.107,1.728,.056,'#23332e')
      for(let k=-3;k<=3;k++)b.box(2.67*s+k*.133,1.844,depth+.167,.032,1.719,.038,'#9e472c','timber')
      for(let k=-3;k<=3;k++)b.box(2.67*s,1.844+k*.227,depth+.193,1.113,.042,.038,'#883c25','timber')
      b.box(.93*s,1.57,depth+.143,.217,3.153,.292,'#989589','rock')
      for(let j=0;j<3;j++)b.box(.98*s,2.883+j*.147,depth+.276,.377+.143*j,.14,.588+.14*j,j%2===0?indigo:gilt)
      lantern(b,s*.729,3.047,depth+.633,.165)
    }
    for(let j=0;j<5;j++)b.box(0,2.806+j*.126,depth+.33,2.68+j*.096,.131,.371,[indigo,wood,gilt,indigo,red][j])
    for(let i=-6;i<6;i++){
      const pt=(k:number,t:number):Point=>[k*.31,3.437+.32*t+.398*(k/6)**4*(1-t),depth+1.071*(1-t)]
      b.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),ochre,'tileRoof')
      b.beam(pt(i,0),pt(i+1,0),.112,.139,ochre)
    }
    for(let j=0;j<4;j++)b.box(0,.065*(4-j),depth+.24+j*.297,2.216,.239,.36,'#b7ab94','flagstone')
  })
  zone.nav.wall(x,z,w+.022,d+.158,rotation)
}
