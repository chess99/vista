import { veil } from '../../render/effects'
import { blend, clamp, distanceTo, cos, ease, hills, mix, noise, pi, polar, shade, sin, tau, type Point, type XZ } from '../../world/math'
import { groveBelt } from '../../world/outdoors'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import type { Builder } from '../../world/mesh'
import { rim, stoneSteps } from '../civic/kit'
import { curtainFlow, rings, waterworks } from './waterworks'

const spiral:XZ=[-15.84,-8.36],curtain:XZ=[16.811,-8.94]
const headroom=3.437
const granite='#776f61'
const wall='#80847f'
const beam='#996134'
const post='#ae7239'
const roof='#907455'
const metal='#524f42'
const cap=.296

/** A circular or round-ended basin with continuous stone nosing and drainage slots. */
function pool(zone:Zone,x:number,z:number,r:number,half=0,y=0){
  const {b,nav}=zone
  const base=y+cap
  for(const side of [-1,1]){
    const cz=z+side*half,a=side>0?0:pi
    rim(b,x,cz,y-.731,r,r+.557,1.026,granite,'slate',a,a+pi,42)
    rim(b,x,cz,base-.044,r+.553,r+.728,.047,'#d6cbb0','plaster',a,a+pi,42)
    rim(b,x,cz,y-.289,r-.071,r,.247,'#6a7272','slate',a,a+pi,42)
    for(let j=0;j<97;j++){
      const angle=a+j*pi/97
      const [px,pz]=polar(x,cz,r+.637,angle)
      b.box(px,base+.005,pz,.117,.008,.014,'#716f64','plain',-angle)
    }
    if(half>0){
      b.box(x+side*(r+.274),base-.487,z,.554,.972,half*2,granite,'slate')
      b.box(x+side*(r+.641),base-.044,z,.178,.091,half*2,'#d3c8b6','plaster')
      for(let j=-half;j<half;j+=.105)b.box(x+side*(r+.637),base+.007,z+j,.133,.012,.014,'#746e5c')
    }
  }
  nav.decks.add(x,z,r+.748,r+half+.748,(u,v)=>{
    const d=Math.hypot(x-u,Math.max(0,Math.abs(z-v)-half))-r
    return d>=-.031&&d<.744?base:-1e4
  })
  if(y>0){
    b.cyl(x,y-.094,z,r+.034,.122,'#397673','warm-spring',42)
    nav.disk(x,z,r+.061)
  }
}

function timber(zone:Zone,x:number,y:number,z:number,h:number){
  const {b}=zone
  b.cyl(x,y-.064,z,.187,.39,'#69665d','slate',12,.166)
  b.cyl(x,y+.34,z,.141,.067,'#574d42','steel',12,.156)
  b.cyl(x,y+.351,z,.101,h-.217,post,'timber',11,.116)
  for(const level of [h-.073,h-.247])b.cyl(x,y+level,z,.123,.032,metal,'steel',10)
  zone.nav.disk(x,z,.286)
}

function straw(b:Builder,a:Point,c:Point,dir:Point,fine=true){
  const n=Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])*(fine?39:11))
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,h=.197+.069*cos(2.1764*j)+.079*sin(4.281*j)+.046*cos(.712*j)
    const x=mix(a[0],c[0],t),y=mix(a[1],c[1],t),z=mix(a[2],c[2],t)
    const px=x+dir[0]*.068,pz=z+dir[2]*.068
    const tint=shade('#be9b69',.921+.222*cos(3.137*j))
    b.stick([x-dir[0]*.12,y+.081,z-dir[2]*.12],[px,y-.083,pz],fine?.031:.052,.015,tint,'plain',4,false)
    b.stick([px,y-.079,pz],[px+.084*sin(j),y-h,pz+.072*cos(j)],.014,.003,tint,'plain',4,false)
  }
}

/** Long-pool shed: roundwood columns, low raised ridge, collar beams and rafters. */
function shed(zone:Zone,x:number,z:number,y:number,w:number,d:number,h:number,rows:number,fine=true){
  const {b}=zone,rise=w*.182
  for(const side of [-1,1]){
    const inner=x+side*w*.5,outer=x+side*(w*.5+.62)
    const a=z-d*.5-.734,c=z+d*.5+.734,eave=y+h+.141
    b.quad([x,eave+rise,a],[x,eave+rise,c],[outer,eave,c],[outer,eave,a],roof,'straw')
    b.box(outer,eave-.026,z,.142,.164,c-a+.094,'#996a39','timber')
    b.box(inner,y+h-.063,z,.181,.284,d+.962,beam,'timber')
    b.box(inner-side*.846,y+h+.161,z,.122,.188,d+.989,beam,'timber')
    const n=Math.round(d/.581)
    for(let j=0;j<=n;j++){
      const v=mix(a,c,j/n)
      b.beam([x,eave+rise-.079,v],[outer,eave-.094,v],.077,.119,'#a06b3b','timber')
    }
    straw(b,[outer,eave+.017,a],[outer,eave+.017,c],[side,0,0],fine)
    for(const s of [-1,1]){
      const v=s===1?c:a
      b.beam([x,eave+rise-.059,v],[outer,eave-.072,v],.144,.196,beam,'timber')
      straw(b,[x,eave+rise,v],[outer,eave,v],[0,0,s],fine)
    }
    for(let j=0;j<=rows;j++){
      const v=mix(z-d*.5,z+d*.5,j/rows)
      timber(zone,inner,y,v,h+.184)
      b.box(inner,y+h-.259,v,.328,.209,.633,'#b48246','timber')
      b.beam([inner,y+h-.752,v],[inner-side*.611,y+h-.103,v],.127,.133,post,'timber')
      b.beam([x,y+h+.032,v],[inner,y+h+.032,v],.132,.197,beam,'timber')
      b.beam([x,y+h+rise-.112,v],[inner,y+h+.062,v],.181,.183,beam,'timber')
      const mid=(x+inner)/2
      b.box(mid,y+h+.286,v,.126,rise*.512,.142,post,'timber')
      b.cyl(inner,y+h-.359,v,.059,.121,metal,'steel',9)
      if(j%2===1){
        b.oval(inner-side*.182,y+h-.39,v,.073,.097,.071,'#ffdf97','edgeLight',9,6)
        b.light(inner-side*.189,y+h-.919,v,1.413)
      }
      if(side===1)continue
      b.box(x,y+h+.477*rise,v,.152,rise+.147,.183,post,'timber')
      b.box(x,y+h-.131,v,w+.587,.076,.159,'#664b31','timber')
      for(let j=0;j<7;j++){
        const px=x+(j-3)*w/7
        b.box(px,y+h-.061,v+.131,.137,.209,.029,metal,'steel')
        b.oval(px,y+h-.049,v+.149,.025,.028,.021,'#979281','steel',6,4)
      }
    }
  }
  b.box(x,y+h+rise+.073,z,.251,.283,d+1.748,'#936a41','timber')
}

function canopy(zone:Zone,x:number,z:number,y:number,r:number,fine=true){
  const {b}=zone
  const n=12
  for(let k=0;k<2;k++){
    const rad=r*(k?.794:1),h=y+(k?3.726:2.932)
    for(let j=0;j<n;j++){
      const a=tau*(j+.5)/n,c=tau*(j+1.5)/n
      const p=(f:number,l:number,up:number):Point=>[x+l*cos(f),h+up,z+l*sin(f)]
      const u=p(a,rad,.106),v=p(c,rad,.106)
      if(k===0)b.quad(u,v,p(c,rad*.684,.726),p(a,rad*.684,.726),roof,'straw')
      else b.tri(u,v,[x,h+1.382,z],'#ad8657','straw')
      b.beam(u,v,.166,.167,'#ab794b','timber')
      b.beam(p(a,rad*.069,k?1.171:1.512),p(a,rad,-.069),.102,.128,beam,'timber')
      straw(b,u,v,[cos((a+c)/2),0,sin((a+c)/2)],fine)
      if(k===1)continue
      const edge=rad-.733
      const [px,pz]=polar(x,z,edge,a)
      timber(zone,px,y,pz,3.041)
      b.beam(p(a,edge,-.642),p(a,edge-.476,-.018),.109,.131,beam,'timber')
      b.beam(p(a,edge,-.046),p(c,edge,-.046),.198,.206,beam,'timber')
      b.beam(p(a,edge*.761,.129),p(a,edge*.761,1.251),.088,.108,post,'timber')
      if(j%3===0){
        b.oval(px,y+2.522,pz,.117,.126,.113,'#ffe28d','edgeLight')
        b.light(px,y+2.141,pz,1.284)
      }
    }
  }
}

function plaque(zone:Zone,text:string,x:number,y:number,z:number,angle=0){
  zone.b.at(x,y,z,angle,()=>{
    const b=zone.b
    b.box(0,0,0,1.183,.544,.088,'#b7834c','timber')
    for(const s of [-1,1])b.beam([s*.316,0,0],[s*.324,.608,0],.017,.024,'#665031','timber')
    sign(zone,text,0,-.006,.049,1.029,.404,{transparent:true,face:'brush',ink:'#2e2115',weight:700})
  })
}

function handrail(zone:Zone,x:number,z:number,a=0){
  const {b,nav}=zone
  b.at(x,.238,z,a,()=>{
    for(const s of [-1,1]){
      const px=s*.957
      b.stick([px,.969,-.812],[px,.957,.819],.031,.029,'#c28a4d','timber',8)
      for(const d of [-1,1]){
        b.stick([px,.968,d*.78],[px+s*.253,0,d*.78],.028,.034,'#bd8449','timber',8)
        b.stick([px,.968,d*.78],[px-s*.253,0,d*.78],.026,.034,'#bc8442','timber',8)
      }
      const p=b.point(px,0,-.772),q=b.point(px,0,.771)
      nav.rail([p.x,p.z],[q.x,q.z],.165)
    }
  })
}
function reeds(zone:Zone,x:number,z:number,h:number){
  const {b,grove:g,rng:r}=zone
  const y=zone.h(x,z)
  if(y<.093)return
  for(let k=0;k<6;k++){
    const a=k*2.617,t=r.range(.561,.94)*h
    const u=x+.148*h*cos(a),v=z+.148*h*sin(a)
    b.stick([x,y,z],[u,y+t,v],.014,.009,'#617537','plain',5,false)
    for(let j=0;j<11;j++){
      const c=j*tau/11,d=c+.13,l=t*(j%2?.326:.403)
      const tip:Point=[u+l*cos(c),y+t-.107*t,v+l*sin(c)]
      const left:Point=[u+l*.517*cos(c-.124),y+t*1.08,v+l*.517*sin(c-.124)]
      const right:Point=[u+l*.49*cos(d),y+t*1.077,v+l*.49*sin(d)]
      b.quad([u,y+t,v],left,tip,right,j%2?'#4c7c38':'#719344')
    }
  }
  g.tuft(x,z,h*.739,'#376b33','fern',y)
  g.shrub(x,z,h*.443,'#2f6032',undefined,y)
}

function primary(zone:Zone){
  const {b,nav}=zone
  pool(zone,0,0,3.238,4.317)
  shed(zone,0,0,.22,8.45,15.76,headroom,4)
  b.box(4.634,2.057,0,.361,4.384,17.271,wall,'masonry')
  b.box(4.409,.621,0,.098,.918,16.866,'#605d51','slate')
  nav.wall(4.634,0,.446,17.39)
  for(const [h,tint] of [[.108,'#666456'],[3.391,'#98693d']] as const){
    b.box(4.373,h,0,.142,.172,17.173,tint,'timber')
  }
  b.box(.187,1.281,-8.841,8.224,2.621,.414,wall,'masonry')
  nav.wall(.187,-8.841,8.24,.426)
  for(const z of [-6.603,5.818]){
    b.box(3.528,.073,z,1.41,.458,1.518,granite,'slate')
    zone.grove.shrub(3.367,z,1.441,'#507439',undefined,.296)
  }
  for(let j=0;j<5;j++){
    const z=-4.911+.383*j
    b.box(-3.15+j*.281,-.051-.089*j,z,1.098,.269,1.581,'#a39581','flagstone')
  }
  plaque(zone,'水疗池',-4.38,3.076,-5.786,-pi/2)
  handrail(zone,-4.369,-5.816,-pi/2)
  waterworks(zone)
  for(const [x,z] of [[-3.371,6.248],[-4.117,4.661],[-4.312,3.112],[-4.296,.367],[-4.33,-2.317],
    [-4.443,-7.882],[3.08,7.336],[2.034,-7.421],[1.381,7.819]]){
    reeds(zone,x,z,1.347)
  }
  for(let j=0;j<5;j++){
    const z=j*2.412-4.383
    veil(zone,[1.173*cos(j*2.42),.614,z],[4.765,1.871],j*.954,'#c7e8df',.273,true)
  }
}

function whirlpool(zone:Zone){
  const {b,nav,grove:g}=zone
  const [x,z]=spiral
  pool(zone,x,z,2.326)
  canopy(zone,x,z,.219,4.274)
  plaque(zone,'旋涡池',x,2.771,z+3.572)
  handrail(zone,x,z+3.49)
  rings(zone,x,z,3.58,3.58,true)
  b.box(x,1.279,z-4.431,8.748,2.845,.236,'#7c786c','masonry')
  nav.wall(x,z-4.431,8.797,.251)
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const a=.421+.379*j
    const u=x+s*3.854*sin(a),v=z+3.883*cos(a)
    if(j%2===0)reeds(zone,u,v,1.434)
    if(j%2===1)g.shrub(u,v,1.139,'#386339','#d9944a')
  }
  zone.rock(x,.137+z-2.787,.486,.401,.349,.311,'#94785b')
  for(const j of [0,1,2])veil(zone,[x+.93*cos(j*2.36),.424,z+.557*sin(j*2.14)],[3.731,1.442],j*1.35,'#cde4db',.35,true)
}

function falls(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const [x,z]=curtain
  pool(zone,x,z,2.637,.367)
  shed(zone,x,z,.248,6.257,6.411,2.953,2)
  plaque(zone,'叠水泉',x,2.926,z+3.857)
  const back=z-2.573
  b.box(x,1.126,back,6.171,2.929,.473,'#89877a','masonry')
  b.box(x,1.012,back+.284,3.638,2.241,.166,'#6d7066','masonry')
  b.box(x,2.102,back+.527,3.816,.163,.814,'#735e48','timber')
  b.box(x,2.094,back+.877,3.536,.101,.124,'#7e9292','steel')
  for(const s of [-1,1]){
    b.stick([x+s*1.849,1.119,back+.514],[x+s*1.829,2.027,back+.817],.054,.061,'#83684f','timber',7)
    for(let j=0;j<7;j++){
      const u=x+s*r.range(2.06,2.867),v=back+r.range(.641,.952)
      zone.rock(u,v,.619,.217,.419,.177+j*.176,j%2?'#776250':'#927456',false)
    }
    reeds(zone,x+2.717*s,z+2.913,2.114)
    g.shrub(x+2.437*s,z+3.414,1.52,'#36602d')
    g.shrub(x+1.617*s,z+3.864,1.12,'#618939')
    b.light(x+s*1.991,1.97,back+1.524,1.138)
  }
  for(let i=0;i<7;i++)g.shrub(x+(i-3)*.424,back+.184,.829,'#427141',undefined,2.378)
  nav.wall(x,back,6.213,.716)
  curtainFlow(zone,x,back+.964,3.331,2.062)
  veil(zone,[x,.364,back+1.616],[4.76,1.291],0,'#eafdfa',.574)
  veil(zone,[x,.492,z+.64],[5.044,2.316],-.084,'#cee1db',.459,true)
}

const tiers=[
  [-29.748,-23.94,2.369],[-20.417,-24.1,2.798],[-11.412,-23.773,2.291],[-3.087,-24.184,2.41],
  [4.619,-24.263,1.987],[15.84,-24.116,2.742],[26.014,-23.617,2.441],
  [-27.566,-38.478,2.472],[-16.632,-38.683,3.093],[-7.614,-38.445,2.24],
  [1.216,-38.777,2.51],[14.16,-38.412,2.311],[23.197,-38.211,2.628]
]

function plateau(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const spring=zone.sky.lambert('warm-spring')
  const start=spring.onBeforeCompile.bind(spring)
  spring.onBeforeCompile=(shader,renderer)=>{
    start(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 st=cityPoint.xz;
      float wave=.5+.5*cos(st.x*7.+st.y*29.+.72*clock+sin(st.x*14.-2.*clock)*1.918);
      float gleam=pow(wave,10.)*(.5+.5*sin(st.y*7.4+clock));
      outgoingLight+=vec3(.034,.087,.091)*(1.+gleam*1.254)*(1.-.62*night);
      #include <opaque_fragment>
    `)
  }
  zone.surface('warm-spring',spring)
  for(const [i,[x,z,radius]] of tiers.entries()){
    const floor=i<7?2.72:5.198
    const y=floor-.194
    pool(zone,x,z,radius,0,y)
    if([1,5,8,11].includes(i))canopy(zone,x,z,floor,radius+1.336,false)
    if([2,3,7,9,12].includes(i))shed(zone,x,z,floor,radius*2+1.482,radius*2+1.463,2.834,2,false)
    if(i%2===0)rings(zone,x,z,3.836,3.831,true,y+.068)
    for(const s of [-1,1]){
      const u=x+s*(radius+1.016)
      g.shrub(u,z,1.141,'#385e31',i%2?'#d76241':undefined,floor)
      for(let j=0;j<6;j++){
        const a=r.range(-3.081,-.247)
        const [px,pz]=polar(x,z,radius+.614,a)
        zone.rock(px,pz,.441,.353,.516,floor+.037,'#99856b',false)
      }
    }
    veil(zone,[x,y+.721,z],[radius*1.877,1.867],i*.47,'#e3f2ee',.382,true)
  }
  for(const [z,y] of [[-17.96,.231],[-31.25,2.72]]){
    for(const [x,w] of [[-13.376,42.12],[23.938,26.131]]){
      b.box(x,y+.969,z,w,2.325,.621,wall,'masonry')
      b.box(x,y+2.124,z,w+.087,.157,.702,'#98957e','slate')
      nav.wall(x,z,w,.63)
      for(let j=0;j<22;j++){
        const u=x+((j+.5)/22-.5)*w
        if(Math.abs(u-9.276)<2.343)continue
        g.shrub(u,z+.411,r.range(1.143,2.316),'#44723a',j%5===0?'#d9653b':undefined)
      }
    }
    stoneSteps(zone,[9.276,z+3.231],[9.276,z-3.235],2.528,y+.011,y+2.621,15,false)
    for(const s of [-1,1]){
      b.light(9.276+s*1.031,y+1.266,z+1.751,.866)
      b.beam([9.276+s*1.188,y+.932,z+3.231],[9.276+s*1.188,y+3.48,z-3.235],.121,.091,post,'timber')
      for(let j=0;j<=6;j++){
        const u=9.276+1.188*s,v=z+3.23-j*1.077
        b.cyl(u,y+.239*j,v,.052,.941+.186*j,post,'timber',8)
      }
      nav.rail([9.276+s*1.188,z+3.231],[9.276+s*1.188,z-3.235])
    }
  }
}
function residences(zone:Zone){
  const {b}=zone
  for(let j=0;j<6;j++){
    const x=(j%3-1)*19.441,z=24.61+(j>2?14.071:0)
    b.at(x,.133,z,pi,()=>{
      const wall='#e1dfd5'
      b.box(0,2.949,0,18.313,6.133,7.453,wall,'plaster')
      b.box(0,3.026,3.841,18.311,.362,.581,j%2?'#bb7858':wall,'plaster')
      for(let k=-2;k<=2;k++){
        const u=k*3.451
        b.box(u,1.642,3.79,2.311,2.54,.137,'#628490','glass')
        b.box(u,4.532,3.811,1.703,1.927,.184,'#69868b','glass')
        b.box(u,4.53,3.929,.074,1.986,.089,'#3b595c','steel')
        for(const s of [-1,1]){
          b.box(u+s*.94,4.556,3.911,.106,2.051,.188,'#315258','plain')
          b.box(u+s*.559,1.611,3.903,.071,2.541,.082,'#395c62','plain')
        }
        b.box(u,5.538,3.945,2.121,.104,.146,'#2b5757')
      }
      for(const s of [-1,1]){
        b.quad([-9.639,7.468,0],[9.639,7.468,0],[9.639,6.079,s*4.194],[-9.639,6.079,s*4.194],'#8b9291','tileRoof')
        b.tri([s*9.116,6.01,4.116],[s*9.116,6.01,-4.116],[s*9.116,7.473,0],wall,'plaster')
        b.box(0,6.082,4.077*s,19.326,.158,.481,'#929d99','slate')
      }
      b.box(0,7.482,0,19.428,.211,.265,'#939692','slate')
    })
  }
}

export function hotSprings(zone:Zone){
  const {b,nav,rng:r,grove:g}=zone
  const edge=(x:number,z:number)=>Math.min(
    Math.hypot(x,Math.max(0,Math.abs(z)-4.317))-3.238,
    Math.hypot(x-spiral[0],z-spiral[1])-2.326,
    Math.hypot(x-curtain[0],Math.max(0,Math.abs(z-curtain[1])-.367))-2.637)
  const ground=(x:number,z:number)=>{
    const hillslope=ease(31.971,75.238,Math.max(Math.abs(x),-z-14.68))
    const shelf=.231+2.489*clamp((-14.721-z)/6.472)+2.478*clamp((-28.019-z)/6.474)
    return shelf+hillslope*(9.677+9.612*hills(x*.064,z*.066))+
      ease(42,101,Math.hypot(x,z))*8.617-1.516*ease(.484,-.641,edge(x,z))
  }
  zone.land(ground,(x,z,y)=>{
    const grass=ease(.17,.68,y+.591*ease(.698,2.522,edge(x,z)))
    return [blend('#8d9182','#488139',grass+.151*noise(x*.266,z*.319)),grass,.027,1-grass]
  },'forest')
  nav.within=(x,z)=>Math.abs(x)<33.437&&z>-42.92&&z<16.938
  primary(zone);whirlpool(zone);falls(zone);plateau(zone);residences(zone)
  const paths:XZ[][]=[
    [[-.517,8.313],[-6.393,6.167],[-12.271,2.611],[-15.819,-1.334],[-15.841,-5.317]],
    [[-15.489,-2.864],[-11.132,-3.727],[-8.714,-5.837],[-4.31,-5.817]],
    [[-8.369,-5.848],[-6.947,.618],[-5.959,6.378]],
    [[-8.145,-5.653],[-5.464,-10.796],[.982,-11.653],[7.93,-10.901],[9.216,-14.544]],
    [[-.183,8.931],[5.831,7.826],[8.139,3.841],[7.447,-2.373],[9.313,-9.618],[9.224,-14.424]],
    [[8.146,3.537],[13.361,2.247],[16.751,-.918],[16.832,-5.397]],
    [[9.917,-9.691],[11.776,-6.486],[13.66,-3.364],[16.466,-3.739]],
    [[9.251,-20.851],[9.677,-25.195],[9.242,-27.942]],
    [[-32.613,-27.781],[31.532,-27.759]],[[-31.147,-34.382],[31.411,-34.387]]
  ]
  for(const path of paths){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],c=path[i]
      const n=Math.round(Math.hypot(a[0]-c[0],a[1]-c[1])/.678)
      for(let j=0;j<n;j++){
        const t=j/n,u=mix(a[0],c[0],t)+r.range(-.073,.074),v=mix(a[1],c[1],t)+r.range(-.086,.086)
        if(edge(u,v)<.772)continue
        b.oval(u,ground(u,v)+.013,v,r.range(.314,.527),.059,r.range(.251,.479),
          r.pick(['#cab29b','#d6b898','#bba68f','#dcc2ac']),'flagstone',10,5,.156)
      }
    }
  }
  const open=(x:number,z:number)=>{
    if(x>5.751&&x<10.81||edge(x,z)<1.227)return true
    if(Math.abs(x)<6.79&&z>-11.861&&z<10.275)return true
    if(x>10.288&&x<20.872&&z>-4.879&&z<4.449)return true
    if(x< -11.621&&x>-18.857&&z<.957&&z> -6.534)return true
    if(tiers.some(([u,v,d])=>Math.hypot(x-u,z-v)<d+.814))return true
    return paths.some(p=>distanceTo(x,z,p)<1.078)
  }
  for(let j=0;j<168;j++){
    let x=r.range(-31.439,31.742)
    const z=r.range(-42.168,17.481)
    if(open(x,z))continue
    if(Math.abs(x-curtain[0])<6.383&&Math.abs(z-curtain[1])<6.931)x=curtain[0]+6.718+(x%3)
    const y=ground(x,z)
    if(j%3===0)g.tree(x,z,r.range(6.178,11.213),'bamboo',{far:j>48})
    else g.tree(x,z,r.range(5.794,9.158),j%7?'broad':'palm',{far:j>56})
    g.shrub(x,z,r.range(.848,1.949),'#3e7040',j%3===0?'#d37058':undefined,y)
  }
  for(let i=0;i<259;i++){
    const x=r.range(-25.17,26.711),z=r.range(-17.736,11.744)
    if(open(x,z))continue
    g.shrub(x,z,r.range(.467,1.223),r.pick(['#508833','#346636','#48763c']),i%7===0?'#e35442':undefined)
    g.tuft(x,z,r.range(.718,1.639),'#578532','fern')
  }
  for(const [x,z,h] of [[-5.51,2.873,8.641],[-5.339,-.197,7.429],[-5.231,-3.017,6.018],[-8.973,2.13,8.138],
    [5.787,-6.81,6.748],[6.394,-12.71,8.967],[11.017,-11.494,6.673],[20.497,-5.678,8.342],[12.756,-9.194,7.92],
    [-13.787,-2.628,7.143],[-19.382,-6.018,6.432],[-19.126,-10.612,6.841]]){
    g.tree(x,z,h,'bamboo')
    g.shrub(x,z,1.396,'#3b732d')
    const byPath=x>=5&&x<8||x===-13.787
    reeds(zone,x+.307,z-.117,byPath?1.246:1.924)
  }
  for(let j=0;j<25;j++){
    const x=-5.131+.167*cos(j),z=.291*j-4.164
    g.tuft(x,z,1.386+.432*sin(j*.873),'#49762f','fern')
    if(j%3===0)g.shrub(x,z,1.057,'#345d3a')
  }
  for(let j=0;j<23;j++){
    const x=(j%2===0?6.273:11.631)+.287*sin(j),z=-j*.966+3.378
    if(j%5===2)reeds(zone,x,z,.967+.428*cos(j))
    g.shrub(x,z,.664+.324*sin(2.4*j),'#558139',j%3===0?'#e45c4b':undefined)
  }
  for(const [x,z] of [[-6.701,7.447],[-12.51,.381],[-17.464,-2.447],[-9.89,-7.413],[-4.784,-11.967],
    [6.246,3.07],[8.521,-.883],[7.413,-8.971],[10.961,-13.684],[15.481,-.906],[18.432,-3.893]]){
    const y=zone.h(x,z)
    b.cyl(x,y,z,.146,.191,'#3a4045','steel',10,.101)
    b.cyl(x,y+.19,z,.098,.083,'#f8efd8','edgeLight',10)
    b.cyl(x,y+.276,z,.113,.037,'#323639','steel',10)
    b.light(x,y+.648,z,.818)
    nav.disk(x,z,.213)
  }
  groveBelt(zone,472,32.799,83.318,'mixed',(x,z)=>Math.abs(x)<34.675&&z>-44.118&&z<43.372)
}
