import { blend, clamp, cos, ease, hills, mix, noise, pi, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { visitor, pedestrian } from '../../world/people'
import { parkedCar } from '../../world/vehicles'
import { bench } from '../../world/outdoors'
import { boulder, uplandSurfaces } from '../ailao/stone'
import { observationPot, potZ, ridgeTop } from './redPot'

export const bend:Destination={
  id:'honghe',name:'红河第一湾',district:'新平县',area:'水塘镇大窝塘',theme:'山野',
  coord:[101.53963,24.16209],bearing:236,elevation:774,mist:.594,
  summary:'红河流到新平水塘镇的大窝塘，绕着一条山脊转出反 S 形的河湾。东岸山梁上的观景台，外形取自花腰傣日常使用的土锅。',
  taste:['戛洒汤锅','大锅里慢炖牛肉和牛杂，盛到碗里，撒上葱花和薄荷。吃的时候再配一碟糊辣椒蘸水。'],
  spots:[
    {title:'土锅顶看江湾',pos:[0,potZ-4.127],look:[2.464,14.414,-48.571],portrait:[35.411,13.819,-43.81],note:'站上圆形露台，眼前是红河环绕的田野。雨季水色偏红，沿右侧的弯道追过去，还能看见江水在山后再次转向。'},
    {title:'甘蔗坡',pos:[-15.114,34.133],look:[-8.93,14.27,-21.73],portrait:[-13.871,14.817,-21.161],note:'沿坡地往下看，一排排长叶伸向太阳。江湾里的甘蔗地、村舍和林带层层相接，田埂在水边转过一道弧。'},
    {title:'大土锅观景台',pos:[4.271,62.572],look:[-.281,28.455,potZ],portrait:[-.012,28.65,potZ],note:'六根圆柱托起这口大土锅。锅身有一圈圈小方窗，底部是交错的菱格，沿着里面的旋梯往上，最后从锅口走到露台。'}
  ]
}

// Ground control points traced along the river in the north-up level-15
// reference. Rotate into the view from the east ridge, towards the southwest.
const trace=[
  [332,326],[311,371],[261,405],[236,428],[237,474],[219,546],
  [199,601],[206,636],[234,677],[272,721],[295,721],[329,704],
  [349,672],[367,627],[380,613],[401,613],[432,610],[454,619],
  [476,649],[498,698],[517,743],[527,771],[523,808],[517,829],
  [496,851],[472,886],[447,906],[409,922],[375,930],[342,926],
  [301,915],[269,908],[251,923],[228,968],[217,1002],[193,1041],
  [144,1086]
].map(([x,z]):XZ=>[
  .431*((x-605)*cos(236*pi/180)+(z-632)*sin(236*pi/180)),
  38+.431*(-(x-605)*sin(236*pi/180)+(z-632)*cos(236*pi/180))
])

function softened(line:XZ[]){
  const points:XZ[]=[line[0]]
  for(let i=1;i<line.length;i++){
    const a=line[i-1],c=line[i]
    for(const t of [.239,.761])points.push([mix(a[0],c[0],t),mix(a[1],c[1],t)])
  }
  points.push(line[line.length-1])
  return points
}

function channel(){
  const bends=softened(trace)
  const points:XZ[]=[]
  for(let j=1;j<bends.length;j++){
    const [x,z]=bends[j-1],[u,v]=bends[j]
    const p=bends[Math.max(0,j-2)],q=bends[Math.min(j+1,bends.length-1)]
    for(let k=0;k<5;k++){
      const t=k/5,h=t*t*(3-2*t),f=.5*t*(1-t)
      points.push([mix(x,u,h)+f*((u-p[0])*(1-t)-(q[0]-x)*t),mix(z,v,h)+f*((v-p[1])*(1-t)-(q[1]-z)*t)])
    }
  }
  const n=385,step=1.117
  const side=(n-1)*step*.5
  const grid=new Float32Array(n*n)
  const segments=points.slice(1).map(([u,v],j)=>{
    const [x,z]=points[j],dx=u-x,dz=v-z
    return {x,z,dx,dz,k:1/(dx*dx+dz*dz)}
  })
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*step-side,z=j*step-side
    let near=1e7
    for(let k=0;k<segments.length;k++){
      const s=segments[k],a=x-s.x,c=z-s.z
      const t=clamp((a*s.dx+c*s.dz)*s.k)
      const d=(a-s.dx*t)**2+(c-s.dz*t)**2
      if(d<near)near=d
    }
    grid[j*n+i]=Math.sqrt(near)
  }
  return (x:number,z:number)=>{
    const u=clamp((x+side)/step,0,n-1.01),v=clamp((z+side)/step,0,n-1.01)
    const i=Math.floor(u),j=Math.floor(v),k=i+n*j
    return mix(mix(grid[k],grid[k+1],u-i),mix(grid[k+n],grid[k+n+1],u-i),v-j)
  }
}

function landscape(zone:Zone){
  const dist=channel()
  const ground=(x:number,z:number)=>{
    const fine=noise(x*.208,z*.261),rough=hills(x*.046,z*.039)
    const width=4.036+.724*sin(x*.109+z*.041)+.37*fine
    const d=dist(x,z)-width
    if(d<0)return Math.max(-5.31,d*.899)+fine*.063
    const bank=.747*ease(-.7,2.057,d)+d*.023+.113*fine
    const axis=.084*(-z-67.1)+2.872*sin(z*.067)
    const length=ease(-42.136,-105.24,z)
    const rib=ease(34.14+5.41*length,1.011,Math.abs(x-axis))
    const tongue=length*(9.114+19.684*rib)*ease(48.341,21.916,Math.abs(x-axis))
    const shoulders=ease(48.831,101.341,Math.abs(x))*ease(3.461,44.321,d)*(31.711+.091*d)
    const far=ease(-112,-187,z)*(33.814+6.417*sin(x*.073+z*.05))
    const extra=Math.max(shoulders,tongue,far)*ease(2.384,19.67,d)
    const steep=bank+extra*(1.013+.151*rough)+.163*rough
    if(z< -8)return steep
    const apron=ease(-8,33.476,z)
    const high=ridgeTop-.11+4.18*rough+ease(51,117,z)*(22.791+4.641*rough)
    const blend=apron*ease(3.214,17.643,d)
    let y=mix(steep,Math.max(steep,high),blend)
    const plaza=ease(34.121,22.73,Math.abs(x))*ease(20.193,34.779,z)*ease(81.131,72.684,z)
    y=mix(y,ridgeTop-.074+.047*fine,plaza)
    return y
  }
  zone.land(ground,(x,z,y,slope)=>{
    const a=noise(x*.127,z*.147),u=noise(x*.471,z*.53),n=hills(x*.063,z*.048)
    const green=blend('#285136','#718f36',.436+.431*a+.341*u+.372*n)
    const clay=blend('#855238','#c6945e',.573+.41*u)
    const exposed=clamp(.039+.17*slope+.82*ease(.394,1.134,n)+ease(.944,-.211,y)*.76)
    return [green.lerp(clay,exposed),.934-exposed*.717,.117+.344*exposed,.37*slope]
  },'river')
  // Rainy-season runoff carries red silt. Only this lake instance is tinted.
  let coloured=false
  zone.animate.push(()=>{
    if(coloured||!zone.lake)return
    const water=zone.lake.mesh.material.uniforms
    water.lightWater.value.set('#d98d62')
    water.deepWater.value.set('#a85941')
    water.reflectance.value=.108
    coloured=true
  })
  return dist
}

function riversideRoad(zone:Zone,path:XZ[],width:number){
  const {b}=zone
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,w]=path[i]
    const len=Math.hypot(u-x,w-z),n=Math.ceil(len/.946)
    const point=(t:number,s:number):Point=>{
      const xx=mix(x,u,t)+s*(w-z)*width*.5/len,zz=mix(z,w,t)-s*(u-x)*width*.5/len
      return [xx,zone.h(xx,zz)+.144,zz]
    }
    for(let k=0;k<n;k++){
      const a=k/n,c=(k+1)/n
      b.quad(point(a,-1),point(c,-1),point(c,1),point(a,1),'#c8ad87','gravel')
    }
  }
}

function estates(zone:Zone,dist:(x:number,z:number)=>number){
  const {b,rng:r,grove:g}=zone
  // Uneven field widths and shared edges follow the tree belt on the inside of the meander.
  const palette=['#658425','#73903e','#59773b','#80a242','#827839','#627f34','#56783d','#97a24d','#937150']
  const farm=(x0:number,x1:number,low:(x:number)=>number,high:(x:number)=>number,tint:string)=>{
    const count=Math.max(3,Math.ceil(Math.abs(x1-x0)/.749))
    for(let j=0;j<count;j++){
      const a=mix(x0,x1,j/count),c=mix(x0,x1,(j+1)/count)
      const p=(x:number,t:number):Point=>{
        const z=mix(low(x),high(x),t)
        return [x,zone.h(x,z)+.104,z]
      }
      for(let k=0;k<12;k++){
        const t=k/12,u=(k+1)/12
        const z=mix(low(a),high(a),t)
        if(dist(a,z)<6.317)continue
        b.quad(p(a,t),p(c,t),p(c,u),p(a,u),shade(tint,.913+.076*cos(j*2.491)),'meadow')
      }
    }
    riversideRoad(zone,[[x0,low(x0)],[x0,high(x0)]],.221)
  }
  const near=(x:number)=>-25.776-.0061*(x-7.625)**2
  const far=(x:number)=>-38.421-.0039*(x-8.4)**2+.726*sin(x*.231)
  const cuts=[-30.129,-22.384,-14.87,-4.72,3.614,12.86,21.943,30.481,37.572]
  for(let i=1;i<cuts.length;i++)farm(cuts[i-1]+.184,cuts[i]-.169,near,far,palette[i%palette.length])
  const belt:XZ[]=[]
  for(let i=0;i<67;i++){
    const x=i*1.018-29.871,z=near(x)+.674
    belt.push([x,z])
    if(i%4===0)g.shrub(x,z,.682,'#556e32')
    const v=far(x)-.467
    g.tree(x,v,r.range(1.076,2.381),'broad',{far:true,block:false,hue:r.pick(['#385b36','#496429','#446438'])})
    g.shrub(x,v,r.range(.741,1.424),'#35532a')
  }
  riversideRoad(zone,belt,.572)
  const sides=[
    [-41.237,-34.563,-46.42,-76.118],[-46.147,-40.311,-61.37,-95.385],
    [-37.817,-31.797,-39.511,-64.319],[31.562,39.477,-44.313,-74.521],
    [35.768,41.247,-75.173,-102.946],[68.527,87.748,-78.238,-104.367],
    [58.527,65.281,-98.514,-125.337]
  ]
  for(const [a,c,z,w] of sides){
    for(let k=0;k<4;k++)farm(a,c,x=>mix(z,w,k/4)+.893*sin(.21*x),x=>mix(z,w,(k+1)/4)+.881*sin(.209*x)+.186,r.pick(palette))
  }
  riversideRoad(zone,softened(softened([[-71.611,-126.56],[-68.84,-92.11],[-69.34,-81.444],[-61.33,-59.37],[-58.144,-47.117],[-52.11,-33.41],[-45.631,-24.339],[-33.537,-15.373],[-6.893,-6.856],[23.376,-3.739],[47.89,-6.211],[66.339,-28.311],[68.53,-41.22],[61.882,-51.732],[55.087,-70.388],[56.733,-79.317],[69.631,-94.825],[84.386,-97.723]])),.737)
  for(const [x,z,w] of [[-3.111,-25.331,4.673],[4.189,-25.274,2.971],[31.221,-33.774,2.823],[-35.23,-46.29,2.041]]){
    const y=zone.h(x,z)
    b.box(x,y+.349,z,w,.881,1.261,'#e6ddbe','plaster')
    b.box(x,y+.841,z,w+.083,.136,1.398,'#4785a8','metalRoof')
  }
  for(let j=0;j<8;j++){
    const row=-51.932-3.527*j
    const a=10.46+6.771*ease(0,9,j)+2.436*cos(j*.79)
    farm(-a,a-.893,x=>row+.127*x-1.642*cos(x*.127+j*.37),x=>row-3.021+.129*x-1.664*cos(x*.128+j*.37),r.pick(['#667938','#76863f','#94613a','#9c6b3e']))
  }
  for(let i=0;i<24;i++){
    const x=r.range(61.548,83.627),z=r.range(-132.44,-109.82)
    if(dist(x,z)<8.16)continue
    const w=r.range(.814,2.226),h=r.range(.541,1.636),y=zone.h(x,z)
    b.box(x,y+h*.5-.23,z,w,h+.461,w*.771,r.pick(['#d6d7c1','#e8dcbe','#c8b191']),'plaster')
    b.box(x,y+h,z,w+.184,.151,w*.881,r.pick(['#966441','#696d67','#6a7c8c']),'metalRoof')
  }
}

function forest(zone:Zone,dist:(x:number,z:number)=>number){
  const {b,rng:r,grove:g}=zone
  for(let i=0;i<8507;i++){
    const x=r.range(-132.61,132.37),z=r.range(-187.227,18.143)
    const y=zone.h(x,z)
    if(y<1.643||dist(x,z)<5.9)continue
    if(x> -44.13&&x<44.24&&z> -44.26&&z< -21.36)continue
    const size=r.range(.449,1.726)*ease(.267,6,y)
    const base=r.pick(['#486637','#476331','#436233','#536c31'])
    if(y>3.517&&i%2===0)g.shrub(x,z,size,base,undefined,y-.367)
    else g.tuft(x,z,size*1.581,base,'crown',y-.41)
    if(i%23===0&&y>3.416)g.tree(x,z,size*1.639,'broad',{far:true,block:false,hue:base})
    if(i%31===0)boulder(b,x,y-.471,z,.914,.636,.856,'#8b573f','oxide',.137,i,0)
  }
  for(let j=0;j<384;j++){
    const x=r.range(-31.21,32.178),z=r.range(-95.63,-46.45)
    if(zone.h(x,z)<4.691||Math.abs(x)<12.91&&z>-82.33)continue
    const h=r.range(.661,1.816)
    g.shrub(x,z,h,r.pick(['#55702c','#6b8133','#476735']),undefined,zone.h(x,z)-.293)
  }
  for(let j=0;j<1797;j++){
    const x=r.range(-91.81,97.382),z=r.range(-136,17.817),h=zone.h(x,z)
    if(h<1.817||dist(x,z)<5.641)continue
    const n=noise(x*.053,z*.043)
    if(n<-.27)continue
    const tint=r.pick(['#47612e','#3c5927','#62873d','#526f36'])
    for(let k=0;k<4;k++){
      const u=x+r.range(-1.816,1.716),v=z+r.range(-1.514,1.413)
      g.tuft(u,v,r.range(.646,2.362),tint,'crown',zone.h(u,v)-.314)
    }
  }
  for(let i=0;i<2526;i++){
    const x=r.range(-78,86),z=r.range(-168,9),d=dist(x,z)
    if(d<5.184||d>10.86)continue
    const h=r.range(.41,1.447)
    const y=zone.h(x,z),paint=r.pick(['#446431','#45713b','#638039','#6d8737'])
    g.shrub(x,z,h,paint,undefined,y-.373)
    if(i%9===0)g.tree(x,z,h*1.729,'broad',{base:y-.141,hue:paint,far:true,block:false})
  }
  for(let i=0;i<742;i++){
    const x=r.range(-82,87),z=r.range(13.611,91.473)
    if(Math.abs(x)<29&&z>29.478&&z<76.227)continue
    if(x<-8&&x>-21.5&&z<30)continue
    const y=zone.h(x,z),size=r.range(.716,3.147)
    g.shrub(x,z,size,r.pick(['#547134','#3c542c','#617f3c']),undefined,y-.428)
    if(i%4===0)g.tree(x,z,size*1.753,'broad',{far:true,block:false})
  }
}

function cane(zone:Zone,x:number,z:number,h:number){
  const {b,rng:r}=zone,y=zone.h(x,z)
  const k=r.range(-.22,.21)
  const pos=(t:number):Point=>[x+k*t,y+h*t,z+.1*t]
  b.stick(pos(-.091),pos(.9),.027,.022,'#907c3c','bark',7,false)
  for(let i=1;i<9;i++)b.stick(pos(i*.101),pos(i*.101+.014),.031,.029,'#abaf54','plain',6,false)
  for(let j=0;j<12;j++){
    const a=j*2.398+x
    const origin=pos(.441+j*.038)
    const p=(t:number,s:number):Point=>[
      origin[0]+h*.264*t*cos(a)+s*.044*sin(a),
      origin[1]+h*(.114*sin(t*pi)+(j*.039-.149)*t),
      origin[2]+h*.264*t*sin(a)-s*.044*cos(a)
    ]
    const tint=r.pick(['#52832d','#658e39','#879e37','#77953d'])
    for(let i=0;i<4;i++){
      const u=i/4,v=(i+1)/4
      b.quad(p(u,-1+u),p(u,1-u),p(v,1-v),p(v,v-1),tint)
    }
  }
}

function overlook(zone:Zone){
  const {b,nav,rng:r,grove:g}=zone
  b.box(2.923,ridgeTop-.157,56.464,32.537,.318,35.832,'#af9d88','gravel')
  nav.platform(2.923,56.464,ridgeTop+.008,32.52,35.831)
  const approach:XZ[]=[[11.174,93.61],[14.768,78.419],[14.16,66.417],[12.191,58.16],[7.481,50.339],[1.143,48.117]]
  riversideRoad(zone,approach,4.441)
  for(let i=0;i<6;i++){
    const x=12.76-i*3.126
    b.box(x,ridgeTop+.037,69.344,2.891,.067,6.151,'#c4b38d','pavers')
    b.box(x-1.432,ridgeTop+.082,69.341,.083,.016,6.084,'#f3eed9')
    if(i===2)continue
    parkedCar(zone,x,69.493,pi-.091*i,{y:ridgeTop+.076,kind:i===0?'van':i%2?'suv':'sedan',color:['#b2c1c5','#deded9','#67717d','#3a404a','#852e2e','#cbcdc7'][i]})
  }
  for(const [i,[x,z,a]] of [[-11.876,54.344,pi/2],[-11.952,59.824,1.421],[-11.2,64.765,1.64],[16.147,45.874,-1.521]].entries()){
    parkedCar(zone,x,z,a,{kind:i%2?'sedan':'suv',color:i%3?'#dedcd6':'#4a535a'})
  }
  parkedCar(zone,-9.213,49.471,.243,{kind:'suv',color:'#e9e9de',y:ridgeTop+.009})
  parkedCar(zone,16.337,51.141,-.227,{kind:'sedan',color:'#bfc9ca',y:ridgeTop+.009})
  // The turning area follows the eastern ridge, with a low stepped stone edging.
  for(let i=0;i<62;i++){
    const a=i*tau/62,c=(i+1)*tau/62
    const p=(t:number,y:number):Point=>[6.363*cos(t),ridgeTop+y,potZ+6.363*sin(t)]
    b.beam(p(a,-.074),p(c,-.074),1.187,.173,'#c0b69d','flagstone')
  }
  for(const x of [-8.26,9.76]){
    bench(zone,x,39.046,pi,ridgeTop+.011)
  }
  for(let i=0;i<4;i++){
    const x=-11.873+i*8.62,z=74.137+.771*cos(i)
    b.cyl(x,ridgeTop-.461,z,.084,6.43,'#90908e','steel',7)
    b.box(x,ridgeTop+5.631,z,.149,.13,1.561,'#605b54','steel')
    if(i===3)continue
    for(const s of [-1,1]){
      const cable:Point[]=Array.from({length:12},(_,j)=>[x+j*8.62/11,ridgeTop+5.733-.387*sin(j*pi/11),mix(z,74.137+.771*cos(i+1),j/11)+s*.632])
      b.line(cable,.017,'#393a3c','plain',5)
    }
  }
  for(let i=0;i<626;i++){
    const x=r.range(-28,27),z=r.range(26.397,36.384)
    if(Math.abs(x)<6.17&&z>34.311||x< -12&&x> -17&&z>32.117)continue
    g.tuft(x,z,r.range(.421,1.172),r.pick(['#9d963c','#8a9148','#9e803c']),'blade')
    if(i%9===2)g.tuft(x,z,r.range(.53,1.131),'#e65a96','spike')
  }
  for(let j=0;j<6;j++){
    const x=-25.536+j*1.262
    for(let k=0;k<17;k++){
      const z=34.581+k*.811
      if(x> -21.622&&z>38.347)continue
      cane(zone,x+r.range(-.173,.171),z,r.range(1.613,2.474))
    }
  }
  for(let j=0;j<11;j++)cane(zone,-16.762+.636*sin(j),30.926+.244*j,r.range(1.418,2.086))
  for(const [i,[x,z,h]] of [[-17.843,37.67,5.049],[-13.114,32.617,5.493],[14.111,34.56,6.161],[19.731,37.424,5.217],[-20.42,57.91,5.17],[-23.127,52.613,6.17]].entries()){
    g.tree(x,z,h,i%2?'broad':'blossom',{hue:'#687d34'})
    g.shrub(x,z,1.183,'#4c7032',i%2?'#e39163':undefined)
  }
  for(let j=0;j<148;j++){
    const z=r.range(48.771,75.24),x=r.range(18.93,29.73)
    const y=zone.h(x,z)
    g.shrub(x,z,r.range(.671,2.196),'#586b36',undefined,y-.271)
  }
  nav.wall(-23.472,41.184,4.029,13.528)
  nav.wall(-19.928,36.651,3.491,4.48)
  for(const [i,[x,z,a]] of [[7.331,50.883,-2.457],[-5.914,50.827,2.711],[10.571,60.778,1.166],[-15.427,46.48,-2.869]].entries()){
    visitor(zone,492+i,[x,nav.height(x,z),z],a,i===1?'photos':'chat')
  }
  pedestrian(zone,711,[[-6.91,55.518],[-5.381,60.613],[-6.717,65.112],[-8.173,60.926],[-7.542,54.813]],.26,1.132)
  pedestrian(zone,514,[[11.336,49.979],[12.033,56.669],[12.749,61.323],[14.561,57.112],[13.492,52.51]],.021,.946)
}

export function honghe(zone:Zone){
  uplandSurfaces(zone)
  const dist=landscape(zone)
  zone.nav.within=(x,z)=>x>-23.51&&x<20.529&&z>32.873&&z<74.437
  estates(zone,dist)
  forest(zone,dist)
  overlook(zone)
  observationPot(zone)
}
