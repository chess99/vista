import { CatmullRomCurve3, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { clamp, cos, mix, pi, shade, sin, tau, type Point, type XZ } from './math'
import { Builder } from './mesh'
import type { Zone } from './zone'

export type VehicleKind='sedan'|'suv'|'van'|'bus'
export type VehicleOptions={
  kind?:VehicleKind
  color?:string
  /** Constant pavement elevation. Otherwise use the walkable surface. */
  y?:number
  detail?:boolean
  /** Only parked vehicles have a collision footprint. */
  block?:boolean
  /** Metres per second. */
  speed?:number
  /** A closed street circuit, or an open road whose end points lie beyond the view. */
  loop?:boolean
}

const shapes={
  sedan:{w:1.81,l:4.58,h:1.467,r:.328,axle:1.384},
  suv:{w:1.91,l:4.73,h:1.721,r:.364,axle:1.432},
  van:{w:1.95,l:5.05,h:1.943,r:.352,axle:1.527},
  bus:{w:2.48,l:8.88,h:3.137,r:.464,axle:2.631}
}
const rubber='#262325',rim='#adb5b7',chrome='#c4c6be',gap='#272c30',glass='#263c4b'
const tail='#a32b23',beam='#e8e7d8',trim='#505456'

function axlePair(b:Builder,kind:VehicleKind,fine:boolean){
  const {r,w}=shapes[kind]
  const n=fine?16:11
  for(const s of [-1,1]){
    const p=(a:number):Point=>[s*(w*.5+a),0,0]
    b.stick(p(-.229),p(-.009),r,r,rubber,'plain',n)
    b.stick(p(-.051),p(.006),r*.739,r*.753,'#343537','plain',n)
    b.stick(p(.007),p(.016),r*.638,r*.571,rim,'plain',n)
    b.stick(p(.016),p(.03),r*.452,r*.452,'#495155','plain',n)
    b.stick(p(.029),p(.041),r*.184,r*.193,chrome,'plain',8)
    if(fine)for(let i=0;i<6;i++){
      const a=tau*i/6,x=s*(w*.5+.031)
      b.beam([x,r*.13*cos(a),r*.13*sin(a)],[x,r*.516*cos(a),r*.516*sin(a)],.034,.046,rim)
    }
  }
}

function coach(b:Builder,color:string,detail:boolean){
  const {w,l,h}=shapes.bus
  const x=w/2,z=l/2
  b.box(0,1.611,0,w-.033,2.636,l-.068,color)
  b.box(0,h-.164,0,w-.138,.245,l-.251,shade(color,.926))
  b.box(0,h+.038,-.531,1.77,.171,3.361,'#c9c9bb')
  for(const s of [-1,1]){
    const xx=x*s,zz=z*s
    b.box(xx,2.056,0,.059,1.409,l-.299,gap)
    for(let i=0;i<7;i++){
      const u=(i-3)*(l-.321)/7
      if(s===-1&&(i===6||i===2)){
        b.box(xx+s*.047,1.471,u,.047,2.562,1.108,gap)
        for(const a of [-1,1])b.box(xx+s*.078,1.472,u+a*.231,.028,2.39,.397,glass,'glass')
      }else{
        b.box(xx+s*.044,2.049,u,.031,1.211,1.129,glass,'glass')
        if(detail)b.box(xx+s*.063,2.41,u,.019,.027,1.128,trim)
      }
    }
    b.box(xx+s*.006,1.244,0,.023,.131,l-.254,'#477f92')
    b.box(xx+s*.006,.979,0,.026,.26,l-.471,'#498d9d')
    b.box(0,2.039,zz,w-.084,1.633,.075,gap)
    b.box(0,1.982,zz+s*.055,w-.238,1.281,.043,glass,'glass')
    b.box(0,2.747,zz+s*.057,w*.61,.171,.047,'#273338')
    if(s>0){
      b.box(0,1.962,zz+.091,.048,1.248,.043,gap)
      for(const side of [-1,1])b.beam([side*.883,1.371,zz+.09],[side*.094,1.453,zz+.09],.021,.021,gap)
    }
    b.box(0,.499,zz,w-.139,.238,.113,'#6c7979')
    b.box(0,.738,zz+s*.056,.468,.144,.035,'#cda749')
    for(const a of [-1,1]){
      b.box(a*.913,.839,zz+s*.058,.361,.168,.073,s<0?tail:beam)
      b.box(a*.918,.693,zz+s*.039,.296,.082,.076,'#d28235')
    }
    b.beam([xx,2.646,z-.211],[xx+s*.257,2.497,z+.191],.058,.049,gap)
    b.box(xx+s*.257,2.304,z+.178,.138,.416,.191,trim)
  }
}

function passenger(b:Builder,kind:Exclude<VehicleKind,'bus'>,color:string,detail:boolean){
  const {w,l,h,r,axle}=shapes[kind]
  const half=w/2,van=kind==='van',long=kind!=='sedan'
  const belt=van?1.099:long?.986:.911
  const back=van?-.478:long?-.465:-.364,front=van?.371:.317
  const roofBack=van?-.451:long?-.387:-.213,roofFront=van?.216:long?.152:.123
  const span=(u:number)=>half*(1-.127*(2*u)**8)
  const top=(u:number)=>belt-.229*Math.max(0,u*2)**4-.121*Math.max(0,-u*2)**8
  const archRadius=r+.055
  const foot=(u:number)=>{
    const d=Math.abs(u*l)-axle
    return Math.abs(d)>archRadius?.169:r+.015+Math.sqrt(Math.max(0,archRadius**2-d*d))
  }
  const cuts=[-.5,-.481,-.445,back,roofBack,-.09,.036,roofFront,front,.408,.469,.5]
  for(const s of [-1,1]){
    const n=detail?9:5
    for(let j=0;j<=n;j++)cuts.push((s*axle+archRadius*cos(j*pi/n))/l)
    for(const side of [-1,1])cuts.push((s*axle+side*(archRadius+.008))/l)
  }
  cuts.sort((a,c)=>a-c)
  const edge=(u:number,s:number):Point=>[span(u)*s*.936,top(u),u*l]
  const side=(u:number,s:number,tier:number):Point=>[
    s*span(u)*[.957,1,.936][tier],mix(foot(u),top(u),[0,.621,1][tier]),u*l
  ]
  b.box(0,.237,0,w-.372,.156,l-.361,rubber)
  for(const z of [-axle,axle])b.stick([half-.226,r,z],[.226-half,r,z],archRadius,archRadius,'#29272a','plain',detail?14:9)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],c=cuts[i]
    if(c-a<.00007)continue
    for(const s of [-1,1]){
      b.quad(side(a,s,0),side(c,s,0),side(c,s,1),side(a,s,1),shade(color,long?.633:.826))
      b.quad(side(a,s,1),side(c,s,1),side(c,s,2),side(a,s,2),color)
      const p=side(a,s,0),q=side(c,s,0)
      b.quad(p,q,[q[0]*.774,q[1]-.022,q[2]],[p[0]*.774,p[1]-.022,p[2]],rubber)
    }
    b.quad(edge(a,-1),edge(a,1),edge(c,1),edge(c,-1),color)
  }
  const cap=(u:number,s:number):Point=>[s*half*(van?.894:.784),h-.029,u*l]
  const cabin=(u:number,s:number,t:number):Point=>{
    const v=mix(back,front,u),q=mix(roofBack,roofFront,u)
    const p=edge(v,s),a=cap(q,s)
    return [mix(p[0],a[0],t),mix(p[1],a[1],t),mix(p[2],a[2],t)]
  }
  b.quad(cap(roofBack,-1),cap(roofBack,1),cap(roofFront,1),cap(roofFront,-1),color)
  for(const s of [-1,1]){
    const u=s*.5,glassSide=s===1?1:0
    const corner=(x:number,t:number)=>cabin(glassSide,x,t)
    b.quad(side(u,-1,0),side(u,1,0),edge(u,1),edge(u,-1),color)
    b.quad(corner(-1,0),corner(1,0),corner(1,1),corner(-1,1),glass,'glass')
    b.beam(corner(-1,.048),corner(1,.048),.079,.041,gap)
    b.beam(corner(-1,.973),corner(1,.973),.082,.052,color)
    b.box(0,.317,s*(l*.5-.042),w*.887,.207,.143,shade(color,.681))
    b.box(0,.354,s*(l*.5+.047),w*.634,.13,.063,gap)
    b.box(0,.454,s*(l*.5+.084),.432,.117,.025,'#486584')
    if(s===1){
      b.box(0,.586,l*.5+.019,.861,.122,.057,gap)
      if(detail)for(const y of [.562,.594,.623])b.box(0,y,l*.5+.049,.789,.009,.018,'#a0a9a7')
    }
    if(detail)for(const k of [-1,1]){
      b.beam([k*w*.267,.391,s*(l*.5+.077)],[k*w*.369,.358,s*(l*.5+.076)],.034,.041,chrome)
      b.beam([k*w*.374,top(u)-.128,s*(l*.5+.045)],[k*w*.434,top(u)-.104,s*(l*.5-.076)],.073,.093,s>0?beam:tail)
    }
    for(const k of [-1,1]){
      const y=top(u)-.115
      b.box(k*w*.317,y,s*(l*.5+.024),.368,.124,.054,s<0?tail:beam)
      b.box(k*w*.403,y,s*(l*.5+.027),.037,.111,.062,'#d89141')
    }
    const bays=long?3:2
    for(let i=0;i<bays;i++){
      const u=i/bays,v=(i+1)/bays
      b.quad(cabin(u,s,0),cabin(v,s,0),cabin(v,s,1),cabin(u,s,1),glass,'glass')
      b.beam(cabin(u,s,0),cabin(u,s,.997),.077,.067,i?gap:color)
      if(detail){
        const z=mix(back,front,u+.07)
        b.box(s*(span(z)-.027),belt-.127,z*l,.067,.031,.166,chrome)
        if(i>0){
          const pos=mix(back,front,u)
          const hi=side(pos,s,2),mid=side(pos,s,1),low=side(pos,s,0)
          b.line([[hi[0]+.005*s,hi[1],hi[2]],[mid[0]+.004*s,mid[1],mid[2]],[low[0]+.004*s,low[1]+.069,low[2]]],.006,trim,'plain',5)
        }
      }
    }
    b.beam(cabin(1,s,0),cabin(1,s,1),.083,.067,color)
    b.beam(cabin(0,s,1),cabin(1,s,1),.067,.056,color)
    b.beam(cabin(0,s,0),cabin(1,s,0),.043,.037,trim)
    b.box(s*half*.977,.224,0,.052,.114,(axle-r)*1.941,long?gap:shade(color,.816))
    b.box(s*(half+.064),belt+.059,(front-.087)*l,.217,.106,.157,shade(color,.839))
    b.box(s*half,belt+.012,(front-.087)*l,.218,.059,.084,gap)
    if(long&&detail)b.beam(cabin(.06,s*.92,1.039),cabin(.88,s*.92,1.039),.048,.046,trim)
  }
}

function body(b:Builder,kind:VehicleKind,color:string,detail:boolean){
  if(kind==='bus')coach(b,color,detail)
  else passenger(b,kind,color,detail)
}

/** Vehicle origin is the ground under its center, with the nose along local +Z. */
export function parkedCar(zone:Zone,x:number,z:number,yaw:number,options:VehicleOptions={}){
  const {kind='sedan',color='#e5e4de',detail=true,block=true}=options
  const {b,nav}=zone
  const {w,l,r,axle}=shapes[kind]
  const y=options.y??nav.height(x,z)
  const pitch=options.y===undefined?incline(zone,x,z,sin(yaw),cos(yaw),axle):0
  const draw=(g:Builder)=>{
    body(g,kind,color,detail)
    for(const s of [-1,1])g.at(0,r,s*axle,0,()=>axlePair(g,kind,detail))
  }
  if(Math.abs(pitch)<.042){
    b.at(x,y,z,yaw,()=>draw(b))
  }else{
    const g=new Builder(),group=new Group()
    draw(g);g.finish(group,zone.sky.get)
    group.position.set(x,y,z);group.rotation.set(pitch,yaw,0,'YXZ')
    group.name='坡道停车';zone.group.add(group)
  }
  if(block)nav.wall(x,z,w+.023,l+.054,yaw)
  // Overlapping contact patches keep the shade under turns in the road.
  const n=kind==='bus'?4:3
  for(let i=0;i<n;i++){
    const t=(i/(n-1)-.5)*(l-w*.903)
    zone.grove.shadow(x+t*sin(yaw),y-t*sin(pitch),z+t*cos(yaw),w*1.331,w*1.331)
  }
}

function incline(zone:Zone,x:number,z:number,dx:number,dz:number,axle:number){
  const dh=zone.nav.height(x+dx*axle,z+dz*axle)-zone.nav.height(x-dx*axle,z-dz*axle)
  return -Math.atan2(clamp(dh,-axle,axle),axle*2)
}

/** Project a soft body and cabin shadow on the local road plane. Moving traffic
 * stays out of the cached terrain shadow map, avoiding stationary ghost outlines. */
function roadShade(zone:Zone,kind:VehicleKind){
  const {w,l,h}=shapes[kind]
  const id='roadShade:'+kind
  let mat=zone.surfaces.get(id)
  if(!mat){
    mat=new ShaderMaterial({
      side:DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,
      uniforms:{...zone.sky.shared,carExtent:{value:new Vector3(w,l,h)}},
      vertexShader:`
        varying vec2 point;
        varying vec3 sun;
        uniform vec3 sunVec;
        void main(){
          point=position.xz;
          sun=sunVec*mat3(modelMatrix);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 point;
        varying vec3 sun;
        uniform vec3 carExtent;
        uniform float dusk,night;
        float box(vec2 p,vec2 halfSize){
          vec2 v=abs(p)-halfSize;
          return length(max(v,vec2(0.)))+min(max(v.x,v.y),0.);
        }
        void main(){
          float d=box(point,carExtent.xy*vec2(.421,.392));
          float contact=1.-smoothstep(-.261,.487,d);
          vec2 projection=sun.xz*min(carExtent.z/max(.22,sun.y),4.66);
          float front=7.;
          for(int j=0;j<7;j++){
            float f=float(j)*.138+.13;
            vec2 q=point+projection*f;
            float height=f<.54?.465:${kind==='bus'?'.451':kind==='van'?'.394':'.282'};
            front=min(front,box(q,carExtent.xy*vec2(.451,height)));
          }
          float shade=(1.-smoothstep(-.014,.187+.17*dusk,front))*(1.-.924*night);
          gl_FragColor=vec4(.004,.006,.008,.454*contact+.273*shade);
          #include <colorspace_fragment>
        }`
    })
    mat.name='shade'
    zone.surface(id,mat)
  }
  const surface=new Mesh(new PlaneGeometry(w+10,l+10).rotateX(-pi/2),mat)
  surface.name='shade';surface.position.y=.031;surface.renderOrder=1
  return surface
}

export function movingCar(zone:Zone,route:XZ[],offset:number,options:VehicleOptions={}){
  const {kind='sedan',color='#e3e5e4',detail=false,speed=8,loop=false}=options
  const {r,axle}=shapes[kind]
  const path=new CatmullRomCurve3(route.map(([x,z])=>new Vector3(x,0,z)),loop,'centripetal')
  const length=path.getLength()
  const group=new Group(),wheels=new Group(),g=new Builder()
  group.name='行车'
  body(g,kind,color,detail)
  g.finish(group,zone.sky.get,false)
  axlePair(g,kind,detail)
  g.finish(wheels,zone.sky.get,false)
  group.add(roadShade(zone,kind))
  const rear=wheels.clone()
  wheels.position.set(0,r,axle);rear.position.set(0,r,-axle)
  group.add(wheels,rear);zone.group.add(group)
  const p=new Vector3(),dir=new Vector3()
  const update=(time:number)=>{
    const distance=offset*length+time*speed
    const t=(distance/length%1+1)%1
    path.getPointAt(t,p);path.getTangentAt(t,dir)
    const y=options.y??zone.nav.height(p.x,p.z)
    const pitch=options.y===undefined?incline(zone,p.x,p.z,dir.x,dir.z,axle):0
    group.position.set(p.x,y,p.z)
    group.rotation.set(pitch,Math.atan2(dir.x,dir.z),0,'YXZ')
    wheels.rotation.x=rear.rotation.x=(distance/r)%tau
  }
  update(zone.sky.shared.clock.value)
  zone.animate.push(update)
  return group
}
