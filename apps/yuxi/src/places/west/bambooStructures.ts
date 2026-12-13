import { Color,DoubleSide,Group,Mesh,PlaneGeometry,ShaderMaterial } from 'three'
import { veil } from '../../render/effects'
import { paintTexture } from '../../render/assets'
import { Builder } from '../../world/mesh'
import { cos, mix, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { signs, stairs } from '../heritage/technique'
import { bambooRail } from './bambooForest'

export const ground=.838,walk=.972,canopy=ground+1.344
const reed='#c49f5a',gold='#e2bd78',deep='#63512d'

function stud(b:Builder,x:number,y:number,z:number,h:number,r:number,color:string){
  b.cyl(x,y,z,r,h,color,'timber',9,r*.943)
  for(let i=.311;i<h;i+=.46){
    b.cyl(x,y+i,z,r*1.046,.019,shade(color,.626),'plain',9)
    b.cyl(x,y+i+.019,z,r*1.08,.012,shade(color,1.142),'plain',9)
  }
}

function bambooGable(b:Builder,w:number,d:number,y:number,rise:number){
  const n=Math.floor(w/.114)
  const pt=(dx:number,s:number,p:number):Point=>[dx,y+rise*p+.174*(1-p)*(2*dx/w)**6,s*d*.5*(1-p)]
  for(const s of signs){
    for(let i=0;i<n;i++){
      const x=(i/(n-1)-.5)*w
      b.stick(pt(x,s,0),pt(x,s,1),.065,.063,shade('#a98850',.87+.17*sin(i*2.341)),'timber',7)
    }
    for(const k of signs){
      b.beam(pt(w*k*.5,s,0),pt(w*k*.5,s,1),.132,.164,deep,'timber')
      const p=pt(w*k*.5,s,0)
      b.stick(p,[p[0]+.184*k,p[1]+.244,p[2]+.173*s],.081,.037,'#956633','timber',8)
    }
    const x=w*.433*s
    b.tri([x,y,-d*.5],[x,y,d*.5],[x,y+rise,0],reed,'timber')
  }
  b.stick([-w*.511,y+rise+.054,0],[w*.511,y+rise+.054,0],.093,.093,'#b1925e','timber',9)
}

export function roadGates(zone:Zone){
  const {b,nav}=zone
  // 村路北门的板壁由浅色竹秆分框，中间留一条车道。
  b.at(0,ground,53.24,0,()=>{
    for(const s of signs){
      b.box(3.767*s,1.692,0,3.121,3.382,1.031,reed,'timber')
      for(let i=0;i<38;i++)b.cyl((2.224+i*.083)*s,0,.582,.047,i<13?4.312:3.226,shade(reed,1+.138*sin(i*1.613)),'timber',6)
      for(const x of [2.198,3.337,5.343])stud(b,x*s,0,.647,x<4?4.317:3.284,.069,gold)
      for(const h of [.133,.538,1.328,2.461,3.201])b.box(3.782*s,h,.628,3.117,.075,.077,gold,'timber')
      b.box(2.747*s,3.735,0,1.149,1.14,1.112,reed,'timber')
      b.at(4.243*s,0,0,0,()=>bambooGable(b,3.034,2.538,3.376,.938))
      const p=b.point(s*2.743,2.941,.709)
      zone.label(s<0?'北':'门',[p.x,p.y,p.z],.743,.639,0,'#312e1e','transparent')
      nav.wall(3.788*s,53.24,3.178,1.541)
    }
    b.box(0,4.291,0,6.998,.292,1.388,reed,'timber')
    bambooGable(b,7.562,3.143,4.441,1.047)
    b.light(0,3.213,0,1.116)
  })
  // 林道上的绿架悬起一块原木匾，和北门不是同一处建筑。
  const z=40.532
  b.at(0,ground,z,0,()=>{
    for(const s of signs){
      stud(b,s*2.971,0,0,4.356,.107,'#246554')
      stud(b,s*4.547,0,0,3.586,.08,'#256353')
      b.stick([s*1.876,4.882,0],[s*4.931,3.337,0],.08,.083,'#26745b','steel',11)
      b.stick([s*1.917,4.784,0],[s*1.53,4.472,0],.019,.019,'#45443a','steel')
      for(let i=0;i<6;i++)stud(b,(3.121+.211*i)*s,0,0,1.51+.283*cos(i*.84),.103,'#30745e')
      nav.wall(s*3.726,z,1.761,.337)
    }
    b.box(0,4.116,0,3.475,.728,.196,'#8a462c','timber')
    for(let i=0;i<17;i++){
      const x=i*.193-1.554
      b.box(x,4.468,0,.261,.077+.072*sin(i*1.1),.168,'#8e502d','timber')
    }
    zone.label('玉竹峰海',[0,ground+4.116,z+.112],3.068,.786,0,'#f4d28a','transparent')
    b.light(0,3.396,.522,1.396)
  })
}

/** 栈道旁的喷雾在地面附近逐渐消散，薄雾边缘不切出台阶状硬线。 */
function mist(zone:Zone,p:Point,size:[number,number],yaw:number,tint:string,alpha:number){
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
    uniforms:{...zone.sky.shared,fogColor:{value:new Color(tint)},amount:{value:alpha}},
    vertexShader:`
      varying vec2 v;
      varying vec3 pt;
      void main(){
        v=uv;
        pt=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }
    `,
    fragmentShader:`
      varying vec2 v;
      varying vec3 pt;
      uniform vec3 fogColor;
      uniform float clock,night,amount;
      float hash(vec2 p){return fract(sin(dot(p,vec2(128.472,37.217)))*43759.826);}
      float vapor(vec2 p){
        vec2 a=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
      }
      void main(){
        vec2 q=vec2(pt.x+pt.z*.58-.151*clock,pt.y-.039*clock);
        float grain=.52*vapor(q*.82)+.286*vapor(q*1.791)+.191*vapor(q*4.723);
        float edge=1.-smoothstep(.125,.514,length(v-.5));
        float fade=smoothstep(.31,4.283,length(pt-cameraPosition))*smoothstep(.876,1.383,pt.y);
        vec3 color=mix(fogColor,vec3(.093,.157,.281),night);
        gl_FragColor=vec4(color,edge*amount*(.241+.661*grain)*fade);
        #include <colorspace_fragment>
      }
    `
  })
  zone.privateMaterials.add(material)
  const mesh=new Mesh(new PlaneGeometry(...size),material)
  mesh.position.set(...p);mesh.rotation.y=yaw
  zone.group.add(mesh)
}

export function mistWalk(zone:Zone){
  const {b,nav,rng:r}=zone
  const a=31.688,c=11.816,n=247
  for(let i=0;i<n;i++){
    const z=mix(a,c,i/(n-1))
    b.stick([-.941,walk-.044,z],[.941,walk-.044,z],.047,.047,shade('#bfaa6b',.819+.263*r.unit()),'timber',7)
    for(let j=0;j<4;j++){
      const x=-.92+j*.454+r.range(.013,.151)
      b.stick([x,walk-.044,z],[x+.012,walk-.044,z],.05,.05,'#786743','plain',6)
    }
  }
  b.box(0,walk-.124,(a+c)*.5,1.878,.126,a-c+.117,deep,'timber')
  nav.platform(0,(a+c)*.5,walk,1.874,a-c+.117)
  for(const s of signs){
    bambooRail(zone,[s*.876,a],[s*.876,c],walk,walk)
    b.box(s*.787,walk-.189,(a+c)*.5,.113,.221,a-c,deep,'timber')
    for(let j=0;j<12;j++){
      const z=mix(a,c,(j+.5)/12)
      const h=zone.h(s*.711,z)
      if(h<walk)b.cyl(s*.711,h-.224,z,.074,walk-h+.164,'#886c39','timber',7)
      if(j%3===0){
        b.box(s*.744,walk+.139,z,.091,.068,.147,'#ffdc92','edgeLight')
        b.light(s*.736,walk+.236,z,.502)
      }
    }
    for(let i=0;i<6;i++){
      const z=14.135+i*2.89,x=s*r.range(1.91,4.56)
      mist(zone,[x,walk+1.238,z],[r.range(7.117,10.69),r.range(2.317,3.466)],r.range(-.224,.227),'#d6e8d5',.281)
    }
  }
  for(const z of [12.517,14.314,16.327]){
    mist(zone,[.066,walk+1.673,z],[14.341,4.55],.035,'#dcebdc',.571)
  }
}

function umbrella(zone:Zone,x:number,y:number,z:number,r:number,col:string){
  const {b}=zone
  const p=(a:number,t:number):Point=>[x+r*t*cos(a),y-r*(.044*t+.316*t*t),z+r*t*sin(a)]
  const n=16
  b.cyl(x,y-r*.588,z,.011,r*.639,'#b49761','timber',6)
  for(let i=0;i<n;i++){
    const a=tau*i/n,c=tau*(i+1)/n
    const tint=shade(col,i%2?1:.91)
    b.tri([x,y,z],p(a,.566),p(c,.566),tint)
    b.quad(p(a,.566),p(a,1),p(c,1),p(c,.566),tint)
    b.stick([x,y-.036,z],p(a,1),.008,.006,shade(col,.61),'plain',4,false)
    b.stick(p(a,.968),p(c,.968),.009,.009,shade(col,.64),'plain',4,false)
    if(i%3===0)b.stick([x,y-r*.517,z],p(a,.603),.006,.008,'#b08750','plain',4,false)
    if(i%4===1){
      const q=p(a,.826)
      b.oval(q[0],q[1]-.011,q[2],.068,.009,.051,'#e9dbab','plain',6,3)
    }
  }
}

export function umbrellaLane(zone:Zone){
  const {b,rng:r,nav}=zone
  const d=.354,n=8
  stairs(zone,0,ground,8.772,1.839,n,(canopy-ground)/n,d,false,'#bdb5a7')
  b.box(0,canopy-.839,3.941,6.498,1.677,4.013,'#b8a582','flagstone')
  nav.platform(0,3.941,canopy,6.492,4.027)
  const wallZ=2.439
  for(let i=0;i<89;i++){
    const x=(i-44)*.078
    const h=2.969+.395*cos(x*1.452)+.496*(Math.abs(x)>2.616?1:0)
    b.cyl(x,canopy-.259,wallZ,.045,h+.259,shade(reed,r.range(.787,1.217)),'timber',7)
    for(let j=0;j<7;j++){
      const y=.197+.416*j+.026*sin(i*.513)
      b.cyl(x,canopy+y,wallZ,.046,.017,'#8e613a','timber',7)
    }
  }
  b.box(0,canopy+1.289,wallZ-.089,6.821,2.583,.16,deep,'timber')
  nav.wall(0,wallZ,6.984,.211)
  const sign=paintTexture(1536,644,c=>{
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
    const line=(name:string,y:number,size:number,spacing:number)=>{
      c.font=size+'px YuxiBrush,KaiTi,serif'
      for(const [i,ch] of [...name].entries()){
        const x=768+(i-(name.length-1)*.5)*spacing
        c.fillStyle='#382e2c77';c.fillText(ch,x+7,y+8)
        c.strokeStyle='#f3eddf';c.lineWidth=size*.044;c.strokeText(ch,x,y)
        c.fillStyle='#135553';c.fillText(ch,x,y)
      }
    }
    line('玉竹峰海',208,221,253)
    line('竹文化生态旅游风景区',498,104,127)
  })
  zone.textures.add(sign)
  const paint=zone.sky.lambert('bambooWall',sign)
  paint.alphaTest=.263
  zone.surface('bambooWall',paint)
  const f=wallZ+.076
  b.quad([-2.298,canopy+.529,f],[2.298,canopy+.529,f],[2.298,canopy+2.453,f],[-2.298,canopy+2.453,f],'#ffffff','bambooWall',[0,0,1,0,1,1,0,1])
  for(const s of signs){
    b.beam([0,canopy+2.851,wallZ+.092],[s*.631,canopy+2.536,wallZ+.092],.048,.047,'#446856','timber')
    b.box(0,canopy+2.421,wallZ+.092,1.263,.046,.047,'#445b4f')
    for(let j=0;j<3;j++){
      const x=s*(.136+j*.136)
      b.beam([x,canopy+2.435,wallZ+.088],[x,canopy+2.719-j*.057,wallZ+.088],.031,.035,'#356759','timber')
    }
    const a:Point=[s*1.111,ground,9.014],q:Point=[s*1.111,canopy,5.823]
    for(const h of [.157,.766])b.stick([a[0],a[1]+h,a[2]],[q[0],q[1]+h,q[2]],.046,.046,reed,'timber',7)
    for(let j=0;j<15;j++){
      const u=j/15,t=(j+1)/15
      const from:Point=[a[0],mix(a[1],q[1],u)-.084,mix(a[2],q[2],u)]
      const to:Point=[a[0],mix(a[1],q[1],t)+1.11,mix(a[2],q[2],t)-.275]
      b.stick(from,to,.032,.031,shade(reed,r.range(.701,1.176)),'timber',7)
      b.stick(from,[to[0]+s*.043,to[1],to[2]+.92],.035,.033,gold,'timber',7)
    }
    nav.rail([a[0],a[2]],[q[0],q[2]])
    b.light(s*2.17,canopy+1.491,wallZ+.928,1.057)
    for(const z of [8.91,5.868,3.014])stud(b,3.776*s,ground,z,6.071,.053,reed)
  }
  for(let j=0;j<7;j++){
    const z=3.035+j*1.038,h=canopy+4.111+.164*sin(j*.441)
    b.stick([-3.839,h,z],[3.839,h,z],.008,.008,'#584c35','steel',5)
    for(let k=0;k<7;k++){
      const x=(k-3)*1.042
      const y=h-r.range(.163,1.023)
      b.stick([x,y,z],[x,h,z],.006,.006,deep,'plain',4)
      umbrella(zone,x,y,z,r.range(.428,.569),r.pick(['#ee8f9c','#a7c5e5','#ca7588','#98bbd3','#d6bcde','#d7a486','#e3d6c9']))
    }
  }
}

function hut(zone:Zone,x:number,z:number){
  const {b,nav}=zone
  b.at(x,ground,z,.531,()=>{
    b.cyl(0,-.316,0,2.773,.507,'#917540','timber',36)
    for(let i=0;i<132;i++){
      const a=tau*i/132
      if(i%11===0)stud(b,sin(a)*2.414,.097,cos(a)*2.414,2.728,.079,deep)
      if(i>6&&i<126)b.cyl(sin(a)*2.321,.179,cos(a)*2.321,.063,2.514,shade('#e1ad55',.934+.223*sin(i*1.344)),'timber',6)
    }
    for(let i=0;i<3;i++){
      const r=3.091-i*.864
      b.cyl(0,2.725+i*.563,0,r,.654,shade('#655040',.891+i*.087),'straw',41,Math.max(.253,r-1.071))
      b.cyl(0,2.649+i*.563,0,r+.019,.111,'#493729','straw',41,r)
      for(let j=0;j<85;j++){
        const a=j*tau/85
        b.stick([r*sin(a),2.713+i*.563,r*cos(a)],[(r-1.004)*sin(a),3.332+i*.563,(r-1.004)*cos(a)],.021,.019,'#8a7054','straw',4,false)
      }
    }
    b.cyl(0,4.416,0,.396,.376,'#715437','straw',12,.043)
    for(const s of signs){
      b.box(s*.841,2.333,2.396,.19,.282,.173,'#dc3a25','lantern')
      b.cyl(s*.841,2.084,2.396,.018,.147,'#a13423','plain',6)
    }
    b.light(0,2.661,.254,1.624)
  })
  nav.disk(x,z,2.716)
}

export function woodlandPond(zone:Zone){
  const {b,nav,grove:v}=zone
  hut(zone,-16.871,-1.463)
  for(let i=0;i<39;i++){
    const x=-14.463+.088*i,y=ground
    b.cyl(x,y-.164,-3.626,.047,2.43+.069*sin(i*1.344),shade('#c39056',.853+.214*cos(i*2.451)),'timber',7)
  }
  b.box(-12.772,ground+2.389,-3.626,3.684,.096,.27,'#9f804b','timber')
  const raft=new Group(),g=new Builder()
  for(let i=-5;i<=5;i++)g.stick([i*.106,.053,-1.824],[i*.106,.053,1.824],.057,.056,reed,'timber',8)
  for(const s of signs)g.stick([-.589,.123,s*1.16],[.589,.123,s*1.16],.043,.041,deep,'timber',7)
  g.stick([-.27,.173,-1.58],[.431,.158,1.481],.027,.031,deep,'timber',6)
  g.finish(raft,zone.sky.get)
  raft.position.set(-16.531,.077,5.74)
  raft.rotation.y=1.15;zone.group.add(raft)
  zone.animate.push(t=>{
    raft.position.y=.044+.021*sin(t*1.117)
    raft.rotation.x=.011*sin(t*1.734)
    raft.rotation.z=.016*cos(t*.659)
    raft.rotation.y=1.169+.025*cos(t*.633)
  })
  b.box(-15.641,.248,1.535,3.242,.691,2.224,'#795931','timber')
  nav.platform(-15.641,1.535,.593,3.241,2.227)
  bambooRail(zone,[-17.269,1.094],[-17.269,2.613],.602,.602)
  for(const s of signs){
    for(let i=0;i<6;i++)v.shrub(-16.981+s*(1.691+.461*i),-.293-.617*i,1.16,'#568241','#db7891',ground)
  }
  veil(zone,[-20.254,.677,3.314],[6.633,2.736],.3,'#e0ede1',.661)
  veil(zone,[-19.636,.619,5.336],[4.214,2.237],.92,'#c9e2ce',.628)
}
