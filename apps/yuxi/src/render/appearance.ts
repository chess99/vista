import {
  BackSide, Color, DataTexture, DirectionalLight, DoubleSide, HemisphereLight, LinearFilter, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, ShaderMaterial, SphereGeometry, Vector3,
  type Material, type Scene, type Texture, type WebGLRenderer
} from 'three'
import { finishTexture, glazedShader, spans } from './craft'
import { motif } from './motifs'
import { getTexture, loadTexture } from './assets'
import type { TimeOfDay } from '../world/types'
import { mix } from '../world/math'

const surfaceLuma:Record<string,number>={
  bark:.044,brick:.206,cedar:.167,earth:.098,gravel:.375,meadow:.24,pavers:.144,plaster:.253,
  rock:.072,sand:.181,slate:.103,straw:.086,tiles:.115,walls:.052,wood:.082
}

export const skies={
  day:{sky:'#c8e0fb',ground:'#ffdfa8',sun:'#fff2da',fog:'#acd3ea',top:'#3b90c1',water:'#126ca0',light:2.55,bounce:2.12,vector:[-.57,.79,.34],exposure:1},
  dusk:{sky:'#dbc6e3',ground:'#dc987f',sun:'#ffaf58',fog:'#f3bb94',top:'#6777a5',water:'#335779',light:3.35,bounce:1.46,vector:[.36,.24,-.88],exposure:.84},
  night:{sky:'#7799df',ground:'#5c669d',sun:'#90c2ff',fog:'#253a66',top:'#081b3c',water:'#102f55',light:1.35,bounce:1.15,vector:[.26,.53,-.68],exposure:.23}
}
type Uniform<T>={value:T}
type Shared={
  lanternMap:Uniform<DataTexture>,flooded:Uniform<boolean>,
  clock:Uniform<number>,haze:Uniform<Color>,mist:Uniform<number>,night:Uniform<number>,dusk:Uniform<number>,
  sunVec:Uniform<Vector3>,ambient:Uniform<number>,zenith:Uniform<Color>
}
const u=<T>(value:T)=>({value})

/** Tonemapped daylight panoramas preserve the shape of clouds and light as the visitor turns. */
function makeSky(shared:Shared){
  const material=new ShaderMaterial({
    side:BackSide,depthWrite:false,depthTest:true,
    uniforms:{...shared,skyDay:u(getTexture('blue')),skyGold:u(getTexture('blue')),skyStars:u(getTexture('blue'))},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D skyDay,skyGold,skyStars;
      uniform float dusk,night,mist,clock;
      uniform vec3 haze,zenith,sunVec;
      const float PI=3.14159265;
      void main(){
        vec3 d=normalize(ray);
        float a=atan(d.x,-d.z)*.5/PI;
        float h=asin(clamp(d.y,0.,1.))*2./PI;
        vec2 p=vec2(a+.5+clock*.00012,h);
        vec3 base=textureLod(skyDay,p+vec2(.094,0.),0.).rgb;
        float cloud=smoothstep(.0,.64,base.r);
        base=mix(zenith*1.1,base*vec3(.88,1.12,1.17),.82+cloud*.18);
        base+=vec3(.07,.062,.048)*cloud;
        vec3 gold=textureLod(skyGold,vec2(p.x-.062,p.y),0.).rgb;
        gold=mix(gold*vec3(1.5,.96,.83),vec3(1.,.42,.18),.22*exp(-h*5.));
        base=mix(base,gold,dusk);
        float sun=max(dot(sunVec,d),0.);
        if(dusk>.0)base+=dusk*vec3(1.0,.4,.1)*(pow(sun,45.)*.66+pow(sun,380.)*.38);
        vec3 star=textureLod(skyStars,vec2(a+.57,h),0.).rgb;
        float br=dot(star,vec3(.3,.6,.1));
        vec3 dark=mix(zenith*1.5,zenith,h)+max(star-.155,vec3(0.))*vec3(.12,.19,.29);
        dark+=max(br-.32,0.)*vec3(1.1,1.2,1.28);
        float moon=max(dot(normalize(vec3(.052,.283,-.94)),d),0.);
        dark+=vec3(.72,.85,1.)*(smoothstep(.99976,.99983,moon)*1.52+.19*pow(moon,495.)+.084*pow(moon,47.));
        base=mix(base,dark,night);
        base=mix(haze,base,smoothstep(-.025,.135,h));
        base=mix(base,haze,clamp((mist-1.)*.16,0.,.8)*exp(-h));
        gl_FragColor=vec4(base,1.);
        #include <colorspace_fragment>
      }`
  })
  const sky=new Mesh(new SphereGeometry(1,36,24),material)
  sky.frustumCulled=false;sky.renderOrder=25;sky.name='sky'
  return sky
}
export class Atmosphere {
  shared:Shared={
    lanternMap:u(new DataTexture(new Uint8Array(256*256*4),256,256)),flooded:u(false),
    clock:u(0),haze:u(new Color()),mist:u(1),night:u(0),dusk:u(0),sunVec:u(new Vector3()),ambient:u(1),zenith:u(new Color())
  }
  sun=new DirectionalLight()
  hemi=new HemisphereLight()
  sky=makeSky(this.shared)
  mode:TimeOfDay='day'
  private anchor=new Vector3(1e4,1e4,1e4)
  private materials=new Map<string,Material>()
  private bulbs:MeshBasicMaterial[]=[]
  private ready:TimeOfDay='day'
  private revision=0
  constructor(private renderer:WebGLRenderer,scene:Scene,small:boolean){
    scene.add(this.sun,this.sun.target,this.hemi,this.sky)
    this.sun.castShadow=true
    const sm=this.sun.shadow
    sm.mapSize.setScalar(small?1536:3072)
    Object.assign(sm.camera,{left:-52,right:52,bottom:-52,top:52,near:5,far:280})
    sm.camera.updateProjectionMatrix()
    sm.bias=-.00023;sm.normalBias=.035;sm.radius=1.7
    this.refresh()
  }
  bakeLights(positions:[number,number,number,number][],hasWater:boolean){
    this.shared.flooded.value=hasWater
    const tex=this.shared.lanternMap.value
    const px=tex.image.data as Uint8Array
    px.fill(0)
    for(const [x,y,z,power] of positions){
      const d=Math.ceil(7*power),cx=x+127.5,cy=z+127.5
      for(let j=Math.max(0,Math.floor(cy-d));j<=Math.min(255,cy+d);j++){
        for(let i=Math.max(0,Math.floor(cx-d));i<=Math.min(255,cx+d);i++){
          const w=Math.max(0,1-Math.hypot(i-cx,j-cy)/d)**2.45*power
          const index=(i+j*256)*4
          if(w*255>px[index])px[index+1]=Math.max(0,Math.min(255,(y+12)*4))
          px[index]=Math.min(255,px[index]+w*217)
        }
      }
    }
    tex.magFilter=tex.minFilter=LinearFilter
    tex.needsUpdate=true
  }
  private refresh(){
    const s=this.shared
    const weights={day:1-s.dusk.value-s.night.value,dusk:s.dusk.value,night:s.night.value}
    const lerp=(name:'fog'|'sky'|'water'|'ground'|'sun'|'top')=>new Color(skies.day[name]).multiplyScalar(weights.day)
      .add(new Color(skies.dusk[name]).multiplyScalar(weights.dusk)).add(new Color(skies.night[name]).multiplyScalar(weights.night))
    const amount=(name:'light'|'bounce'|'exposure')=>skies.day[name]*weights.day+skies.dusk[name]*weights.dusk+skies.night[name]*weights.night
    s.haze.value.copy(lerp('fog'));s.zenith.value.copy(lerp('top'));s.ambient.value=amount('exposure')
    this.hemi.color.copy(lerp('sky'));this.hemi.groundColor.copy(lerp('ground'))
    this.hemi.intensity=amount('bounce')
    this.sun.intensity=amount('light');this.sun.color.copy(lerp('sun'))
    s.sunVec.value.set(0,0,0)
    for(const k of ['day','dusk','night'] as const)s.sunVec.value.addScaledVector(new Vector3().fromArray(skies[k].vector),weights[k])
    s.sunVec.value.normalize()
    this.sun.position.copy(this.sun.target.position).addScaledVector(s.sunVec.value,144)
    for(const b of this.bulbs)b.color.set(b.userData.tint).multiplyScalar(.92+.47*weights.dusk+1.05*weights.night)
    this.renderer.shadowMap.needsUpdate=true
  }
  async change(t:TimeOfDay,instant=false){
    const index=++this.revision
    this.mode=t
    if(t!=='day'){
      const tex=await loadTexture(t==='dusk'?'gold':'stars')
      if(index!==this.revision)return
      this.sky.material.uniforms[t==='dusk'?'skyGold':'skyStars'].value=tex
    }
    this.ready=t
    if(instant){
      this.shared.dusk.value=+(t==='dusk')
      this.shared.night.value=+(t==='night')
      this.refresh()
    }
  }
  tick(camera:Vector3,dt:number,force=false){
    const s=this.shared
    s.clock.value+=dt
    if(force||this.anchor.distanceTo(camera)>14){
      this.anchor.copy(camera)
      this.sun.target.position.copy(camera)
      this.sun.position.copy(camera).addScaledVector(s.sunVec.value,144)
      this.renderer.shadowMap.needsUpdate=true
    }
    const g=+(this.ready==='dusk'),n=+(this.ready==='night')
    if(s.dusk.value!==g||s.night.value!==n){
      const a=1-Math.exp(-dt*6)
      const approach=(x:number,y:number)=>Math.abs(x-y)<.004?y:mix(x,y,a)
      s.dusk.value=approach(s.dusk.value,g);s.night.value=approach(s.night.value,n)
      this.refresh()
    }
  }
  get=(key:string):Material=>{
    const got=this.materials.get(key)
    if(got)return got
    if(key.startsWith('lit')){
      const tint=key.slice(3)||'#ffb54e'
      const mat=new MeshBasicMaterial({color:tint,side:DoubleSide})
      mat.userData.tint=tint
      mat.color.multiplyScalar(.92+.47*this.shared.dusk.value+1.05*this.shared.night.value)
      this.materials.set(key,mat)
      this.bulbs.push(mat)
      return mat
    }
    const mat=this.lambert(key,key==='porcelain'||key==='brocade'||key==='mural'?motif(key):finishTexture(key))
    if(key==='glazing'){
      mat.transparent=true;mat.depthWrite=false;mat.opacity=.23;mat.forceSinglePass=true
    }
    this.materials.set(key,mat)
    return mat
  }
  lambert(key:string,map?:Texture,foliage=0){
    const luma=surfaceLuma[key]
    const mat=new MeshLambertMaterial({side:DoubleSide,vertexColors:true,map:map??(luma?getTexture(key):null),alphaTest:foliage?.38:0})
    mat.name=key
    const family=luma?'texture':key==='festoon'||key==='lantern'?'paper':
      spans[key]&&key!=='timber'&&key!=='masonry'?'mineral':
      key==='porcelain'?'glaze':key
    mat.customProgramCacheKey=()=>['yuxi',family,foliage].join('/')
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,this.shared,{avgLuma:u(luma??1)})
      shader.vertexShader='varying vec3 cityPoint; uniform float clock;\n'+shader.vertexShader
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
        vec4 cityP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          cityP=instanceMatrix*cityP;
        #endif
        cityPoint=(modelMatrix*cityP).xyz;
        ${foliage?`
          float wave=sin(cityPoint.x*1.34+cityPoint.z*.88+clock*1.5)+.35*sin(clock*3.01-cityPoint.x*3.83+cityPoint.y*1.41);
          transformed.x+=wave*uv.y*${foliage.toFixed(4)};
          transformed.z+=cos(clock*1.72+cityPoint.x*1.5+cityPoint.y)*uv.y*${(foliage*.64).toFixed(4)};
        `:''}
        #include <project_vertex>
      `)
      shader.fragmentShader='varying vec3 cityPoint; uniform float mist,avgLuma,night,dusk,clock; uniform vec3 haze;uniform bool flooded;uniform sampler2D lanternMap;\n'+shader.fragmentShader
      if(spans[key]){
        shader.uniforms.roughStone={value:getTexture(key==='timber'?'wood':key==='masonry'?'plaster':'rock')}
        shader.fragmentShader='uniform sampler2D roughStone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 relief=texture2D(map,vMapUv).rgb;
          vec2 weather=cityPoint.xz+cityPoint.y*vec2(.712,.91);
          vec3 chips=texture2D(roughStone,weather*.427).rgb;
          float wear=dot(chips,vec3(.26,.63,.11))/${key==='timber'?'0.086':key==='masonry'?'0.253':'0.074'};
          float profile=relief.g;
          diffuseColor.rgb*=relief*mix(.774,1.15,smoothstep(.1,1.8,wear));
          float roughnessV=clamp(.76*profile+.08*wear,.11,1.37);
        `)
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          vec3 wX=dFdx(-vViewPosition),wY=dFdy(-vViewPosition);
          vec3 sX=cross(wY,normal),sY=cross(normal,wX);
          float det=dot(wX,sX);
          vec3 grad=sign(det)*(dFdx(roughnessV)*sX+dFdy(roughnessV)*sY);
          normal=normalize(max(.0000001,abs(det))*normal-.0036*grad);
        `)
      }
      if(key==='glazing'||key==='glass'||key==='steel'){
        shader.uniforms.mirrorSky={value:getTexture('blue')}
        shader.fragmentShader='uniform sampler2D mirrorSky;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          ${glazedShader}
          ${key==='glazing'?`
            outgoingLight=viewReflection*.78+vec3(.015,.037,.043);
            diffuseColor.a=.124+.52*reflectionG;
          `:key==='glass'?`
            outgoingLight=mix(outgoingLight,viewReflection,.31+.48*reflectionG)*vec3(.68,.89,.98);
          `:`
            outgoingLight+=diffuseColor.rgb*viewReflection*.38+pow(max(0.,dot(rayG,normalize(vec3(-.4,.9,.21)))),16.)*.13;
          `}
          #include <opaque_fragment>
        `)
      }
      if(key==='festoon'||key==='lantern'){
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float rim=pow(clamp(dot(normal,normalize(vViewPosition)),.0,1.),2.);
          float powerN=clamp(dusk*.74+night*1.04,.0,1.);
          vec3 nPaper=inverseTransformDirection(normal,viewMatrix);
          float longitude=atan(nPaper.x,nPaper.z);
          float grooves=.5+.5*cos(longitude*11.);
          float lines=.171*pow(grooves,15.)+.065*pow(.5+.5*cos(nPaper.y*42.),6.);
          lines*=1.-smoothstep(.095,.34,fwidth(longitude));
          vec3 unlit=outgoingLight*(1.-lines)+.12*diffuseColor.rgb;
          vec3 litN=diffuseColor.rgb*(.79+rim*1.06)*(1.-lines);
          litN+=vec3(1.,.75,.44)*(.021+.285*rim*rim)*(1.-lines);
          outgoingLight=mix(unlit,litN,powerN);
          #include <opaque_fragment>
        `)
      }
      if(key==='edgeLight'||key==='ceilingLamp'||key==='displayCase'){
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float tGlow=clamp(.87*dusk+night,.0,1.);
          float emitGlow=${key==='edgeLight'?'.29+2.15*tGlow':key==='displayCase'?'.412+.342*tGlow':'1.11+.93*tGlow'};
          outgoingLight=outgoingLight*.42+diffuseColor.rgb*emitGlow;
          #include <opaque_fragment>
        `)
      }
      if(key==='facade')shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 worldN=inverseTransformDirection(normal,viewMatrix);
        vec2 pos=vec2(dot(cityPoint.xz,vec2(1.,-.57)),cityPoint.y);
        vec2 cell=vec2(pos.x*.83,pos.y*.623);
        vec2 pane=fract(cell);
        float level=fract(sin(dot(floor(cell),vec2(34.19,98.126)))*4382.19);
        float windowY=step(.22,pane.y)*step(pane.y,.787);
        float windowX=step(.09,pane.x)*step(pane.x,.86);
        float bar=step(.024,abs(pane.x-.48));
        float win=windowX*windowY*bar*step(abs(worldN.y),.72);
        vec3 glass=mix(vec3(.093,.168,.216),vec3(.22,.427,.57),level);
        glass=mix(glass,vec3(.028,.048,.081),night);
        if(level>.57)glass+=vec3(1.,.578,.229)*(.391+level*.53)*(night+.31*dusk);
        outgoingLight=mix(outgoingLight,glass,.88*win);
        outgoingLight*=1.-.23*step(pane.y,.064);
        #include <opaque_fragment>
      `)
      if(key==='verdigris'||key==='shell'){
        shader.uniforms.grain={value:getTexture('rock')}
        shader.vertexShader='varying vec3 artifactP;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nartifactP=position;')
        shader.fragmentShader='varying vec3 artifactP;uniform sampler2D grain;\n'+shader.fragmentShader
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          vec2 grainUV=artifactP.xy+artifactP.z*vec2(.75,.58);
          vec3 marble=texture2D(grain,grainUV*.38).rgb;
          vec3 detail=texture2D(grain,grainUV*2.38).rgb;
          float groove=clamp(marble.g*5.+detail.g*2.3,0.,1.41);
          diffuseColor.rgb*=.69+groove*.47;
        `)
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 viewV=normalize(vViewPosition);
          vec3 incident=reflect(-viewV,normal);
          float edge=pow(1.-abs(dot(normal,viewV)),3.);
          float softbox=pow(max(dot(incident,normalize(vec3(.28,.78,.73))),0.),21.);
          float rimbox=pow(max(dot(incident,normalize(vec3(-.73,.4,.66))),0.),31.);
          ${key==='verdigris'?`
            vec3 patina=mix(vec3(.16,.118,.038),vec3(.048,.153,.126),smoothstep(.2,.915,groove));
            outgoingLight=mix(outgoingLight,patina,.43)*(.52+groove*.55);
            outgoingLight+=(vec3(.71,.6,.27)*softbox*.74+vec3(.31,.69,.65)*rimbox*.47+vec3(.93,.79,.48)*edge*.26)*(.69+detail.r);
            outgoingLight+=.063*vec3(.81,.52,.14)*smoothstep(.94,1.35,groove);
          `:`
            outgoingLight+=vec3(.23,.36,.51)*edge*.48+softbox*.23;
          `}
          #include <opaque_fragment>
        `)
      }
      if(luma)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 tx=texture2D(map,vMapUv).rgb;
        float k=dot(tx,vec3(.27,.64,.09))/avgLuma;
        diffuseColor.rgb*=mix(1.,clamp(k,.28,2.2),.61);
      `)
      if(foliage)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal=normalize(mix(normal,normalize(mat3(viewMatrix)*vec3(.1,1.,.05)),.66));
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float distY=distance(cameraPosition,cityPoint);
        float fogY=1.-exp(-pow(max(distY-12.,0.)*.0023*mist,1.12));
        vec3 toneY=outgoingLight;
        toneY+=night*diffuseColor.rgb*(vec3(.023,.044,.073)+vec3(.21,.164,.11)/(1.+.047*distY*distY));
        ${foliage?'toneY+=diffuseColor.rgb*.101*(1.-.65*night);':''}
        if(dusk+night>.002){
          vec2 warmth=texture2D(lanternMap,cityPoint.xz/256.+.5).rg;
          float h=cityPoint.y-warmth.g*63.75+12.;
          float lift=warmth.x*(dusk*.53+night*1.09)*exp(-.061*h*h);
          toneY+=lift*(vec3(.048,.023,.005)+diffuseColor.rgb*vec3(1.23,.566,.179));
        }
        ${key==='porcelain'||key==='glaze'?`
          vec3 eyeRay=normalize(vViewPosition);
          vec3 refl=reflect(-eyeRay,normal);
          float gloss=pow(max(dot(refl,normalize(vec3(.57,.5,.89))),0.),49.);
          toneY+=(.51*gloss+vec3(.116,.158,.18)*pow(1.-abs(dot(eyeRay,normal)),3.))*(1.-.73*night);
        `:''}
        if(flooded&&cityPoint.y<.01){
          float underwater=clamp(-cityPoint.y*.83,0.,1.);
          toneY*=mix(vec3(1.),vec3(.24,.84,.88),underwater);
          float t=clock*.94;
          float caustic=abs(sin(cityPoint.x*4.8+t+sin(cityPoint.z*7.))-cos(cityPoint.z*5.1+t+cos(cityPoint.x*5.+t)));
          toneY*=1.+.31*pow(1.-clamp(caustic,0.,1.),5.)*underwater;
        }
        outgoingLight=mix(toneY,haze,clamp(fogY,0.,.975));
        #include <opaque_fragment>
      `)
    }
    return mat
  }
  dispose(){
    this.shared.lanternMap.value.dispose();this.sun.shadow.dispose()
    this.materials.forEach(m=>m.dispose());this.materials.clear()
    this.sky.geometry.dispose();this.sky.material.dispose()
  }
}
