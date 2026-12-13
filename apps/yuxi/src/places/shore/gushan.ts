import { Group } from 'three'
import { blend, clamp, cos, ease, hills, mix, noise, pi, shade, sin, tau, type Point } from '../../world/math'
import { Builder } from '../../world/mesh'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { bench, sailFlock } from '../../world/outdoors'
import { visitor, pedestrian } from '../../world/people'
import { handrail, hull, mooring, pedalo, solarPost, stoneSteps } from './craft'
import { summitPavilion, tentRoof, tiledHall } from './temples'
import { islandGate, mainHall, yinghai } from './yinghai'

export const island:Destination={
  id:'gushan',name:'孤山',district:'江川区',area:'抚仙湖南部',theme:'湖泊',
  coord:[102.843,24.409],bearing:51,elevation:1722,
  summary:'孤山又名瀛海山，是抚仙湖里唯一的岛屿。靠船的一面有长长的石埠，岛身向西南收窄，尽头的岩壁上，一高一低两座亭子临湖相望。',
  taste:['九溪鱼羊鲜','九溪一带把江川的湖鱼和本地山羊肉同煮。鱼汤里添了羊肉的醇厚滋味，端上桌时还冒着热气。'],
  spots:[
    {title:'登岛石埠',pos:[-33.48,-11.14],look:[-19.37,8.148,-10.36],portrait:[-19.7,7.21,-10.56],note:'通往湖面的两道宽梯之间，就是写有“天下名岛”的门楼。两侧的廊檐都很低，从湖上看，橙瓦紧贴着一片浓绿。'},
    {title:'林间院落',pos:[-4.83,-6.41],look:[8.51,17.734,-5.917],portrait:[10.19,17.95,-5.83],note:'从山门后面拾级上来，小院藏在树冠之间。孤山上曾有一座十三层铜塔，今天能看见的殿宇、亭楼多为后来重建。'},
    {title:'北端回廊',pos:[.81,-33.37],look:[-2.95,15.21,-46.84],portrait:[.61,15.48,-44.74],note:'孤山的东北端宽圆，院墙和回廊顺着地势围出几重小院。绕过屋角，枝叶之间又能看见抚仙湖。'},
    {title:'瀛海楼',pos:[.22,1.694],look:[.041,22.542,24.54],portrait:[.072,21.933,24.92],note:'瀛海楼在岛上的高处，石阶一直通到檐下。仰头沿着红柱往上数，三重瓦檐逐层收小，檐角翘向天际。'},
    {title:'南崖双亭',pos:[-26.017,33.48],look:[-4.54,9.116,60.12],portrait:[-5.226,9.641,60.166],note:'西南端的岩壁几乎直落水中。高处的亭子建在崖沿，另一座小亭伏在水边，站在岸道上，能同时看见两道剪影。'}
  ]
}

const dockHeight=2.473
const gateX=-19.68
const gateZ=-10.66
const plaza=13.943,top=18.821,low=1.427
const fore='#b6ab9b'
const crest=[[-75,0],[-71,8.24],[-63,13.71],[-55,16.883],[-41,19.81],[-27,22.057],[-17,24.25],[-2,26.88],[13,26.43],[27,22.65],[42,16.11],[53,11.284],[68,5.91],[74,0]]
function radius(z:number){
  for(let i=1;i<crest.length;i++)if(z<crest[i][0]){
    const [a,w]=crest[i-1],[c,r]=crest[i]
    return Math.max(0,mix(w,r,(z-a)/(c-a)))
  }
  return 0
}
const axis=(z:number)=>1.349*sin(z*.064)-.698+.017*z
const west=(z:number)=>axis(z)-radius(z)
const east=(z:number)=>axis(z)+radius(z)
function spine(z:number){
  if(z<-55)return mix(8.68,12.763,clamp((z+70)/15))
  if(z<-28)return 12.763
  if(z<-18)return mix(12.763,plaza,(z+28)/10)
  if(z<6.581)return plaza
  if(z<16.869)return mix(plaza,top,(z-6.581)/10.288)
  if(z<34.124)return top
  if(z<49.533)return mix(top,11.261,(z-34.124)/15.409)
  if(z<54.629)return 11.261
  return mix(11.261,low,clamp((z-54.629)/13.281))
}

function ground(x:number,z:number){
  if(z<-80||z>81||x<-45||x>36)return -10.92
  const d=radius(z)-Math.abs(x-axis(z))
  const rough=hills(x*.144,z*.132)
  const central=spine(z)-.113
  let hill=central+1.394*rough-.043*Math.max(0,Math.abs(x)-7.265)
  const court=ease(20.811,15.037,Math.abs(x-3.42))*ease(-27,-14,z)*ease(15.821,5.43,z)
  const axisTrail=ease(6.37,2.7,Math.abs(x))*ease(-61,-52,z)
  const pagoda=ease(11.033,6.54,Math.abs(x))*ease(8.93,15,z)*ease(44,36.671,z)
  const south=ease(9.21,6.771,Math.abs(x))*ease(44,50,z)*ease(62,55,z)
  const garden=ease(16.34,12,Math.abs(x))*ease(-60,-53,z)*ease(-22,-30,z)
  const level=Math.max(court,axisTrail,pagoda,south,garden)
  hill=mix(hill,central,level)
  const gradient=ease(-1.822,4.143,d+.552*rough)
  let y=mix(-7.46,hill,gradient)
  if(x<-3.221&&z>-48.91&&z<24.1){
    const deck=ease(-48.91,-34.638,z)*ease(24.1,14.877,z)
    const bay=ease(-37,-32.566,x)*ease(-10.83,-18.879,x)
    y=mix(y,dockHeight-.106,deck*bay)
    const landing=mix(dockHeight-.191,dockHeight+.909,clamp((x-gateX+5.26)/2.924))
    const stairX=x<-16.833?landing:mix(dockHeight+.953,plaza-.147,clamp((x+16.833)/11.662))
    const track=ease(6.492,2.428,Math.abs(z-gateZ))*ease(-28.41,-23.212,x)*ease(-3.21,-4.61,x)
    y=mix(y,stairX,track)
  }
  return y
}

function crestStair(zone:Zone,start:Point,end:Point,width:number){
  const {b}=zone
  stoneSteps(zone,start,end,width,'#aca08b')
  const [x,y,z]=start,[u,v,w]=end
  const a=Math.atan2(u-x,w-z)
  for(const s of [-1,1]){
    const dx=cos(a)*width*.499*s,dz=-sin(a)*width*.499*s
    const n=Math.ceil(Math.hypot(u-x,w-z)/1.316)
    const p=(t:number):Point=>[mix(x,u,t)+dx,mix(y,v,t)+.049,mix(z,w,t)+dz]
    for(let i=0;i<n;i++)b.beam(p(i/n),p((i+1)/n),.178,.247,'#cfc7b5','flagstone')
  }
}

function upperWalk(zone:Zone){
  const {b,nav}=zone
  // The pier gate opens directly to a stone flight up the western slope.
  crestStair(zone,[-16.861,dockHeight+1.112,gateZ],[-5.162,plaza,gateZ],3.157)
  for(const s of [-1,1]){
    const z=gateZ+s*1.477
    handrail(zone,[[-16.861,dockHeight+1.112,z],[-5.162,plaza,z]],'#755347',.827)
  }
  b.box(1.736,plaza-.173,-4.741,13.859,.381,21.694,'#c7baa0','flagstone')
  nav.platform(1.736,-4.741,plaza+.019,13.86,21.69)
  for(let i=-2;i<=2;i++){
    const x=i*1.879
    b.box(x,plaza+.017,-4.747,.104,.017,21.67,'#877668','flagstone')
  }
  mainHall(zone,10.86,-5.411,plaza+1.289)
  crestStair(zone,[0,plaza+.017,-18],[0,12.773,-28],2.88)
  b.box(0,plaza-.084,-16.683,2.89,.223,3.262,'#baa991','flagstone')
  nav.platform(0,-16.683,plaza+.027,2.89,3.262)
  b.box(0,plaza-.088,6.27,4.37,.199,1.09,fore,'flagstone')
  nav.platform(0,6.27,plaza+.017,4.37,1.09)
  crestStair(zone,[0,plaza+.012,6.581],[0,top,16.869],4.137)
  b.box(0,top-.071,26.328,11.924,.164,18.985,'#ae9f8f','flagstone')
  nav.platform(0,26.328,top+.011,11.924,18.985)
  yinghai(zone,0,24.643,top+1.072)
  const side:[number,number,number][]=[[-5.11,top,34.124],[-4.14,11.277,49.533],[-1.29,11.289,54.614],[.49,low,67.91]]
  crestStair(zone,side[0],side[1],2.467)
  crestStair(zone,side[1],side[2],2.366)
  crestStair(zone,side[2],side[3],2.336)
  for(let j=1;j<side.length;j++){
    const [x,y,z]=side[j-1],[u,v,w]=side[j]
    handrail(zone,[[x+1.09,y,z],[u+1.09,v,w]],'#6a644c',.81)
  }
}

function northernCourt(zone:Zone){
  const {b,nav,grove:g}=zone
  const y=12.785
  b.box(0,y-.181,-42.66,19.438,.361,29.64,'#9d9181','flagstone')
  nav.platform(0,-42.66,y+.001,19.438,29.64)
  tiledHall(zone,1.56,y,-53.873,11.263,5.82,.013,'#ddae57','#cb6c34',4.816,true)
  tiledHall(zone,9.784,y,-44.167,7.11,5.193,-pi*.525,'#b16946','#d48138',3.864)
  tiledHall(zone,-10.36,y,-47.329,7.68,4.77,pi*.46,'#ddaa5a','#d98840',3.763)
  tiledHall(zone,-9.711,y,-36.25,6.371,4.127,pi*.46,'#c6804b','#d88236',3.66)
  // Two galleries frame a shallow, curved stone apron in the little northern garden.
  for(const s of [-1,1]){
    const x=s*5.46
    b.box(x,y+1.294,-48.374,7.271,2.589,.294,'#dca867','plaster')
    b.box(x,y+.193,-48.376,7.391,.394,.372,'#837769','brick')
    b.box(x,y+2.673,-48.383,7.41,.264,.92,'#ce7a37','tileRoof')
    b.box(x,y+1.626,-48.217,1.88,.931,.177,'#4d3427','timber')
    for(let k=-4;k<=4;k++)b.box(x+k*.214,y+1.624,-48.098,.033,.813,.063,'#ac7c4c','timber')
    b.box(x,y+1.662,-48.061,1.882,.044,.072,'#976a41','timber')
  }
  for(const s of [-1,1]){
    b.cyl(s*1.766,y,-48.376,.13,3.517,'#7b3928','timber',12)
    nav.disk(s*1.766,-48.376,.313)
    nav.wall(s*5.411,-48.374,7.301,.391)
  }
  b.box(0,y+3.238,-48.373,3.97,.439,1.11,'#723724','timber')
  b.box(0,y+3.513,-48.373,4.776,.251,1.714,'#bd6a2b','tileRoof')
  b.box(0,y+3.707,-48.373,4.22,.161,.421,'#d79453','glaze')
  const x=5.397,z=-39.614
  for(let j=0;j<3;j++){
    const r=4.11-j*.434
    b.cyl(x,y+j*.154,z,r,.159,'#c7c5b6','flagstone',34)
    nav.decks.add(x,z,r,r,(u,v)=>Math.hypot(u-x,v-z)<r?y+(j+1)*.154:-1e4)
  }
  summitPavilion(zone,x,y+.477,z,1.118,.05,'#c87133')
  for(let j=0;j<25;j++){
    const a=j*.211,u=-3.93+2.176*cos(a),v=-39.48+2.791*sin(a)
    g.shrub(u,v,1.098+.206*sin(j*3.26),'#528134',j%3===0?'#d9756b':undefined,y)
  }
  g.tree(-4.583,-40.732,7.413,'broad',{base:y,hue:'#47743d'})
  bench(zone,-3.99,-35.526,.1,y)
}

function coveredWay(zone:Zone,x:number,z:number,length:number,angle:number,y:number){
  const {b,nav}=zone
  b.at(x,y,z,angle,()=>{
    const n=Math.ceil(length/2.846)
    for(let j=0;j<=n;j++){
      const xx=length*(j/n-.5)
      for(const s of [-1,1]){
        b.cyl(xx,-.046,s*1.011,.084,2.936,'#8b3928','timber',8)
        b.cyl(xx,-.017,s*1.011,.142,.196,fore,'flagstone',8)
        const p=b.point(xx,0,s*1.011)
        nav.disk(p.x,p.z,.213)
      }
      b.box(xx,2.616,0,.113,.154,2.824,'#74402d','timber')
      if(j%3===1)b.light(xx,2.322,0,.874)
    }
    const half=length*.5+.427
    for(const s of [-1,1]){
      b.box(0,2.699,s*1.047,length+.21,.164,.16,'#6d4335','timber')
      b.quad([-half,3.279,0],[half,3.279,0],[half,2.814,s*1.581],[-half,2.814,s*1.581],'#c47033','tileRoof')
      b.box(0,2.777,s*1.591,half*2,.089,.107,'#d57a35','glaze')
      b.tri([s*half,2.813,1.594],[s*half,2.813,-1.594],[s*half,3.29,0],'#764630','timber')
    }
    b.box(0,3.267,0,length+1.17,.153,.239,'#c37131','glaze')
  })
}

function dock(zone:Zone){
  const {b,nav}=zone
  b.box(-27.438,dockHeight-1.918,gateZ,13.776,3.834,48.678,'#998e7e','brick')
  b.box(-27.438,dockHeight-.077,gateZ,13.971,.154,48.76,'#cdc2b0','flagstone')
  nav.platform(-27.438,gateZ,dockHeight,13.971,48.73)
  for(const z of [-25.611,4.637]){
    const x=-39.17
    crestStair(zone,[x,.324,z],[-34.318,dockHeight,z],4.847)
    b.box(x,.081,z,1.787,.477,4.741,fore,'flagstone')
    nav.platform(x,z,.321,1.789,4.735)
    for(const s of [-1,1])handrail(zone,[[x,.324,z+s*2.363],[-34.318,dockHeight,z+s*2.363]],'#925738',.934)
    mooring(zone,x-.486,z+2.428,2)
  }
  for(const [a,c] of [[-34.719,-28.24],[-22.988,1.918],[7.31,12.843]]){
    handrail(zone,[[-34.212,dockHeight,a],[-34.212,dockHeight,c]],'#745447',1.049)
    const n=Math.ceil((c-a)/.418)
    for(let i=0;i<n;i++)b.cyl(-34.212,dockHeight,mix(a,c,i/n),.018,1.024,'#7c5342','steel',6)
  }
  for(let i=0;i<24;i++){
    const z=-21.864+.88*i
    const pts:Point[]=Array.from({length:14},(_,j)=>[-34.394,.893+.299*sin(j*tau/13),z+.299*cos(j*tau/13)])
    b.line(pts,.079,'#393938','plain',6)
    b.stick([-34.398,1.167,z],[-34.404,2.497,z],.019,.022,'#795236','plain',6)
  }
  islandGate(zone,gateX,gateZ,dockHeight+1.107)
  tiledHall(zone,-22.656,dockHeight,-26.779,12.77,4.193,-pi/2,'#b45d48','#c87735',3.04)
  coveredWay(zone,-24.183,4.456,15.224,-pi/2,dockHeight)
  for(let j=0;j<3;j++){
    const z=.281+j*4.127
    b.box(-22.757,dockHeight+1.179,z,.211,2.362,4.052,'#e5d5b3','plaster')
    b.box(-22.927,dockHeight+1.46,z,.221,1.658,3.761,'#48686f','steel')
    b.box(-23.047,dockHeight+1.455,z,.038,1.441,3.593,'#a1bdbe')
    b.box(-23.116,dockHeight+1.421,z,.037,.726,1.331,'#4b9899')
    bench(zone,-23.631,z,-pi*.5,dockHeight)
    nav.wall(-22.757,z,.34,4.06)
  }
  for(const z of [-21.138,-2.243,11.86])solarPost(zone,-31.222,z,.33,4.572)
  for(const [x,z] of [[-25.511,-32.321],[-25.671,-19.541],[-23.462,-2.89]]){
    zone.grove.shrub(x,z,1.62,'#648040',undefined,dockHeight)
    nav.disk(x,z,.636)
  }
  for(let i=0;i<9;i++){
    const x=-8.827+i*2.041,z=-32.29
    if(Math.abs(x)>3.1)zone.grove.tree(x,z,6.931+.629*sin(i),'pine',{far:true})
  }
}

function launches(zone:Zone){
  for(const [i,[x,z,yaw]] of [[-38.213,-15.483,.113],[-42.129,-24.579,1.372],[-37.452,-4.612,-.073],[-41.733,9.287,1.686],[-37.315,7.536,.017]].entries()){
    const b=new Builder(),boat=new Group()
    const paint=i%3===0?'#1d649d':'#225778'
    hull(b,7.831,1.429,paint,true)
    for(let j=0;j<7;j++){
      const v=j*.781-2.111
      b.box(0,.216,v,1.011,.083,.321,'#8b7151','timber')
      b.box(0,.253,v,1.131,.056,.279,'#315576')
      if(i%2&&j%3===0)b.box(.171,.326,v,.414,.073,.264,'#cf5428')
    }
    for(const s of [-1,1]){
      b.beam([s*.636,.281,1.316],[s*.422,.424,3.46],.051,.067,'#9a8463','timber')
      b.beam([s*.422,.424,3.46],[s*.382,.459,3.776],.167,.048,'#a38156','timber')
    }
    b.finish(boat,zone.sky.get)
    boat.position.set(x,.052,z);zone.group.add(boat)
    zone.animate.push(t=>{
      boat.position.y=.052+.036*sin(t*1.078+i*1.61)
      boat.rotation.set(.014*cos(t*1.24+i),yaw+.036*sin(t*.56+i),.041*sin(t*1.139+i*2.317),'YXZ')
    })
  }
  for(let i=0;i<5;i++)pedalo(zone,-39.527,-36.974-i*2.939,pi*.491,'#22689d','#aad5dc',i===0)
  for(let i=0;i<42;i++){
    const x=-63.438+2.811*(i%7),z=74.82+6.617*Math.floor(i/7)+1.848*cos(.891*i)
    if(i%5===0)continue
    pedalo(zone,x,z,pi*.012+.198*sin(i),'#377a83',i%3?'#e0dc9c':'#83c2b2')
  }
}

function shoreWalk(zone:Zone){
  const {b,nav}=zone
  const profile:Point[]=[[-29.917,dockHeight,13.51],[-27.221,low,17.251]]
  for(let z=20;z<=68;z+=3)profile.push([west(z)-1.884,low,z])
  profile.push([-6.322,low,71.256],[-1.019,low,72.446])
  const rail:Point[]=[]
  const width=2.833
  for(let j=1;j<profile.length;j++){
    const [x,y,z]=profile[j-1],[u,v,w]=profile[j]
    const a=Math.atan2(u-x,w-z)
    const length=Math.hypot(u-x,w-z)
    b.box((x+u)*.5,-.876,(z+w)*.5,width-.093,4.352,length+.726,'#88877c','brick',a)
    b.beam([x,y-.101,z],[u,v-.101,w],width,.199,'#bab4a2','flagstone')
    b.cyl(u,v-.232,w,width*.496,.236,fore,'flagstone',16)
    nav.path([x,z],[u,w],width,y,v)
    if(j===1)rail.push([x-1.338*cos(a),y,z+1.338*sin(a)])
    rail.push([u-1.338*cos(a),v,w+1.338*sin(a)])
  }
  handrail(zone,rail.slice(0,6),'#777666',.873)
  handrail(zone,rail.slice(8,-1),'#777666',.873)
  // The gallery widens over the rocks at its southern end.
  b.cyl(-23.722,-3.307,33.14,3.844,4.623,'#907d65','brick',16)
  b.cyl(-23.722,low-.193,33.14,3.906,.217,'#c0b3a2','flagstone',16)
  nav.decks.add(-23.722,33.14,3.902,3.902,(x,z)=>Math.hypot(x+23.722,z-33.14)<3.89?low+.031:-1e4)
  const outer:Point[]=[]
  for(let j=-4;j<=4;j++){
    const a=j*pi/9
    outer.push([-23.722-3.728*cos(a),low+.033,33.14+3.728*sin(a)])
  }
  handrail(zone,[rail[5],...outer,rail[8]],'#777666',.853)
  coveredWay(zone,-24.329,24.168,11.796,-1.291,low)
  {
    const [x,z]=[-11.748,60.494]
    b.cyl(x,-1.911,z,2.24,3.353,'#8d8273','brick',17)
    nav.decks.add(x,z,2.142,2.142,(u,v)=>Math.hypot(u-x,v-z)<2.142?low+.017:-999)
    b.cyl(x,low,z,.073,3.366,'#516368','steel',8)
    b.box(x,low+3.331,z,.214,.124,.713,'#8a8c7d','steel')
    b.light(x,low+3.152,z,.621)
    nav.disk(x,z,.228)
  }
  b.cyl(-2.546,-3.473,71.846,4.323,4.91,'#8e8171','rock',18)
  nav.decks.add(-2.546,71.846,4.321,4.321,(x,z)=>Math.hypot(x+2.546,z-71.846)<4.319?low+.028:-1e4)
  summitPavilion(zone,-3.473,low+.104,72.621,1.103,.114,'#d07a30')
  const px=-8.716,pz=53.642,h=11.271
  const pt=(j:number,k:number):Point=>{
    const a=tau*j/14
    const r=[2.763,3.054,3.521,3.911][k]+.173*sin(a*7.171+.816*k)
    const y=h-[.134,1.649,4.972,9.791][k]-.347*cos(j*2.483+.613*k)
    return [px+cos(a)*r,y,pz+sin(a)*r]
  }
  for(let j=0;j<14;j++){
    const p=pt(j,0),c=pt(j+1,0)
    b.tri(p,c,[px,h-.052,pz],'#806e5e','rock')
    for(let k=0;k<3;k++){
      const u=pt(j,k),v=pt(j+1,k),q=pt(j,k+1),w=pt(j+1,k+1)
      b.tri(u,v,q,shade('#927f6b',1+.164*sin(j*1.53+k)),'rock')
      b.tri(q,w,v,shade('#887661',1+.124*cos(j*1.17+k)),'rock')
    }
    if(j%3!==1)zone.grove.shrub(p[0],p[2],1.272,'#58713b',undefined,p[1]-.934)
  }
  summitPavilion(zone,px,h+.079,pz,1.101,pi*.5,'#be6e32')
  b.at(px,h+.07,pz,pi*.5,()=>{
    b.cyl(0,4.006,0,1.598,1.077,'#6d2f20','timber',6)
    b.cyl(0,4.867,0,1.661,.168,'#d29841','timber',6)
    b.cyl(0,5.067,0,1.713,.222,'#406970','timber',6)
    b.cyl(0,5.261,0,1.867,.205,'#592b23','timber',6)
    tentRoof(b,6,2.388,5.477,1.64,'#c47332')
  })
  b.box(-5.619,h-.139,pz,3.277,.271,1.648,fore,'flagstone')
  nav.platform(-5.619,pz,h,3.277,1.648)
  nav.decks.add(px,pz,2.71,2.71,(x,z)=>Math.hypot(x-px,z-pz)<2.69?h+.071:-1e4)
}

function cliffs(zone:Zone){
  const {b,rng:r,grove:g}=zone
  const colors=['#908171','#bca98d','#a69987','#9e9282','#bbb09b','#c1ad90']
  for(const sign of [-1,1]){
    for(let i=0;i<162;i++){
      const z=i*.862-69.325
      if(sign<0&&z>-37.7&&z<15.347)continue
      const x=(sign<0?west(z):east(z))-sign*r.range(.981,2.941)
      const width=r.range(.677,1.972),rise=Math.max(.273,ground(x,z))
      const tilt=sign*r.range(.33,1.629)
      const ring=(y:number,k:number,j:number):Point=>[
        x+tilt*k+width*.583*cos(j*tau/6),y+.322*cos(j*3.418+z),z+width*sin(j*tau/6)
      ]
      const col=r.pick(colors)
      const top:Point=[x-sign*.521,rise+r.range(.31,1.285),z-.336]
      for(let j=0;j<6;j++){
        const p=ring(rise,0,j),q=ring(rise,0,j+1)
        b.tri(p,q,top,shade(col,.878+.122*cos(j*5.31)),'rock')
        b.quad(p,q,ring(-1.617,1,j+1),ring(-1.617,1,j),shade(col,.727+.211*sin(j)),'rock')
      }
      if(i%3===0&&rise>3.62&&!(sign<0&&z>47.19&&z<66.37)){
        g.shrub(x,z,r.range(.762,2.431),r.pick(['#516535','#708441','#4d6a36']),undefined,rise-.378)
      }
    }
  }
  for(let i=0;i<367;i++){
    const z=r.range(-76.46,74.609),s=i%2?-1:1
    if(s<0&&z>-34.632&&z<66)continue
    const x=(s<0?west(z):east(z))+s*r.range(.732,3.449)
    if(Math.abs(x)<4&&z>67.18)continue
    const w=r.range(.342,1.721)
    zone.rock(x,z,w,w*r.range(.592,1.146),w*1.112,-.193,r.pick(colors),false)
  }
}

function woodland(zone:Zone){
  const {grove:g,rng:r}=zone
  const colors=['#3a542c','#496638','#597a3f','#617734','#728840','#4a693a']
  const free=(x:number,z:number)=>{
    if(Math.abs(x)<3.79&&z<6.782)return false
    if(z<-29&&z>-59.85&&Math.abs(x)<14.21)return false
    if(z>-17.919&&z<5.549&&x>-6.74&&x<16.582)return false
    if(z>6.429&&z<37.22&&Math.abs(x)<7.41)return false
    if(z>32.249&&z<58.321&&x>-13.321&&x<1.879)return false
    if(z>54.136&&x<1.017)return false
    if(x<-10.344&&x>-36.66&&z>-34.642&&z<15.876&&x<-17.3)return false
    if(x<0&&Math.abs(z-gateZ)<2.877)return false
    return true
  }
  for(let i=0;i<683;i++){
    const z=r.range(-73.336,63.278),x=r.range(west(z),east(z)),y=ground(x,z)
    if(y<2.23||!free(x,z))continue
    const h=r.range(2.61,6.831)
    g.shrub(x,z,h*.547,r.pick(colors),undefined,y-.413)
    if(i%3!==2)g.tree(x,z,h,i%4===0?'pine':'broad',{far:true,hue:r.pick(colors),base:y-.216,block:false})
  }
  for(const s of [-1,1]){
    for(let j=0;j<10;j++){
      const z=6.73+j*1.182,x=s*(3.468+.224*sin(j*1.742)),y=ground(x,z)
      const k=r.range(.823,1.37)
      g.shrub(x,z,k,r.pick(colors),j%5===3?'#d56765':undefined,y-.171)
      if(s>0&&j%3===1)g.tree(x+.796,z,r.range(3.661,4.16),'pine',{hue:'#385d36'})
    }
    for(let j=0;j<7;j++){
      const x=-9.646,z=gateZ+s*(4.47+j*3.136)
      if(z>2.17||z<-28.214)continue
      g.tree(x,z,r.range(6.199,10.071),'pine',{hue:r.pick(colors)})
    }
  }
  for(let i=0;i<62;i++){
    const x=r.range(4.29,8.723),z=r.range(5.371,16.13)
    g.shrub(x,z,r.range(.827,1.364),r.pick(colors),undefined,ground(x,z)-.417)
  }
  for(let i=0;i<263;i++){
    const z=r.range(-34.514,32.816),x=west(z)+r.range(2.763,10.8)
    if(z>-18.116&&z<-3.132||z>5.37&&x<-18.923&&z<15.83)continue
    const y=ground(x,z)
    if(y<3.22)continue
    g.shrub(x,z,r.range(1.258,2.326),r.pick(colors),undefined,y-.61)
  }
  for(let i=0;i<1021;i++){
    const z=r.range(-66.61,63.833),x=r.range(west(z),east(z))
    const y=ground(x,z)
    if(!free(x,z)||y<2.66)continue
    g.tuft(x,z,r.range(.33,1.021),r.pick(colors),i%7?'blade':'fern')
  }
  for(let i=0;i<6;i++){
    const x=3.62+i*1.564
    g.tree(x,-62.312,7.544+1.172*cos(i),'pine',{far:true})
  }
  for(const [x,z] of [[-8.647,5.846],[-5.954,-13.846],[-5.311,-23.613],[4.136,-21.838],[5.612,16.76],[-2.159,39.933]]){
    solarPost(zone,x,z,.348,3.752)
  }
  sailFlock(zone,[-31.946,54.317],23.161,7.241,9)
}

export function gushan(zone:Zone){
  zone.land(ground,(x,z,y,slope)=>{
    const n=noise(x*.21,z*.247)
    const rock=Math.max(ease(.22,.528,slope),ease(4.47,-.27,y)*.862)
    const grass=blend('#466234','#859744',.481+.279*n)
    grass.lerp(blend('#8c7d6e','#b2a58e',n*.467+.517),rock)
    return [grass,1-rock,.078,rock]
  },'clear')
  zone.nav.within=(x,z)=>x>-40.731&&x<26.13&&z>-70.34&&z<75.18
  // Walkers enter and leave the summit through the arch stair or the
  // southern switchbacks. The steep planted flanks remain inaccessible.
  zone.nav.blocks.add(-11.54,-5.736,9.327,27.331,(x,z,pad=0)=>{
    if(x>= -4.997+pad||x<= -18.721-pad||z>=19.18||z<= -31.38)return false
    return Math.abs(z-gateZ)>1.23-pad
  })
  zone.nav.blocks.add(-25.5,18.88,10.517,11.683,(x,z,pad=0)=>{
    if(z<=13.51||z>=27.44||x> -16.871)return false
    const center=z<17.251?mix(-29.917,-27.221,(z-13.51)/3.741):west(z)-1.884
    return Math.abs(x-center)>1.091-pad
  })
  dock(zone)
  upperWalk(zone)
  northernCourt(zone)
  shoreWalk(zone)
  launches(zone)
  cliffs(zone)
  woodland(zone)
  const {nav}=zone
  for(const [i,[x,z,yaw]] of [[-25.978,-18.145,.962],[-27.247,-18.713,.817],[-29.537,-4.887,2.263],[4.98,-11.663,.641],[-7.321,-45.561,2.131],[5.176,20.539,-2.303]].entries()){
    visitor(zone,301+i,[x,nav.height(x,z),z],yaw,i===2||i===5?'photos':'chat')
  }
  pedestrian(zone,315,[[-28.632,-30.441],[-27.314,-25.818],[-27.733,-21.52],[-29.915,-16.336],[-30.376,-24.222],[-29.842,-30.763]],.392,1.066)
  pedestrian(zone,324,[[-29.368,-2.147],[-28.832,4.617],[-29.194,10.716],[-31.342,8.35],[-31.762,.761]],.63,1.111)
  pedestrian(zone,366,[[-1.614,-14.42],[-1.873,-8.773],[-1.624,-3.228],[-.774,-1.284],[.233,-3.94],[.694,-10.629],[.327,-14.1]],.13,.94)
}
