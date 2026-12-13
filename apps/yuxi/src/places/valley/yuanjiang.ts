import { blend, clamp, cos, ease, hills, mix, noise, pi, Random, sin, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { bench } from '../../world/outdoors'
import { visitor, pedestrian } from '../../world/people'
import { boulder, fieldstone, alignment, uplandSurfaces } from '../ailao/stone'
import { bougainvillea } from '../shore/inn'
import { handrail, stoneSteps } from '../shore/craft'
import { bridgeZ, foundations, modelScale, railwayBridge } from './rail'

export const railway:Destination={
  id:'yuanjiang',name:'元江大桥',district:'元江县',area:'中老铁路元江双线特大桥',theme:'人文',
  coord:[101.94658,23.64213],bearing:298,elevation:615,mist:.557,
  summary:'中老铁路的元江双线特大桥跨过红河深切的峡谷。从山坡上望过去，红色钢桁梁横在两山之间，浅灰桥墩沿两岸一高一低落到山腰。',
  taste:['元江酸角','褐色的果壳一捏就碎。果肉酸甜黏软，可以直接吃，在元江的热天里也常用来做清凉的酸角汁。'],
  spots:[
    {title:'峡谷眺台',pos:[-51.368,69.158],look:[-22.31,36.917,-28.31],portrait:[-.248,32.411,-28.31],note:'大桥长 832.2 米，横穿两岸山体之间的深谷。桥面到江面的高差约 237 米。留意两边的隧道口，绿色动车组有时会从山里钻出来。'},
    {title:'江谷转弯处',pos:[-30.478,40.637],look:[1.881,32.13,-29.611],portrait:[-.912,26.639,-25.31],note:'元江从上游的弯道转过来，穿过两座高墩之间。泥沙给江水染上红褐色，水位低时，弯道内侧会露出一条浅色沙洲。'},
    {title:'桥头花坡',pos:[-86.243,-6.739],look:[-24.617,51.639,-26.41],portrait:[-24.507,50.31,-27.991],note:'从侧面看，四座桥墩各有一对并排的混凝土墩身，中间用白色交叉钢构件连接。最高的三号墩有 154 米。'},
    {title:'果园山道',pos:[-75.142,33.41],look:[-63.937,58.416,45.582],portrait:[-66.741,58.601,44.278],note:'沿坡地走，低处有一行行果树。元江的河谷热量充足，芒果是这里常见的水果。往高处去，林间又会露出一段山脊。'}
  ]
}

// The elevation profile uses paired piers and five spans. The valley centerline
// follows the WNW–ESE course seen in the aerial record, including the upstream hook.
const center=alignment([[12.72,-272.9],[-6.41,-228.9],[-18.99,-181.84],[-9.34,-141.16],[3.91,-94.75],[8.45,-68.81],[1.14,-42.56],[0,bridgeZ],[-.71,-22.9],[-.34,8.96],[5.66,41.77],[11.59,71.34],[18.19,102.19],[12.18,145.21],[4.75,191.71],[7.5,249.15]])
const path:Point[]=[
  [-52.437,64.926,72.216],[-56.741,64.926,71.53],[-57.641,56.973,60.52],[-43.167,43.913,49.521],
  [-34.363,36.147,43.593],[-31.743,36.147,43.14],[-41.52,39.572,31.228],[-56.192,45.31,25.73],
  [-70.817,50.669,16.67],[-85.732,56.217,-.973],[-86.634,56.217,-3.719],[-89.443,56.217,-2.614],
  [-84.311,56.37,14.77],[-75.834,58.741,33.162],[-69.713,60.71,45.27],[-67.21,64.91,57.12],
  [-62.381,64.926,73.221],[-52.437,64.926,72.216]
]

function section(d:number,south:boolean){
  if(d<5.784)return -4.427+.121*d
  if(d<10.17)return mix(-3.73,1.812,ease(5.784,10.17,d))
  const low=south?foundations[1][1]:foundations[2][1]
  const high=south?foundations[0][1]:foundations[3][1]
  if(d<=27.39)return mix(1.812,low,(d-10.17)/17.22)
  if(d<=60.72)return mix(low,high,(d-27.39)/33.33)
  if(d<=84.48)return mix(high,45.664,(d-60.72)/23.76)
  return 45.664+Math.min(32.647,(d-84.48)*.638)
}

function trail(x:number,z:number){
  let nearest=1e6,level=0,average=0,weight=0
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i],dx=q[0]-p[0],dz=q[2]-p[2]
    const t=clamp(((x-p[0])*dx+(z-p[2])*dz)/(dx*dx+dz*dz))
    const d=(x-p[0]-dx*t)**2+(z-p[2]-dz*t)**2
    if(d<nearest){nearest=d;level=mix(p[1],q[1],t)}
    if(d<451){
      const k=ease(451,123,d)/(.463+d)**1.65
      weight+=k;average+=mix(p[1],q[1],t)*k
    }
  }
  return {d:Math.sqrt(nearest),level:weight>0?mix(level,average/weight,ease(4.61,29.48,nearest)):level}
}

function ground(x:number,z:number){
  const river=center(z),d=Math.abs(x-river),side=x<river
  const n=hills(x*.051,z*.047),fine=noise(x*.131,z*.132)
  const crossing=ease(13.714,1.017,Math.abs(z-bridgeZ))
  const bed=d+.563*n+1.417*sin(z*.083)*ease(18,5,d)
  const base=section(bed,side)
  let y=base+ease(8.721,42.69,d)*(4.287*n+.784*fine+3.237*sin(z*.097+x*.029))
  if(z<-43)y+=ease(-43,-123,z)*ease(4,40,d)*(11.629+hills(x*.029,z*.027)*6.834)
  if(z< -123)y+=ease(-123,-199,z)*(12.627+2.11*n)
  if(z>6){
    y+=ease(4,39,d)*ease(6,96,z)*(8.317+4.571*cos(x*.043))
    y+=ease(77,151,z)*ease(9,48,d)*14.814
  }
  if(crossing>0){
    const span=Math.abs(x),portal=(side?413.437:426.437)*modelScale
    const close=section(span,side)-.427
    const mouth=52.051+ease(portal+.467,portal+4.45,span)*6.391
    y=mix(y,mix(close,Math.max(close,mouth),ease(portal-2.74,portal-.18,span)),crossing)
    for(const [px,py] of foundations){
      const pad=ease(4.771,1.816,Math.abs(x-px))*ease(6.521,2.477,Math.abs(z-bridgeZ))
      if(pad)y=mix(y,py-.157,pad)
    }
  }
  if(x<-16&&x>-110&&z>-18&&z<96){
    const {d,level}=trail(x,z)
    y=mix(y,level-.128,ease(12.354,2.41,d))
    for(const i of [0,5,10,13]){
      const [px,py,pz]=path[i]
      const q=Math.hypot(x-px,z-pz)
      if(q<6.415)y=mix(y,py-.139,ease(i===0?4.33:6.415,3.541,q))
    }
  }
  return y
}

function accessRoad(zone:Zone,line:XZ[],width:number){
  const b=zone.b
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,w]=line[i]
    const length=Math.hypot(u-x,w-z),n=Math.ceil(length/.612)
    const p=(k:number,s:number):Point=>{
      const xx=mix(x,u,k/n)+s*width*.5*(w-z)/length
      const zz=mix(z,w,k/n)-s*width*.5*(u-x)/length
      return [xx,ground(xx,zz)+.169+.121*ease(56,119,Math.hypot(xx,zz)),zz]
    }
    for(let j=0;j<n;j++)b.quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),'#cbb28f','gravel')
  }
}

function flank(zone:Zone){
  const {grove:g,rng:r,b}=zone
  // Pale switchbacks and small orchard terraces break up the red, brush-covered slopes.
  const lanes:XZ[][]=[
    [[27.41,-28.278],[29.462,-18.632],[26.741,-8.336],[25.63,.411],[30.56,8.123],[38.11,12.763],[46.718,22.643],[56.342,28.334],[60.711,39.631],[64.313,58.241]],
    [[29.41,-28.41],[42.156,-38.276],[50.718,-42.16],[59.117,-42.391],[61.661,-32.73],[60.833,-28.665],[66.941,-17.351],[74.472,-11.718],[85.467,-10.86],[98.03,-16.226],[106.443,-15.09]],
    [[-27.137,-28.73],[-25.881,-37.91],[-31.824,-49.39],[-37.12,-52.783],[-40.614,-51.833],[-41.131,-45.713],[-49.436,-37.191],[-59.941,-29.263],[-62.251,-16.53],[-58.327,-7.873],[-47.96,-2.987],[-42.263,2.81],[-35.67,13.677],[-28.334,19.913]],
    [[-62.37,-27.662],[-74.327,-42.32],[-88.337,-47.81],[-96.383,-56.672],[-102.34,-74.278],[-103.143,-85.622]],
    [[67.346,-56.64],[55.716,-79.82],[43.643,-83.251],[34.112,-82.436],[37.337,-77.112],[42.114,-71.416],[41.252,-63.117],[35.171,-54.341],[32.961,-48.33],[27.417,-43.122]],
    [[-18.411,-80.491],[-9.214,-68.321],[-9.647,-61.819],[-11.641,-54.637],[-14.112,-48.714],[-17.941,-33.432],[-18.528,-21.628],[-18.441,-4.387],[-11.613,16.411],[-13.347,28.116],[-10.714,46.137]]
  ]
  for(const route of lanes)accessRoad(zone,route,.914)
  for(let i=0;i<2910;i++){
    const x=r.range(-151,155),z=r.range(-164,152),y=ground(x,z)
    if(y<.51||Math.abs(z-bridgeZ)<4.552||x< -18&&z>-14&&trail(x,z).d<5.036)continue
    const tint=r.pick(['#496034','#536935','#61733a','#747e37','#577339'])
    const h=r.range(.711,2.977)
    g.shrub(x,z,h,tint,undefined,y-.327)
    if(i%8===3)g.tree(x,z,h*1.23,'broad',{far:true,hue:tint,base:y-.474,block:false})
    if(i%8===1)boulder(b,x,y-.66,z,h*.55,h*.516,h*.631,'#835a41','oxide',-.216,i,0)
  }
  const cover=new Random(847139)
  for(let i=0;i<1876;i++){
    const x=cover.range(-116,119),z=cover.range(-132,138)
    if(z> -15&&x< -21&&trail(x,z).d<6.428||Math.abs(z-bridgeZ)<4.171||Math.abs(x-center(z))<9.57)continue
    const k=hills(x*.093,z*.081)
    if(k>.773)continue
    const base=cover.pick(['#405c27','#47642b','#465929','#597135','#466030'])
    for(let j=0;j<5;j++){
      const xx=x+cover.range(-2.7,2.7),zz=z+cover.range(-2.48,2.48),y=ground(xx,zz)
      if(y<1.37)continue
      const h=cover.range(1.467,3.621)
      g.tuft(xx,zz,h,base,'crown',y-.617)
    }
  }
  for(let i=0;i<417;i++){
    const z=r.range(-128.341,108.11),x=center(z)+(i%2?-1:1)*r.range(7.477,13.317)
    const size=r.range(.131,.839),y=ground(x,z)
    if(y<-.37)continue
    boulder(b,x,y-.068,z,size,size*.727,size*1.142,r.pick(['#b19069','#ad7354','#aa8e78']),'oxide',.141,i,0)
    if(i%3===0)g.shrub(x,z,size*1.471,'#708339')
  }
  for(const [cx,cz,rx,rz] of [[65.173,12.67,23.631,20.271],[76.347,-71.87,25.8,17.81],[-49.09,-67.243,17.173,12.51],[52.606,-110.343,19.362,16.796]]){
    for(let j=-9;j<=9;j++){
      const path:XZ[]=[]
      for(let i=-13;i<=13;i++){
        const v=i/13,u=j/9
        if(u*u+v*v>1.13)continue
        const x=cx+rx*(u+.14*sin(v*2.37+u*.836)),z=cz+rz*v
        path.push([x,z])
        g.shrub(x,z,r.range(.689,1.121),r.pick(['#475f2d','#5a7038','#507431']),undefined,ground(x,z)-.174)
      }
      accessRoad(zone,path,.244)
    }
  }
}

function stations(zone:Zone){
  const {b,nav,grove:g}=zone
  // Path end caps must not override the height of the next flight.
  nav.decks.add(-57.61,32,41.1,51.84,(x,z)=>{
    const {d,level}=trail(x,z)
    return d<1.337?level:-1e4
  })
  for(let i=1;i<path.length;i++){
    const a=path[i-1],c=path[i]
    const n=Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])/1.434)
    // A narrow flight of steps on the steep portions, packed gravel on the level stretches.
    if(Math.abs(a[1]-c[1])>.677)stoneSteps(zone,a,c,2.573,'#b89d7a',false)
    else{
      b.beam([a[0],a[1]-.114,a[2]],[c[0],c[1]-.114,c[2]],2.662,.239,'#c7ad84','gravel')
    }
    const theta=Math.atan2(c[0]-a[0],c[2]-a[2])
    const edge:Point[]=[]
    for(let k=0;k<=n;k++){
      const u=k/n
      edge.push([mix(a[0],c[0],u)-1.172*cos(theta),mix(a[1],c[1],u),mix(a[2],c[2],u)+1.172*sin(theta)])
    }
    if(i!==1&&i!==5&&i!==10&&i!==11&&i!==17)handrail(zone,edge,'#546457',.881)
  }
  for(const i of [0,5,10,13]){
    const [x,y,z]=path[i]
    const r=i===10?3.681:3.738
    b.cyl(x,y-1.017,z,r,.913,'#9c8061','brick',21)
    b.cyl(x,y-.137,z,r+.042,.147,'#c9b8a2','flagstone',21)
    nav.decks.add(x,z,r,r,(u,v)=>Math.hypot(u-x,v-z)<r?y+.017:-1e4)
    b.light(x+.683,y+1.883,z-.661,.632)
    const edge:Point[]=[]
    const range=i===0?[-2.124,.353]:i===5?[-1.85,1.21]:i===10?[-2.858,-.289]:[-.493,.11]
    for(let j=0;j<=8;j++){
      const a=mix(range[0],range[1],j/8)
      edge.push([x+(r-.089)*cos(a),y+.014,z+(r-.089)*sin(a)])
    }
    if(i!==13)handrail(zone,edge,'#69736a',.759)
  }
  const rng=zone.rng
  for(let j=0;j<736;j++){
    const x=rng.range(-99,-27),z=rng.range(-11.743,80.417)
    const {d}=trail(x,z)
    if(d<2.11||d>9.461||[0,5,10,13].some(i=>Math.hypot(x-path[i][0],z-path[i][2])<3.734))continue
    const y=ground(x,z)
    g.tuft(x,z,rng.range(.416,1.176),rng.pick(['#b99d55','#96a24a','#828734','#83a343']),'blade',y)
    if(j%4===0)g.shrub(x,z,rng.range(.63,1.69),'#65813c')
    if(j%6===0)boulder(b,x,y-.23,z,.633,.418,.741,'#a57652','oxide',-.248,j,1)
  }
  for(let i=0;i<9;i++){
    const x=-86.631+4.383*cos(i*.557),z=-3.719+4.443*sin(i*.557)
    const {d}=trail(x,z)
    if(d<3.37||z<-6.42&&x>-87.68||z> -2.617&&x> -87.1)continue
    bougainvillea(zone,x,z,ground(x,z),1.241+.314*cos(i),.12,'#e04785')
  }
  for(let j=0;j<4;j++){
    const x=-74.421-j*2.543,z=39.412+2.317*sin(j)
    const y=ground(x,z)
    g.tree(x,z,4.014+1.34*sin(j),'broad',{hue:'#627d38',base:y})
    g.shrub(x,z,1.036,'#48622c')
  }
  for(let j=0;j<7;j++){
    const x=-61.637+j*3.277,z=79.741+.614*cos(j)
    g.tree(x,z,5.661+.834*sin(j),'broad',{hue:'#58743a',block:false})
  }
  bench(zone,-54.827,74.163,pi,path[0][1]+.014)
  bench(zone,-30.814,45.471,-2.84,path[5][1]+.014)
  for(let j=0;j<9;j++)fieldstone(b,-85.452+j*.584,ground(-85.452+j*.584,-7.855)+.161,-7.855,.583,.427,.246,'#ab8669',j)
  for(const [i,[x,z,a]] of [[-54.572,70.337,2.183],[-88.272,-4.641,1.976],[-78.131,33.531,.816]].entries()){
    visitor(zone,820+i,[x,nav.height(x,z),z],a,i===0?'photos':'chat')
  }
  pedestrian(zone,928,[[-62.393,72.83],[-59.861,72.488],[-56.683,72.091],[-55.576,72.361],[-58.731,73.027],[-61.683,73.477]],.329,.913)
}

export function yuanjiang(zone:Zone){
  uplandSurfaces(zone)
  zone.land(ground,(x,z,y,slope)=>{
    const n=noise(x*.142,z*.138)
    const patch=hills(x*.062,z*.059)
    const texture=noise(x*.793,z*.694)
    const warm=ease(.179,.516,slope)+ease(.192,.986,patch)*.557
    const green=blend('#30462c','#849037',clamp(.419+n*.427+patch*.344+texture*.253))
    const red=blend('#794735','#bc8059',.446+n*.357+texture*.138)
    const tint=green.lerp(red,clamp(warm*.694+ease(4.31,.463,y)*.896))
    return [tint,clamp(.831-warm*.517),clamp(.151+warm*.478),clamp(.426*warm)]
  },'river')
  zone.nav.within=(x,z)=>x>-94.87&&x< -21.7&&z> -12.3&&z<80.18&&trail(x,z).d<5.71
  zone.nav.blocks.add(-57.61,32,41.1,51.84,(x,z,pad=0)=>{
    if([0,5,10,13].some(i=>Math.hypot(x-path[i][0],z-path[i][2])<3.571-pad))return false
    return trail(x,z).d>1.114-pad
  })
  // Inner corners belong to the higher tread of each switchback.
  zone.nav.disk(-56.759,60.874,.866)
  zone.nav.disk(-55.966,70.466,.863)
  railwayBridge(zone)
  flank(zone)
  stations(zone)
  orchard(zone)
}

function orchard(zone:Zone){
  const {b,grove:g,nav}=zone
  const r=new Random(81726)
  const mango=(x:number,z:number,h:number,fruit:boolean)=>{
    const y=ground(x,z)
    const root:Point=[x,y-.237,z],trunk:Point=[x+.112,y+h*.429,z+.094]
    b.stick(root,trunk,.097,.079,'#72513b','oak',10)
    nav.disk(x,z,.266)
    for(let k=0;k<8;k++){
      const a=2.398*k+r.range(-.353,.351)
      const u=x+h*.331*cos(a),w=z+h*.334*sin(a),v=y+h*r.range(.611,.924)
      const joint:Point=[mix(trunk[0],u,.516),v-.458,mix(trunk[2],w,.516)]
      b.stick(trunk,joint,.049,.031,'#79563a','oak',6,false)
      b.stick(joint,[u,v,w],.035,.02,'#86613f','oak',6,false)
      g.shrub(u,w,h*.284,r.pick(['#3f6327','#5a7d30','#4d7035']),undefined,v-.203)
      for(let j=0;j<3;j++){
        const p:Point=[u-.113*cos(a),v-.117,w-.122*sin(a)]
        const dir=a+.743*j
        b.tri(p,[p[0]+.419*cos(dir),v-.366,p[2]+.419*sin(dir)],[p[0]+.093*sin(dir),v-.141,p[2]+.096*cos(dir)],'#567231')
      }
      if(!fruit||k%4===2)continue
      const ax=u+r.range(-.132,.171),az=w+r.range(-.139,.173)
      const ay=v-r.range(.409,.659)
      b.stick([u,v,w],[ax,ay+.034,az],.009,.006,'#869542','plain',5,false)
      b.oval(ax,ay,az,.059,.096,.052,r.pick(['#ac9840','#c39640','#b49d46','#8f9b36']),'plain',9,6,.09,.224*sin(a))
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=-71.367+j*3.197+i*1.643,z=35.41+i*3.411-j*1.871
    if(trail(x,z).d<2.274)continue
    mango(x,z,r.range(2.977,3.648),j===0)
  }
  for(let i=0;i<261;i++){
    const t=r.range(.07,.929)
    const x=-41.52-24.659*t+r.range(-2.937,3.32),z=31.572-10.729*t+r.range(1.271,5.092)
    const d=trail(x,z).d
    if(d<1.873)continue
    const h=r.range(.624,1.749)
    g.shrub(x,z,h,r.pick(['#4e6a33','#576436','#789047']),undefined,ground(x,z)-.417)
  }
  for(let k=0;k<7;k++){
    const x=-62.716+k*1.76-(k===2?1.01:0),z=67.689+1.286*sin(k)
    const d=trail(x,z).d
    if(d<1.631||Math.hypot(x+52.437,z-72.216)<5.736)continue
    mango(x,z,r.range(2.632,3.141),false)
  }
}
