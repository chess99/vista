import { blend, cos, distanceTo, ease, hills, mix, noise, pi, Random, shade, sin, type Point, type XZ } from '../../world/math'
import { paintTexture } from '../../render/assets'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { groveBelt } from '../../world/outdoors'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { bough, sprig, fern, forestTree, leafFall, leafLitter } from './wood'
import { Whitewater } from './whitewater'
import { stele, smelter, villageWall } from './ruins'
import { alignment, boulder, crazyPaving, fieldstone, uplandSurfaces } from './stone'

export const trail:Destination={
  id:'caravan',name:'茶马古道',district:'新平县',area:'哀牢山 · 十里河',theme:'山野',
  coord:[101.5107,23.95823],bearing:178,elevation:2120,canopy:.451,mist:2.316,
  summary:'十里河穿过哀牢山，古道在密林和河岸间绕了一圈。沿着马帮留下的石路，从风雨桥过河，能看到千家寨的石墙和两座年代不同的炼铁炉。',
  taste:['马帮菜','山路迢迢，马帮常携带腌肉和干巴。干巴切薄油煎，配一碟带酸辣味的蘸水。'],
  spots:[
    {title:'古道入口',pos:[18.433,46.82],look:[18.749,10.129,34.676],note:'青灰色筒瓦下一块横匾，从右向左读作「茶马古道」。门口两行铺石把人引向林中。'},
    {title:'马帮石路',pos:[28.666,21.074],look:[34.681,6.592,9.119],note:'走过天然石块垫成的斜坡，石路在树根间弯来折去。仔细看，路中央的石面比两侧平滑。'},
    {title:'十里河',pos:[38.29,-13.947],look:[35.683,1.013,-21.162],portrait:[35.547,1.138,-21.641],note:'河滩上能看见大小不一的卵石。溪水在石缝间加快，到宽阔处又缓下来。'},
    {title:'风雨桥',pos:[9.017,-21.323],look:[2.236,2.319,-28.281],portraitPos:[7.076,-20.913],portrait:[3.366,2.138,-26.712],note:'桥头刻着「风雨桥」三个红字。桥面架在石墩上，两侧是仿树枝的护栏，双坡顶下可以躲雨。'},
    {title:'清代炼铁炉',pos:[-7.18,-33.021],look:[-8.13,3.399,-39.231],note:'炉壁由一层层块石垒起，窄口从下往上收分。年代刻在炉口右边的矮石上。'},
    {title:'千家寨古城遗址',pos:[-25.061,-32.192],look:[-26.8,3.717,-26.976],portrait:[-27.108,3.468,-27.325],note:'沿小路穿过残存的石墙，墙顶高低不齐，树木已在石缝之间扎根。'},
    {title:'明代炼铁炉',pos:[-25.61,-15.427],look:[-31.248,3.746,-16.614],note:'依坡修筑的炉体被藤草覆盖，朝向小径一侧留下一个深色炉口。前方的标石立在左边。'}
  ]
}

// Stationing follows the loop shown on the entrance board. Horizontal and vertical
// distances are shortened independently, with level crossings of the actual stream bed.
const route:Point[]=[
  [18.433,8.161,47.41],[18.793,8.161,35],[19.104,8.071,31],[22.138,7.361,25.741],
  [28.666,6.116,21.074],[31.62,5.451,18.284],[34.492,4.426,11.451],[32.379,3.833,6.517],
  [36.359,3.381,1.119],[42.86,2.696,-4.027],[43.388,2.009,-8.437],[39.72,1.42,-12.41],
  [34.793,1.111,-16.178],[30.776,1.387,-18.227],[24.616,2.81,-17.92],[20.077,3.337,-17.614],
  [13.454,3.197,-17.906],[8.346,2.66,-20.841],[3.142,1.764,-23.886],[3.142,1.764,-34.642],
  [-1.317,1.672,-34.946],[-7.18,2.189,-33.021],[-13.816,2.553,-34.16],[-21.216,2.913,-34.791],
  [-25.061,2.639,-32.192],[-25.636,2.614,-26.966],[-24.746,2.68,-22.354],[-25.61,2.471,-15.427],
  [-25.192,1.367,-12.091],[-25.192,1.367,-2.082],[-32.112,2.311,.286],[-33.473,3.236,4.313],
  [-30.418,3.875,10.256],[-23.744,4.662,15.422],[-15.217,4.984,13.875],[-9.741,5.712,17.687],
  [-2.828,6.635,16.809],[4.621,6.962,18.613],[12.726,7.45,21.71],[17.66,7.896,26.728],[19.104,8.071,31]
]
const road=route.map(([x,,z]):XZ=>[x,z])
const stream=alignment([[-7,65],[-11,51],[-16.066,44],[-21.543,37],[-24.66,26],[-26.941,15],[-29.171,3.142],[-27.163,-8],[-25.121,-12],[-16.616,-17],[-8.336,-21],[-7,-25.192],[-6.51,-31],[-4.891,-42],[-1.453,-53],[2,-74]])
function course(x:number,z:number){
  let best=1e9,y=0
  for(let i=1;i<route.length;i++){
    const a=route[i-1],d=route[i],dx=d[0]-a[0],dz=d[2]-a[2]
    const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)))
    const gap=(x-a[0]-dx*t)**2+(z-a[2]-dz*t)**2
    if(gap<best){
      best=gap;y=mix(a[1],d[1],t)
    }
  }
  return [Math.sqrt(best),y]
}
const height=(x:number,z:number)=>{
  const [d,h]=course(x,z)
  const q=hills(.092*x,.102*z)
  const bank=Math.abs(stream(x)-z)
  const entry=ease(28,33,z)*ease(15,10,Math.abs(x-18.793))
  const hillside=ease(1.096,10.59,d)*(.149*d+q*1.373)+ease(7,26,d)*(.139*d+q*1.742)
  let y=mix(h-.075+hillside,8.083,entry)
  if(z< -9){
    const flat1=ease(5.5,3.131,Math.hypot(x+8.13,z+39.23))
    const flat2=ease(7.211,5,Math.hypot(x+25.76,z+26.91))
    const flat3=ease(5.154,3.181,Math.hypot(x+31.15,z+16.68))
    y=mix(mix(mix(y,2.271,flat1),2.564,flat2),2.438,flat3)
  }
  if(z>22.11||bank>7.696)return y
  const ripple=.337*sin(x*.69)+.132*cos(z*1.135)
  const bed=-.561+.237*q+.077*sin(z*.724)
  const edge=3.547+ripple
  const crossing=ease(4.158,1.234,Math.min(Math.abs(x-3.142),Math.abs(x+25.192)))
  const seam=mix(ease(edge-1.667,edge+2.066,bank),ease(edge-.651,edge+1.671,bank),crossing)
  const level=mix(Math.min(1.314,Math.max(.388,y*.631)),Math.max(.451,y),ease(3.111,7.696,bank))
  return mix(bed,level,seam)
}

/** Re-draw the public loop, using the station order on the trail board. */
function trailBoard(zone:Zone){
  const map=paintTexture(1200,572,c=>{
    c.fillStyle='#294557';c.fillRect(0,0,1200,572)
    c.strokeStyle='#acaa7c';c.lineWidth=4;c.strokeRect(10,10,1180,552)
    c.font='bold 42px YuxiSong,SimSun,serif';c.textAlign='center';c.fillStyle='#ffedbf'
    c.fillText('哀 牢 山 茶 马 古 道',600,68)
    const px=(x:number)=>396-x*6.75,py=(z:number)=>317-4.942*z
    c.lineWidth=9;c.strokeStyle='#6cabbd'
    c.beginPath()
    for(let i=47;i>=-40;i--)c.lineTo(px(i),py(stream(i)))
    c.stroke()
    c.strokeStyle='#ded5a6';c.lineWidth=4
    c.beginPath();for(const [x,z] of road.slice(1))c.lineTo(px(x),py(z));c.stroke()
    c.font='21px YuxiSong,SimSun,serif'
    for(const [i,name] of ['入口','古道','十里河','风雨桥','清代炼铁炉','千家寨','明代炼铁炉'].entries()){
      const [x,z]=road[[1,5,11,18,21,25,27][i]]
      c.beginPath();c.arc(px(x),py(z),7.1,0,pi*2)
      c.fillStyle='#ffc36e';c.fill()
      c.fillStyle='#ffe6c2'
      c.fillText(name,px(x)+(i===4?28:i===5?64:0),py(z)+(i===4?31:-13))
    }
    c.strokeStyle='#c6bc94';c.lineWidth=2;c.strokeRect(762,123,362,362)
    c.textAlign='left'
    c.font='24px YuxiSong,SimSun,serif'
    for(const [i,title] of ['01    古道悠悠','02    十里河风光','03    风雨桥','04    清代炼铁炉','05    千家寨古城遗址','06    明代炼铁炉','07    树包石'].entries())c.fillText(title,815,173+i*46)
  })
  zone.textures.add(map)
  const key=zone.surface('古道导览版',zone.sky.lambert('古道导览版',map))
  zone.b.quad([3.489,.477,2.36],[7.816,.477,2.36],[7.816,2.568,2.36],[3.489,2.568,2.36],'#ffffff',key,[0,0,1,0,1,1,0,1])
}

function gate(zone:Zone){
  const {b,nav}=zone,u=18.793,v=35.171,h=8.16,c='#693b2c'
  b.at(u,h,v,0,()=>{
    for(const s of [-1,1]){
      const p=s*2.891
      b.box(p,1.569,0,.331,3.989,.337,c,'timber')
      b.box(p,.31,0,.435,.621,.448,'#7c7164','oxide')
      nav.wall(u+p,v,.473,.471)
      b.box(s*6.62,1.243,-.413,6.939,2.629,3.281,'#89654d','timber')
      nav.wall(u+s*6.62,v-.418,6.98,3.333)
      for(let j=0;j<3;j++){
        const x=s*(4.49+2.13*j)
        b.box(x,1.411,1.263,1.754,1.578,.128,'#dabd87','timber')
        b.box(x,1.438,1.337,1.636,1.42,.071,'#5b6b6a','glass')
        for(let k=-2;k<=2;k++)b.box(x+.32*k,1.382,1.376,.044,1.499,.061,'#51483f')
      }
      b.box(s*6.616,2.571,.098,7.827,.143,4.557,c,'timber')
      for(const t of [-1,1]){
        b.quad([s*2.68,2.651,2.474*t],[s*10.448,2.651,t*2.474],[s*10.448,3.617,0],[s*2.68,3.617,0],'#66655e','tileRoof')
      }
      for(let k=0;k<23;k++)b.stick([s*(2.791+k*.34),2.659,2.38],[s*(2.791+k*.34),2.583,2.609],.09,.107,'#766e68','plain',8)
      b.box(s*6.479,3.623,0,7.772,.182,.215,'#5b5c50','tileRoof')
      b.box(s*2.732,2.622,0,.734,.106,2.491,c,'timber')
      for(let j=0;j<3;j++)b.box(p,3.381+j*.173,0,.617+j*.232,.159,.727+j*.286,'#61402e','timber')
    }
    b.box(0,2.713,.082,6.183,.231,1.901,'#5c342a','timber')
    b.box(0,3.721,0,6.396,.164,3.799,'#67402e','timber')
    b.box(0,3.229,.889,3.864,.989,.179,'#5c3225','timber')
    sign(zone,'道古马茶',0,3.244,1.011,3.668,.839,{ground:'#7c4933',ink:'#efbf61',face:'brush',border:'#c49251'})
    for(const s of [-1,1]){
      b.quad([-3.521,3.875,2.269*s],[3.521,3.875,2.269*s],[3.521,4.78,0],[-3.521,4.78,0],'#736e64','tileRoof',[0,0,1.794,0,1.794,1,0,1])
      for(let j=0;j<25;j++){
        const x=(j-12)*.28
        b.stick([x,3.858,2.314*s],[x,4.769,.14*s],.067,.054,'#837a6f','plain',6)
        b.stick([x,3.919,2.204*s],[x,3.86,2.407*s],.106,.117,'#756e62','plain',8)
      }
    }
    b.box(0,4.851,0,7.231,.238,.218,'#645c50','tileRoof')
    b.box(0,-.097,7.548,21.86,.053,13.018,'#b4a791','gravel')
    b.box(0,.014,1.571,6.568,.132,6.719,'#b1ac9b','flagstone')
    nav.platform(u,v+1.571,h+.085,6.55,6.71)
    for(let i=0;i<3;i++){
      const x=i===0?-2.128:i===1?1.34:2.198
      b.box(x,.428,.261,.432,.827,1.372,'#9f9784','steel')
      b.box(x,.861,.261,.439,.075,1.404,'#48453f','steel')
      b.box(x,.904,.834,.265,.021,.206,'#356268','glass')
      nav.wall(u+x,v+.26,.482,1.374)
    }
    // Paired paving stones leading from the gravel apron to the entrance.
    for(let i=0;i<18;i++)for(const s of [-1,1]){
      const p=s*.479,z=4.911+i*.57
      fieldstone(b,p,-.023,z,.508,.161,.527,'#b5ad99',.435*i+s,'slatePath')
    }
    b.box(5.642,1.501,2.258,4.491,2.228,.093,'#4f4b40','steel')
    b.box(5.642,1.518,2.321,4.317,2.091,.044,'#334b5e')
    trailBoard(zone)
    b.light(5.55,1.616,2.821,.891)
    b.light(.916,2.53,1.62,1.142)
    for(const x of [-5.108,4.924]){
      b.light(x,1.685,1.18,.782)
      b.cyl(x,2.337,1.767,.051,.27,'#ffe4bd','lantern',8)
    }
    for(const s of [-1,1])b.box(5.642+2.016*s,.466,2.243,.107,1.116,.079,'#584c3a')
    nav.wall(u+5.642,v+2.25,4.586,.349)
  })
  stele(zone,21.79,7.994,30.351,-.337,1.183,1.672,'迤南古道',undefined,true)
  visitor(zone,451,[14.117,8.104,38.441],2.427,'shopper')
  visitor(zone,127,[23.218,8.104,38.856],2.859,'photos')
}

/** Two different crossings on the old road. The steel truss and central stone pier
 * belong to the covered bridge; the lighter uphill crossing has diagonal timber rails. */
function crossing(zone:Zone,x:number,z:number,y:number,length:number,covered:boolean){
  const {b,nav}=zone
  const half=length/2,w=covered?2.676:2.224
  const col=covered?'#97634d':'#847053'
  b.at(x,y,z,0,()=>{
    b.box(0,-.192,0,w,.359,length,'#784b3a','timber')
    for(let i=0;i<Math.ceil(length/.234);i++){
      const a=i/Math.ceil(length/.234)
      b.box(0,.01,-half+length*a+.114,w-.061,.067,.229,shade(col,.941+.126*sin(i)),'timber')
    }
    b.box(0,-y*.5-.636,0,w*.941,y+1.12,1.373,'#696053','rock')
    for(let j=0;j<7;j++)for(let k=-1;k<=1;k++){
      fieldstone(b,k*.829,-.432-.208*j,.589,.871,.234,.36,'#918377',k+j*1.751)
    }
    for(const s of [-1,1]){
      const a=s*w*.484
      b.box(0,-y*.5-.63,s*(half-.196),w+.184,y+.911,.791,'#655748','rock')
      b.box(a,-.191,0,.12,.29,length+.051,'#7c5441','steel')
      for(let j=0;j<=8;j++){
        const v=(j/8-.5)*length
        const support=covered&&j%2===0
        b.cyl(a,0,v,support?.115:.054,support?2.574:1.042,support?'#7b5140':'#9d9477',covered?'oak':'timber',support?11:7)
        if(j<8&&!covered){
          b.beam([a,.183,v],[a,.887,v+length/8],.068,.062,'#958062','timber')
          b.beam([a,.887,v],[a,.183,v+length/8],.066,.067,'#84593f','timber')
        }
      }
      for(const h of [.307,.616,.941]){
        if(!covered&&h===.616)continue
        for(let j=0;j<24;j++){
          const q=(j:number):Point=>[a+.021*sin(j*.776),h+.039*sin(j*1.678+s),length*(j/24-.5)]
          b.stick(q(j),q(j+1),.049,h>.8?.057:.05,covered?'#9d9074':'#967f66','bark',7,false)
        }
      }
      nav.rail([x+a,z-half],[x+a,z+half],.177)
      if(covered){
        b.box(a,2.553,0,.126,.161,length+.236,'#534f44','steel')
        b.quad([s*1.888,2.572,-half-.243],[s*1.888,2.572,half+.243],[0,3.132,half+.243],[0,3.132,-half-.243],'#796d5c','tileRoof',[0,0,3.946,0,3.946,.688,0,.688])
        b.box(s*1.834,2.519,0,.104,.098,length+.531,'#4d524a','steel')
        for(let k=0;k<=4;k++){
          const v=length*(k/4-.5)
          b.beam([s*1.739,2.576,v],[0,3.126,v],.069,.092,'#484f47','steel')
          b.beam([a,2.474,v],[0,2.474,v],.079,.097,'#574f46','steel')
          b.beam([s*.917,2.486,v],[0,3.067,v],.061,.062,'#555246','steel')
          b.box(s*.71,2.793,v,.057,.429,.067,'#504c42')
        }
        for(let k=0;k<48;k++){
          const v=length*(k/47-.5)
          b.stick([s*1.874,2.581,v],[0,3.133,v],.045,.044,'#8b857b','plain',6)
        }
      }
    }
    if(covered)b.box(0,3.163,0,.154,.152,length+.623,'#56544b','steel')
  })
  nav.platform(x,z,y+.041,w,length+.121)
  if(covered){
    const u=x+1.966,v=z+half-.221
    stele(zone,u,y-.063,v,.736,.972,1.091,'风雨桥')
    boulder(b,u,y-.723,v,.831,.75,.617,'#716354','greenStone',-.26,541)
    zone.grove.tuft(u+.34,v+.164,.362,'#7c883c','fern',y-.073)
  }
}

function region(zone:Zone){
  const {b,nav,rng:r}=zone
  zone.canopyAt=(_x,_y,z)=>.396-.327*ease(23,44,z)
  uplandSurfaces(zone)
  zone.land(height,(x,z,y,s)=>{
    const d=course(x,z)[0],k=noise(.193*x,.192*z)
    const path=ease(.31,1.679,d+k*.543)
    if(y<.021)return [blend('#817458','#ada37a',.572+k*.293),.011,.19,.652]
    return [blend('#866641','#555e32',.869*path+.238*k),.32*path,.719-.179*path,.53*s]
  },'brook')
  nav.within=(x,z)=>x> -41&&x<50&&z<49.21&&z> -43.341&&(course(x,z)[0]<5.966||Math.abs(x-18.793)<10.985&&z>29||Math.abs(x+8)<6.461&&z< -32.11)
  const segments=[[1,18],[19,28],[29,route.length-1]]
  for(const [a,d] of segments){
    const xs=route.slice(a,d+1)
    crazyPaving(zone,xs.map(([x,,z])=>[x,z]),1.571,true,xs.map(p=>p[1]))
  }
  for(const [x,y,z] of route.slice(2)){
    if(y-height(x,z)>.19&&height(x,z)>.014)b.cyl(x,y-.772,z,1.171,.732,'#8a7255','oxide',12)
  }
  gate(zone)
  crossing(zone,3.142,-29.264,1.764,10.771,true)
  crossing(zone,-25.192,-7.087,1.367,10.034,false)
  smelter(zone,-8.129,2.283,-39.312,-.094,false)
  villageWall(zone,-25.819,2.571,-26.913)
  smelter(zone,-31.172,2.456,-16.684,1.467,true)
  stele(zone,41.294,height(41.294,-13.406),-13.406,-.576,1.354,.832,'十里河风光')
  stele(zone,13.33,height(13.33,-19.33),-19.33,.293,1.482,.748,'茶馆遗址')
  stele(zone,-17.421,height(-17.421,13.471),13.471,-2.92,.917,1.181,'树包石',undefined,true)
  for(let j=0;j<11;j++){
    const x=10.731+j*.643,z=-17.557+2.091+.557*sin(j*.344)
    for(let k=0;k<(j<3?4:j>=8?5:2);k++){
      fieldstone(b,x,height(x,z)+.087+k*.168,z,.69,.196,.517,'#776747',j+71*k,'greenStone')
    }
    nav.disk(x,z,.368)
  }
  for(let j=0;j<727;j++){
    const x=r.range(-57,60),z=stream(x)+r.range(-4.482,4.418),s=r.range(.211,1.331)
    const y=height(x,z)
    if(course(x,z)[0]<1.976&&y>0||Math.hypot(x-35.884,z+22.514)<3.392)continue
    boulder(b,x,y-.114,z,s,s*r.range(.377,.864),s*r.range(.74,1.166),r.pick(['#77644e','#847e6c','#968167','#685846']),'greenStone',r.range(-.159,.164),j,Math.abs(x)<45?1:0)
    if(y>.126&&s>.541){
      nav.disk(x,z,s*.911)
      if(j%2)fern(zone,x,y+.234,z,s*.725)
    }
  }
}

export function caravan(zone:Zone){
  const {nav,grove}=zone
  region(zone)
  const bends=[[28,29,30,31,32,34,35,37,38,40,1],[1,2,3],[5,6,7,8,9],[12,13,15,16],[18,19,20],[23],[25,26]]
  bends.forEach((stops,i)=>zone.via.set(i,stops.map(index=>road[index])))
  const r=new Random(130624)
  const reserve=(x:number,z:number)=>Math.abs(x-18.793)<12&&z>25.8||
    Math.hypot(x+31.121,z+16.681)<4.53||
    Math.hypot(x+8.12,z+39.142)<4.623||
    Math.hypot(x+25.812,z+26.428)<6.41||
    Math.abs(x-3.423)<7.717&&z< -17.353&&z> -34.162||
    Math.hypot(x-39.736,z+14.71)<5.46
  for(let i=0;i<594;i++){
    const x=r.range(-58,54),z=r.range(-54,48),d=distanceTo(x,z,road),y=height(x,z)
    if(reserve(x,z)||y<.487||d<2.134||Math.abs(x-40.54)<5.21&&Math.abs(z+4.673)<5.733&&d<4.21)continue
    forestTree(zone,x,z,r.range(9.291,18.95),{far:d>7.68||i>276,radius:r.range(.124,.359),rich:d<4.361&&i%4===1})
    if(d<5.851)nav.disk(x,z,.513)
  }
  for(let i=0;i<1836;i++){
    const j=Math.floor(r.range(1,road.length)),t=r.unit(),a=road[j-1],d=road[j],q=r.angle()
    const u=mix(a[0],d[0],t),v=mix(a[1],d[1],t),w=r.range(1.118,6.665)
    const x=u+cos(q)*w,z=v+sin(q)*w,y=height(x,z)
    if(y<.23||reserve(x,z)||distanceTo(x,z,road)<1.172)continue
    if(i%3===0)fern(zone,x,y-.05,z,r.range(.279,.882),5)
    else if(i%4===0)grove.shrub(x,z,r.range(.661,1.65),'#526d3c')
    else grove.tuft(x,z,r.range(.279,.951),'#727d39','fern',y)
  }
  for(let j=3;j<road.length;j++){
    if(j===19||j===29)continue
    const a=road[j-1],d=road[j]
    for(let k=0;k<32;k++){
      const t=r.unit()
      const x=mix(a[0],d[0],t)+r.range(-1.71,1.71),z=mix(a[1],d[1],t)+r.range(-1.53,1.531)
      leafLitter(zone,x,nav.height(x,z)+.049,z,r.range(.109,.193),2)
    }
  }
  riverside(zone)
  leafFall(zone,t=>road[Math.floor(t*(road.length-1))],58)
  groveBelt(zone,299,67,124)
}

function riverside(zone:Zone){
  const {b,grove,nav}=zone
  const r=new Random(936128)
  const streamWater=new Whitewater(zone)
  const hues=['#765948','#7d644e','#8b704d','#796456','#85734f']
  // A shallow cascade over a dark ledge, opening onto a pool with amber gravel.
  for(const [x,y,z,w,h,d] of [
    [33.03,.235,-21.833,1.862,1.199,1.741],[34.616,.132,-22.422,1.582,.659,1.621],
    [35.876,.071,-22.443,1.031,1.07,1.043],[37.38,.137,-22.493,1.498,.761,1.023],
    [38.859,.254,-22.314,1.023,1.116,1.436],[34.318,.092,-21.673,.624,.457,.729],
    [35.407,-.163,-18.527,.627,.577,.881],[35.777,-.191,-18.337,.498,.291,.391],
    [38.721,-.151,-18.722,1.018,.783,.73]
  ]){
    boulder(b,x,y,z,w,h,d,r.pick(hues),'greenStone',r.range(-.134,.132),x,2)
  }
  for(const [x,z,w] of [[34.742,-21.252,1.19],[35.284,-20.996,.464],[36.661,-21.441,.665],[37.357,-21.386,1.223],[37.983,-21.354,.44]]){
    streamWater.falls([[x,.855,z-.763,w*.499],[x,.846,z-.341,w*.891],[x,.711,z+.051,w],[x+.083,.447,z+.269,w*.96],[x+.169,.039,z+.421,w*1.131]],{density:1.351,head:1.719,spray:.946,angle:.055})
  }
  for(let i=0;i<168;i++){
    const x=r.range(-40,56),s=i%2?-1:1,z=stream(x)+s*r.range(3.096,5.772)
    const w=r.range(.656,1.766),y=height(x,z)
    if(course(x,z)[0]<1.758||Math.abs(x-35)<3.48&&z> -22.61)continue
    boulder(b,x,y-.286,z,w,w*.789,w*.833,r.pick(hues),'greenStone',.132*sin(i),i*.687,1)
    if(y>0)nav.disk(x,z,w*.79)
    if(i%3)grove.shrub(x,z,w*.841,'#507445',undefined,y+w*.357)
  }
  for(let i=0;i<634;i++){
    const x=i%2?r.range(-4.29,10.93):r.range(31.6,42.34),z=stream(x)+r.range(-3.045,3.68)
    const w=r.range(.047,.287)
    const y=height(x,z)
    boulder(b,x,y-.035,z,w,w*.614,w*.786,r.pick(hues),'oxide',.076,i,0)
    if(y>-.136&&y<.01&&i%4===1)streamWater.pool(x,.022,z,w*2,w*.919,.363)
  }
  for(const [x,z,k] of [[-11.954,-39.014,1],[-4.331,-40.71,2],[-26.723,-24.825,3],[-29.41,-29.47,4],[-29.413,-13.993,5],[-32.436,-20.12,6]]){
    forestTree(zone,x,z,r.range(11.827,17.442),{radius:r.range(.16,.348),rich:true,angle:k*.84})
  }
  for(const [x,z] of [[-8.129,-39.312],[-25.817,-26.913],[-31.172,-16.684]]){
    for(let k=0;k<161;k++){
      const a=r.angle(),d=r.range(1.84,6.117)
      const u=x+d*cos(a),v=z+d*sin(a),y=height(u,v)
      if(course(u,v)[0]<1.014||Math.abs(v-z)<1.674&&Math.abs(u-x)<2.02)continue
      const w=r.range(.16,.66)
      if(k%13===0)boulder(b,u,y-.196,v,w,w*.818,w*.85,r.pick(hues),'greenStone',.123,k)
      if(k%4===1)fern(zone,u,y-.046,v,w,5)
      else grove.tuft(u,v,w*.763,'#699043','blade',y)
      leafLitter(zone,u,y+.031,v,.152,3)
    }
  }
  for(let i=0;i<16;i++){
    const x=r.range(30.351,38.913),z=r.range(8.22,19.67)
    if(distanceTo(x,z,road)<2.386)continue
    const h=height(x,z)
    const a=r.angle(),width=r.range(.06,.169),lean=r.range(-1.494,1.57)
    const top=r.range(5.81,9.241)
    const path:[number,number,number,number][]=[]
    for(let j=0;j<11;j++){
      const t=j/10
      const u=x+lean*t+.237*sin(i+5.11*t),v=z-.894*cos(a)*t*t+.247*sin(a+3.12*t)
      const y=h+t*top-.196
      path.push([u,y,v,width*(1-.929*t)])
      if(j>3&&j%2===0){
        const r=j*1.31+a,xx=u+.819*cos(r),zz=v+.747*sin(r)
        bough(b,[[u,y,v,width*.51],[xx,y+.843,zz,.033],[xx+.54*cos(r),y+1.265,zz+.367*sin(r),.012]],'#6d5236','oak',5,.082)
        for(let k=0;k<3;k++)sprig(zone,xx,y+.843,zz,k+r,1.019,'#718446',.77)
      }
    }
    bough(b,path,r.pick(hues),'mossyOak',7,.113,i)
    if(i%3===0)fern(zone,x,h,z,.746)
  }
  // Warm stones show through the shallows. Drift gathers on the river-facing edge of the path.
  for(let j=0;j<281;j++){
    const u=r.range(26,35.39),v=r.range(8,23.41)
    const d=course(u,v)[0]
    if(d<.511||d>2.772)continue
    leafLitter(zone,u,nav.height(u,v)+.047,v,r.range(.149,.248),5)
    if(j%4===1&&d>1.014)boulder(b,u,height(u,v)-.016,v,.235,.138,.283,'#75694e','oxide',.238,j,0)
  }
  for(const [x,z] of [[-10.723,-36.928],[-15.783,-29.333],[-28.068,-29.542],[-28.391,-18.731]]){
    for(let k=0;k<7;k++){
      const q=k*.819
      const xx=x+1.511*cos(q),zz=z+1.426*sin(q)
      if(course(xx,zz)[0]<1.028||Math.hypot(xx+28.344,zz+28.781)<2.247)continue
      fern(zone,xx,height(xx,zz),zz,.814)
      grove.shrub(xx,zz,.959,'#506735')
    }
  }
  for(let j=0;j<4;j++){
    const k=j*pi/2
    streamWater.pool(1.438+2.961*cos(k),.026,-29.618+2.616*sin(k),.687,.257,.224,k)
  }
  streamWater.finish()
}
