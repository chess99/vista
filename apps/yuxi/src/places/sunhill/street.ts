import type { Zone } from '../../world/zone'
import { clamp, cos, ease, mix, pi, polar, type Point, type XZ } from '../../world/math'
import { flatDeck, pavement, rim } from '../civic/kit'
import { arch } from '../../world/shopfront'
import { pedestrian, visitor } from '../../world/people'
import { cafe, flowerVan, marquee, phone, planter, streetLight } from './details'
import { cottage, milk, type House } from './fronts'

const cream='#e5d4b7'
const red='#a23438'
const timber='#835136'
const iron='#353234'

export const grade=(z:number)=>25.111-.046*clamp(z,-40.38,56.441)
export const center=(z:number)=>5.721*ease(24,49,z)+9.437*ease(-19,-39,z)
const roadY=(z:number)=>grade(z)+.021
const walkY=(z:number)=>grade(z)+.192

/** The road curves past the first pair of gables, straightens by the pond and bends toward the plaza. */
function paving(zone:Zone){
  const {b,nav}=zone
  const p=(z:number,x:number,y:number):Point=>[center(z)+x,grade(z)+y,z]
  const lane=2.344
  const stripe=(a:number,c:number,u:number,v:number,h:number,col:string,mat='flagstone')=>{
    const corners=[p(a,u,h),p(c,u,h),p(c,v,h),p(a,v,h)] as [Point,Point,Point,Point]
    b.quad(...corners,col,mat,corners.flatMap(([x,,z])=>[x/4.8,z/4.8]))
  }
  for(let j=0;j<74;j++){
    const a=-46.127+j*1.462,c=a+1.462
    stripe(a,c,-lane,lane,.021,'#a4a49c')
    stripe(a,a+.188,-lane,lane,.032,'#dfd3bd')
    for(const s of [-1,1]){
      const outside=s<0?15.41:18.609
      stripe(a,c,s*lane,s*(lane+.184),.031,'#e4d6be')
      stripe(a,c,s*(lane+.184),s*outside,.192,cream)
      for(const x of [3.374,3.548,7.441]){
        stripe(a,c,x*s,(x+.073)*s,.204,'#b48c73','plain')
      }
      const x=s*(lane+.184)
      b.quad(p(a,x,.208),p(c,x,.208),p(c,x,.022),p(a,x,.022),'#c4a67d','flagstone')
      b.beam(p(a,x,.179),p(c,x,.179),.102,.073,'#e6d4b2')
    }
  }
  nav.decks.add(4.37,8.011,26.131,54.697,(x,z)=>{
    if(z< -46.126||z>62.04)return -1e4
    const dx=x-center(z)
    if(dx< -15.41||dx>18.61)return -1e4
    return Math.abs(dx)<lane+.184?roadY(z):walkY(z)
  })
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=-36.217+i*7.843,x=center(z)+side*3.091
      const yaw=Math.atan2(center(z+.56)-center(z-.56),1.12)-pi/2
      if(i%2===1&&i!==5&&i!==9)streetLight(zone,x,walkY(z),z,yaw,i!==11)
      if(i===5&&side===1)continue
      const tint=['#e97578','#ecb444','#ee91b2','#c6729f'][i%4]
      if(i%2===0)planter(zone,x,walkY(z),z,1.839,yaw,tint)
      else{
        const u=z+1.934
        planter(zone,center(u)+side*3.092,walkY(u),u,1.292,yaw,tint)
      }
    }
  }
}

function buildings(zone:Zone){
  const {b,nav,grove:g}=zone
  const units:Omit<House,'y'>[]=[
    {x:-4.488,z:44.991,yaw:1.669,w:10.316,d:6.012,style:'half',title:'花房'},
    {x:14.327,z:39.713,yaw:-1.423,w:10.697,d:6.617,style:'red',tower:-2.174,title:'咖啡'},
    {x:-7.45,z:34.231,yaw:1.114,w:7.449,d:5.667,style:'wine'},
    {x:-8.873,z:20.861,yaw:1.317,w:14.364,d:6.425,style:'mart',title:'便利店'},
    {x:10.194,z:21.076,yaw:-pi/2,w:11.791,d:7.386,style:'twin',title:'书屋'},
    {x:-10.04,z:5.27,yaw:pi/2,w:11.35,d:6.04,style:'half'},
    {x:10.679,z:2.471,yaw:-pi/2,w:9.828,d:6.637,style:'cafe'},
    {x:-9.846,z:-10.618,yaw:pi/2,w:10.79,d:6.729,style:'wine',tower:2.274,title:'鲜花'},
    {x:10.074,z:-10.016,yaw:-pi/2,w:11.166,d:6.504,style:'compact',tower:-2.394},
    {x:-6.885,z:-24.919,yaw:1.896,w:10.647,d:6.117,style:'red',tower:-2.487},
    {x:13.419,z:-22.574,yaw:-1.659,w:8.132,d:6.616,style:'half'},
    {x:-.437,z:-38.687,yaw:1.875,w:8.368,d:6.446,style:'half'},
    {x:19.129,z:-36.752,yaw:-1.653,w:9.661,d:6.592,style:'wine',tower:2.455}
  ]
  for(const unit of units)cottage(zone,{...unit,y:walkY(unit.z)+.042})
  phone(zone,4.763,walkY(24.331),24.331,.432)
  flowerVan(zone,-5.761,walkY(6.593),6.593)
  cafe(zone,9.323,walkY(41.473),41.473,-.403,red)
  cafe(zone,5.218,walkY(15.374),15.374,.731,'#efe3b9')
  cafe(zone,-4.941,walkY(-4.731),-4.731,.156,'#852439',true)
  cafe(zone,-3.716,walkY(-19.667),-19.667,.74,'#8d9b65')
  for(const [x,z] of [[5.527,32.749],[12.232,29.46],[-6.7,12.559],[4.812,11.741],[-8.993,-18.167],
    [11.477,-17.088],[16.884,-28.943],[20.966,-43.682],[-2.442,54.09]]){
    const y=walkY(z)
    b.box(x,y-.025,z,1.432,.162,1.381,'#866653','earth')
    b.box(x,y+.063,z,1.369,.073,1.334,'#687c39','meadow')
    g.tree(x,z,5.182+.631*cos(z),'broad',{base:y,hue:'#6b853c'})
    for(const side of [-1,1]){
      b.stick([x+.583*side,y,z-.381],[x,y+1.214,z],.032,.031,'#755b41','timber',6)
    }
    nav.disk(x,z,.691)
  }
  for(const [x,z,w] of [[10.028,45.49,1.843],[-3.346,37.915,1.421],[-2.926,26.084,1.61],[-8.497,13.32,1.188],
    [5.874,19.777,1.33],[6.291,4.391,1.524],[6.632,-1.117,1.861],[-5.54,-9.473,1.712]]){
    planter(zone,x,walkY(z),z,w,.017,z>0?'#d95b61':'#ece37b')
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const z=53.631+j*1.077,x=5.719+side*3.666
    b.box(x,walkY(z)+.204,z,.996,.432,1.044,'#a98058','timber')
    g.shrub(x,z,.78,'#4c742e',j%2?'#f0ba45':undefined,walkY(z)+.417)
    nav.wall(x,z,.972,1.057)
  }
}

function plaza(zone:Zone){
  const {b,nav,grove:g}=zone
  const x0=9.731,z0=-47.063
  const y=walkY(-47.1),stage=y+.711
  b.box(x0,y-.216,-43.863,29.443,.427,21.213,cream,'flagstone')
  nav.platform(x0,-43.864,y,29.447,21.216)
  for(const r of [1.227,2.31,3.437,4.561,5.736]){
    rim(b,x0,-39.251,y+.017,r-.051,r+.047,.017,'#926e5b','slate')
  }
  const xz=(i:number,t:number):XZ=>{
    const x=(i/36-.5)*24.773
    return [x0+x,z0+.0147*x*x+1.792*(1-t)]
  }
  for(let k=1;k<=5;k++){
    const outline:XZ[]=[]
    for(let i=0;i<=36;i++)outline.push(xz(i,k/5))
    outline.push([x0+12.388,-60.77],[x0-12.388,-60.77])
    const h=mix(y,stage,k/5)
    pavement(b,outline,h,'#9d6945','timber',.356)
    flatDeck(zone,outline,h)
    for(let j=0;j<36;j++){
      const [x,z]=xz(j,k/5),[u,v]=xz(j+1,k/5)
      b.beam([x,h-.029,z],[u,h-.029,v],.056,.042,'#e0a562','timber')
    }
  }
  cottage(zone,{x:2.17,z:-52.931,y:stage,yaw:-.081,w:9.387,d:6.87,style:'red',tower:-2.375})
  cottage(zone,{x:16.38,z:-53.317,y:stage,yaw:.046,w:11.022,d:7.629,style:'twin'})
  b.at(8.869,stage,-53.327,0,()=>{
    b.box(0,4.118,0,2.11,8.236,1.974,milk,'plaster')
    windowStack(b)
  })
  nav.wall(8.869,-53.327,2.212,2.01)
  cafe(zone,1.071,stage,-48.009,.761,'#e5d3aa')
  cafe(zone,19.587,stage,-47.731,-.16,'#9e3542')
  for(const [x,z] of [[-1.377,-46.249],[3.093,-47.981],[14.677,-47.941],[21.713,-46.417]]){
    planter(zone,x,stage,z,1.375,.046,'#db724e')
  }
  b.at(4.906,stage,-47.262,0,()=>{
    b.box(0,.112,0,2.66,.219,.308,'#553b2b','timber')
    marquee(b,'SUN',-1.294,.257,0,1.002,true)
    marquee(b,'MOUNTAIN',-.816,.004,.169,.237,true)
    marquee(b,'LOHAS FAIR',1.332,.021,.091,.831,true)
  })
  for(const x of [4.991,9.131,13.381]){
    b.light(x,stage+.492,-46.676,1.167)
  }
  nav.wall(8.627,-47.231,10.332,.614)
  for(let i=0;i<7;i++){
    const a=pi*(i/6-.5)*.884
    const [x,z]=polar(x0,-46.66,8.317,a+pi*.5)
    if(Math.abs(x-x0)<2.733)continue
    g.shrub(x,z,.926,'#667f32',i%2?'#db7776':'#edce72',y+.111)
  }
}

function windowStack(b:Zone['b']){
  for(const s of [-1,1]){
    b.box(s*.909,4.107,1.021,.186,8.194,.117,iron,'timber')
    b.box(0,4.21,s*.997,1.589,7.569,.096,'#6f93a1','glass')
    for(let j=0;j<3;j++)b.box(0,2.571+j*2.411,s*1.079,1.73,.113,.067,iron,'timber')
    b.quad([0,9.711,-1.127],[0,9.711,1.127],[s*1.189,8.218,1.127],[s*1.189,8.218,-1.127],'#ac5a37','tileRoof')
    b.tri([-1.043,8.215,s*.991],[1.043,8.215,s*.991],[0,9.705,s*.991],'#c36b4b','tileRoof')
  }
  arch(b,0,7.228,1.171,.689,.716,.117,.164,iron,'timber',17)
  for(const s of [-1,1])b.box(s*.747,3.694,1.141,.104,6.972,.096,iron,'timber')
  b.box(0,7.244,1.123,1.611,.088,.123,iron,'timber')
  b.cyl(0,9.701,0,.044,.462,timber,'timber',7)
}

export function shoppingStreet(zone:Zone){
  paving(zone);buildings(zone);plaza(zone)
  const walk=(x:number,z:number)=>zone.nav.height(x,z)
  visitor(zone,692,[10.947,walk(10.947,5.227),5.227],pi,'host',false)
  visitor(zone,571,[7.966,walk(7.966,39.066),39.066],1.532,'photos')
  visitor(zone,271,[-1.874,walk(-1.874,23.827),23.827],-1.316,'shopper')
  visitor(zone,818,[4.927,walk(4.927,-6.743),-6.743],-1.883,'chat')
  visitor(zone,313,[5.651,walk(5.651,-7.347),-7.347],-.921,'chat')
  visitor(zone,844,[19.222,walk(19.222,-43.389),-43.389],-2.551,'photos')
  pedestrian(zone,931,[[.632,35.823],[-.88,29.663],[-.79,12.781],[-.51,4.163],[.35,2.161],[1.081,7.241],
    [1.28,20.50],[1.49,30.616]],.371,1.087)
  pedestrian(zone,452,[[-.49,-5.094],[-1.366,-14.369],[.392,-22.017],[8.211,-35.741],[9.093,-34.842],[2.092,-24.274],
    [.74,-11.226],[.689,-5.764]],.114,.973)
}
