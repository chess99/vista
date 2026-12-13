import { blend, clamp, cos, distanceTo, ease, hills, mix, noise, pi, Random, sin, type Point, type XZ } from '../../world/math'
import { sign } from '../../world/shopfront'
import { groveBelt } from '../../world/outdoors'
import { visitor } from '../../world/people'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { alignment, boulder, fieldstone, uplandSurfaces } from './stone'
import { fern, forestTree, leafFall, sprig } from './wood'
import { galleryTunnel, ledge, mineralGate, rainbowArch, thatchHouse, type Walk } from './bank'
import { Whitewater } from './whitewater'

export const gorge:Destination={
  id:'shimen',name:'石门峡',district:'新平县',area:'哀牢山溪谷',theme:'山野',
  mist:2.152,canopy:.393,coord:[101.52582,23.97353],bearing:241,elevation:2002,
  summary:'从刻着红字的岩壁进山，沿溪逆流而上。开阔的潭水逐渐收窄，崖壁间有时只容得下一条小路。走过穿山洞和拱桥，前面还有一段段跌水。',
  taste:['新平腌菜','切细的腌菜带着清亮酸味，能配饭，也常与鱼和豆腐同煮。'],
  spots:[
    {title:'石门峡入口',pos:[1.179,64.567],look:[-.234,5.281,51.883],portraitPos:[-.344,73.522],portrait:[.121,5.214,51.792],note:'从左往右找「石门峡」三个红字，前两个字在高处，最后一个刻在入口右边的石头上。'},
    {title:'叠水台',pos:[3.856,40.613],look:[-.117,1.464,31.835],portrait:[-.473,1.577,31.888],note:'宽阔的石坎分成两级，水从高处散成薄帘。看向左岸，林边的草顶亭子就架在叠石台上。'},
    {title:'穿山洞',pos:[5.138,30.514],look:[4.797,3.673,26.411],note:'石径在山体间打开一个拱形小口。走进洞里，弯曲的岩壁遮住两侧树影，出口透进一束天光。'},
    {title:'彩虹桥',pos:[4.283,16.569],look:[.192,3.638,9.853],note:'小桥的拱背顺势连起两岸，栏杆仿照枝干交错的形状。顺着桥头往下看，浅水里能看见溪石的颜色。'},
    {title:'石门锁清流',pos:[1.932,-7.479],look:[.879,3.664,-16.344],portrait:[1.247,3.838,-14.613],note:'相向的岩壁收成一道石门。溪边的窄路贴着石壁走，几次换到水的另一侧。'},
    {title:'幽谷',pos:[-2.694,-31.947],look:[.276,3.126,-39.764],note:'这里的溪流露出一块块深褐色的岩石。靠水的石壁常年湿润，亮处映着头顶的树叶。'},
    {title:'五叠瀑布',pos:[-3.916,-40.682],look:[-.42,5.214,-48.827],portrait:[-.641,5.162,-49.934],note:'岩坎把水流分成几段。水落在石面上，沿坡面展开，又从下一处窄口汇成急流。'},
    {title:'终点瀑布',pos:[-2.337,-58.833],look:[.066,9.137,-66.534],note:'游径高处，一层薄薄的水幕从深色石壁顶端垂落。近看还能透过水流，辨认岩壁表面的纹理。'}
  ]
}

const thalweg=alignment([[.54,52],[-.811,41.19],[-.739,34.46],[-.879,31.53],[-.61,24.03],[.566,15.44],[.408,9.823],[-.696,1.13],[.074,-6.26],[-.522,-14.58],[.017,-21.39],[1.027,-26.38],[.113,-31.239],[-.08,-37.33],[-.588,-44.16],[-.347,-52.31],[.54,-57.1],[.11,-66.42]])
const steps=[-43.112,-45.796,-48.61,-50.886,-53.121]
const sill=(z:number,ledge:number)=>ease(ledge+.293,ledge-.296,z)
function level(z:number){
  let h=.447*sill(z,33.142)+.837*sill(z,31.409)+.013*clamp(30-z,0,83)
  for(let i=0;i<steps.length;i++)h+=sill(z,steps[i])*(.779+i*.093)
  return h
}
const span=alignment([[4.971,48],[5.231,40],[5.778,31],[5.642,24],[4.263,14.66],[3.977,9.838],[3.206,3.47],[2.962,-5.62],[2.103,-10.37],[2.26,-17.52],[2.18,-21.817],[3.141,-28.77],[3.45,-33.867],[3.983,-41.28],[4.376,-52.84],[4.51,-61.8]])
const gatePad=(x:number,z:number)=>ease(44.145,54.716,z)*ease(15,9.46,Math.abs(x))
function ravineGround(x:number,z:number){
  const offset=x-thalweg(z),d=Math.abs(offset),width=span(z)
  const h=level(z),val=hills(.127*x,.091*z),wave=.273*noise(.57*x,.38*z)
  const bank=ease(width-1.697,width+.467,d+wave)
  const shelf=ease(width+1.194,width+6.029,d)
  const rise=ease(width+5.3,width+22.1,d)
  const close=ease(-3,-14,z)*ease(-34,-21,z)
  const upper=ease(-66.41,-74.179,z)
  const rockiness=shadeOfStone(d,width,val)
  const channel=h-.641-.313*cos(z*.332)+.172*val+bank*1.27
  let g=channel+(9.35+val*3.074+close*10.557)*shelf+rise*(10.764+d*.219+3.63*val)+rockiness
  g+=upper*(12.317+val*3.78)
  const wider=ease(41.86,49.824,z)
  g=mix(g,mix(g,2.631+wider*.069,ease(12.257,6.481,Math.abs(x))),wider)
  return mix(g,2.672,gatePad(x,z))
}
function shadeOfStone(d:number,w:number,k:number){return ease(w+.42,w+4.1,d)*Math.max(.0,k*.846)}

const walk:Walk[]=[
  [.89,2.813,55.42,1.968,'open'],[.98,2.836,50.164,1.91,'open'],[2.138,2.463,47.556,2.117,'left'],
  [3.947,1.731,44.564,1.764,'left'],[3.856,1.374,40.613,1.807,'left'],[4.528,1.573,36.772,1.976,'left'],
  [4.793,1.741,33.167,1.964,'left'],[5.138,2.183,30.514,1.814,'left'],[5.036,2.446,27.286,1.809,'tunnel'],
  [5.036,2.604,20.786,1.71,'left'],[4.283,2.65,16.569,1.657,'left'],[3.911,2.941,11.384,1.719,'root'],
  [2.546,3.79,10.022,1.63,'root'],[.416,4.054,9.912,1.633,'root'],[-1.361,3.917,9.841,1.643,'root'],
  [-2.791,3.262,8.442,1.682,'right'],[-3.574,2.714,4.814,1.661,'right'],[-3.172,2.716,.109,1.747,'right'],
  [-2.569,2.674,-2.452,1.481,'both'],[-.38,2.716,-4.067,1.441,'both'],[2.198,2.83,-5.418,1.454,'left'],
  [1.816,2.891,-9.272,1.521,'left'],[1.252,2.932,-13.626,1.462,'left'],[1.504,2.961,-17.964,1.46,'left'],
  [1.744,2.984,-22.774,1.411,'left'],[2.773,3.012,-25.03,1.468,'both'],[.164,2.978,-26.388,1.467,'both'],
  [-1.73,3.011,-28.263,1.53,'right'],[-2.694,3.17,-31.947,1.694,'right'],[-2.873,3.396,-36.49,1.641,'right'],
  [-3.916,3.609,-40.682,1.846,'right'],[-4.064,4.364,-43.482,1.79,'right'],[-3.781,5.372,-46.391,1.624,'right'],
  [-3.476,6.507,-49.713,1.623,'right'],[-3.236,7.611,-52.357,1.656,'right'],[-3.224,8.27,-54.769,1.617,'right'],
  [-2.337,8.314,-58.833,1.929,'both'],[.02,8.422,-59.092,1.914,'both'],[2.623,8.384,-59.211,1.831,'open']
]
const route=walk.map(([x,,z]):XZ=>[x,z])
const along=(x:number,z:number)=>distanceTo(x,z,route)
const clothes=['#545052','#716f67','#827f71','#646566','#565652','#675e55']

// Reserve headroom above the ledges, then allow projecting rocks to converge
// above the walking surface. The same cut is applied to every rib of each face.
function section(zone:Zone,s:number,start:number,material:string){
  const vertices=zone.b.batch(material).points
  for(let i=start;i<vertices.length;i+=3){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
    const h=y-level(z)
    const high=ease(4.124,9.114,h)
    const w=span(z),channel=thalweg(z)
    const lip=w+.936+(s===1?1.441*ease(-7.71,-10.14,z)*ease(-18,-13.926,z):0)-high*Math.min(1.975,w*.711)+.189*sin(z*1.924+h*.588)+.168*noise(h*1.324,z*1.376)
    const gap=s*(x-channel)
    const q=lip-gap
    if(q> -1.844)vertices[i]+=s*Math.log1p(Math.exp(q*4.212))/4.212
  }
}

/** Basalt buttresses cut by oblique fractures. The inner edge tightens above the ledge. */
function pillars(zone:Zone){
  const {b}=zone
  const r=new Random(8374)
  for(const s of [-1,1]){
    for(let j=0;j<36;j++){
      const z=48.531-j*3.437
      const width=span(z),x=thalweg(z)
      const tall=ease(0,-8,z)*ease(-36,-22,z)
      const end=ease(-37,-51,z)
      const h=level(z),height=r.range(6.57,9.32)+tall*r.range(6.152,12.419)+4*end
      const foot=x+(width+1.29+r.range(-.041,.47))*s
      const origin=r.angle(),tint=r.pick(clothes)
      for(let k=0;k<4;k++){
        const t=k/4,yy=h+height*(t+.088)
        const u=foot+s*(.774+t*1.74-(tall+end*.416)*sin(t*pi)*2.144)
        const size=height*r.range(.207,.314)
        const rr=r.range(2.039,2.733)
        const outer=Math.max(s===1?x+width+.34:-x+width+.34,s*u)
        const adjustment=(s===1&&z>18&&z<31?1.383:0)+(s===-1&&z>27&&z<37?1.877:0)
        const limit=tall*k*.148
        const cx=outer*s+(adjustment-.114-limit+(k===0?.522:0))*s
        const material=k%3===0||tall>.325?'blackCliff':'greenStone'
        const first=b.batch(material).points.length
        boulder(b,cx,yy,z+sin(origin+t)*.583,rr,size,r.range(2.191,3.458),tint,material,s*r.range(-.403,.456),j*.787+k,2)
        section(zone,s,first,material)
        if(k>=1&&j%2&&yy>h+3.826){
          for(let g=0;g<6;g++){
            const x0=cx-s*(rr-.644),y0=yy+size*.6+r.range(-1.03,.908),z0=z+r.range(-2.063,2.241)
            zone.grove.shrub(x0,z0,r.range(.67,1.419),r.pick(['#5b7936','#48693b','#5c7931']),undefined,y0)
            if(g%3===0)fern(zone,x0,y0,z0,.98,6)
          }
        }
      }
      const y=h+height-.314
      for(let j=0;j<9;j++){
        const xx=foot+r.range(-1.196,2.362)*s,zz=z+r.range(-2.143,2.511),yy=Math.max(y,ravineGround(xx,zz))
        zone.grove.shrub(xx,zz,r.range(1.258,2.971),r.pick(['#4e793b','#607939','#37592e']),undefined,yy-r.range(.671,2.048))
      }
      if(z<16&&z> -49&&j%3!==0&&!(s>0&&z< -7.5&&z> -17.7)){
        const heightTop=h+3.617+1.589*sin(j*.629)
        for(let t=0;t<7;t++){
          const zz=z+1.889*sin(t*2.336)
          const u=thalweg(zz)+s*(span(zz)+1.474+.296*cos(zz))
          const yy=heightTop+r.range(-.123,.313)
          fieldstone(b,u,yy,zz,.72,.449,1.146,'#686251',t,'greenStone')
          if(t%2===0)fern(zone,u-.248*s,yy+.168,zz,.797,5)
        }
      }
      if(j%2===1){
        for(let t=0;t<9;t++){
          const x0=foot-s*r.range(1.097,2.07),z0=z+r.range(-1.627,1.693)
          const points:Point[]=[]
          const len=height*r.range(.15,.529)
          for(let k=0;k<11;k++){
            const x1=x0+.134*cos(k*.89+t)
            points.push([x1,y-len*k/10,z0+.237*sin(k*.93+j)])
            if(k%2===0)sprig(zone,...points[k],r.angle(),r.range(.19,.451),'#637a37',-.42)
          }
          b.line(points,.014,'#655432','bark',5)
        }
      }
    }
  }
}

function highForest(zone:Zone){
  const {b,grove}=zone,r=new Random(829776)
  for(let j=0;j<268;j++){
    const z=r.range(-84,63),u=r.pick([-1,1]),x=thalweg(z)+u*r.range(7.736,33)
    if(z>39&&Math.abs(x)<17.142)continue
    forestTree(zone,x,z,r.range(8.128,15.717),{far:true,angle:u>0?pi:0,slope:r.range(.085,.304)})
  }
  for(let j=0;j<543;j++){
    const z=r.range(-66.917,46.241),w=span(z),x=thalweg(z)+r.pick([-1,1])*(w+r.range(-.253,2.99))
    if(along(x,z)<1.672||z>19&&z<31&&x>1.07)continue
    const y=zone.h(x,z)
    const k=r.range(.281,1.238)
    if(j%2===0)grove.shrub(x,z,k*1.31,'#526f30',undefined,y+.069)
    if(j%4===1)fern(zone,x,y-.043,z,k,6)
    if(j%6===1)boulder(b,x,y,z,k,.67*k,k*.886,r.pick(clothes),'greenStone',.113,j)
  }
  for(const [x,z,a] of [[-4.645,40.06,-.514],[-5.047,35.41,.736],[6.41,39.93,pi],[2.968,24.33,pi],[-3.573,14.491,.141],
    [4.811,8.446,2.731],[-4.86,-3.111,-.347],[4.321,-20.447,pi],[5.467,-30.858,2.699],[-6.293,-35.062,.487],[-5.532,-48.93,.343]]){
    forestTree(zone,x,z,12.834,{angle:a,slope:.231,rich:true,radius:.354})
  }
  for(let i=0;i<13;i++){
    const x=(i%2?-1:1)*r.range(10.521,15.189),z=r.range(43.877,48.079)
    grove.tree(x,z,r.range(5.63,9.581),'broad',{base:Math.max(2.421,zone.h(x,z)-.15),block:false,far:true})
  }
  for(let j=0;j<9;j++){
    const px=r.range(-8.18,9.45),pz=r.range(-73.37,-67.676)
    forestTree(zone,px,pz,r.range(7.651,14.218),{far:true})
  }
  groveBelt(zone,286,88,137,'rainforest')
}

function upperWater(zone:Zone,flow:Whitewater){
  const {b}=zone
  const r=new Random(8246)
  // A broken stack of five rock ledges, followed upstream by the wider terminal face.
  for(let j=0;j<steps.length;j++){
    const z=steps[j],x=thalweg(z)+.41*sin(j*3.49)
    const high=level(z-.421),low=level(z+.662)
    for(let s=-1;s<=1;s++){
      const size=s===0?1.33:1.11
      boulder(b,x+s*1.46,low-.392,z-.219,size,high-low+.418+r.range(-.113,.124),1.071,r.pick(clothes),'blackCliff',s*.146,j*3+s,2)
    }
    for(let k=0;k<3;k++){
      const w=r.range(.578,1.323),u=x+(k-1)*.877
      const v=u+(k-1)*.172+r.range(-.267,.169)
      flow.falls([[u,high+.019,z-.721,w*.762],[u-.103,high+.086,z+.013,w*.816],
        [mix(u,v,.469),high-.126,z+.466,w],[v,low+.324,z+.959,w*.869],[v+.06,low+.036,z+1.236,w*.929]],{head:2.231,spread:.147,density:r.range(.83,1.217),spray:1.13})
    }
  }
  const h=level(-61)
  b.box(0,h+1.974,-67.286,9.721,5.718,1.919,'#524b44','blackCliff')
  for(let j=0;j<31;j++){
    const x=.761*sin(2.131*j)+2.782*cos(j)
    const y=h+.513+.124*j
    boulder(b,x,y,-66.478,.712+.312*sin(j),.288,.417,'#514f4d','blackCliff',sin(j*.794)*.339,j*.811,2)
  }
  for(let j=0;j<12;j++){
    const x=(j-5.5)*.779
    fieldstone(b,x,h+4.657,-66.476,.901,.437,1.193,'#5a5c52',79+j,'blackCliff')
  }
  for(let j=0;j<22;j++){
    const x=(j-10.5)*.374
    const v=x+.051*sin(j*2.15),w=r.range(.211,.734)
    const strength=clamp(.636+.379*sin(x*1.831)+.298*cos(x*4.462)-.193*sin(6.943*x),.121,.98)
    flow.falls([[x,h+4.917,-66.48,w*.746],[v,h+4.88,-65.86,w*.833],[v,h+4.411,-65.693,w*.957],
      [v-.046,h+3.512,-65.662,w*.98],[x-.058,h+1.857,-65.643,w*1.083],[x+.041,h-.034,-65.593,w*1.361]],
      {head:.921,density:strength,flight:true,spread:.074,spray:.39})
    flow.pool(x,h+.022,-65.327,.849,.603,.541)
    if(j%3)flow.plume([x,h+.044,-65.207],.587,1.932,16)
  }
  for(let j=0;j<49;j++){
    const x=r.range(-4.583,4.583),z=r.range(-67.675,-66.576)
    zone.grove.shrub(x,z,r.range(.517,1.541),'#65813e',undefined,h+4.41)
    if(j%5===1)forestTree(zone,x,z-3.709,r.range(9.7,13.819),{far:true})
  }
  for(let j=0;j<12;j++){
    const x=r.range(-3.686,3.998)
    const w=r.range(.15,.611)
    boulder(b,x,h-.191,-64.628,w,w*.867,w*.917,'#51493e','blackCliff',-.13,j)
  }
  for(let j=0;j<32;j++){
    const x=r.range(-4.216,4.216)
    zone.grove.shrub(x,-67.583,r.range(.521,1.328),'#628338',undefined,h+4.513)
  }
}

function weir(zone:Zone,flow:Whitewater){
  const {b,nav}=zone
  const hutX=-6.43,hutZ=31.875
  thatchHouse(zone,hutX,1.817,hutZ)
  for(const [z,low,high] of [[33.142,0,.447],[31.409,.447,1.284]]){
    b.box(-.576,high*.5-.227,z-.154,10.251,high+.443,.546,'#60543a','blackCliff')
    for(let j=0;j<14;j++){
      const x=-5.241+j*.704
      const w=.799+.156*sin(j*2.638+z)
      fieldstone(b,x,high-.102,z-.09,.762,.22,.551,'#786b51',j,'blackCliff')
      flow.falls([[x,high+.039,z-.385,w],[x+.004,high+.068,z+.021,w*1.124],[x,high-.016,z+.204,w*.897],
        [x+.029,low+.026,z+.419,w*.866]],{head:1.123,density:.781+.251*cos(j),spray:.721,spread:.047})
    }
  }
  for(let i=0;i<8;i++){
    boulder(b,-3.776+i*.957,1.361,30.827,.483,.229,.247,'#736a4d','greenStone',.043,i*.41)
  }
  boulder(b,1.684,-.029,39.432,1.358,.23,1.191,'#8a7962','blackCliff',-.022,5,2)
  nav.disk(1.689,39.442,1.426)
}

function gravel(zone:Zone,flow:Whitewater){
  const r=new Random(8158),{b}=zone
  for(let i=0;i<816;i++){
    const z=r.range(-63.69,43.527)
    if(Math.abs(z-32.3)<2.264||z<-42&&z> -55)continue
    const w=span(z)
    const u=r.range(-1,1)
    const x=thalweg(z)+u*w
    const d=along(x,z)
    if(d<1.013)continue
    const h=zone.h(x,z),y=level(z)
    const s=(i%7===1?r.range(.511,1.286):r.range(.093,.553))*(z>29?.67:1)
    boulder(b,x,h-.193*s,z,s,s*r.range(.371,.946),s*r.range(.569,1.093),r.pick(clothes),i%4?'blackCliff':'greenStone',r.range(-.187,.159),i,0)
    if(s>.477&&s*.74>y-h)flow.pool(x,y+.029,z+.213,s*.98,s*.614,.334)
  }
  for(let j=0;j<16;j++){
    const z=-12.174-j*1.844,x=thalweg(z)-.237+.454*sin(j),h=level(z)
    if(Math.abs(z+26.4)<1.418)continue
    const w=.497+.231*cos(1.13*j)
    boulder(b,x,h-.227,z,.843,.479,.949,'#70624b','blackCliff',.233*sin(j),j,1)
    flow.falls([[x+.33,h+.016,z-.581,w*.72],[x+.23,h+.17,z-.144,w],[x+.33,h+.154,z+.374,w*1.166],[x+.36,h+.041,z+.911,w*.716]],
      {density:.794,head:2.038,spray:.52})
  }
}

export function shimen(zone:Zone){
  const {nav,b}=zone
  uplandSurfaces(zone)
  zone.channel={upstream:-66.531,downstream:47.594,level,center:thalweg,halfWidth:z=>span(z)+1.139}
  zone.land(ravineGround,(x,z,y,s)=>{
    const f=noise(.114*x,.326*z)
    const water=level(z)-y
    if(water>-.153)return [blend('#967d58','#584934',.687+.207*f),.072,.224,.521]
    const green=clamp(.29+f*.133+.71*ease(.691,.104,s))
    return [blend('#4d4a40','#466236',green),green,.129,.91-green*.814]
  },'gorge')
  nav.within=(x,z)=>z<74.591&&z> -60.139&&(z>=51.56&&Math.abs(x)<11.631||along(x,z)<.745||
    Math.hypot(x-2.617,z+59.216)<1.022)
  zone.canopyAt=(_x,_y,z)=>.382-.298*ease(43,58,z)
  mineralGate(zone)
  ledge(zone,walk)
  rainbowArch(zone)
  const flow=new Whitewater(zone)
  pillars(zone)
  highForest(zone)
  weir(zone,flow)
  upperWater(zone,flow)
  gravel(zone,flow)
  galleryTunnel(zone,5.036,24.061,2.486)
  b.at(2.851,2.68,-11.943,-.749,()=>{
    boulder(b,.787,1.716,-1.338,1.421,2.911,1.275,'#756a5b','greenStone',-.087,127,2)
    const front:Point[]=[[-.688,.434,.318],[-.478,.338,.318],[.601,.817,.318],[.759,1.968,.318],[.61,3.31,.318],[-.549,3.127,.318]]
    for(let j=0;j<front.length;j++){
      const a=front[j],d=front[(j+1)%front.length]
      b.tri(a,d,[0,1.994,.315],'#887962','oxide')
      b.quad(a,d,[d[0]*1.318,d[1],-.42],[a[0]*1.318,a[1],-.42],'#796b57','greenStone')
    }
    sign(zone,'石门',.211,2.227,.338,.441,.931,{vertical:true,ink:'#bc5546',transparent:true,face:'brush'})
    sign(zone,'锁清流',-.209,1.818,.339,.418,1.247,{vertical:true,ink:'#bc5546',transparent:true,face:'brush'})
    fern(zone,.413,2.496,.091,.496,7)
  })
  flow.finish()
  leafFall(zone,t=>[thalweg(43-107*t),43-107*t],56)
  visitor(zone,214,[5.383,2.824,54.278],-3.114,'shopper')
  visitor(zone,895,[-3.482,2.824,55.661],2.921,'photos')
}
