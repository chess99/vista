import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, Points, RepeatWrapping,
  ShaderMaterial, Vector3, CatmullRomCurve3
} from 'three'
import { paintTexture } from '../../render/assets'
import { clamp, cos, mix, noise, pi, Random, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'

type CrossSection=[x:number,y:number,z:number,width:number]
interface Cascade {
  /** Plan angle of the cross section. 0 spreads the flow along X. */
  angle?:number
  head?:number
  spread?:number
  density?:number
  flight?:boolean
  spray?:number
}
const fallVertex=`
  attribute vec3 turbulence;
  uniform float clock;
  varying vec3 speed;
  varying vec2 st;
  varying vec3 p,n;
  void main(){
    n=normalize(normalMatrix*normal);
    speed=turbulence;
    st=uv;
    vec3 q=position;
    float a=st.y-clock;
    float fold=sin(st.x*25.+speed.z+sin(a*9.7+st.y*4.1));
    float b=sin(speed.z+st.x*49.+a*13.)*.38+fold*.69;
    q+=normal*(.009+.0031*speed.x)*b*smoothstep(.0,.13,st.y);
    p=q;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  }
`
const fallFragment=`
  uniform sampler2D froth;
  uniform float clock,night,dusk,mist;
  uniform vec3 haze;
  varying vec3 speed;
  varying vec2 st;
  varying vec3 p,n;
  void main(){
    float a=speed.z;
    float downstream=st.y-clock;
    float speedF=clamp(speed.x*.07,.0,1.);
    float dx=st.x+.029*sin(11.4*st.y+st.x*12.752+a)+.018*sin(23.*downstream+3.749*st.x);
    vec2 stream=vec2(dx*.873+a,downstream*.819+a*.371);
    float f=texture2D(froth,stream).g;
    float v=texture2D(froth,stream*vec2(3.189,1.307)+vec2(.017,-.019)*clock).g;
    float t=texture2D(froth,stream*vec2(5.73,2.67)+.191).g;
    float curtain=texture2D(froth,vec2(st.x*.761+a,st.y*.113+.031*clock)).g;
    float threads=clamp(v*.48+t*.36+f*.636+curtain*.51,.0,1.17);
    float lip=1.-smoothstep(.254,.505,abs(st.x-.5)+.117*(v-.46));
    float heavy=speed.y*lip;
    float misty=smoothstep(.18,.557,threads);
    float shadow=.68+.16*clamp(n.y,-1.,1.)+.24*f;
    vec3 dark=mix(vec3(.074,.119,.103),vec3(.318,.357,.31),shadow);
    vec3 white=vec3(.889,.939,.966)*(.59+threads*.418);
    vec3 s=mix(dark,white,smoothstep(.28,.948,threads*heavy+.15*speedF));
    s*=mix(vec3(1.),vec3(1.,.83,.716),dusk);
    s*=mix(vec3(1.),vec3(.15,.217,.319),night);
    float filaments=smoothstep(.157,.524,.43*curtain+.38*t+.16*v);
    float threadsU=texture2D(froth,vec2(dx*4.556+speed.z,downstream*4.273)).g;
    float detail=smoothstep(.079,.527,threadsU*.73+.39*v+.13*t);
    float visibility=clamp(heavy*(.097+.971*misty)*(.259+.779*curtain+.228*v)*(.417+.691*filaments)*(.58+.575*detail),0.,.976);
    float air=1.-exp(-pow(length(cameraPosition-p)*mist*.00151,1.16));
    gl_FragColor=vec4(mix(s,haze,air),visibility);
    #include <colorspace_fragment>
  }
`
const foamVertex=`
  varying vec2 st;
  varying vec3 p;
  attribute vec2 force;
  varying vec2 seed;
  void main(){
    st=uv;
    p=position;
    seed=force;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const foamFragment=`
  varying vec2 st;
  varying vec3 p;
  varying vec2 seed;
  uniform float clock,dusk,night;
  uniform sampler2D froth;
  void main(){
    vec2 uv=st-.5;
    float r=2.*length(uv);
    float t=clock*.51+seed.x;
    float q=texture2D(froth,uv+vec2(t*.024,-t*.04)).g;
    float w=.5+.5*cos(r*38.-t*9.76+14.*q);
    float f=texture2D(froth,(uv+.216*vec2(.71,-.46)*q)*2.643+vec2(.033,-.056)*t).r;
    float ring=mix(f,.59*w+.41*f,smoothstep(.19,.641,r));
    float breakUp=smoothstep(.04,.889,q*.746+.77*ring);
    float k=1.-smoothstep(.149,.981,r);
    float light=k*(.334+.831*breakUp);
    float phase=(.911+.089*cos(t*2.561+q*6.));
    float fade=clamp(seed.y*phase*(light+pow(w,17.)*k*f),0.,.941);
    vec3 white=mix(vec3(.774,.838,.811),vec3(.965,1.,1.),w);
    white*=mix(vec3(1.),vec3(.149,.218,.283),night);
    white*=mix(vec3(1.),vec3(.97,.793,.624),dusk);
    gl_FragColor=vec4(white,fade);
    #include <colorspace_fragment>
  }
`

/** One stream can split around rocks and join further down. Travel time is the
 * integral of segment length over velocity. Free falls accelerate; shelves slow it. */
export class Whitewater {
  private random=new Random(230420)
  private verts:number[]=[]
  private uv:number[]=[]
  private motion:number[]=[]
  private index:number[]=[]
  private foam:number[]=[]
  private marks:number[]=[]
  private phase:number[]=[]
  private faces:number[]=[]
  private spray:number[]=[]
  private impulses:number[]=[]
  private life:number[]=[]
  constructor(private zone:Zone){}

  falls(knots:CrossSection[],config:Cascade={}){
    if(knots.length<2)return
    const {head=1.14,angle=0,spread=.078,density=1,flight=false,spray=1}=config
    const c=cos(angle),s=sin(angle),seed=this.random.range(.2,8.33)
    const curve=new CatmullRomCurve3(knots.map(([x,y,z])=>new Vector3(x,y,z)),false,'centripetal')
    const total=curve.getLength(),width=Math.max(...knots.map(p=>p[3]))
    const nx=Math.ceil(clamp(width*(this.zone.low?3.7:6),5,this.zone.low?17:31))
    const ny=Math.ceil(clamp(total*(this.zone.low?1.78:3.03),8,94))
    const start=this.verts.length/3,prev=new Vector3(...knots[0].slice(0,3))
    let time=0,rate=head
    for(let j=0;j<=ny;j++){
      const t=j/ny,center=curve.getPoint(t)
      const dist=center.distanceTo(prev),drop=Math.max(0,prev.y-center.y)
      const gain=Math.sqrt(rate*rate+2*9.81*drop)
      const drag=flight?.004:.061*(1-.814*clamp(drop/(dist+.0001)))
      const velocity=clamp(gain*Math.exp(-dist*drag),.51,flight?27.9:16.2)
      time+=dist/Math.max(.011,(rate+velocity)*.5)
      rate=velocity;prev.copy(center)
      const k=t*(knots.length-1),i=Math.min(knots.length-2,Math.floor(k))
      const span=mix(knots[i][3],knots[i+1][3],k-i)
      const normal=curve.getTangent(t)
      const across=new Vector3(c,0,-s)
      const perpendicular=new Vector3().crossVectors(normal,across).normalize()
      for(let u=0;u<=nx;u++){
        const f=u/nx,a=(f-.5)*span
        const rugged=noise(f*6.38+seed,t*3.3+seed)+.397*noise(f*17.89-seed,t*8.11)
        const side=a+span*spread*noise(f*4.839+seed,t*7.167)*Math.sin(t*pi)
        const roll=Math.min(.37,.019+.061*span)*rugged
        this.verts.push(center.x+side*c+perpendicular.x*roll,center.y+perpendicular.y*roll,center.z-side*s+perpendicular.z*roll)
        this.uv.push(f,time)
        this.motion.push(rate,density*(.924+.186*rugged)*(1-.26*(1-clamp(t*14))),seed+f*.061)
        if(j&&u){
          const p=start+(j-1)*(nx+1)+u-1
          this.index.push(p,p+nx+1,p+1,p+1,p+nx+1,p+nx+2)
        }
      }
    }
    const last=knots[knots.length-1],rad=Math.max(.31,last[3]*.61)
    if(spray>0){
      this.pool(last[0],last[1]+.031,last[2],rad*1.39,rad*.989,spray,angle)
      const amount=Math.round(clamp((total*.94+12)*rad*spray,6,this.zone.low?64:164))
      this.plume([last[0],last[1],last[2]],rad,Math.min(3.5,.519+rate*.107)*spray,amount,angle)
    }
  }

  pool(x:number,y:number,z:number,rx:number,rz:number,power=.89,yaw=0){
    const i=this.foam.length/3,c=cos(yaw),s=sin(yaw),phase=this.random.range(0,8)
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      this.foam.push(x+u*rx*c+v*rz*s,y,z+v*rz*c-u*rx*s)
      this.marks.push(u*.5+.5,v*.5+.5);this.phase.push(phase,power)
    }
    this.faces.push(i,i+1,i+2,i,i+2,i+3)
  }

  plume([x,y,z]:Point,width:number,speed:number,amount:number,yaw=0){
    const r=this.random
    for(let i=0;i<amount;i++){
      const a=r.angle(),u=r.range(-.918,.918)*width
      const v=r.range(.387,1.66)*speed
      const dt=2*v/9.81
      this.spray.push(x+u*cos(yaw),y+.026,z-u*sin(yaw))
      this.impulses.push(speed*.473*cos(a),v,speed*.561*sin(a)+.18)
      this.life.push(dt,r.unit(),r.range(.012,.057)*(.79+.146*speed))
    }
  }

  finish(){
    const {zone}=this
    const tex=paintTexture(512,512,c=>{
      const pixels=c.createImageData(512,512)
      for(let j=0;j<512;j++)for(let i=0;i<512;i++){
        const x=i/512,y=j/512
        let value=0,p=.51
        for(const k of [9,18,36,72,144]){
          const u=x*k,v=y*k
          const a=mix(noise(u,v),noise(u-k,v),x)
          const b=mix(noise(u,v-k),noise(u-k,v-k),x)
          value+=p*mix(a,b,y);p*=.549
        }
        const o=(i+j*512)*4
        const gray=clamp(.657+value*.958)*255
        pixels.data[o]=pixels.data[o+1]=pixels.data[o+2]=gray;pixels.data[o+3]=255
      }
      c.putImageData(pixels,0,0)
    })
    tex.wrapS=tex.wrapT=RepeatWrapping
    zone.textures.add(tex)
    const surface=(pos:number[],uv:number[],idx:number[],name:string,vs:string,fs:string,extra:number[],key:string,size:number,order:number)=>{
      if(!pos.length)return
      const geo=new BufferGeometry()
      geo.setAttribute('position',new Float32BufferAttribute(pos,3))
      geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
      geo.setAttribute(key,new Float32BufferAttribute(extra,size))
      geo.setIndex(idx);geo.computeVertexNormals()
      const mat=new ShaderMaterial({
        transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
        uniforms:{...zone.sky.shared,froth:{value:tex}},
        vertexShader:vs,fragmentShader:fs
      })
      mat.name=name
      const mesh=new Mesh(geo,mat)
      mesh.name=name;mesh.renderOrder=order
      zone.group.add(mesh);zone.privateMaterials.add(mat)
    }
    surface(this.verts,this.uv,this.index,'飞瀑',fallVertex,fallFragment,this.motion,'turbulence',3,5)
    surface(this.foam,this.marks,this.faces,'潭面浮沫',foamVertex,foamFragment,this.phase,'force',2,4)
    if(!this.spray.length)return
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.spray,3))
    g.setAttribute('impulse',new Float32BufferAttribute(this.impulses,3))
    g.setAttribute('cycle',new Float32BufferAttribute(this.life,3))
    const material=new ShaderMaterial({
      depthWrite:false,transparent:true,
      uniforms:{...zone.sky.shared,sprayColor:{value:new Color('#efffff')},pix:{value:innerHeight*devicePixelRatio}},
      vertexShader:`
        uniform float clock,pix;
        attribute vec3 impulse,cycle;
        varying float opacity;
        void main(){
          float age=fract(clock/max(.098,cycle.x)+cycle.y);
          float t=age*cycle.x;
          vec3 pt=position+impulse*t-vec3(0.,4.905*t*t,0.);
          vec4 q=modelViewMatrix*vec4(pt,1.);
          gl_Position=projectionMatrix*q;
          gl_PointSize=clamp(cycle.z*pix*projectionMatrix[1][1]/max(.31,-q.z),1.,17.);
          opacity=.529*sin(3.14159*age);
        }`,
      fragmentShader:`
        uniform vec3 sprayColor;
        uniform float night,dusk;
        varying float opacity;
        void main(){
          float r=length(gl_PointCoord-.5)*2.;
          float alpha=(1.-smoothstep(.191,1.,r))*opacity;
          gl_FragColor=vec4(sprayColor*(1.-night*.717-dusk*.126),alpha);
          #include <colorspace_fragment>
        }`
    })
    const mist=new Points(g,material)
    mist.name='水花';mist.renderOrder=6;mist.frustumCulled=false
    zone.group.add(mist);zone.privateMaterials.add(material)
  }
}
