import {
  Color, DataTexture, DoubleSide, LinearFilter, LinearMipMapLinearFilter, Matrix4, Mesh, PerspectiveCamera, Plane, PlaneGeometry,
  RepeatWrapping, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget, type Scene, type WebGLRenderer
} from 'three'
import { clamp, noise, Random, tau } from '../world/math'
import type { Surface } from '../world/types'
import type { Atmosphere } from './appearance'

let normalMap:DataTexture
function ripples(){
  if(normalMap)return normalMap
  const n=512,data=new Uint8Array(n*n*4)
  const seed=new Random(5939)
  const waves=Array.from({length:18},(_,i)=>{
    const a=seed.angle(),freq=4+i**1.45
    return [Math.round(Math.cos(a)*freq),Math.round(Math.sin(a)*freq),seed.angle(),1/(1+i*.083)]
  })
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const p=(i+j*n)*4
    let dx=0,dz=0,w=0
    for(const [x,z,phi,k] of waves){
      const t=(x*i+z*j)*tau/n+phi
      const delta=Math.cos(t)*k/Math.sqrt(x*x+z*z)
      dx+=x*delta;dz+=z*delta;w+=Math.sin(t)*k
    }
    data[p]=clamp(128+dx*32,0,255)
    data[p+1]=clamp(128+dz*32,0,255)
    data[p+2]=clamp(128+w*24,0,255)
    data[p+3]=255
  }
  normalMap=new DataTexture(data,n,n)
  normalMap.minFilter=LinearMipMapLinearFilter
  normalMap.magFilter=LinearFilter
  normalMap.wrapS=normalMap.wrapT=RepeatWrapping
  normalMap.generateMipmaps=true
  normalMap.needsUpdate=true
  return normalMap
}

function depthMap(height:Surface){
  const n=512,data=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*240,z=((j+.5)/n-.5)*240
    const p=(i+n*j)*4
    data[p]=Math.round(clamp((1-height(x,z))/10)*255)
    data[p+1]=Math.round(128+noise(x*.073,z*.073)*116)
    data[p+2]=0;data[p+3]=255
  }
  const tex=new DataTexture(data,n,n)
  tex.minFilter=tex.magFilter=LinearFilter;tex.needsUpdate=true
  return tex
}

export type LakeStyle='clear'|'lotus'|'river'|'forest'|'brook'|'gorge'
export type Watercourse={
  level:(z:number)=>number
  center:(z:number)=>number
  halfWidth:(z:number)=>number
  upstream:number;downstream:number
}
const lakeColors={
  clear:['#2ec9bf','#076298'],lotus:['#61b5a2','#176879'],river:['#bd8860','#87634d'],forest:['#309a86','#174742'],brook:['#9f9160','#395649'],gorge:['#968142','#25433b']
}

export class Lake {
  private mirror=new PerspectiveCamera()
  private target:WebGLRenderTarget
  private texMatrix=new Matrix4()
  private depths:DataTexture
  private last=-Infinity
  mesh:Mesh<PlaneGeometry,ShaderMaterial>
  elevation(z:number){return this.channel?.level(z)??0}
  constructor(private sky:Atmosphere,terrain:Surface,kind:LakeStyle,private small:boolean,private channel?:Watercourse){
    this.target=new WebGLRenderTarget(small?480:960,small?304:576)
    this.depths=depthMap(channel?(x,z)=>terrain(x,z)-channel.level(z):terrain)
    const stream=kind==='brook'||kind==='gorge'
    const still=kind==='forest'
    const material=new ShaderMaterial({
      side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
      uniforms:{...sky.shared,surface:{value:this.target.texture},reflectionMatrix:{value:this.texMatrix},
        waves:{value:ripples()},basin:{value:this.depths},
        lightWater:{value:new Color(lakeColors[kind][0])},deepWater:{value:new Color(lakeColors[kind][1])},
        opacity:{value:kind==='river'?.92:stream?.245:.42},reflectance:{value:kind==='forest'?.55:stream?.348:.18},
        xrMode:{value:false},localLevel:{value:0}},
      vertexShader:`
        varying vec3 point;
        varying vec4 mirrorUV;
        uniform mat4 reflectionMatrix;
        void main(){
          point=(modelMatrix*vec4(position,1.)).xyz;
          mirrorUV=reflectionMatrix*vec4(point,1.);
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }`,
      fragmentShader:`
        varying vec3 point;
        varying vec4 mirrorUV;
        uniform sampler2D waves,basin,surface;
        uniform vec3 haze,lightWater,deepWater,sunVec;
        uniform float clock,mist,ambient,night,dusk,opacity,reflectance,localLevel;
        uniform bool xrMode;
        void main(){
          vec2 p=point.xz;
          vec3 eye=cameraPosition-point;
          float d=length(eye);eye/=d;
          vec2 depthInfo=texture2D(basin,p/240.+.5).rg;
          float depth=mix(depthInfo.r*10.-1.,14.,smoothstep(90.,134.,length(p)));
          vec2 move=vec2(.007,.016)*clock;
          vec3 t1=texture2D(waves,p*vec2(.055,.091)+move).rgb-.5;
          vec3 t2=texture2D(waves,p.yx*vec2(.085,.117)-move*.59).rgb-.5;
          vec3 t3=texture2D(waves,p*.018+move*.42).rgb-.5;
          vec2 delta=(t1.rg*.46+t2.gr*.29+t3.rg*.25)*${still?'.419':'1.'};
          vec3 normal=normalize(vec3(delta.x*.48,1.,delta.y*.59));
          float heightWave=(t1.b*.51+t2.b*.26+t3.b*.23)*${still?'.477':'1.'};
          float fresnel=pow(clamp(1.-dot(eye,normal),0.,1.),3.);
          vec2 uv=mirrorUV.xy/mirrorUV.w;
          uv+=vec2(delta.x*.112+heightWave*.033,delta.y*.148)*clamp(15./(d+5.),.22,1.2);
          vec3 reflection=xrMode?haze:texture2D(surface,clamp(uv,.002,.998)).rgb;
          float deep=smoothstep(.26,${kind==='gorge'?'2.437':'8.'},depth+depthInfo.g*.84+heightWave*1.6);
          ${channel?`
            float localReflect=1.-smoothstep(.243,1.815,abs(point.y-localLevel));
            reflection=mix(mix(deepWater*ambient,lightWater*.426*ambient,deep),reflection,localReflect);
          `:''}
          vec3 water=mix(lightWater,deepWater,deep)*(.845+heightWave*.42+depthInfo.g*.2);
          water*=mix(vec3(1.),vec3(.43,.4,.52),dusk);
          water*=mix(vec3(1.),vec3(.045,.088,.18),night);
          float spec=clamp(dot(normal,normalize(eye+sunVec)),0.,1.);
          float shine=pow(spec,340.)*.42+pow(spec,1260.)*2.4;
          float sparkle=smoothstep(.205,.355,delta.y+.45*delta.x+heightWave*.39)*(.6+.4*sin(point.x*4.7+clock));
          vec3 glint=mix(vec3(1.,.96,.84),vec3(1.,.65,.28),dusk);
          vec3 result=mix(water,reflection,clamp(reflectance+.52*fresnel,.14,.9));
          result+=glint*(shine+sparkle*.86)*(1.-.89*night);
          float wash=sin((depth+.048*sin(p.x*1.3))*22.-clock*1.52+heightWave*4.)*.5+.5;
          float foam=(1.-smoothstep(.015,.28,depth+heightWave*.14))*wash*${stream?'.048':still?'.076':'1.'};
          ${stream?`
          float stream=sin(9.*p.y-1.7*clock+4.*sin(p.x*.716-clock*.9)+4.71*heightWave);
          result+=glint*smoothstep(.91,1.,stream)*.033*(1.-.724*night);
          `:''}
          result+=foam*vec3(.53,.84,.88)*ambient;
          float fog=1.-exp(-pow((d*.00155*mist),1.35));
          result=mix(result,haze,clamp(fog,0.,.985));
          float alpha=mix(opacity,1.,smoothstep(-.06,${stream?'2.977':'1.95'},depth+fresnel*.33));
          float coverage=${still||kind==='brook'?'1.-smoothstep(113.,167.,length(p))':'1.'};
          gl_FragColor=vec4(result,clamp(alpha+.47*foam+.48*shine,.2,1.)*coverage);
          #include <colorspace_fragment>
        }`
    })
    let surface:PlaneGeometry
    if(channel){
      // Stream elevation varies along the course. Each cross-section stays horizontal.
      const {upstream,downstream,halfWidth,level,center}=channel
      const n=Math.ceil((downstream-upstream)/.119),nx=8
      surface=new PlaneGeometry(1,1,nx,n)
      const pos=surface.getAttribute('position')
      for(let j=0;j<=n;j++){
        const z=upstream+(downstream-upstream)*j/n
        for(let i=0;i<=nx;i++)pos.setXYZ(j*(nx+1)+i,center(z)+(2*i/nx-1)*halfWidth(z),-z,level(z))
      }
      surface.computeVertexNormals()
    }else surface=still||kind==='brook'?new PlaneGeometry(338,338):new PlaneGeometry(3950,3950)
    this.mesh=new Mesh(surface,material)
    this.mesh.name='水面'
    this.mesh.rotation.x=-Math.PI/2;this.mesh.renderOrder=3
  }
  /** Reflect the view and insert the water plane as oblique near plane (Lengyel). */
  update(renderer:WebGLRenderer,scene:Scene,camera:PerspectiveCamera,force:boolean){
    this.mesh.material.uniforms.xrMode.value=renderer.xr.isPresenting
    if(renderer.xr.isPresenting)return
    const now=this.sky.shared.clock.value
    if(!force&&now-this.last<(this.small?.074:.031))return
    this.last=now
    const mirror=this.mirror
    camera.updateMatrixWorld()
    const level=this.elevation(camera.position.z)
    this.mesh.material.uniforms.localLevel.value=level
    mirror.position.copy(camera.position);mirror.position.y=2*level-camera.position.y
    const dir=camera.getWorldDirection(new Vector3());dir.y*=-1
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
    mirror.lookAt(dir.add(mirror.position))
    mirror.far=camera.far
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    this.texMatrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
      .multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
    const plane=new Plane(new Vector3(0,1,0),.015-level).applyMatrix4(mirror.matrixWorldInverse)
    const c=new Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const m=mirror.projectionMatrix.elements
    const q=new Vector4((Math.sign(c.x)+m[8])/m[0],(Math.sign(c.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    c.multiplyScalar(2/c.dot(q))
    m[2]=c.x;m[6]=c.y;m[10]=c.z+1;m[14]=c.w
    const target=renderer.getRenderTarget()
    this.mesh.visible=false
    renderer.setRenderTarget(this.target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(target)
    this.mesh.visible=true
  }
  dispose(){this.target.dispose();this.depths.dispose()}
}
