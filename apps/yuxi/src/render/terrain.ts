import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute,
  Mesh, ShaderMaterial, Vector3, type Object3D
} from 'three'
import { getTexture, heightAt } from './assets'
import type { Atmosphere } from './appearance'
import type { Destination, Surface } from '../world/types'
import { blend, clamp, cos, ease, noise, pi, sin, tau, type Paint } from '../world/math'

/** Sample a polar mesh directly in geographic space. Compress ranges, not bearings. */
export function panorama(parent:Object3D,sky:Atmosphere,dest:Destination,low:boolean){
  const [lon,lat]=dest.coord
  const r=dest.bearing*pi/180,aspect=111320*cos(lat*pi/180)
  const n=low?304:548,m=low?77:125
  const pts:number[]=[],colors:number[]=[],faces:number[]=[],distance:number[]=[]
  const base=Math.max(dest.elevation,heightAt(lon,lat)-34)
  for(let j=0;j<=m;j++){
    const t=j/m,range=240+25800*t**1.62
    const radius=96+range**.76*.685
    for(let i=0;i<=n;i++){
      const a=i*tau/n
      const east=sin(a+r)*range,north=cos(a+r)*range
      const elev=heightAt(lon+east/aspect,lat+north/111100)
      const k=elev-base-2.1
      const rel=k*.0028
      const height=k>.1 ? k*radius*2.18/(range+1350)*ease(0,7,j) : Math.max(-125,k*.12)-2.1
      const f=noise(east*.002,north*.002)
      const near=clamp(.6+rel*.24+f*.18)
      const c=blend('#98a368','#195549',near)
      c.lerp(new Color('#173f4b'),clamp(rel*.29-.21)).multiplyScalar(.88+.14*f+.12*noise(east*.011,north*.011))
      pts.push(sin(a)*radius,height-(j===0?75:0),-cos(a)*radius)
      colors.push(c.r,c.g,c.b);distance.push(range)
      if(i&&j){
        const p=j*(n+1)+i
        faces.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
      }
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pts,3));g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setAttribute('rangeM',new Float32BufferAttribute(distance,1))
  g.setIndex(faces);g.computeVertexNormals()
  const mat=new ShaderMaterial({
    side:DoubleSide,vertexColors:true,uniforms:{...sky.shared,tex:{value:getTexture('meadow')}},
    vertexShader:`attribute float rangeM;
      varying vec3 point,base,N;
      varying float range;
      void main(){
        point=position;base=color;N=normal;range=rangeM;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 base,N,point;
      varying float range;
      uniform vec3 sunVec,haze;
      uniform float mist,dusk,night,ambient;
      uniform sampler2D tex;
      void main(){
        vec3 normal=normalize(N);if(normal.y<0.)normal=-normal;
        float f=dot(normal,sunVec);
        float brush=texture2D(tex,point.xz*.0303+point.y*.006).g;
        float mask=texture2D(tex,point.xz*.0065).r;
        vec3 col=base*(.46+.88*max(f,0.))*(.58+.59*brush+.62*mask);
        col*=mix(vec3(1.),vec3(1.1,.65,.54),dusk);
        col*=mix(vec3(1.),vec3(.14,.23,.42),night);
        float distanceFog=1.-exp(-pow((range+400.)*.000089*mist,1.08));
        vec3 tint=mix(vec3(.12,.34,.52),haze,smoothstep(.08,1.,distanceFog));
        tint=mix(tint,haze,dusk+night);
        col=mix(col,tint,clamp(distanceFog+.058,0.,.965));
        col=mix(col,haze,.16*(1.-smoothstep(-12.,42.,point.y)));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new Mesh(g,mat)
  mesh.name='远山';mesh.renderOrder=17
  parent.add(mesh)
  return mesh
}

export type TerrainLook=(x:number,z:number,y:number,slope:number)=>[paint:Paint,grass:number,soil:number,rock:number]
export function natural(x:number,z:number,y:number,slope:number):ReturnType<TerrainLook>{
  const f=noise(x*.14,z*.14),sand=1-ease(.2,.95,y+f*.14)
  const rock=ease(.34,.8,slope)
  const color=blend('#abc752','#507132',.54+f*.31+noise(x*.38,z*.38)*.15)
  color.lerp(new Color('#f0d99d'),sand).lerp(new Color('#8a8065'),rock)
  return [color,1-sand,0,rock]
}

export function groundMesh(parent:Object3D,sky:Atmosphere,fn:Surface,shade:TerrainLook,low:boolean){
  const pos:number[]=[],norm:number[]=[],colors:number[]=[],uvs:number[]=[],mixes:number[]=[],idx:number[]=[]
  const spans=[0]
  let t=0
  while(t<205){
    t+=(t<58?.64:t<98?1.14:t<145?2.5:4.5)*(low?1.42:1)
    spans.push(t)
  }
  spans.unshift(...spans.slice(1).reverse().map(x=>-x))
  const n=spans.length
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=spans[i],z=spans[j],y=fn(x,z)
    const v=new Vector3(fn(x-.34,z)-fn(x+.34,z),.68,fn(x,z-.34)-fn(x,z+.34)).normalize()
    const [color,a,b,c]=shade(x,z,y,1-v.y)
    const w=new Color(color)
    pos.push(x,y,z);norm.push(v.x,v.y,v.z)
    colors.push(w.r,w.g,w.b);uvs.push(x*.21,z*.21);mixes.push(a,b,c)
    if(i&&j){const p=j*n+i;idx.push(p-n-1,p-1,p,p-n-1,p,p-n)}
  }
  const geo=new BufferGeometry()
  for(const [k,arr] of Object.entries({position:pos,normal:norm,color:colors,uv:uvs,layers:mixes})){
    geo.setAttribute(k,new Float32BufferAttribute(arr,k==='uv'?2:3))
  }
  geo.setIndex(idx)
  const material=sky.lambert('terrain')
  const prev=material.onBeforeCompile
  material.onBeforeCompile=(shader,renderer)=>{
    prev.call(material,shader,renderer)
    Object.assign(shader.uniforms,Object.fromEntries(['sand','meadow','earth','rock'].map(t=>[t,{value:getTexture(t)}])))
    shader.vertexShader='attribute vec3 layers; varying vec3 terrain;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrain=layers;')
    shader.fragmentShader='varying vec3 terrain;uniform sampler2D sand,meadow,rock,earth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 local=cityPoint.xz+cityPoint.y*vec2(.22,.49);
      vec3 a=texture2D(sand,local*.27).rgb;
      vec3 b=texture2D(meadow,local*.236).rgb;
      vec3 c=texture2D(earth,local*.246).rgb;
      vec3 d=texture2D(rock,local*.166).rgb;
      float k=mix(a.g/.18,b.g/.239,terrain.x);
      k=mix(k,c.g/.108,terrain.y);
      k=mix(k,d.g/.078,terrain.z);
      float variance=texture2D(earth,local*.045).g;
      // On steep cuts, the top-down UVs collapse to streaks. Blend the two
      // vertical projections using the slope and the actual triangle normal.
      vec3 terrainDx=dFdx(cityPoint),terrainDy=dFdy(cityPoint);
      vec3 faceN=abs(normalize(cross(terrainDx,terrainDy)));
      vec3 slopeN=abs(normalize(vNormal*mat3(viewMatrix)));
      float wall=smoothstep(.075,.425,1.-min(slopeN.y,faceN.y));
      if(wall>.0001){
        vec3 axis=mix(slopeN,faceN,.74-.59*smoothstep(.19,.745,faceN.y));
        vec2 weights=axis.xz*axis.xz;
        weights*=weights;
        float weightZ=weights.y/(weights.x+weights.y+.00001);
        vec2 scale=vec2(.196,.232);
        float rockX=textureGrad(rock,cityPoint.zy*scale,terrainDx.zy*scale,terrainDy.zy*scale).g;
        float rockZ=textureGrad(rock,cityPoint.xy*scale,terrainDx.xy*scale,terrainDy.xy*scale).g;
        float grain=mix(rockX,rockZ,weightZ);
        k=mix(k,.33+.67*grain/.078,wall);
        variance=mix(variance,.109,wall*.87);
      }
      diffuseColor.rgb*=mix(.98,clamp(k,.18,2.3),.71)*(.88+clamp(variance,0.,.38));
    `)
  }
  const ground=new Mesh(geo,material)
  ground.name='地表';ground.receiveShadow=true;ground.castShadow=true
  parent.add(ground)
  return ground
}
