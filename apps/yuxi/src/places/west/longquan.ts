import { blend, cos, ease, hills, mix, noise, pi, shade, sin, type Point, type XZ } from '../../world/math'
import { pedestrian, visitor } from '../../world/people'
import { pier } from '../../world/architecture'
import { pathStone, sailFlock } from '../../world/outdoors'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { deck, signs, stonework } from '../heritage/technique'
import { corner, dam, dragonTower, gallery, height, landscape, line, waterside } from './corridor'

export const corridor:Destination={
  id:'longquan',name:'龙泉公园',district:'易门县',area:'十里长廊',theme:'山野',assets:['waterside'],
  coord:[102.137,24.675],bearing:93,elevation:1606,
  summary:'易门的十里长廊从水榭亭一路延伸。临龙泉水库这一段，红柱贴着弯弯的北岸，橙色瓦顶到了坝上，又拉成一条长长的直线。',
  taste:['易门山珍','野生菌上市的时节，牛肝菌、青头菌、鸡枞分筐摆在摊上。易门的菌宴里，一锅鲜汤常常是主角。'],
  spots:[
    {title:'龙泉水库',pos:[line(30.42)+2.847,29.438],look:[8.379,2.283,-20.655],portrait:[-2.191,3.252,-23.713],note:'沿栏边向东看，橙色的廊顶顺着岸线拐上大坝。脚下还有一条小径，贴着绿篱，从树荫里绕到水面。'},
    {title:'彩绘长廊',pos:[line(-3.746),-3.746],look:[line(-18.838),6.323,-18.838],note:'廊下两边是连续的长石凳。横梁上画了山水、花鸟，换一跨，头顶的小景也跟着变。'},
    {title:'坝上龙亭',pos:[9.832,-55.728],look:[24.675,6.851,-49.723],portrait:[23.616,7.659,-50.079],note:'坝顶这一段，朱柱排得笔直。停在重檐亭旁边，能看见翘起的檐角和长廊平缓的瓦脊是怎样接在一起的。'},
    {title:'水榭倒影',pos:[18.141,42.395],look:[17.451,2.529,65.578],portraitPos:[14.947,38.077],portrait:[8.032,3.136,65.484],note:'长廊西端，水榭的几座小山花沿岸排开。等风缓下来，红柱的倒影会一直垂到深绿色的水里。'}
  ]
}
const lower=.682
const waterEdge=(z:number)=>10.214+.871*sin(z*.161)+.592*sin(z*.078)
const path=(z:number)=>line(z)+6.672+.792*sin(z*.121)
const northEnd=58.913

function banks(zone:Zone){
  const {b,nav}=zone
  // 在同一条折线上生成高廊、混凝土路、驳岸与绿篱，留出转角和两道下水边的石阶。
  const road=height-.215
  const shift=(z:number,d:number,dy=0):Point=>[line(z)+d,road+dy,z]
  for(let i=0;i<111;i++){
    const z=-52.162+i
    const patch=(a:number,c:number,d:number,paint:string,mat:string)=>{
      b.quad(shift(z,a,d),shift(z,c,d),shift(z+1,c,d),shift(z+1,a,d),paint,mat,[0,i/4,(c-a)/4,i/4,(c-a)/4,(i+1)/4,0,(i+1)/4])
      nav.path([line(z)+(a+c)*.5,z],[line(z+1)+(a+c)*.5,z+1],c-a+.04,road+d)
    }
    patch(-7.017,-1.432,0,'#afa99c','plaster')
    patch(-8.776,-7.013,.112,'#ba9e81','terracotta')
    b.beam(shift(z,-7.021,.083),shift(z+1,-7.021,.083),.153,.141,'#cbb499','xiuStone')
    b.beam(shift(z,1.432,-.491),shift(z+1,1.432,-.491),.224,1.116,'#b49877','flagstone')
    if(z>dam+3){
      const p=shift(z,-9.063,.4)
      b.box(p[0],p[1],z,.857,.697,1.354,shade('#76873b',.948+.082*sin(z*.651)),'meadow')
      zone.grove.shrub(p[0],z,.671,'#719339',undefined,p[1]+.103)
    }
  }
  const damX=(corner+80)*.5
  deck(zone,damX,dam-4.287,80-corner,5.704,road,.522,'#b6b0a4','plaster')
  deck(zone,damX,dam-7.79,80-corner,1.452,road+.102,.62,'#ba9a77','terracotta')
  b.box(damX,road+.082,dam-7.121,80-corner,.126,.12,'#c9b398','xiuStone')
  for(let j=0;j<89;j++){
    const x=corner+j+1
    b.box(x,road+.427,dam-8.797,1.12,.726,1.319,'#718e3f','meadow')
    zone.grove.shrub(x,dam-8.743,.711,'#759639',undefined,road+.427)
  }
  const apron=(x:number,v:number):Point=>[x,3.17-3.42*v,dam+1.21+6.72*v]
  for(let i=0;i<17;i++){
    const x=corner+i*5.362,q=x+5.367
    b.quad(apron(x,0),apron(q,0),apron(q,1),apron(x,1),'#a39a84','flagstone')
    for(const t of [.096,.89])b.beam(apron(x,t),apron(q,t),.173,.105,'#dfc4a1','xiuStone')
  }
  b.box(31.807,2.757,dam+1.211,92.115,.858,.583,'#a38d75','flagstone')
  const walk:XZ[]=[]
  for(let i=0;i<65;i++)walk.push([path(-39.268+i*1.44),-39.268+i*1.44])
  pathStone(zone,walk,1.957,'#ae8565','terracotta')
  for(let j=1;j<walk.length;j++)nav.path(walk[j-1],walk[j],2.026,lower+.025)
}

function lakesideStairs(zone:Zone,z:number){
  const {b,nav}=zone
  const topX=line(z)+1.367,n=16,d=.316,r=(height-lower)/n
  for(let i=0;i<n;i++){
    const x=topX+d*(i+.5),y=height-(i+1)*r
    b.box(x,y-.281,z,d+.004,.562,2.289,shade('#d1bd97',i%2?.939:1),'xiuStone')
    b.box(x+d*.5,y-.027,z,.028,.054,2.29,'#dac9ac','xiuStone')
    nav.platform(x,z,y,d+.007,2.291)
  }
  for(const s of signs){
    const q=z+s*1.15
    b.beam([topX,height+.085,q],[topX+n*d,lower+.097,q],.188,.207,'#c8b59d','xiuStone')
    nav.wall(topX+n*d*.5,q,n*d,.17)
  }
}

function walkways(zone:Zone){
  const {b,nav}=zone
  const west=northEnd,finish=dam+3.073,count=34
  const p=(i:number):XZ=>{
    const z=mix(west,finish,i/count)
    return [line(z),z]
  }
  for(let i=0;i<count;i++){
    const a=p(i),c=p(i+1)
    gallery(zone,a,c,i,{open:[2,8,9,12,17,28,30].includes(i),end:i===count-1})
    if(i===12||i===30)lakesideStairs(zone,(a[1]+c[1])*.5)
  }
  const x=line(30.42)+2.157
  deck(zone,x,30.42,2.992,4.974,height,.773,'#ceb799')
  for(const s of signs){
    b.box(x+1.061,1.482,30.42+s*1.786,.353,3.171,.354,'#98856e','flagstone')
    b.box(x+.343,height+.294,30.42+s*2.296,2.138,.127,.153,stoneColor,'xiuStone')
    nav.wall(x+.343,30.42+s*2.296,2.132,.22)
  }
  b.box(x+1.372,height+.351,30.42,.121,.105,4.583,stoneColor,'xiuStone')
  for(let i=-2;i<=2;i++)b.box(x+1.372,height+.163,30.42+i*1.075,.101,.391,.111,stoneColor,'xiuStone')
  nav.wall(x+1.371,30.42,.149,4.633)
  dragonTower(zone,corner,dam)
  const east=25.844
  const run=(x:number,q:number,start:number)=>{
    const n=Math.round((q-x)/3.117)
    for(let i=0;i<n;i++)gallery(zone,[mix(x,q,i/n),dam],[mix(x,q,(i+1)/n),dam],start+i,{end:i===n-1,open:i===1||i===n-2,far:x>east&&i>5})
  }
  run(corner+3.207,east-3.209,38)
  dragonTower(zone,east,dam)
  run(east+3.209,79.016,54)
  waterside(zone,17.284,65.779)
  pier(zone,[[path(38.141),.794,38.141],[6.522,.794,38.644],[15.081,.794,38.022],[18.143,.794,42.035],[18.16,.794,45.463]],2.027)
  b.box(18.162,1.217,45.457,2.06,.091,.079,'#784f37','timber')
  nav.wall(18.162,45.457,2.044,.074)
}

const stoneColor='#d6c4a8'
function woodland(zone:Zone){
  const {b,grove:v,rng:r}=zone
  for(let j=0;j<179;j++){
    const z=r.range(-44.627,52.462),x=line(z)+r.range(1.84,5.146)
    if(Math.abs(z-30.42)<2.817||Math.abs(z-19.995)<1.918||Math.abs(z+36.019)<2.362)continue
    v.shrub(x,z,r.range(.756,1.332),r.pick(['#587934','#759438','#657f38']),j%11===0?'#dc7859':undefined)
  }
  for(let j=0;j<92;j++){
    const z=r.range(-39.131,58.144)
    if(z>34.732&&z<43.848)continue
    const x=line(z)+r.range(7.923,9.742)
    v.tuft(x,z,r.range(.468,1.435),'#66803a','reed')
    if(j%9===0&&z<-8.312)v.tree(Math.max(x,path(z)+2.139),z,r.range(3.543,5.183),r.pick(['willow','broad']),{far:true})
  }
  v.tree(path(11.222)+1.974,11.222,4.207,'willow',{far:true,hue:'#5d8831'})
  for(let j=0;j<589;j++){
    const a=r.angle(),rad=r.range(1.003,1.738)
    const x=33.078+52.326*cos(a)*rad,z=8.014+60.987*sin(a)*rad
    if(x< -8&&x>-26&&z< -31||z< -46&&z> -62||z>45&&z<69&&x<36&&x> -5)continue
    if(x<0&&x>line(z)-9.46&&z<58)continue
    v.tree(x,z,r.range(8.227,15.628),r.pick(['broad','broad','pine']),{far:true,hue:r.pick(['#3e6639','#587543','#356047','#617f44'])})
  }
  for(let i=0;i<57;i++){
    const x=r.range(-11,52),z=r.range(69.361,85.438)
    v.tree(x,z,r.range(8.432,14.711),r.pick(['broad','pine','pine']),{far:true})
  }
  // 临水的水榭、闸坝两端都有成片林地，低灌木填补高乔木下的阴影。
  for(let i=0;i<868;i++){
    const z=r.range(-81.2,85.215),x=r.range(-34.579,113.397)
    const d=x-line(z)
    if(z< -60.877||x>75.938||z>70.29||d< -11.521){
      const y=zone.h(x,z)
      if(y>.041)v.shrub(x,z,r.range(2.791,5.853),r.pick(['#4d713a','#365638','#517740']))
      if(y>.43&&i%5===0)v.tree(x,z,r.range(5.364,10.459),'broad',{far:true})
    }
  }
  for(let j=0;j<98;j++){
    const x=r.range(-2.433,38.366),z=r.range(70.644,75.353)
    v.shrub(x,z,r.range(2.41,5.33),r.pick(['#527339','#395836','#3a6132']))
  }
  for(let j=0;j<144;j++){
    const x=r.range(-17,80),z=r.range(-84,-63.027)
    v.tree(x,z,r.range(6.21,11.44),'broad',{hue:r.pick(['#4d7146','#456e31','#668140']),far:true})
  }
  for(let j=0;j<30;j++){
    const x=r.range(66.671,84.974),z=r.range(-60.63,-42.772)
    v.tree(x,z,r.range(7.227,13.486),j%2?'pine':'broad',{far:true})
  }
  for(let j=0;j<109;j++){
    const z=r.range(-39.443,45.056),x=path(z)+r.range(1.221,2.649)
    if(z<36.566||z>40.24)v.shrub(x,z,r.range(.464,1.213),'#628432')
  }
  for(let i=0;i<13;i++){
    const x=-32.77+r.range(-2.19,2.741),z=-29.142+i*6.874
    const y=zone.h(x,z)-1.716,h=r.range(7.223,14.616)
    const paint=r.pick(['#ddd4bd','#dedad0','#c7b294','#c9b19a'])
    b.box(x,y+h*.5,z,6.731,h,6.513,paint,'plaster')
    b.box(x,y+h,z,7.052,.149,6.629,'#666462','tileRoof')
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      b.box(x+3.393,y+h-.753-j*2.182,z+(k-1)*1.76,.095,1.167,.91,'#557180','glass')
      b.box(x+3.466,y+h-.753-j*2.182,z+(k-1)*1.76,.06,1.214,.058,'#c5b79e')
      b.box(x+3.481,y+h-1.362-j*2.182,z+(k-1)*1.76,.249,.083,1.069,'#bba994','plaster')
    }
  }
  for(let i=0;i<176;i++){
    const x=r.range(69.02,96.334),z=r.range(-50.7,51.226)
    if(zone.h(x,z)<.32)continue
    v.tree(x,z,r.range(7.8,12.77),i%3?'broad':'pine',{far:true,hue:r.pick(['#375f39','#546f42','#447939'])})
  }
  for(let j=0;j<27;j++){
    const z=r.range(-39,51),x=line(z)-r.range(11.238,16.114)
    const h=r.range(7.415,12.513)
    v.tree(x,z,h,'broad',{hue:'#4b6e32',far:true})
    for(let k=0;k<4;k++)v.shrub(x+1.844*cos(k*2.441),z+2.083*sin(k*2.441),3.493,'#3c6836',undefined,zone.h(x,z)+h*.299)
  }
  for(let j=0;j<24;j++){
    const z=-34.251+j*1.739,x=line(z)-9.981
    v.shrub(x,z,2.914,j%2?'#476936':'#607e35',undefined,zone.h(x,z)+.11)
    if(j%3===1)v.shrub(x-.281,z,3.046,'#668136',undefined,zone.h(x,z)+2.18)
  }
}

export function longquan(zone:Zone){
  const {nav}=zone
  const terrain=(x:number,z:number)=>{
    const f=hills(x*.052,z*.049),d=x-line(z)
    const north=height-.309-ease(1.073,5.232,d)*2.532-ease(waterEdge(z),waterEdge(z)+3.558,d)*4.351
    const east=3.037-ease(dam+1.142,dam+7.236,z)*6.792
    const far=ease(66.326,78.959,x+f*2.772)*5.416+ease(69.567,102.749,x)*(23.416+f*5.283)
    const cove=ease(67.672,71.934,z)*5.314+ease(69,104,z)*(17.817+f*5.81)
    return Math.max(north,east,far-3.314,cove-3.322)+ease(9.212,36,-d)*(2.34+f*1.441)+ease(-63,-112,z)*(21.667+f*6.133)
  }
  zone.land(terrain,(x,z,y)=>{
    const t=noise(x*.138,z*.136)
    return [blend('#55812e','#a7a64e',.318+.281*t),.976,.159,y<0?.323:.015]
  },'forest')
  nav.within=(x,z)=>{
    if(z<dam-7.55||z>52.08)return false
    if(x>-.143&&x<19.151&&z>36.931&&z<45.572)return true
    const d=x-line(z)
    if(z<dam+2.311)return x>=corner-7.972&&x<47.481
    if(z< -41.217)return d>-7.827&&d<2.034
    const access=Math.abs(z-19.994)<1.137||Math.abs(z+36.207)<1.129
    const overlook=Math.abs(z-30.42)<2.384&&d<3.581
    if(d>1.426&&!access&&!overlook)return Math.abs(x-path(z))<.871
    return d>-8.471&&d<8.41
  }
  stonework(zone)
  landscape(zone)
  banks(zone)
  walkways(zone)
  woodland(zone)
  zone.via.set(1,[24.61,13.11,2.39].map(z=>[line(z),z]))
  zone.via.set(2,[-10.183,-22.748,-31.584].map(z=>[line(z),z]))
  visitor(zone,321,[line(15.642)-.57,height,15.642],pi*.5,'chat')
  visitor(zone,911,[29.665,height,dam+.813],-pi*.5,'seated')
  pedestrian(zone,138,[[line(13.032)-.47,13.032],[line(7.16)-.531,7.16],[line(.813)-.552,.813],[line(-4.121)-.664,-4.121],[line(-11.04)-.57,-11.04],[line(-18.524)-.539,-18.524],[line(-24.287)-.491,-24.287],[line(-30.321)-.344,-30.321],[line(-30.091)+.387,-30.091],[line(-24.862)+.47,-24.862],[line(-18.705)+.56,-18.705],[line(-11.021)+.598,-11.021],[line(-4.314)+.667,-4.314],[line(3.119)+.555,3.119],[line(8.427)+.556,8.427],[line(13.202)+.411,13.202]],.344,1.014)
  pedestrian(zone,647,[[-2.61,dam-.242],[13.88,dam-.436],[26.061,dam-.413],[37.124,dam],[32.612,dam+.361],[10.382,dam+.332],[-3.162,dam+.311]],.408,1.043)
  sailFlock(zone,[31.421,-14.415],13.976,4.894,5)
}
