import type { Atmosphere } from './appearance'
import {
  Matrix4, BufferGeometry, DepthTexture, Float32BufferAttribute, HalfFloatType, LinearFilter, Mesh, OrthographicCamera,
  Scene, ShaderMaterial, UnsignedByteType, UnsignedIntType, Vector2, WebGLRenderTarget,
  type PerspectiveCamera, type WebGLRenderer
} from 'three'

const vertex=`
  varying vec2 coord;
  void main(){
    coord=position.xy*.5+.5;
    gl_Position=vec4(position,1.);
  }
`

const reconstruct=`
  uniform float canopy;
  uniform vec2 invSize,inverseFocal,rangeZ;
  uniform sampler2D zBuffer,radiance;
  varying vec2 coord;
  float distanceAt(vec2 p){
    float z=textureLod(zBuffer,p,0.).x;
    return rangeZ.x/(1.-z*(1.-rangeZ.x/rangeZ.y));
  }
  vec3 positionAt(vec2 p){
    return vec3((2.*p-1.)*inverseFocal,-1.)*distanceAt(p);
  }
`

// Contact darkening from the nearest valid depth derivative. The radius is expressed
// in world units. A large discontinuity, e.g. a silhouette against sky, isn't an occluder.
const occlusion=reconstruct+`
  uniform highp sampler2DShadow shadowMapTree;
  uniform mat4 viewToShadow;
  // Integrate the shadowed fraction of each ray at half resolution. All distances
  // remain in world metres and share the sun matrix used to shade the foliage.
  float lightMist(){
    if(canopy<.001)return 0.;
    vec3 p=positionAt(coord);
    p*=min(1.,49./max(.001,length(p)));
    vec3 from=viewToShadow[3].xyz;
    vec3 stepVec=(viewToShadow*vec4(p,0.)).xyz/float(VOLUME_TAPS);
    float k=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float amount=0.;
    vec3 q=from+k*stepVec;
    for(int i=0;i<VOLUME_TAPS;i++){
      float shade=texture(shadowMapTree,q);
      float mask=1.-smoothstep(.423,.499,max(abs(q.x-.5),abs(q.y-.5)));
      amount+=mix(.42,shade,mask);
      q+=stepVec;
    }
    return amount/float(VOLUME_TAPS);
  }
  const float golden=2.3999632297;
  float localAO(){
    vec3 p=positionAt(coord);
    if(p.z < -117.)return 0.;
    vec3 l=p-positionAt(coord-vec2(invSize.x,0.));
    vec3 r=positionAt(coord+vec2(invSize.x,0.))-p;
    vec3 u=p-positionAt(coord-vec2(0.,invSize.y));
    vec3 d=positionAt(coord+vec2(0.,invSize.y))-p;
    vec3 n=cross(abs(l.z)<abs(r.z)?l:r,abs(u.z)<abs(d.z)?u:d);
    n/=max(.00000001,length(n));
    float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float angle=6.283*seed;
    vec2 axis=vec2(cos(angle),sin(angle));
    mat2 rot=mat2(cos(golden),sin(golden),-sin(golden),cos(golden));
    float extent=clamp(.54-p.z*.016,.52,1.48);
    float radiusPx=clamp(extent/(-2.*inverseFocal.y*p.z*invSize.y),3.,98.);
    float sum=0.;
    for(int i=0;i<TAPS;i++){
      float k=(float(i)+.365+seed*.53)/float(TAPS);
      vec2 samplePos=coord+invSize*axis*(1.4+radiusPx*k*k);
      axis=rot*axis;
      vec3 delta=positionAt(samplePos)-p;
      float gap=length(delta);
      float facing=max(dot(n,delta)/(gap+.0003)-.095,0.);
      float fade=1.-smoothstep(extent*.086,extent,gap);
      sum+=facing*fade;
    }
    return clamp(sum*(3.37/float(TAPS)),0.,.69)*(1.-smoothstep(56.,117.,-p.z));
  }
  void main(){
    vec3 light=vec3(0.);
    for(int i=0;i<4;i++){
      vec2 offset=vec2(float(i%2)-.5,float(i/2)-.5);
      vec3 c=texture2D(radiance,coord+offset*invSize).rgb;
      light+=max(c-vec3(.875),vec3(0.));
    }
    vec3 taps=min(light*.22,vec3(1.));
    if(canopy>.001)taps.r=lightMist();
    gl_FragColor=vec4(taps,localAO());
  }
`

const output=reconstruct+`
  uniform sampler2D contact;
  uniform float twilight,darkness;
  void main(){
    vec3 raw=texture2D(radiance,coord).rgb;
    float k=distanceAt(coord);
    float shadow=0.,w=0.,skyFraction=0.;
    vec3 aura=vec3(0.);
    for(int i=-1;i<=1;i++){
      for(int j=-1;j<=1;j++){
        vec2 o=vec2(float(i),float(j));
        vec2 q=coord+o*invSize*2.22;
        float z=distanceAt(q);
        float weight=(.03+.97*(1.-smoothstep(.008,.086,abs(z-k)/(k+.02))))/(1.+dot(o,o)*.56);
        vec4 value=texture2D(contact,q);
        shadow+=value.a*weight;w+=weight;skyFraction+=value.r*weight;
        aura+=value.rgb;
      }
    }
    if(twilight+darkness>.01){
      for(int i=0;i<8;i++){
        float a=6.283185*float(i)/8.;
        vec2 dir=vec2(cos(a),sin(a));
        aura+=texture2D(contact,coord+dir*invSize*7.1).rgb*.53;
        aura+=texture2D(contact,coord+dir*invSize*13.48).rgb*.23;
      }
    }
    shadow=clamp(shadow/w,0.,.72);
    vec3 rgb=raw*mix(vec3(1.),vec3(.034,.065,.075),shadow);
    if(canopy>.001){
      aura.r=aura.g*1.11;
      vec3 p=vec3((2.*coord-1.)*inverseFocal,-1.)*k;
      float travel=min(length(p),49.);
      float scatter=(1.-exp(-max(0.,travel-1.427)*canopy*.025))*smoothstep(1.,12.,travel);
      float openSky=clamp(skyFraction/w,.0,1.);
      vec3 green=mix(vec3(.105,.16,.154),vec3(.844,.908,.702),pow(openSky,1.12));
      vec3 gold=mix(vec3(.068,.087,.089),vec3(1.,.57,.24),openSky);
      vec3 dust=mix(mix(green,gold,twilight),vec3(.035,.068,.129)*(.44+openSky),darkness);
      float range=1.-smoothstep(104.,213.,k)*.79;
      float clear=1.-smoothstep(.543,.957,openSky)*.77;
      rgb+=canopy*vec3(.005,.014,.018)*darkness/(1.+.017*k*k);
      rgb=mix(rgb,dust,scatter*range*clear*(.714+.19*openSky));
    }
    rgb+=aura*(.005+.019*twilight+.027*darkness);
    // Keep whites soft without flattening the fine blue and green changes in the lakes.
    rgb=max(vec3(0.),(rgb-vec3(.172))*1.052+vec3(.169));
    rgb=pow(rgb,vec3(1.028,1.023,1.014));
    vec3 excess=max(rgb-.744,vec3(0.));
    rgb=min(rgb,vec3(.744))+excess/(1.+excess*3.79);
    rgb+=vec3(.0015,.0022,.0035)*darkness;
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
  }
`

export class PrintPass {
  private frame:WebGLRenderTarget
  private small:WebGLRenderTarget
  private quad=new Scene()
  private eye=new OrthographicCamera(-1,1,1,-1,0,1)
  private material=new ShaderMaterial({vertexShader:vertex,fragmentShader:output,depthWrite:false,depthTest:false})
  private ao:ShaderMaterial
  private mesh:Mesh<BufferGeometry,ShaderMaterial>
  private size=new Vector2()
  private invSize=new Vector2()
  private inverseFocal=new Vector2()
  private clip=new Vector2()
  enabled=true
  calls=0
  triangles=0
  constructor(private renderer:WebGLRenderer,low:boolean){
    const hdr=renderer.extensions.has('EXT_color_buffer_float')&&!low
    this.enabled=!new URLSearchParams(location.search).has('flat')
    this.frame=new WebGLRenderTarget(1,1,{
      depthTexture:new DepthTexture(1,1,UnsignedIntType),depthBuffer:true,stencilBuffer:false,
      type:hdr?HalfFloatType:UnsignedByteType,minFilter:LinearFilter,magFilter:LinearFilter,
      samples:Math.min(renderer.capabilities.maxSamples,low?2:4)
    })
    this.small=new WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false,minFilter:LinearFilter,magFilter:LinearFilter})
    const bindings={
      zBuffer:{value:this.frame.depthTexture},radiance:{value:this.frame.texture},contact:{value:this.small.texture},
      invSize:{value:this.invSize},inverseFocal:{value:this.inverseFocal},rangeZ:{value:this.clip},
      twilight:{value:0},darkness:{value:0},canopy:{value:0},viewToShadow:{value:new Matrix4()},shadowMapTree:{value:null}
    }
    this.ao=new ShaderMaterial({vertexShader:vertex,fragmentShader:occlusion,uniforms:bindings,
      defines:{TAPS:low?9:17,VOLUME_TAPS:low?16:38},depthWrite:false,depthTest:false})
    this.material.uniforms=bindings
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
    this.mesh=new Mesh(g,this.ao);this.mesh.frustumCulled=false;this.quad.add(this.mesh)
  }
  draw(scene:Scene,camera:PerspectiveCamera,sky:Atmosphere,mist:number){
    const dusk=sky.shared.dusk.value,night=sky.shared.night.value
    const r=this.renderer
    if(!this.enabled||r.xr.isPresenting){
      r.render(scene,camera)
      this.calls=r.info.render.calls;this.triangles=r.info.render.triangles
      return
    }
    r.getDrawingBufferSize(this.size)
    this.frame.setSize(this.size.x,this.size.y)
    this.small.setSize(Math.ceil(this.size.x/2),Math.ceil(this.size.y/2))
    this.invSize.set(1/this.size.x,1/this.size.y)
    const p=camera.projectionMatrix.elements
    this.inverseFocal.set(1/p[0],1/p[5]);this.clip.set(camera.near,camera.far)
    this.material.uniforms.twilight.value=dusk;this.material.uniforms.darkness.value=night
    r.setRenderTarget(this.frame)
    r.render(scene,camera)
    this.calls=r.info.render.calls+2;this.triangles=r.info.render.triangles+2
    const shadow=sky.sun.shadow
    const uniforms=this.material.uniforms
    uniforms.shadowMapTree.value=shadow.map?.depthTexture
    uniforms.canopy.value=uniforms.shadowMapTree.value?mist:0
    if(mist)uniforms.viewToShadow.value.multiplyMatrices(shadow.matrix,camera.matrixWorld)
    this.mesh.material=this.ao
    r.setRenderTarget(this.small)
    r.render(this.quad,this.eye)
    this.mesh.material=this.material
    r.setRenderTarget(null)
    r.render(this.quad,this.eye)
  }
}
