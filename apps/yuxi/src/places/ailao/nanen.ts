import { Vector3 } from 'three'
import { blend, clamp, cos, ease, hills, mix, noise, pi, Random, shade, sin, type Point } from '../../world/math'
import { groveBelt } from '../../world/outdoors'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { alignment, boulder, uplandSurfaces } from './stone'
import { Runoff } from './runoff'
import { Whitewater } from './whitewater'
import { highwayY, nanenRoad, roadPoint, roadSection, sidewalkY, verge } from './nanenRoad'
import { fern, forestTree, sprig } from './wood'
import { veil } from '../../render/effects'
import { ledge, type Walk } from './bank'

export const highFalls:Destination={
  id:'nanen',name:'南恩瀑布',district:'新平县',area:'哀牢山公路沿线',theme:'山野',
  coord:[101.52462,24.04034],bearing:187,elevation:1460,mist:1.087,canopy:.108,
  summary:'山路沿着深谷拐了个弯，白色桥栏背后就是南恩瀑布。水从山坳里涌出，在大片深色斜岩上分成数道，过了桥，又顺着乱石滩往下走。',
  taste:['黄牛干巴','黄牛干巴切成薄片，和干辣椒一起炒，出锅前再撒一点花椒。'],
  spots:[
    {title:'山路观瀑',pos:verge(56.247,4.676),look:[-2.033,21.224,-22.708],portrait:[2.324,22.118,-24.46],note:'山路向前拐弯，上游的白练从两山之间露出来。雨季水量充沛时，半山腰就能看见水雾。'},
    {title:'南恩石碑',pos:verge(39.784,5.042),look:[30.239,7.731,24.433],portrait:[33.491,7.029,26.058],note:'石碑的上端向溪谷一侧伸出，四个朱红色大字竖排而下。沿着弧形路边走，碑后的瀑布会逐渐完整地显现。'},
    {title:'白石桥',pos:verge(1.128,5.217),look:[-1.783,26.468,-41.728],portrait:[-.614,25.391,-35.642],note:'上层的水从窄口跌落，经过中段凸起的岩石，散成宽宽一面扇形。下层水流在大石间重新汇拢。'},
    {title:'桥下激流',pos:verge(-3.857,6.218),look:[-.319,3.068,-8.714],portrait:[.163,2.818,-7.871],note:'临近桥洞，溪水击在深褐的石头上。白沫顺水而下，转眼就到了路桥的另一侧。'},
    {title:'斜岩分水',pos:[11.334,-14.297],look:[-1.657,25.111,-28.947],portrait:[-.629,32.046,-32.791],note:'从山腰台地斜向看，几股水流绕过同一面岩壁，岩脊间的沟槽决定了它们下一次分开的位置。'}
  ]
}

const altitude=alignment([[-28,76],[-22,64],[-16.56,49],[-10.36,36],[-9.13,32],[-6.88,28.27],[-5.43,24.44],[-.449,17.649],[-.148,10.521],[.167,4.127],[1.349,-2.517],[2.972,-5.73],[5.793,-8.978],[8.992,-11.46],[10.107,-13.69],[12.443,-16.244],[13.24,-18.718],[15.112,-21.178],[19.807,-23.577],[28.746,-28.789],[32.707,-31.887],[34.465,-36.164],[37.977,-38.256],[45.864,-41.682],[52.488,-46.124],[54.443,-48.38],[54.931,-51.07],[57.148,-54.352],[65.182,-60.397],[69.863,-64.256],[71.42,-68.014],[84.21,-75.328],[88.291,-82.65],[91.611,-95.32]])
const axis=alignment([[-9.322,78],[-8.98,58],[-6.771,32],[-1.282,15],[.158,6],[.716,-4.15],[.052,-13.178],[1.227,-21.122],[2.293,-26.47],[-.116,-31.82],[-2.068,-41.883],[-3.341,-48.73],[-4.285,-54.428],[-5.229,-58.34],[-2.677,-63.14],[-3.466,-72.815],[-1.717,-85.1]])
const broad=alignment([[4.33,76],[4.268,51.61],[4.056,32],[4.568,17],[4.773,3.68],[5.383,-3.867],[7.12,-10.3],[7.266,-17.81],[11.733,-21.036],[14.447,-25.91],[13.816,-29.461],[10.362,-34.37],[9.539,-40.634],[7.319,-46.677],[4.016,-51.26],[2.231,-56.77],[2.647,-62.21],[1.756,-71.751],[3.019,-79.367]])
const bump=(v:number)=>Math.exp(-v*v)
function stoneBed(x:number,z:number){
  const u=x-axis(z)
  const mid=ease(-14.78,-20.21,z)*ease(-55.38,-49.01,z)
  const wave=noise(.274*x,.389*z)*.567+.262*noise(.647*x,.659*z)+.183*noise(.956*x,.788*z)
  const convex=1.94*bump((u+.631)/4.932)*bump((z+27.55)/5.47)+1.281*bump((u-3.235)/5.077)*bump((z+37.461)/3.612)
    +1.486*bump((u+.27)/2.045)*bump((z+35.814)/2.115)-.761*bump((u+6.528)/1.811)*bump((z+29.834)/2.837)
  const creases=.207*sin(1.442*u-z*.155+.537*sin(.346*z))+.138*cos(2.483*u+.063*z)+.414*noise(u*.612,z*.343)
  const shoulder=-1.249*Math.min(1,(u/broad(z))**2)
  return altitude(z)+(convex+creases+shoulder)*mid+wave*(.944-.189*mid)
}
function hill(x:number,z:number){
  const terrace=stoneBed(x,z),w=broad(z),u=x-axis(z),d=Math.abs(u)
  const f=hills(x*.071,z*.063)
  const shoulder=ease(w*.944,w+6.013,d)
  const flank=ease(w+3.04,w+24.7,d)
  const lower=ease(-11,27,z)
  const steep=10.063+flank*(u<0?21.718:15.683)+Math.min(46,d*.797)
  let y=terrace+shoulder*(7.11+f*5.09)+flank*(steep+f*8.351)
  y+=ease(61.172,118,d)*(f*12.7+13.31)
  if(z< -47&&d<14)return y
  const [s,p]=roadSection(x,z)
  const cut=ease(-11.253,-6.87,p)*ease(24.62,9.376,p)
  const ground=highwayY-.392-.17*f
  const bridge=ease(6.673,11.407,Math.abs(s))
  const onRoad=mix(terrace-.19,ground,bridge)
  y=mix(y,onRoad,cut)
  if(p< -5.847&&d>6.067){
    const drop=altitude(z)+.217*clamp(d-4,0,40)+f*2.741
    y=mix(y,mix(onRoad,drop,ease(-6.658,-23.11,p)),lower)
    y=Math.min(y,ground+.192+.114*Math.abs(p))
  }
  if(p>5.117&&Math.abs(s)>9.96){
    const roadLevel=ground+.071
    const edge=Math.max(0,p-10.928)
    const steepness=1.188+.31*f
    y=Math.min(y,roadLevel+edge*steepness+ease(9,27,edge)*.272*edge)
  }
  if(z<10.34&&z> -22.198&&x>6.511&&x<27.633){
    const height=5.224+clamp((6.418-z)*.307,-.133,5.98)
    const trail=mix(13.337,19.074,ease(-9.731,4.681,z))
    const buffer=ease(7.614,3.673,Math.abs(x-trail))*ease(-22.198,-16.531,z)
    y=mix(y,Math.min(y,height-.492),buffer)
  }
  return y
}

/** The exposed face is a single continuous inclined surface. Runoff and bedrock
 * use the same height samples, including the convex lower fan and small grooves. */
function rockFace(zone:Zone){
  const {b}=zone
  const batch=b.batch('斜岩水膜')
  const base=batch.count,nx=zone.low?49:91,nz=zone.low?304:569
  const sample=(x:number,z:number)=>stoneBed(x,z)+.287
  const normal=new Vector3()
  const dark=blend('#5a5247','#343337',.383)
  for(let j=0;j<=nz;j++){
    const z=mix(-83.32,72.813,j/nz),span=broad(z)*1.046
    for(let i=0;i<=nx;i++){
      const k=2*i/nx-1,x=axis(z)+k*span
      const lift=sample(x,z)-2.026*ease(.945,1,k*k)
      const q=b.point(x,lift,z)
      normal.set(sample(x-.216,z)-sample(x+.216,z),.432,sample(x,z-.216)-sample(x,z+.216)).normalize()
      const vein=noise(.113*x,.091*z)+.537*noise(.313*x,.49*z)
      batch.put(q,normal,dark,i*.07,j*.07,.74+vein*.284+.29*Math.abs(k))
      if(i&&j)batch.grid(base+(j-1)*(nx+1)+i-1,nx+1,true)
    }
  }
}

/** Offset each flake along the local dip of the bed. Its rear is buried in the
 * inclined face and its lower lip can project into the flow. */
function flake(zone:Zone,x:number,z:number,w:number,h:number,d:number,s:number,tilt:number,i:number){
  const b=zone.b,row=b.batch('blackCliff'),first=row.count*3
  const origin=stoneBed(x,z)
  const dx=(stoneBed(x+.511,z)-stoneBed(x-.511,z))/1.022
  const dz=(stoneBed(x,z+.511)-stoneBed(x,z-.511))/1.022
  boulder(b,x,origin+s,z,w,h,d,'#5c5044','blackCliff',tilt,i,2)
  for(let k=first;k<row.points.length;k+=3){
    const u=row.points[k],v=row.points[k+2]
    row.points[k+1]+=.78*(stoneBed(u,v)-origin)
    const a=row.normals[k]-.78*dx*row.normals[k+1],c=row.normals[k+2]-.78*dz*row.normals[k+1]
    const l=Math.hypot(a,c,row.normals[k+1])||1
    row.normals[k]=a/l;row.normals[k+1]/=l;row.normals[k+2]=c/l
  }
}

function cascade(zone:Zone){
  const {b}=zone,water=new Whitewater(zone),runoff=new Runoff(zone)
  const r=new Random(789259)
  const groove=(controls:[number,number,number][],strength:number,head:number,closeup=false)=>{
    const knots:[number,number,number,number][]=[]
    for(let j=1;j<controls.length;j++){
      const [x0,z0,w0]=controls[j-1],[x1,z1,w1]=controls[j]
      const count=Math.ceil(Math.hypot(x1-x0,z1-z0)/(closeup?.49:.727))
      for(let i=j===1?0:1;i<=count;i++){
        const t=i/count
        const x=mix(x0,x1,t)+sin(t*pi)*.112*noise(x0,i*.11)
        const z=mix(z0,z1,t)
        const y=stoneBed(x,z)+.19+Math.min(.17,.13*w0)
        knots.push([x,y,z,mix(w0,w1,t)])
      }
    }
    runoff.add(knots,strength)
    const middle=knots[0][2]>-39&&knots[0][2]<-25
    if(!middle){
      const thin=knots[0][2]< -48?.284:.427
      water.falls(knots,{density:strength*thin,head,spread:closeup?.157:.119,spray:0})
    }
    const [x,y,z,w]=knots.at(-1)!
    if(w>.936){
      water.plume([x,y,z],w*.669,2.276,zone.low?15:38)
      if(z> -18)water.pool(x,y+.061,z,w*.871,.551,.642)
    }
  }
  for(let j=0;j<5;j++){
    const f=(j-2)*.49
    groove([[-1.87+f*.721,-81.616,1.111],[-2.477+f,-77.424,1.024],[-3.93+f*1.21,-71.97,.911],[-3.054+f,-68.09,1.031],
      [-2.82+f*1.449,-64.233,1.341],[-4.891+f*1.237,-59.561,1.703],[-5.16+f,-57.056,1.053],[-4.118+f*1.272,-54.351,1.466],
      [-3.847+f,-51.347,1.823],[-3.264+f*2.473,-49.246,2.568]],r.range(1,1.426),2.34)
  }
  for(let j=0;j<13;j++){
    const f=j/6-1
    const wide=j===2||j===9?.617:r.range(.781,2.096)
    const k=f*7.88
    groove([[-3.841+f*2.291,-51.431,1.056],[-3.474+f*3.879,-49.352,wide],
      [-3.063+f*5.317,-47.647,wide*1.47],[-2.736+k*.921,-43.724,wide],[-2.413+k*1.07,-39.193,wide*1.245],
      [-1.576+k*1.129,-36.864,wide*1.139],[-1.321+k*1.171,-35.536,wide*.834]],j===2||j===9?.486:j>10?.766:r.range(.857,1.121),3.92)
  }
  groove([[-3.726,-52.9,1.641],[-3.478,-48.871,2.977],[-3.643,-43.121,3.11],[-1.671,-37.322,2.657],[-3.204,-33.18,1.661],[-5.459,-28.043,.981]],1.231,4.328)
  groove([[-5.51,-45.172,.878],[-7.481,-40.464,2.261],[-8.493,-37.961,1.158],[-8.077,-35.12,.517],[-9.513,-31.9,.765],[-10.18,-26.95,.541]],1.347,4.071)
  groove([[-.31,-39.773,.917],[2.46,-36.66,2.199],[5.926,-33.292,1.442],[9.071,-30.818,1.147],[11.744,-27.34,.961]],1.361,2.369)
  // The terrace under the forehead splits into unequal rivulets. A ledge
  // pulls the eastern stream diagonally across the exposed rock.
  const runs=[
    [-8.81,-10.136,-10.07,-9.11,-5.47,1.565],[-7.461,-8.631,-7.941,-6.123,-3.961,.628],
    [-6.121,-5.219,-6.991,-4.947,-3.263,1.034],[-5.451,-3.469,-4.763,-2.269,-2.198,.569],
    [-3.121,-1.942,-2.721,-2.096,-.963,.388],[-1.921,-2.142,-1.97,-1.043,-.624,.269],
    [-.912,-.941,1.331,2.492,1.644,.25],[.372,.132,2.547,3.627,2.318,.736],
    [1.319,3.218,6.091,7.67,4.759,.297],
    [3.448,6.34,9.67,10.267,6.651,.416],
    [5.731,9.211,12.887,11.755,7.441,1.147],[6.947,10.662,13.274,12.211,8.409,.371]
  ]
  for(const [i,[a,d,c,e,x,w]] of runs.entries()){
    groove([[a,-37.66,w*1.866],[mix(a,d,.42),-35.424,w*1.773],[d,-31.873,w*.88],
      [mix(d,c,.43)+.591*sin(i*2.157),-29.753,w*1.01],[c,-26.25,w*.89],[e,-22.911,w*1.153],[x,-19.912,w*1.276],[x*.629,-17.449,w*1.261]],r.range(.791,1.152),3.497)
    if(i===1||i===3||i===8){
      groove([[d,-33.451,.41],[c+.713,-27.849,.259],[e+.662,-22.01,.377],[x,-18.72,.513]],.892,4.46)
    }
  }
  for(let j=0;j<13;j++){
    const x0=r.range(-6.739,5.548)
    const width=r.range(.226,.547),z=r.range(-35.763,-32.447)
    const drift=r.range(-2.474,4.351)
    groove([[x0,z,width],[x0+drift*.711,z+4.128,width*1.137],[x0+drift,z+8.282,width*.73],[x0+drift+.778,z+11.38,width*.44]],r.range(.61,1.247),3.91)
  }
  // A dark shoulder breaks the principal plunge. A smaller elevated seam
  // separates the two diagonal rivulets just to its right.
  for(const [i,[x,z,w,h,d,t]] of [[-4.28,-36.859,1.714,.912,1.082,.29],[1.342,-32.378,2.87,1.281,1.194,-.221],
    [5.621,-30.934,1.472,.89,1.229,-.333],[-2.761,-28.813,1.028,1.149,.939,.256],
    [-7.163,-33.649,1.039,1.207,1.583,.084],[8.02,-27.963,.814,.972,.813,.461]].entries()){
    flake(zone,x,z,w,h*.854,d,-.216,t,33+i)
  }
  for(let j=0;j<31;j++){
    const z=r.range(-39.447,-18.144),x=axis(z)+r.range(-.79,.838)*broad(z)
    const width=r.range(.551,1.91)
    const offset=r.range(-.518,-.203)
    flake(zone,x,z,width,width*r.range(.314,.467),.673*width,offset,-.13,j)
  }
  // Water spreads again lower down as it strikes a series of large boulders.
  for(let j=0;j<7;j++){
    const f=(j-3)/3
    const s=f>0?1:-1,w=r.range(.747,1.529)
    groove([[f*5.51,-19.86,w],[f*3.77,-16.859,w*1.196],[f*3.71+s*.584,-15.63,w],
      [f*3.411+s*.61,-12.123,w*.951],[s*1.281+f*3.421,-9.164,w*1.176],[f*3.541,-6.173,w*1.497],
      [.292+f*3.161,-2.943,w],[.518+f*3.944,.676,w*1.027],[.516+f*3.817,4.526,w*1.16],[.632+f*2.694,9.739,w]],r.range(.932,1.38),2.796,true)
  }
  // Dark, narrow tributaries drape over the angular boulders in front.
  for(let j=0;j<94;j++){
    const z=r.range(-17.943,3.521),x=axis(z)+r.range(-5.671,5.473)
    const s=r.range(.314,1.617),h=s*r.range(.633,1.121)
    const y=stoneBed(x,z)-.39
    if(Math.abs(x)<.911&&j%4!==1)continue
    boulder(b,x,y,z,s,h,s*r.range(.79,1.16),r.pick(['#675844','#645a51','#584c43','#5b5148']),'blackCliff',r.range(-.223,.191),j,1)
    if(s>.917&&Math.abs(x)<4.891){
      const t=r.pick([-1,1])
      const x1=x+t*s*.719,z1=z+s*.861
      const bottom=stoneBed(x1,z1)+.221
      if(bottom>y+h-.113)continue
      water.falls([[x1-.26*t,y+h-.074,z-.176,s*.482],[x1,y+h-.316,z+.27,s*.563],
        [x1+.249*t,mix(y+h,bottom,.363),z+.734*s,s*.729],[x1+.368*t,bottom,z1+.146,s*.882]],{density:1.226,head:2.421,spread:.093,spray:.559})
    }
  }
  // Below the white bridge the run-out curves left and breaks round a central island.
  for(let j=0;j<8;j++){
    const f=(j-3.5)/3.5
    const v=r.range(1.212,1.933)
    groove([[f*3.54,8.321,v],[f*3.794-.517,16.13,v*1.263],
      [f*4.031-2.132,19.224,v*1.622],[f*3.637-3.263,22.282,v*1.124],
      [f*3.146-3.987,26.721,v],[Math.sign(f)*2.411-5.31+f*1.511,31.916,v],[f*3.679-7.691,43.467,v],
      [f*2.541-8.341,55.218,v],[f*2.312-8.764,67.669,v]],1.246,2.771)
  }
  for(let i=0;i<129;i++){
    const z=r.range(17.93,73.343),x=axis(z)+r.range(-5.283,5.331),w=r.range(.451,1.996)
    boulder(b,x,stoneBed(x,z)-.231,z,w,w*.877,w*.871,'#746251','blackCliff',.23*sin(i),i)
  }
  runoff.mount()
  water.finish()
  veil(zone,[-3.41,54.36,-47.176],[19.14,18.091],.263,'#d2e8e9',.553,true)
  veil(zone,[-2.43,35.61,-32.331],[19.26,12.469],-.439,'#eff3ee',.439,true)
  veil(zone,[.751,9.843,-9.271],[16.624,10.677],.495,'#dfebec',.369,true)
}

function gorgePlants(zone:Zone){
  const {b,grove}=zone,r=new Random(117399)
  const canopy=['#3e6337','#365c34','#62833a','#426930','#2a5937','#456e3e','#477334']
  for(let j=0;j<1957;j++){
    const z=r.range(-96,23.463),s=j%2?-1:1,x=axis(z)+s*(broad(z)+r.range(.657,42.161))
    const y=hill(x,z),off=roadSection(x,z)[1]
    if(off> -18.1&&off<14.562||z> -21&&z<4&&Math.abs(x)<9.43||x>8.31&&x<24.478&&z> -19.521&&z<9.37)continue
    const w=r.range(1.579,5.234),tone=r.pick(canopy)
    if(j%5===1){
      boulder(b,x,y-w*.541,z,w,w*1.094,w*.887,r.pick(['#67735b','#817565','#524f49']),'greenStone',r.range(-.179,.114),j,0)
    }
    if(j%9===0)forestTree(zone,x,z,r.range(6.038,12.411),{far:true})
    grove.shrub(x,z,w,tone,undefined,y-w*.256)
    if(j%3===0)grove.tuft(x,z,w*.668,'#7f9c41','fern',y+1.14)
  }
  for(let j=0;j<639;j++){
    const z=r.range(-82.513,67.631),s=j%2?-1:1,x=axis(z)+s*(broad(z)+r.range(.24,5.372))
    if(x>6.636&&x<22.561&&z> -23.4&&z<10.17||z> -13.143&&z<4&&Math.abs(x)<8.71)continue
    const y=hill(x,z),off=roadSection(x,z)[1]
    if(off> -10&&off<10.943)continue
    const w=r.range(.746,2.416)
    if(j%5===1)boulder(b,x,y-w*.371,z,w,w*.912,w*.91,'#594e3a','greenStone',.087,j,1)
    grove.shrub(x,z,w,r.pick(canopy),undefined,y-.27)
    if(z> -32.4&&j%4===1)fern(zone,x,y+.093,z,w,6)
  }
  for(let j=0;j<124;j++){
    const s=r.range(-72.148,105.732),d=r.range(12,19),p=roadPoint(s,d)
    const [x,,z]=p,y=hill(x,z)
    if(Math.abs(s)<12||s<25&&s>9)continue
    const h=r.range(4.542,10.386)
    if(j%3===0)forestTree(zone,x,z,h,{far:true,slope:.116})
    else grove.tree(x,z,h*.726,j%4===1?'bamboo':'broad',{base:y,far:true,block:false,hue:r.pick(canopy)})
    sprig(zone,x,y+.696,z,s*.721,1.356,r.pick(canopy))
  }
  // The slopes are nearly continuous evergreen scrub, reaching up to the edge
  // of the black outcrop. Low bamboo clumps mark the foot of the ravine.
  for(let i=0;i<(zone.low?1498:2248);i++){
    const v=i%2?1:-1,z=r.range(-88,5.862),x=axis(z)+v*(broad(z)*r.range(.95,1.132)+r.range(.06,23.582))
    const w=r.range(1.3,4.38)
    if(roadSection(x,z)[1]<11.116||x>6.311&&x<21.573&&z> -24.2||Math.abs(x)<8.91&&z> -11)continue
    const y=hill(x,z)
    grove.shrub(x,z,w,r.pick(canopy),undefined,y-.04)
    if(i%5===0)grove.shrub(x,z,w*.611,r.pick(canopy),undefined,y+w*.55)
  }
  for(const [x,z] of [[8.97,-10.301],[-10.963,-14.19],[-15.133,-6.748],[16.854,-23.493],[20.43,-10.343],[24.311,1.193],[29.03,7.471]]){
    const y=hill(x,z)
    for(let k=0;k<7;k++)grove.tree(x+cos(k*2.399)*1.247,z+sin(k*2.399)*1.061,r.range(4.641,9.621),'bamboo',{base:y-.186,block:false,far:k>2})
    for(let k=0;k<8;k++){
      const u=x+cos(k*2.44)*1.553,v=z+sin(k*2.44)*1.878
      grove.shrub(u,v,r.range(1.115,2.541),r.pick(canopy),undefined,hill(u,v)-.117)
    }
  }
  for(let j=0;j<359;j++){
    const z=r.range(-19.58,-1.154),x=r.range(7.26,22.91)
    const at=stair.slice(1).some(([xx,,zz],idx)=>{
      const [u,,v]=stair[idx],dx=xx-u,dz=zz-v
      const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
      return Math.hypot(x-u-dx*t,z-v-dz*t)<1.646
    })
    if(at||Math.abs(x-13.166)<4.28&&Math.abs(z+13.263)<3.197)continue
    const y=hill(x,z)
    if(y>8.69&&z< -11.014&&x<12.631)continue
    if(j%2)grove.shrub(x,z,r.range(.487,1.391),r.pick(canopy),undefined,y)
    else fern(zone,x,y,z,r.range(.421,1.033),5)
  }
  for(let i=0;i<452;i++){
    const s=r.range(-64,81),offset=r.range(12.276,32.981)
    if(s> -12.71&&s<21.391)continue
    const [x,z]=verge(s,offset)
    const y=hill(x,z)
    if(Math.abs(x-axis(z))<broad(z)+1.578)continue
    const size=r.range(1.531,3.941)
    if(i%6===1)forestTree(zone,x,z,r.range(4.561,9.957),{far:true,slope:.141})
    if(i%7===5)boulder(b,x,y-size*.485,z,size*.739,size*.762,size*.999,'#746f58','greenStone',r.range(-.193,.251),i,0)
    grove.shrub(x,z,size,r.pick(canopy),undefined,y-size*.116)
    if(i%4===0&&offset<17)fern(zone,x,y-.027,z,r.range(.814,1.695),5)
  }
  for(let j=0;j<167;j++){
    const s=r.range(-65.332,94.774)
    if(Math.abs(s)<8)continue
    const [x,z]=verge(s,r.range(-12.571,-8.149))
    const y=hill(x,z)
    grove.shrub(x,z,r.range(1.137,2.846),r.pick(canopy),undefined,y-.04)
    if(j%4===1)grove.tree(x,z,r.range(3.656,7.971),'broad',{base:y,far:true,block:false,hue:r.pick(canopy)})
  }
  groveBelt(zone,280,71,141,'rainforest',(x,z)=>Math.abs(roadSection(x,z)[1])<10.3||Math.abs(x-axis(z))<9)
}

const stair:Walk[]=[
  [...asWalk(16.01,5.99),1.744,'open'],[19.171,5.317,5.493,1.789,'both'],
  [19.017,6.613,.668,1.746,'both'],[16.849,8.134,-3.463,1.739,'both'],
  [13.381,9.876,-7.614,1.764,'both'],[13.278,11.664,-11.519,1.826,'open']
]
function asWalk(s:number,w:number):Point{return roadPoint(s,w,sidewalkY+.063)}

function overlook(zone:Zone){
  const {b,nav}=zone
  ledge(zone,stair)
  b.box(13.158,11.492,-13.683,5.742,.344,4.327,'#b9aa90','flagstone')
  nav.platform(13.158,-13.683,11.671,5.742,4.327)
  for(const [x,z] of [[10.586,-15.578],[15.746,-15.578],[10.586,-11.721],[15.746,-11.721]]){
    b.box(x,6.03,z,.429,10.92,.426,'#716855','oxide')
  }
  for(const [a,c] of [
    [[10.361,-11.621],[10.361,-15.756]],[[10.361,-15.756],[15.973,-15.756]],[[15.973,-15.756],[15.973,-11.621]]
  ]){
    for(const y of [12.021,12.592])b.beam([a[0],y,a[1]],[c[0],y,c[1]],.057,.069,'#534032','timber')
    for(let j=0;j<=5;j++)b.box(mix(a[0],c[0],j/5),12.19,mix(a[1],c[1],j/5),.074,1.117,.081,'#675644','timber')
  }
}

export function nanen(zone:Zone){
  const {nav}=zone
  uplandSurfaces(zone)
  zone.land(hill,(x,z,y,s)=>{
    const d=Math.abs(x-axis(z)),f=noise(x*.14,z*.23)
    const grass=ease(broad(z)*.931,broad(z)+2.682,d)*(.914-.156*s)
    const stone=blend('#49413b','#797065',.437+f*.317)
    return [blend(stone,shade('#507739',.909+.519*f+.204*y/93),grass),grass,.084,1-grass]
  })
  nav.within=(x,z)=>{
    const [s,d]=roadSection(x,z)
    if(s> -26.1&&s<59.9&&d>4.264&&d<6.583)return true
    if(Math.abs(x-13.158)<2.426&&Math.abs(z+13.683)<1.803)return true
    return stair.some(([u,,v],i)=>{
      if(!i)return false
      const a=stair[i-1],dx=u-a[0],dz=v-a[2]
      const t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz))
      return Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz)<.748
    })
  }
  nanenRoad(zone)
  rockFace(zone)
  cascade(zone)
  gorgePlants(zone)
  overlook(zone)
  zone.framing.set(3,(x)=>[.26,Math.max(2.991,10.433+x*1.416),-11.381])
  zone.via.set(4,[verge(2),verge(10),verge(16),[19.19,5.41],[19.017,.668],[16.881,-3.499],[13.381,-7.614],[13.278,-11.519]])
  zone.via.set(0,[[13.278,-11.519],[13.381,-7.614],[16.861,-3.428],[19.017,.668],[19.174,5.417],verge(16),verge(28),verge(38)])
}
