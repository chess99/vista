import { CatmullRomCurve3, DoubleSide, MeshPhongMaterial, Vector3 } from 'three'
import { blend, cos, ease, hills, mix, noise, pi, polar, sin, tau, type Point, type XZ } from '../../world/math'
import { groveBelt, pathStone } from '../../world/outdoors'
import { rim, stoneSteps } from '../civic/kit'
import { sign } from '../../world/shopfront'
import { visitor } from '../../world/people'
import type { Zone } from '../../world/zone'
import { cafe, planter } from './details'
import { grade } from './street'

const porcelain='#f5f3e8'
const edge='#d8d9d3'
const lawnX=35.316,lawnZ=-16.539
const board='#b77d4f'

/** Distances to the overlook are compressed. The outer lake remains on the west side. */
export function landscape(zone:Zone){
  const h=(x:number,z:number)=>{
    const low=x*.5878+z*.809
    const drop=ease(28.47,82.31,x)*16.487+ease(63,86,z)*2.176
    const rise=ease(37,97,Math.max(-x,-z-21))*13.51
    const slope=grade(z)-drop+rise
    const d=Math.hypot(x-lawnX,z-lawnZ)
    const bowl=20.423+Math.max(0,d-4.079)*.539
    let y=Math.min(slope,bowl)
    if(x>14.1&&x<34.1&&z>-6.083&&z<12.417)y=Math.min(y,25.067)
    const ponds=Math.min(Math.hypot((x+27.647)*1.262,(z-32.76)*.709)-15.477,
      Math.hypot((x+26.127)*1.061,z+16.24)-11.876)
    if(ponds<1.6)y=mix(y,grade(z>4?32.76:-16.24)-1.613,ease(1.642,-.069,ponds))
    const outside=ease(34,76,Math.max(Math.abs(x)-8,Math.abs(z)-19))
    y+=outside*1.26*hills(.072*x,.054*z)
    return mix(y,-3.7,ease(97.12,118.37,low+2.77*noise(.039*x,.053*z)))
  }
  zone.land(h,(x,z,y)=>{
    const dry=.433+.226*noise(.132*x,.252*z)
    return [blend(y<.3?'#b39469':'#95ad53','#567738',dry),.896,.107,0]
  },'clear')
  zone.nav.within=(x,z)=>x>-32.69&&x<79.711&&z>-62.081&&z<82.671
}

function terrace(zone:Zone){
  const {b,nav}=zone
  zone.surface('sun-rail',new MeshPhongMaterial({color:'#bce8ec',side:DoubleSide,transparent:true,opacity:.084,depthWrite:false}))
  const y=grade(2.471)+.298
  b.box(23.649,y-.678,3.181,19.144,1.354,17.615,'#d9c5ad','flagstone')
  nav.platform(23.648,3.181,y,19.156,17.624)
  for(const s of [-1,1]){
    const z=3.167+8.364*s
    b.box(24.76,y+.114,z,16.461,.231,.364,'#dbc6a4','flagstone')
    for(let i=0;i<8;i++){
      const x=16.994+i*2.084
      b.box(x,y+.657,z,.044,.976,.066,'#d5cdb3','steel')
      b.box(x+.936,y+.633,z,1.854,.91,.023,'#7c9ea6','sun-rail')
    }
    b.box(24.386,y+1.151,z,16.576,.047,.047,'#ada58a','steel')
    nav.rail([16.597,z],[33.047,z])
  }
  b.box(32.942,y+.116,3.147,.282,.284,16.744,'#cdbc9e','flagstone')
  for(let i=0;i<11;i++){
    const z=-5.071+i*1.657
    b.box(32.941,y+.634,z,.053,1.063,.042,'#dcdace','steel')
    if(i!==10)b.box(32.943,y+.688,z+.833,.031,.93,1.611,'#b4c6c7','sun-rail')
  }
  b.box(32.941,y+1.16,3.184,.071,.044,16.757,porcelain,'steel')
  nav.rail([32.941,-5.236],[32.941,11.641])
  for(let j=0;j<4;j++){
    const z=-3.379+j*4.398
    cafe(zone,31.191,y,z,pi/2,j%2?'#f5e8c3':'#b1b27f',j===0)
    if(j===3)continue
    planter(zone,32.267,y,z+2.333,.916,1.552,j%2?'#eab757':'#e96d67')
  }
  for(const u of [16.577,21.132]){
    for(const z of [-2.51,8.682])cafe(zone,u,y,z,z<0?.171:pi+.266,'#8f2f45')
  }
  visitor(zone,71,[22.921,y,10.474],.626,'photos')
  for(const z of [-2.817,1.363,5.963,9.256]){
    b.box(32.802,y+.261,z,.058,.142,.166,'#ffdcab','edgeLight')
    b.light(31.439,y+.739,z,1.026)
  }
  stoneSteps(zone,[15.344,13.479],[15.344,11.221],2.261,grade(13.479)+.192,y,4,false)
}

function theatre(zone:Zone){
  const {b,nav}=zone
  b.cyl(lawnX,20.12,lawnZ,4.953,.861,'#dbc3a6','flagstone',52)
  nav.decks.add(lawnX,lawnZ,15,15,(x,z)=>{
    const r=Math.hypot(x-lawnX,z-lawnZ)
    if(r<=4.95)return 20.981
    return x<lawnX&&r<14.9?20.981+.294*Math.ceil((r-4.95)/.69):-1e4
  })
  for(let i=0;i<15;i++){
    const r=4.946+.69*i,h=20.981+.294*(i+1)
    for(const s of [-1,1]){
      const a=s<0?pi*.5:pi+.138,c=s<0?pi-.138:pi*1.5
      rim(b,lawnX,lawnZ,h-.514,r,r+.684,.513,i%2?'#a3ae5a':'#688f41','meadow',a,c,28)
      rim(b,lawnX,lawnZ,h-.371,r-.021,r+.107,.387,'#d8cbaf','flagstone',a,c,29)
    }
  }
  stoneSteps(zone,[lawnX-4.714,lawnZ],[lawnX-15.486,lawnZ],2.234,20.972,25.47,26,false)
  for(let j=0;j<7;j++){
    const x=lawnX+2.273+.024*j
    b.box(x,21.266,lawnZ+j-3,.339,.622,.714,'#d1bb94','flagstone')
  }
  for(let j=0;j<9;j++){
    const x=21.246+(j%3)*3.421,z=-.247+Math.floor(j/3)*3.817-26.646
    if(Math.hypot(x-lawnX,z-lawnZ)<16.31)continue
    zone.grove.tree(x,z,3.448,'broad',{hue:'#557431'})
  }
}

function ponds(zone:Zone){
  const {b,nav,grove:g}=zone
  const mat=zone.sky.lambert('hillside-pool')
  const prepare=mat.onBeforeCompile.bind(mat)
  mat.onBeforeCompile=(shader,renderer)=>{
    prepare(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=cityPoint.xz;
      float r=.5+.5*sin(q.x*14.+q.y*37.+clock*.91+2.*sin(8.6*q.x-clock));
      float sparkle=pow(r,13.)*(.5+.5*sin(q.y*2.43+.7*clock));
      outgoingLight+=vec3(.042,.127,.139)*(.76+.86*sparkle)*(1.-.78*night);
      #include <opaque_fragment>
    `)
  }
  zone.surface('hillside-pool',mat)
  for(const [x,z,rx,rz] of [[-27.647,32.76,12.312,21.88],[-26.127,-16.24,11.204,11.911]]){
    const y=grade(z)-.715
    const pt=(j:number,k:number,h:number):Point=>[x+rx*k*cos(j*tau/64),h,z+rz*k*sin(j*tau/64)]
    for(let j=0;j<64;j++){
      b.tri([x,y,z],pt(j,1,y),pt(j+1,1,y),'#48856c','hillside-pool')
      b.quad(pt(j,1,y-.1),pt(j+1,1,y-.1),pt(j+1,1,y+1.387),pt(j,1,y+1.387),'#a27a54','timber')
      b.quad(pt(j,1,y+1.388),pt(j+1,1,y+1.388),pt(j+1,1.133,y+1.388),pt(j,1.133,y+1.388),'#97694a','timber')
      b.beam(pt(j,1.017,y+2.353),pt(j+1,1.017,y+2.353),.064,.068,'#674933','timber')
      b.cyl(...pt(j,1.017,y+1.381),.037,.981,'#51423b','steel',6)
      const a=pt(j,1.015,0),c=pt(j+1,1.015,0)
      nav.rail([a[0],a[2]],[c[0],c[2]],.119)
      if(j%4===1){
        const [u,,v]=pt(j,1.279,y)
        if(u<-14.52)g.tree(u,v,5.612,'willow',{far:true})
      }
    }
  }
}

const waypoints:Point[]=[
  [28.122,22.742,55.721],[37.513,22.277,62.178],[48.929,21.691,65.223],
  [60.671,21.097,62.481],[69.912,20.463,53.154],[73.344,19.886,40.924],
  [73.575,19.383,29.193],[75.382,19.211,26.59],[77.191,19.066,29.078],
  [77.486,18.624,43.19],[74.969,18.183,56.739],[69.176,17.817,67.632],
  [57.396,17.61,74.971],[45.742,17.421,77.71]
]

function boardwalk(zone:Zone){
  const {b,nav}=zone
  const curve=new CatmullRomCurve3(waypoints.map(p=>new Vector3(...p)))
  const n=201,half=1.363
  const p=(i:number,s:number,h=0):Point=>{
    const v=curve.getPointAt(i/n),t=curve.getTangentAt(i/n)
    return [v.x-s*t.z,v.y+h,v.z+s*t.x]
  }
  const raw=(pt:Point):XZ=>[pt[0],pt[2]]
  for(let j=0;j<n;j++){
    const a=p(j,0),c=p(j+1,0)
    nav.path(raw(a),raw(c),2.818,a[1],c[1])
    b.quad(p(j,half),p(j+1,half),p(j+1,-half),p(j,-half),board,'timber',[0,0,.19,0,.19,1,0,1])
    b.beam(p(j,half,.004),p(j,-half,.004),.014,.009,'#85553e')
    b.beam(p(j+.5,half,.004),p(j+.5,-half,.004),.016,.009,'#80533e')
    for(const side of [-1,1]){
      const inner=side*(half-.056)
      b.beam(p(j,inner,-.084),p(j+1,inner,-.084),.141,.176,porcelain,'plaster')
      b.beam(p(j,inner,.343),p(j+1,inner,.343),.098,.267,porcelain)
      b.beam(p(j,inner,.641),p(j+1,inner,.641),.087,.078,edge,'steel')
      b.beam(p(j,inner,1.023),p(j+1,inner,1.023),.147,.146,porcelain,'plaster')
      b.beam(p(j,inner-side*.062,.945),p(j+1,inner-side*.062,.945),.031,.027,'#ffd598','edgeLight')
      if(j%3===0)b.beam(p(j,inner,0),p(j,inner,1.066),.103,.1,edge,'steel')
      nav.rail(raw(p(j,inner)),raw(p(j+1,inner)),.174)
    }
    if(j%6===1){
      const [x,y,z]=a,base=zone.h(x,z)-.714
      if(y>base)b.cyl(x,base,z,.174,y-base-.133,'#dad9d1','plaster',10)
      b.beam(p(j,-half,-.175),p(j,half,-.175),.234,.222,edge,'steel')
      if(j%18===1)b.light(x,y+.434,z,.723)
    }
  }
  const end=p(n,0)
  b.cyl(end[0],end[1]-.279,end[2],1.617,.278,board,'timber',22)
  for(let j=0;j<=12;j++){
    const a=pi*.394+j*pi*.104
    const [x,z]=polar(end[0],end[2],1.397,a)
    b.cyl(x,end[1],z,.062,1.077,porcelain,'plain',7)
    if(j){
      const [u,v]=polar(end[0],end[2],1.397,a-pi*.104)
      for(const h of [.462,1.024])b.beam([x,end[1]+h,z],[u,end[1]+h,v],.124,.137,porcelain)
    }
  }
  const [vx,,vz]=p(46,-.734)
  visitor(zone,819,[vx,nav.height(vx,vz),vz],.981,'photos')
}
function cafeHill(zone:Zone){
  const {b,nav}=zone
  const cx=24.268,cz=70.516,r=7.661,y=zone.h(cx,cz)
  b.cyl(cx,y-3.51,cz,r+.216,3.926,'#aa9277','flagstone',50)
  b.cyl(cx,y+.412,cz,r,3.316,'#557889','glass',50)
  b.cyl(cx,y+3.618,cz,r+.851,.461,'#d6d5cd','plaster',52)
  b.cyl(cx,y+4.076,cz,r+.724,.212,'#afb4b1','slate',52)
  for(let i=0;i<29;i++){
    const [x,z]=polar(cx,cz,r+.073,i*tau/29)
    b.cyl(x,y+.374,z,.093,3.331,porcelain,'plaster',9)
  }
  nav.disk(cx,cz,r+.318)
  pathStone(zone,[[1.277,57.694],[15.151,55.314],[23.111,55.377],[28.222,55.651]],3.984,'#d4bf9f','flagstone')
  pathStone(zone,[[18.377,55.638],[19.634,36.786],[19.636,27.431],[16.546,22.311],[16.602,12.931]],3.27,'#ccbeaa','flagstone')
}

function distant(zone:Zone){
  const {b,grove:g,rng:r}=zone
  for(const side of [-1,1]){
    for(let j=0;j<19;j++){
      const x=side<0?-53.941-j*.823:-59.182+j*5.19,z=side<0?-55.48+j*5.813:-70.48-2.714*sin(j)
      const y=zone.h(x,z)
      const h=r.range(5.143,9.852)
      b.box(x,y+h*.47-1.227,z,5.021,h+3.116,6.144,r.pick(['#dbba93','#d1c6b4','#d6c4aa']),'facade')
      b.box(x,y+h+.278,z,5.282,.288,6.337,'#99775f')
    }
  }
  for(let j=0;j<13;j++){
    const x=76.934+j*4.846,z=-19.771+j*1.371
    const y=zone.h(x,z)
    if(y<.111)continue
    b.box(x,y+1.961,z,4.676,5.787,6.49,'#eccaa0','facade')
    for(const s of [-1,1]){
      b.quad([x,y+5.937,z-3.39],[x+s*2.519,y+4.806,z-3.39],[x+s*2.519,y+4.806,z+3.397],
        [x,y+5.937,z+3.397],'#bd714e','tileRoof')
    }
  }
  for(let j=0;j<144;j++){
    const x=r.range(23.481,102.71),z=r.range(-36.514,104.53),y=zone.h(x,z)
    if(y<.118||x<44.447&&z<26.249||x<37.392&&z>42.17||z>19.432&&x>34.84&&x<47.992)continue
    g.tree(x,z,r.range(2.761,6.364),'broad',{far:true,block:false})
  }
  for(let j=0;j<62;j++){
    const x=r.range(30.939,59.99),z=r.range(-38.164,-1.427)
    if(Math.hypot(x-lawnX,z-lawnZ)<15.972)continue
    g.shrub(x,z,r.range(1.215,2.339),'#617c3e')
  }
  groveBelt(zone,286,38.338,108.86,'mixed',(x,z)=>x> -42.63&&z> -65.71&&z<92.118||x>21)
}

/** Tree-lined walk linking the white bridge to the lower end of the street. */
function promenade(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const homes:[[number,number],number][]=[[[32.522,22.364],7.641],[[33.133,31.66],6.682],[[33.514,41.528],7.279]]
  for(const [[x,z],w] of homes){
    const y=zone.h(x,z)
    b.at(x,y,z,-pi/2,()=>{
      b.box(0,.605,0,w,5.146,8.496,'#ddbea0','plaster')
      b.box(0,1.616,4.326,w-.689,2.543,.176,'#839692','glass')
      for(let j=-3;j<=3;j++)b.box(j*(w-.783)/6,1.579,4.448,.127,2.781,.123,'#604c3e','timber')
      for(let i=0;i<4;i++){
        const d=(i%2?w:8.614)*.5+.46,u=(i%2?8.614:w)*.5+.46
        b.at(0,3.073,0,i*pi/2,()=>{
          b.tri([-u,0,d],[u,0,d],[0,1.38,0],'#c8784f','tileRoof')
          b.box(0,0,d,2*u,.146,.176,'#a4654c')
        })
      }
      b.box(0,.077,4.786,w,.144,1.494,'#e6d9c6','flagstone')
    })
    nav.wall(x,z,8.967,w+.324)
    g.tree(x-5.781,z+2.853,r.range(3.961,4.594),'broad',{base:zone.h(x-5.781,z+2.853)})
    g.shrub(x-4.983,z-2.949,1.047,'#547332')
  }
  for(let i=0;i<19;i++){
    const z=13.974+2.039*i,x=22.23+1.14*sin(.234*i)
    if(i%3===0){
      g.tree(x,z,r.range(3.872,5.067),'broad')
      nav.disk(x,z,1.064)
      g.tree(26.849,z,r.range(3.211,4.987),'broad',{far:true})
      nav.disk(26.849,z,.818)
    }
    g.shrub(x,z,r.range(.677,1.046),'#567c3d',i%4===1?'#e77d65':undefined)
    g.shrub(27.912,z,.846,'#59743c',i%3===1?'#ffcb7d':undefined)
    if(i%5===2){
      b.cyl(x-.63,zone.h(x,z),z,.047,2.493,'#3e3c3b','steel',7)
      b.oval(x-.63,zone.h(x,z)+2.553,z,.138,.173,.136,'#e9ce87','edgeLight',10,6)
      b.light(x,zone.h(x,z)+1.893,z,1.172)
    }
  }
  for(let j=0;j<18;j++){
    const u=13.974+2.039*j,v=u+2.039
    const left:XZ=[22.23+1.14*sin(.234*j),u]
    const right:XZ=[22.23+1.14*sin(.234*(j+1)),v]
    nav.rail(left,right,.514)
    const slope=(grade(u)+grade(v))*.5
    b.beam([left[0],slope+.216,u],[right[0],slope+.216,v],.661,.422,'#638345','meadow')
  }
  for(let j=0;j<24;j++){
    const a=j*.206
    const x=24.231+10.969*cos(a),z=70.543+10.183*sin(a)
    g.shrub(x,z,1.312,'#658439',j%4===1?'#d85462':undefined)
    if(j%4===0)g.tree(x,z,r.range(4.819,6.881),'broad')
  }
  for(let j=0;j<26;j++){
    const x=-14.19+1.211*j,z=63.743+1.136*cos(.731*j)
    if(j%4===0)g.tree(x,z,r.range(4.433,7.713),'broad')
    g.shrub(x,z,1.141,'#4b7432',j%3?'#df916b':undefined)
  }
  const px=12.292,pz=60.891,y=zone.h(px,pz)+.119
  b.at(px,y,pz,1.277,()=>{
    b.box(0,1.813,0,1.014,3.711,.42,'#244d8b','plain')
    b.box(.471,3.391,0,2.154,.667,.567,'#db793d')
    b.box(.439,3.444,.237,1.946,.411,.121,'#edc055')
    b.box(.479,3.454,.32,1.446,.123,.07,'#2a568d')
    b.tri([-.148,3.497,.377],[.137,3.817,.377],[.169,3.486,.377],'#f6ebce')
    b.tri([.237,3.497,.379],[.242,3.969,.379],[.558,3.497,.379],'#eee7d2')
    sign(zone,'小篆街',.087,2.103,.232,.604,1.764,{face:'brush',ink:'#f1f2e9',vertical:true,transparent:true})
    sign(zone,'仙湖',-.317,2.523,.233,.177,.389,{face:'song',ink:'#f6efe6',vertical:true,transparent:true})
    b.at(0,0,0,pi,()=>sign(zone,'小篆街',0,2.103,.232,.608,1.742,{face:'brush',ink:'#f1f2e9',vertical:true,transparent:true}))
    b.light(0,1.816,.314,.967)
  })
  nav.wall(px,pz,1.143,.578,1.277)
  for(let j=0;j<8;j++)g.shrub(px+cos(j)*.717,pz+sin(j)*.717,.688,'#6e913a')
  for(const [x,z] of [[17.467,31.142],[18.772,43.892],[19.043,51.142],[23.781,58.469]]){
    const y=zone.h(x,z)
    b.cyl(x,y,z,.064,2.827,'#33343b','steel',9)
    b.oval(x,y+2.901,z,.161,.194,.146,'#ffe5af','edgeLight')
    b.light(x,y+1.773,z,1.136)
    nav.disk(x,z,.333)
  }
  visitor(zone,210,[18.937,zone.h(18.937,46.823)+.031,46.823],.894,'shopper')
  visitor(zone,621,[23.693,zone.h(23.693,55.833)+.041,55.833],.536,'photos')
}

export function viewSide(zone:Zone){
  ponds(zone);theatre(zone);terrace(zone);cafeHill(zone);boardwalk(zone);distant(zone);promenade(zone)
}
