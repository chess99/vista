import { DoubleSide, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, PointLight } from 'three'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { cos, sin, type Point } from '../../world/math'

export function collectionMaterials(zone:Zone){
  const display=new MeshPhongMaterial({color:'#222a2f',specular:'#3e4947',shininess:38,emissive:'#09181a'})
  zone.surface('cabinet-top',display)
  // A soft reflection from the circular lit cabinet on the dark polished floor.
  const polished=zone.sky.lambert('archive-polish')
  const start=polished.onBeforeCompile.bind(polished)
  polished.onBeforeCompile=(shader,renderer)=>{
    start(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 reflected=normalize(cityPoint-cameraPosition);
      reflected.y=-reflected.y;
      vec2 p=cityPoint.xz-vec2(1.74,-17.91);
      float d=dot(p,reflected.xz);
      float n=max(.0001,dot(reflected.xz,reflected.xz));
      float t=(-d+sqrt(max(0.,d*d+n*(44.223-dot(p,p)))))/n;
      float heightAtWall=cityPoint.y+t*reflected.y;
      float falloff=1.-smoothstep(4.04,5.21,heightAtWall);
      float sampleArc=atan(p.y+t*reflected.z,p.x+t*reflected.x);
      vec2 lines=abs(fract(cityPoint.xz/1.15+.5)-.5);
      float joint=1.-smoothstep(.0,.013,min(lines.x,lines.y));
      float exhibit=falloff*(.89+.058*sin(49.*sampleArc));
      float disc=length(p+reflected.xz*(4.924/max(.034,reflected.y)));
      vec3 tint=vec3(.026,.118,.147)*exhibit+vec3(.055,.119,.136)*(1.-smoothstep(.6,2.6,disc));
      outgoingLight=(outgoingLight*.51+tint+vec3(.018,.027,.04))*(1.-.143*joint);
      #include <opaque_fragment>
    `)
  }
  zone.surface('archive-polish',polished)
  const glass=new MeshBasicMaterial({color:'#c7f2ff',transparent:true,side:DoubleSide,depthWrite:false,opacity:.062})
  glass.forceSinglePass=true
  zone.surface('cabinet-glass',glass)
  const shade=new MeshBasicMaterial({color:'#10131b',transparent:true,depthWrite:false,side:DoubleSide,opacity:.17})
  shade.forceSinglePass=true
  zone.surface('cabinet-shadow',shade)
  const pale=new MeshLambertMaterial({side:DoubleSide,vertexColors:true,emissive:'#655f57'})
  zone.surface('gallery-white',pale)
}

export function lamp(zone:Zone,pos:Point,tint:string,power:number,distance:number){
  const m=new PointLight(tint,power,distance,2)
  m.position.set(...pos);zone.group.add(m)
}

export function lid(zone:Zone,x:number,y:number,z:number,w:number,h:number,d:number,thick=.016){
  const b=zone.b
  const glass='cabinet-glass',trim='#b7cacb'
  for(const s of [-1,1]){
    const u=x+w*.5*s,v=z+d*.5*s
    b.quad([u,y,z-d*.5],[u,y,z+d*.5],[u,y+h,z+d*.5],[u,y+h,z-d*.5],trim,glass)
    b.quad([x-w*.5,y,v],[x+w*.5,y,v],[x+w*.5,y+h,v],[x-w*.5,y+h,v],trim,glass)
    for(const t of [-1,1])b.box(u,y+h*.5,z+d*.5*t,thick,h,thick,trim,'steel')
    b.box(x,y+h,v,w+thick,thick,thick,trim,'steel')
    b.box(u,y+h,z,thick,thick,d,trim,'steel')
  }
  b.quad([x-w*.5,y+h,z-d*.5],[x-w*.5,y+h,z+d*.5],[x+w*.5,y+h,z+d*.5],[x+w*.5,y+h,z-d*.5],trim,glass)
}

export function placard(zone:Zone,name:string,p:Point,w:number,h:number,yaw=0,subtitle='',light=false){
  const b=zone.b
  const face=light?'#dfd4bc':'#253541'
  const ink=light?'#46352b':'#f5efdd'
  b.at(...p,yaw,()=>{
    b.box(0,0,0,w+.033,h+.026,.022,face)
    sign(zone,name,0,0,.014,w,h,{ink,ground:face,sub:subtitle,weight:500})
  })
}

export function downlight(zone:Zone,x:number,y:number,z:number,angle=0,s=1){
  const b=zone.b
  b.at(x,y,z,angle,()=>{
    b.box(0,0,0,.16,.124,.132,'#353639','steel')
    const axis:Point=[0,-.29*cos(.399),.29*sin(.399)]
    b.stick([0,-.021,0],axis,.104,.111,'#37393b','plain',9)
    b.stick(axis,[0,axis[1]-.013,axis[2]+.007],.081,.081,'#fff0c6','ceilingLamp',10)
  },s)
}
