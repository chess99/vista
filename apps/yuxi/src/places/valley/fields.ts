import { DoubleSide, Mesh, ShaderMaterial, Vector3 } from 'three'
import { Geometry } from '../../world/mesh'
import { blend, clamp, cos, ease, hills, mix, noise, Random, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'

const interval=.934
const minX=-109,maxX=107,minZ=-132,maxZ=11.7
export const laneZ=(x:number)=>15.64+.864*sin(x*.138)-.943*cos(x*.092)
export const laneY=(x:number)=>37.321+(.484*sin(x*.114)+.027*x)*ease(5.12,13.33,Math.abs(x))
export const levee=(z:number)=>18.327+2.721*sin(z*.126+.71)+.693*cos(z*.316)
export const trackEnd=-31.226
export const hamlets=[[-51.241,-53.836],[68.417,-56.337],[-27.338,-105.649]]
const slope=(x:number,z:number)=>{
  const d=ease(13,-72,z)
  const relief=3.924*sin((x+4.72)*.061+z*.031)
    +2.127*sin(x*.113-z*.057)+1.448*cos(x*.189+z*.081)
    +1.87*noise(x*.067,z*.067)+.471*noise(x*.133,z*.156)
  const shoulder=ease(26,98,x)*(.693+.307*cos(.032*z))*12.313
    +ease(-34,-88,x)*(.731+.271*sin(.037*z))*7.434
  return 29.471+.258*z+.019*x+shoulder+relief*(.779+.374*d)-4.126*d
}

export const leveeY=(z:number)=>{
  const x=levee(z),t=ease(1.39,laneZ(x)-1.239,z)
  return mix(slope(x,z)+.218,laneY(x)+.034,t)
}
export function ground(x:number,z:number){
  const hill=slope(x,z)
  const d=Math.abs(x-levee(z))
  const base=hill-1.63
  let y=base
  if(z>trackEnd-3&&d<3.863)y=mix(y,leveeY(z)-.161,ease(3.863,.813,d)*ease(trackEnd-3,trackEnd,z))
  if(z>5.883){
    const dy=z-laneZ(x)
    const meadow=laneY(x)+.159*Math.max(0,dy-3.624)+.066*noise(x*.238,z*.286)
      +ease(19,77,dy)*(11.75+4.781*hills(x*.047,z*.056))
    y=mix(y,meadow-.074,ease(6.153,laneZ(x)-1.928,z))
  }
  if(z< -31)for(const [cx,cz] of hamlets){
    if(Math.abs(x-cx)>27.31||Math.abs(z-cz)>22.41)continue
    const u=(x-cx)/18.637,v=(z-cz)/12.41
    const dist=Math.hypot(u,v)+.039*sin(x*.353+z*.232)
    const plateau=slope(cx,cz)+.214*(z-cz)+.071*(x-cx)
    y=mix(y,hill+.211,ease(1.411,1.09,dist))
    y=mix(y,plateau,ease(1.209,.674,dist))
  }
  if(z<-116)y-=ease(-116,-154,z)*17.761
  const wing=ease(99,143,Math.abs(x))+ease(-122,-171,z)*ease(24,73,Math.abs(x))
  const ridge=wing*(17.363+9.743*hills(x*.043,z*.048)+7.342*sin(z*.043))
  return y+ridge
}

// Clip a triangulated slope first by true height, then by a second irregular
// field boundary. One source contour produces a water edge and both sides of a
// grass-topped earthen wall. Disconnected islands and saddles are left intact.
type Node={x:number;z:number;h:number;u:number;w:number;dx:number;dz:number}
type Axis='h'|'u'|'w'
const node=(x:number,z:number):Node=>({
  x,z,h:slope(x,z),w:x-levee(z),
  u:(x+2.493*sin(z*.116)+3.841*sin(x*.123+z*.044)+.973*noise(x*.093,z*.096))/20.931,
  dx:slope(x+.366,z)-slope(x-.366,z),dz:slope(x,z+.366)-slope(x,z-.366)
})
function crossing(p:Node,q:Node,axis:Axis,value:number):Node{
  const t=clamp((value-p[axis])/(q[axis]-p[axis]))
  return {
    x:mix(p.x,q.x,t),z:mix(p.z,q.z,t),h:axis==='h'?value:mix(p.h,q.h,t),
    u:axis==='u'?value:mix(p.u,q.u,t),w:axis==='w'?value:mix(p.w,q.w,t),dx:mix(p.dx,q.dx,t),dz:mix(p.dz,q.dz,t)
  }
}
function cut(poly:Node[],axis:Axis,value:number,above:boolean){
  const out:Node[]=[]
  let p=poly[poly.length-1]
  for(const q of poly){
    const pIn=above?p[axis]>=value:p[axis]<value
    const qIn=above?q[axis]>=value:q[axis]<value
    if(pIn!==qIn)out.push(crossing(p,q,axis,value))
    if(qIn)out.push(q)
    p=q
  }
  return out
}

function mistWater(zone:Zone,water:Geometry){
  // Share the actual sky samplers and time of day. A narrow band below a
  // grazing reflection uses the dark, distant ridge rather than blue sky.
  const sky=zone.sky.sky.material.uniforms
  const material=new ShaderMaterial({
    side:DoubleSide,vertexColors:true,
    uniforms:{...zone.sky.shared,dayMap:sky.skyDay,goldMap:sky.skyGold,starMap:sky.skyStars},
    vertexShader:`
      varying vec3 point,soil;
      varying vec2 field;
      void main(){
        point=position;soil=color;field=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      varying vec3 point,soil;
      varying vec2 field;
      uniform sampler2D dayMap,goldMap,starMap;
      uniform float clock,dusk,night,mist;
      uniform vec3 haze,sunVec,zenith;
      void main(){
        vec3 incident=normalize(point-cameraPosition);
        vec2 v=point.xz;
        float ripples=sin(v.x*1.92+v.y*5.31+clock*.46)+cos(v.y*8.114+v.x*.287+clock*.74);
        vec3 normal=normalize(vec3(ripples*.0021,1.,ripples*.0033));
        vec3 ray=reflect(incident,normal);
        float bearing=atan(ray.x,-ray.z)*.159154943;
        float altitude=asin(clamp(ray.y,.0,1.))*.636619772;
        vec2 p=vec2(bearing+.5+clock*.00012,altitude);
        vec3 day=textureLod(dayMap,p+vec2(.094,0.),.84).rgb;
        vec3 gold=textureLod(goldMap,p-vec2(.062,0.),.81).rgb*vec3(1.41,.94,.77);
        vec3 sky=mix(day*vec3(.823,1.031,1.136),gold,dusk);
        float star=textureLod(starMap,p+vec2(.07,.0),.5).r;
        sky=mix(sky,zenith*.581+vec3(max(0.,star-.167)*.721),night);
        float sun=max(0.,dot(ray,sunVec));
        float moon=max(0.,dot(normalize(vec3(.052,.283,-.94)),ray));
        float outline=.028+.027*cos(bearing*19.762)+.013*sin(bearing*62.151)+.027*field.y;
        vec3 mountains=mix(vec3(.057,.092,.102),vec3(.272,.143,.088),dusk)*(1.-night*.89);
        sky=mix(mountains,sky,smoothstep(outline,outline+.032,altitude));
        float f=pow(1.-clamp(ray.y,0.,1.),2.);
        float rim=smoothstep(.017,.267,field.x);
        vec3 body=soil*(1.-.87*night-.34*dusk)*(.732+.054*ripples);
        float power=.237+.472*f+.184*field.y;
        float silt=smoothstep(.46,.526,field.y)*(1.-smoothstep(.71,.816,field.y));
        vec3 absorption=mix(vec3(.773,.89,.893),vec3(.98,.69,.433),silt);
        vec3 tint=mix(body,sky*absorption,power);
        tint*=.37+.63*rim;
        tint+=(1.-night)*vec3(.94,.674,.406)*(.172*pow(sun,67.)+1.161*pow(sun,425.));
        tint+=night*vec3(.456,.562,.854)*.72*pow(moon,364.);
        float hazeFactor=1.-exp(-distance(point,cameraPosition)*.00151*mist);
        gl_FragColor=vec4(mix(tint,haze,hazeFactor),1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new Mesh(water.build(),material)
  mesh.name='镜田';zone.group.add(mesh);zone.privateMaterials.add(material)
}

export function terraces(zone:Zone){
  const {b,grove:g}=zone
  const water=new Geometry('镜田'),r=new Random(22519),up=new Vector3(0,1,0)
  const beds=['#537182','#627c7b','#38463f','#937b4d','#79432e','#545c62','#587777','#305058']
  const dry=['#95743f','#657747','#907139','#815133','#8c903e']
  const salts=new Map<number,number>()
  const chance=(i:number,j:number)=>{
    const key=i*193+j
    if(!salts.has(key))salts.set(key,r.unit())
    return salts.get(key)!
  }
  const shared=new Map<string,number>()
  // Shared corners within each flooded parcel interpolate the same mud colour and roughness.
  const flood=(poly:Node[],i:number,j:number)=>{
    if(poly.length<3)return
    const y=i*interval,k=chance(i,j)
    if(k<.197){
      const tint=dry[Math.floor(k/.197*dry.length)]
      for(let n=1;n<poly.length-1;n++){
        const p=poly[0],a=poly[n],c=poly[n+1]
        b.tri([p.x,y,p.z],[a.x,y,a.z],[c.x,y,c.z],tint,'meadow')
      }
    }else{
      const shade=beds[Math.floor(k*beds.length)]
      const indices=poly.map(p=>{
        const key=[i,j,Math.round(p.x*1000),Math.round(p.z*1000)].join('/')
        const old=shared.get(key)
        if(old!==undefined)return old
        const gradient=Math.max(.147,Math.hypot(p.dx,p.dz)/.732)
        const rim=Math.max(0,Math.min(p.h-y,y+interval-p.h))/gradient
        const index=water.count
        water.put(new Vector3(p.x,y,p.z),up,shade,rim,k)
        shared.set(key,index)
        return index
      })
      for(let n=1;n<indices.length-1;n++)water.faces.push(indices[0],indices[n],indices[n+1])
    }
    const pt=poly[0]
    if(pt.z<-57||Math.abs(pt.x)>52)return
    const wet=k>=.197
    const stalks=wet?k>.49&&k<.681&&r.unit()<.489:r.unit()<.831
    if(stalks&&Math.abs(pt.x-levee(pt.z))>1.352){
      if(!wet){
        g.tuft(pt.x,pt.z,r.range(.318,.641),r.pick(['#c39b55','#958245','#98a24c']),'blade',y+.037)
      }else{
        const center=poly.reduce((p,q)=>[p[0]+q.x/poly.length,p[1]+q.z/poly.length],[0,0])
        for(let j=0;j<(zone.low?2:4);j++){
          const x=center[0]+r.range(-.117,.118),z=center[1]+r.range(-.098,.121)
          const h=y+r.range(.092,.274)
          b.stick([x,y-.072,z],[x+.033*cos(j),h,z+.021*sin(j)],.011,.006,'#b49a56','plain',4,false)
        }
      }
    }
  }
  const divide=(poly:Node[],i:number)=>{
    if(poly.length<3)return
    const j=Math.floor(Math.min(...poly.map(p=>p.u)))
    const k=Math.floor(Math.max(...poly.map(p=>p.u)))
    if(j===k){flood(poly,i,j);return}
    const left=cut(poly,'u',k,false),right=cut(poly,'u',k,true)
    flood(left,i,j);flood(right,i,k)
    const seam=right.filter(p=>p.u===k)
    if(seam.length<2)return
    const [p,q]=seam,y=i*interval+.014
    const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz)
    if(len<.029)return
    const at=(node:Node,s:number,dy:number):Point=>[node.x+s*.113*dz/len,y+dy,node.z-s*.113*dx/len]
    b.quad(at(p,-1,.098),at(p,1,.098),at(q,1,.098),at(q,-1,.098),'#7d713d','earth')
    for(const s of [-1,1])b.quad(at(p,s,.098),at(p,s,-.09),at(q,s,-.09),at(q,s,.098),'#70512f','earth')
  }
  const bund=(p:Node,q:Node,h:number)=>{
    const point=(v:Node,offset:number,dy:number):Point=>{
      const length=Math.hypot(v.dx,v.dz)||1
      const clearance=v.z<trackEnd?1:clamp((Math.abs(v.w)-.764)/.553)
      const scale=(.913+.136*sin(v.x*1.437+v.z*.823))*offset/length*clearance
      return [v.x+v.dx*scale,h+dy+.033*cos(.916*v.x-.567*v.z),v.z+v.dz*scale]
    }
    const tone=blend('#496131','#ad8a41',.621+.459*noise(p.x*.087,p.z*.103))
    const profile=[[-.434,-1.142],[-.288,-.137],[-.126,.107],[.092,.118],[.179,-.119]]
    const a=profile.map(([u,v])=>point(p,u,v)),c=profile.map(([u,v])=>point(q,u,v))
    if(p.z< -62||Math.abs(p.x)>62){
      b.quad(a[0],c[0],c[2],a[2],'#65432c','earth')
      b.quad(a[2],c[2],c[4],a[4],tone,'meadow')
    }else{
      b.quad(a[0],c[0],c[1],a[1],'#65432c','earth')
      b.quad(a[1],c[1],c[2],a[2],shade(tone,.786),'meadow')
      b.quad(a[2],c[2],c[3],a[3],tone,'earth')
      b.quad(a[3],c[3],c[4],a[4],'#716139','earth')
    }
    const length=Math.hypot(p.x-q.x,p.z-q.z)
    if(p.z< -57||length<.226||r.unit()>.713||Math.abs(p.x-levee(p.z))<1.337)return
    const h0=r.range(.156,.463)
    g.tuft(p.x,p.z,h0,r.pick(['#90904a','#b39742','#818538','#c1a467']),'blade',h+.113)
  }
  const contour=(nodes:Node[])=>{
    const min=Math.floor(Math.min(nodes[0].h,nodes[1].h,nodes[2].h)/interval)
    const max=Math.floor(Math.max(nodes[0].h,nodes[1].h,nodes[2].h)/interval)
    if(min===max){divide(nodes,min);return}
    let remaining=nodes
    for(let i=min;i<max;i++){
      const level=(i+1)*interval
      const low=cut(remaining,'h',level,false)
      divide(low,i)
      remaining=cut(remaining,'h',level,true)
      if(remaining.length<2)return
      const seam=remaining.filter(p=>p.h===level)
      if(seam.length>1)bund(seam[0],seam[1],level)
    }
    divide(remaining,max)
  }
  const section=(nodes:Node[])=>{
    const p=nodes[0]
    if(p.z< -33&&hamlets.some(([x,z])=>Math.hypot((p.x-x)/18.637,(p.z-z)/12.41)<1.017))return
    if(p.z<trackEnd-1.861||Math.abs(p.w)>3.238){contour(nodes);return}
    // End both banks precisely at the shoulders of the clay footpath.
    for(const s of [-1,1]){
      const poly=cut(nodes,'w',s*.986,s>0)
      for(let j=2;j<poly.length;j++)contour([poly[0],poly[j-1],poly[j]])
    }
  }
  // Shorter edges close to the visitor keep the retaining walls round.
  const axis=(min:number,max:number)=>{
    const values:number[]=[]
    let t=min
    while(t<max-.08){
      values.push(t)
      const step=Math.abs(t)<39?1.064:Math.abs(t)<71?1.371:1.964
      t+=step*(zone.low?1.337:1)
    }
    values.push(max)
    return values
  }
  const xs=axis(minX,maxX),zs=axis(minZ,maxZ)
  const lon=xs.length-1,lat=zs.length-1
  let before:Node[]=[]
  for(let j=0;j<=lat;j++){
    const z=zs[j]
    const row=xs.map(x=>node(x,z))
    if(j>0)for(let i=0;i<lon;i++){
      const a=before[i],c=before[i+1],d=row[i+1],f=row[i]
      if((i+j)%2){section([a,c,d]);section([a,d,f])}
      else{section([a,c,f]);section([c,d,f])}
    }
    before=row
  }
  mistWater(zone,water)
}
