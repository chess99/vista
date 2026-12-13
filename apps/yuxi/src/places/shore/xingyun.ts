import { blend, clamp, cos, distanceTo, ease, hills, mix, noise, pi, polar, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { bench, townscape } from '../../world/outdoors'
import { visitor, pedestrian } from '../../world/people'
import { movingCar } from '../../world/vehicles'
import { boardwalk, dawnRedwood, greenway, lookout } from './marsh'
import { solarPost } from './craft'
import { egret, gulls } from './birds'

const lane=(x:number)=>37.67+2.413*sin(x*.054)-.041*x

export const wetland:Destination={
  id:'xingyun',name:'星云湖',district:'江川区',area:'国家湿地公园',theme:'湖泊',
  coord:[102.756,24.315],bearing:51,elevation:1723,
  summary:'星云湖西南岸，几道长堤把近岸的水面隔成浅塘。沿深褐色栏杆走过荷叶和芦洲，桥头能看见水鸟觅食，回望岸边是成排的杉树。',
  taste:['江川鱼宴','江川的开渔节上，长街宴把桌子一张张接起来。鱼可以用铜锅煮，也可以盐水烹调，蘸水另盛在小碟里。'],
  spots:[
    {title:'荷塘曲桥',pos:[-14.816,-3.719],look:[-32.114,1.112,-9.784],portrait:[-29.813,1.096,-9.981],note:'从两座桥之间看过去，浅塘里散着几条细长的小洲。荷花开过以后，高出叶面的花托渐渐长成莲蓬。'},
    {title:'杉影绿道',pos:[-32.611,lane(-32.611)],look:[-8.462,3.023,lane(-8.462)-2.84],note:'红色慢行道贴着湖岸走。水杉树干笔直，夏天枝叶青绿，入秋后才从树梢开始慢慢转黄。'},
    {title:'白鹭浅洲',pos:[-33.879,2.612],look:[-35.263,.974,-5.211],portrait:[-35.271,1.022,-2.974],note:'芦苇边的浅水是白鹭的饭桌。它常常先收起长颈，站在水里不动，等鱼虾游近再伸头捕食。'},
    {title:'临湖观景台',pos:[2.784,-23.148],look:[-13.826,1.897,-26.341],portrait:[-13.624,1.943,-28.709],note:'走到外侧的观景台，脚边的小塘与开阔的湖面只隔一道木桥。星云湖和抚仙湖之间有一条玉带河，界鱼石就在河边。'}
  ]
}

const A:XZ=[-51.724,5.31],B:XZ=[-15.213,5.341],C:XZ=[-13.617,-15.764],D:XZ=[4.416,-15.764]
const E:XZ=[-14.612,-25.633],F:XZ=[6.124,-24.739],G:XZ=[-47.517,-22.541]
const joins=[A,B,C,D,E,F,G]
const westLanding:XZ=[-51.103,33.296]
const dockRadius=(p:XZ)=>!joins.includes(p)?0:p===F?5.731:p===G?3.981:p===C||p===D?2.986:3.117
const bridges:XZ[][]=[
  [westLanding,[-51.387,18.673],A,[-50.246,-12.86],G,[-33.489,-23.91],[-21.223,-26.117],E],
  [[-14.264,31.73],[-14.264,23.34],B,C,E],
  [A,[-34.39,3.27],B],
  [C,D],
  [[5.619,33.089],[6.519,8.226],D,F],
  [F,[21.64,-24.191],[35.417,-20.36],[44.53,-15.82],[48.72,-4.812],[45.376,15.115],[43.412,34.81]]
]
const isles=[
  [-35.34,-7.719,8.437,3.921,.127],[-23.827,-14.168,4.478,2.943,-.416],
  [-38.847,12.171,8.714,2.457,-.293],[-27.527,19.57,7.163,2.193,-.362],
  [17.11,13.249,3.695,10.181,.117],[31.823,8.537,7.741,4.364,.471],
  [29.182,-10.018,9.348,3.691,-.121],[12.361,-8.169,2.283,6.424,.116],
  [-60.243,-17.631,4.517,6.726,.533],[63.817,-10.629,10.511,4.843,.139]
]
const shore=(x:number)=>lane(x)-11.083+1.23*sin(x*.131)
const deck=1.076

function ground(x:number,z:number){
  const d=z-shore(x),road=z-lane(x)
  if(z< -48)return -6.81
  const n=noise(x*.244,z*.172)
  let y=clamp(d*.176,-5.83,1.18)+n*.137
  if(road> -7){
    y=mix(y,1.193,ease(-7,-3.61,road))
    y-=2.192*ease(5.41,6.98,road)*ease(11.73,9.838,road)
    if(z>64)y+=ease(64,158,z)*(8.073+4.183*hills(x*.043,z*.069))
    return y
  }
  if(z> -38&&Math.abs(x)<94){
    let max=0
    for(const [u,v,a,c,theta] of isles){
      if(Math.abs(u-x)>14||Math.abs(v-z)>14)continue
      const dx=(x-u)*cos(theta)+(z-v)*sin(theta)
      const dz=(z-v)*cos(theta)-(x-u)*sin(theta)
      max=Math.max(max,ease(1.421,.319,Math.hypot(dx/a,dz/c)+.146*n))
    }
    const bank=Math.min(Math.abs(x+14.73),Math.abs(x-5.313))
    const strip=ease(5.073,1.774,bank)*ease(-19.3,-13,z)*ease(31,22,z)
    const outer=ease(7.226,1.196,Math.abs(z+4.374+3.143*sin(x*.218)))*ease(49,67,Math.abs(x))*ease(94,83,Math.abs(x))
    const lift=Math.max(max,strip,outer)
    y=mix(y,Math.max(y,.481+.227*n),lift)
    const mud=ease(1.414,.701,Math.hypot((x+35.332)/9.511,(z+5.624)/5.443))
    y=Math.max(y,mix(y,-.185+n*.064,mud))
  }
  return y
}

function isOnBridge(x:number,z:number,pad=1.997){
  return bridges.some(line=>distanceTo(x,z,line)<pad)||joins.some(([u,v])=>Math.hypot(u-x,v-z)<pad+1.674)
}

function observe(zone:Zone){
  const {b,nav}=zone
  const [x,z]=F
  // A low pale polygonal shelter set back from the open edge of the lookout.
  const cx=x+2.49,cz=z-2.183
  b.cyl(cx,deck-.048,cz,1.877,2.842,'#ccc9b8','plaster',8)
  b.cyl(cx,deck+.317,cz,1.88,.639,'#8a7963','timber',8)
  b.cyl(cx,deck+1.237,cz,1.901,1.131,'#405660','glass',8)
  b.cyl(cx,deck+2.633,cz,2.247,.189,'#555b5c','steel',8)
  b.cyl(cx,deck+2.798,cz,2.364,.714,'#696f71','metalRoof',8,.192)
  b.cyl(cx,deck+3.493,cz,.224,.197,'#3c4749','steel',8,.101)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    b.cyl(cx+1.873*cos(a),deck,cz+1.873*sin(a),.061,2.643,'#564f43','timber',7)
    b.beam([cx+2.352*cos(a),deck+2.818,cz+2.352*sin(a)],[cx,deck+3.538,cz],.067,.063,'#7c8081','steel')
  }
  b.box(cx,deck+1.24,cz+1.806,1.01,2.41,.14,'#655f53','timber')
  b.box(cx,deck+1.681,cz+1.888,.774,1.047,.092,'#506972','glass')
  b.light(cx,deck+2.53,cz+1.982,.823)
  nav.disk(cx,cz,2.189)
  bench(zone,x-1.836,z-1.414,.447,deck+.021,2.44)
}

function network(zone:Zone){
  const {nav,b}=zone
  for(const [i,line] of bridges.entries()){
    boardwalk(zone,line,{width:i===2?2.734:3.112,elevation:deck,rail:'pickets',gaps:dockRadius,cap:'#734132',planks:'#ac7751'})
  }
  for(const p of joins){
    const [x,z]=p
    const radius=dockRadius(p)
    lookout(zone,x,z,deck,radius)
    const count=Math.ceil(radius*tau/.556)
    for(let j=0;j<count;j++){
      const a=j*tau/count,c=(j+1)*tau/count,k=(a+c)*.5
      const pt=(q:number,h=0):Point=>[x+(radius-.104)*cos(q),deck+h,z+(radius-.104)*sin(q)]
      const [u,,v]=pt(k)
      if(bridges.some((line,i)=>distanceTo(u,v,line)<(i===2?1.267:1.432)))continue
      b.beam(pt(a,.941),pt(c,.941),.112,.087,'#744833','timber')
      b.beam(pt(a,.247),pt(c,.247),.082,.072,'#72422f','timber')
      for(const t of [a,c]){
        const [xx,,zz]=pt(t)
        b.box(xx,deck+.503,zz,.087,1.042,.091,'#714431','timber',t)
      }
      nav.rail([pt(a)[0],pt(a)[2]],[pt(c)[0],pt(c)[2]],.155)
    }
  }
  observe(zone)
  greenway(zone,lane,1.296,3.963)
}

function lotus(zone:Zone,x:number,z:number,r:number,bloom:boolean){
  const {b,rng}=zone
  const y=rng.range(.047,.214)
  const angle=rng.angle()
  const green=rng.pick(['#6d993e','#528137','#71953f','#578542','#779743'])
  const leaf=(a:number,t:number):Point=>[x+cos(a+angle)*r*t,y+t*r*(.133+.047*sin(5*a+2)),z+sin(a+angle)*r*t]
  const n=zone.low?9:13
  for(let j=0;j<n;j++){
    const a=.973*tau*j/n,c=.973*tau*(j+1)/n
    b.tri([x,y-.054,z],leaf(a,1),leaf(c,1),shade(green,rng.range(.826,1.121)))
    if(r>.417&&!zone.low)b.tri(leaf(a,.343),leaf(a+.015,.959),leaf(a+.042,.316),shade(green,1.141))
  }
  b.stick([x,-.171,z],[x,y-.041,z],.011,.01,green,'plain',5)
  if(!bloom)return
  const top=y+rng.range(.394,.826)
  b.stick([x,-.156,z],[x,top,z],.012,.008,green,'plain',5)
  if(rng.unit()<.246){
    b.cyl(x,top-.069,z,.024,.107,'#738537','plain',8,.061)
    for(let j=0;j<7;j++)b.oval(x+.036*cos(j*tau/7),top+.039,z+.036*sin(j*tau/7),.007,.009,.007,'#4e5a22','plain',5,3)
    return
  }
  b.oval(x,top+.054,z,.049,.053,.049,'#f3b848','plain',8,5)
  const col=rng.pick(['#f09aba','#ffe4db','#ed7ca6'])
  for(let k=0;k<15;k++){
    const a=k*2.39,rr=k<8?.107:.063,high=k<8?.062:.116
    const side=(s:number):Point=>[x+cos(a)*rr+sin(a)*s,top+high,z+sin(a)*rr-cos(a)*s]
    const tip:Point=[x+cos(a)*rr*1.36,top+high*1.468,z+sin(a)*rr*1.36]
    b.quad([x,top,z],side(.045),tip,side(-.045),k<8?col:'#ffe3e8')
  }
}

function plants(zone:Zone){
  const {grove:g,rng:r}=zone
  for(const [i,[cx,cz,rx,rz,angle]] of isles.entries()){
    const count=Math.round(rx*rz*12.23)
    for(let j=0;j<count;j++){
      const a=r.angle(),d=Math.sqrt(r.unit())*1.267
      const u=d*cos(a)*rx,v=d*sin(a)*rz
      const x=cx+u*cos(angle)-v*sin(angle),z=cz+v*cos(angle)+u*sin(angle)
      if(isOnBridge(x,z)||i===0&&z>-6.347&&x>-39&&x<-32)continue
      const y=ground(x,z)
      if(y<-.216)continue
      const outer=d>.693
      const height=r.range(.563,outer?1.763:.943)
      g.tuft(x,z,height,r.pick(['#879a41','#84973d','#acb557','#58782d','#8a923e']),outer?'reed':'blade',Math.max(-.076,y))
      if(j%6===0&&y>.17)g.shrub(x,z,r.range(.63,1.643),r.pick(['#647837','#4b692e','#708c41']))
    }
  }
  for(let j=0;j<693;j++){
    const [cx,cz,rx,rz,a]=isles[j%isles.length]
    const t=2.399*j,u=rx*.776*cos(t),v=rz*.761*sin(t)
    const x=cx+u*cos(a)-v*sin(a),z=cz+v*cos(a)+u*sin(a)
    const y=ground(x,z)
    if(isOnBridge(x,z)||y<-.45||x> -40.133&&x< -30.271&&z> -4.13&&z<-.74)continue
    const height=r.range(.763,2.114)
    g.tuft(x,z,height,r.pick(['#879b41','#77963b','#c5ab54']),'reed',Math.max(-.091,y))
    if(j%2===0)g.tuft(x,z,.846,'#86a24c','blade',Math.max(-.05,y))
  }
  for(let i=0;i<101;i++){
    const x=r.range(-39.846,-32.92),z=r.range(-7.53,-4.314),y=ground(x,z)
    if(y<-.123)continue
    g.tuft(x,z,r.range(.34,.811),r.pick(['#9ba94b','#698331','#a2ad4c']),'blade',y)
    if(i%7===0)g.tuft(x,z,.831,'#eaae60','spike',y)
  }
  for(let j=0;j<381;j++){
    const x=(j%2?-14.783:5.271)+r.range(-3.727,3.406),z=r.range(-15.441,25.138),y=ground(x,z)
    if(isOnBridge(x,z,1.967)||y<-.294)continue
    g.tuft(x,z,r.range(.614,1.837),'#7c953d','reed',Math.max(-.052,y))
    if(j%6===0)g.shrub(x,z,1.073,'#6c8e32',undefined,Math.max(.122,y))
  }
  for(let i=0;i<(zone.low?671:1047);i++){
    const [cx,cz]=r.pick<XZ>([[-20,-7.36],[-23,-.67],[-24.673,-5.26],[-19.921,.212],[-10.314,2.74],[-6.87,17.849],[3.996,13.371],[14.94,20.173]])
    const [x,z]=polar(cx,cz,Math.sqrt(r.unit())*6.638,r.angle())
    if(ground(x,z)>-.116||isOnBridge(x,z,1.627))continue
    lotus(zone,x,z,r.range(.183,.428),r.unit()<.176)
  }
  for(let i=0;i<1285;i++){
    const x=r.range(-94,94),z=shore(x)+r.range(-2.11,3.169)
    if(isOnBridge(x,z))continue
    const y=ground(x,z)
    if(y<-.373)continue
    g.tuft(x,z,r.range(.83,2.013),r.pick(['#92a24a','#7e9c42','#b59f48','#6f8a33']),'reed',Math.max(-.06,y))
  }
  for(let j=0;j<8;j++){
    const z=-12.94+5.477*j
    for(const x of [-11.143,1.895]){
      if(ground(x,z)<-.13||isOnBridge(x,z,1.774))continue
      g.tree(x,z,r.range(3.279,4.606),'willow',{hue:r.pick(['#678a33','#86a546','#86a459'])})
    }
  }
  for(const [x,z,h] of [[-28.673,-7.574,3.26],[-36.612,-9.122,3.817],[-25.642,-14.572,3.231],[27.124,-10.787,4.134],[-32.372,11.527,4.678]]){
    if(ground(x,z)>-.094)g.tree(x,z,h,'willow',{hue:'#95a647',far:true})
  }
  for(const [j,[x,z,a]] of [[-34.883,-2.77,-1.37],[-36.166,-3.341,.264],[-32.639,-2.613,1.214],[-38.86,-4.364,-2.293],[-27.16,-13.52,1.673],[-22.935,-16.93,2.832],[15.61,-8.76,.2]].entries()){
    egret(zone,x,z,a,.964+.092*cos(j),j<4)
  }
  gulls(zone,[-8.17,-40.71],18.26,8,5.76)
}

function shoreline(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const road=(x:number)=>lane(x)+17.733
  for(let x=-122;x<122;x+=2){
    const p=(x:number,d:number):Point=>[x,1.238,road(x)+d]
    b.quad(p(x,-3.611),p(x,3.611),p(x+2,3.611),p(x+2,-3.611),'#747473','gravel')
    b.beam(p(x,0),p(x+1.214,0),.078,.046,'#d7bb73')
    for(const s of [-1,1])b.beam(p(x,s*3.627),p(x+2,s*3.627),.163,.133,'#cac4a6','flagstone')
  }
  for(const s of [-1,1]){
    const roadLine:XZ[]=Array.from({length:33},(_,j)=>[s*(j*7.333-117.33),road(s*(j*7.333-117.33))+s*1.791])
    movingCar(zone,roadLine,.173+(s>0?.299:0),{kind:s>0?'sedan':'van',color:s>0?'#eae9e1':'#9aacb3',y:1.268,speed:7.745})
  }
  for(let x=-93;x<94;x+=3.578){
    const z=lane(x),v=z+3.41
    const hue=r.pick(['#5c7633','#809443','#946137','#5d783c','#907634','#657d37'])
    dawnRedwood(zone,x,v,r.range(5.536,9.824),hue,false,Math.abs(x)>42)
    if(!isOnBridge(x,z-4.422,3.38)){
      if(cos(x*.947)>.53){
        const inset=Math.abs(x-westLanding[0])<12.8?2.26:0
        g.tree(x,z-4.36-inset,r.range(4.392,6.832),'willow',{far:Math.abs(x)>40})
      }else dawnRedwood(zone,x,z-4.511,r.range(5.413,7.142),'#79943d',false,Math.abs(x)>40)
    }
    if(Math.abs(x)<64&&Math.floor(x)%3===0)solarPost(zone,x+.741,z+2.723,-pi*.44,5.311)
    for(let i=0;i<3;i++){
      const u=x+i*1.171
      g.shrub(u,lane(u)+4.78,r.range(.594,1.132),'#69873d')
    }
  }
  for(let x=-94;x<96;x+=5.714)g.tree(x,road(x)+4.41,r.range(5.323,10.31),'broad',{far:true,block:false})
  for(const [i,x] of [-39.611,-20.361,14.822,33.514].entries()){
    bench(zone,x,lane(x)-3.142,i%2?pi-.13:pi+.071,1.199)
  }
  for(let i=0;i<166;i++){
    const x=r.range(-120,120),z=r.range(-23,43)
    if(Math.abs(x)<56.721||ground(x,z)<.21)continue
    g.tree(x,z,r.range(3.74,8.36),'broad',{far:true,block:false})
  }
  townscape(zone,66,pi*.721,pi*1.29,87.163,'white')
  for(const [i,[x,z,a]] of [[-20.533,lane(-20.533)-1.57,.867],[-24.321,3.751,2.882],[5.05,16.433,.481],[-44.17,-22.3,-1.024]].entries()){
    if(i===0){
      visitor(zone,435,[-20.361,1.199,lane(-20.361)-3.142],pi-.13,'seated',false)
      continue
    }
    const spot=nav.nearest([x,z],1.165)
    if(spot)visitor(zone,435+i,[spot[0],nav.height(...spot),spot[1]],a,i===3?'photos':'chat')
  }
  const loop=(x:number):XZ[]=>[0,8,16,21,20,12,4,1].map((d,i)=>[x+d,lane(x+d)+(i<4?1.04:-.853)])
  pedestrian(zone,451,loop(-27.34),.462,1.164)
  pedestrian(zone,491,loop(11.72),.782,1.037)
  pedestrian(zone,483,[[-48.726,-19.12],[-49.374,-15.83],[-50.269,-11.31],[-50.421,-2.92],[-51.142,-4.39],[-51.187,-10.77],[-50.066,-16.143]],.114,1.16)
}

export function xingyun(zone:Zone){
  zone.land(ground,(x,z,y)=>{
    const t=noise(x*.196,z*.29)
    const wet=ease(.446,-.261,y)
    return [blend('#668a3c','#b49a5c',.464+t*.332+wet*.291),.821-wet*.423,.181,wet*.347]
  },'lotus')
  zone.nav.within=(x,z)=>Math.abs(x)<58.19&&z>-30.209&&z<lane(x)+5.09
  network(zone)
  plants(zone)
  shoreline(zone)
}
