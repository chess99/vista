import { blend, clamp, cos, ease, hills, mix, noise, pi, Random, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { bench, sailFlock, townscape } from '../../world/outdoors'
import { visitor, pedestrian } from '../../world/people'
import { butterflies } from '../villages'
import { solarPost } from './craft'

const left=(z:number)=>-24.83+4.043*sin(z*.143+.633)
const center=(z:number)=>.41+5.438*sin(z*.177+.711)+1.122*sin(z*.329)
const right=(z:number)=>23.54+3.717*cos(z*.181-.182)
const walks=[left,center,right]
const shore=(x:number)=>-39.381+1.652*sin(x*.079)+1.164*cos(x*.181)

export const flowers:Destination={
  id:'fuhai',name:'抚海湾',district:'澄江市',area:'湖滨湿地花田',theme:'湖泊',
  coord:[102.8701,24.63],bearing:186,elevation:1723,
  summary:'抚海湾在抚仙湖北岸。花田铺在缓坡上，细长的花带沿着红色步道起伏。穿过花田，一段灰白的滩地把花海和湖水隔开。',
  taste:['铜锅焖饭','铜锅里先把切块的洋芋煎香，再盖上米饭，沿锅边添一点水。焖到锅底起了薄脆的锅巴，就可以翻拌出锅。'],
  spots:[
    {title:'湖边花海',pos:[-11.824,25.43],look:[1.538,2.551,-13.16],portrait:[-.836,2.293,-12.98],note:'沿着花田上沿往湖边看，粉红、金黄和浅紫的花行随着坡度转弯。不同季节花色会变，田垄间的小径仍然一条条通向水边。'},
    {title:'蝶影花径',pos:[left(8.861),8.861],look:[-23.31,3.684,-1.154],portrait:[-22.333,3.481,-1.164],note:'矮白栅栏把步道和花田分开。花茎只到膝边，蝴蝶就在花梢上方飞一小段，落一会儿，又换到下一丛。'},
    {title:'北岸浅滩',pos:[-12.88,-29.316],look:[5.66,1.919,-39.417],portrait:[5.63,1.793,-39.449],note:'花行在滩地以前停了下来。沿岸的细沙和碎石颜色很浅，越过树影和近岸的一线青绿，湖水才转为深蓝。'},
    {title:'花园小馆',pos:[8.874,25.711],look:[-.417,8.551,49.317],portrait:[1.303,9.197,48.526],note:'湖的另一面是澄江坝子。深灰色斜屋顶在红土色墙面上层层错开，前面的小花园用碎石和低矮地被拼成一道道曲线。'}
  ]
}

const level=(z:number)=>1.157+clamp(z+24.41,0,48.76)*.072+1.438*ease(15.743,24.221,z)
function ground(x:number,z:number){
  const d=z-shore(x)
  const n=noise(x*.21,z*.347)
  if(d<0)return Math.max(-9.38,d*.663)+n*.116
  let y=level(z)*ease(-.87,7.19,d)+n*.051*ease(-20,-29,z)
  if(Math.abs(x)>55.38)y+=ease(55.38,117,Math.abs(x))*ease(-40,5,z)*(1.43+2.766*hills(x*.06,z*.053))
  if(z>73.12)y+=ease(73.12,147,z)*(5.623+2.711*hills(x*.049,z*.044))
  return y
}
const pathPaint='#bb583f'
const inLane=(x:number,z:number,pad:number)=>walks.some((f,i)=>Math.abs(f(z)-x)<(i===1?1.526:1.218)-pad)

function paths(zone:Zone){
  const {b,nav}=zone
  for(const z of [-26.636,26.496]){
    const y=level(z)+.043,w=4.331
    b.box(0,y-.134,z,126.532,.263,w,pathPaint,'gravel')
    nav.platform(0,z,y,126.532,w)
    for(const s of [-1,1]){
      const zz=z+s*w*.497
      let a=-63.269
      for(const x of [...walks.map(f=>f(zz)),65.075]){
        const end=x-1.809
        b.box((a+end)*.5,y,zz,end-a,.082,.123,'#ecd4ad','flagstone')
        a=x+1.809
      }
    }
  }
  for(const [index,f] of walks.entries()){
    const half=index===1?1.621:1.349
    for(let j=0;j<100;j++){
      const z=j*.5-25,c=z+.5
      const p=(z:number,s:number,h=.059):Point=>[f(z)+half*s,level(z)+h,z]
      b.quad(p(z,-1),p(c,-1),p(c,1),p(z,1),index===1?'#c05b43':'#c4724b','gravel',[0,z/2.841,0,c/2.841,1,c/2.841,1,z/2.841])
      nav.decks.add(f(z),z+.25,2.378,.265,(x,a)=>a>=z&&a<=c&&Math.abs(x-f(a))<half?level(a)+.062:-1e4)
      for(const s of [-1,1]){
        b.beam(p(z,s,.061),p(c,s,.061),.101,.087,'#dbbb94','flagstone')
        if(index!==0||z<-12||z>18)continue
        for(const h of [.181,.337])b.beam(p(z,s,h),p(c,s,h),.043,.053,'#f1ebdb','timber')
        for(let k=0;k<3;k++){
          const a=z+k/6,angle=Math.atan2(f(a+.12)-f(a),.12)
          const [x,y]=p(a,s)
          b.at(x,y,a,angle,()=>{
            b.box(0,.212,0,.071,.431,.104,'#f9f5e7','timber')
            b.beam([0,.431,-.053],[0,.493,.012],.069,.046,'#faf7ec','timber')
            b.beam([0,.491,.002],[0,.432,.054],.069,.047,'#faf7ec','timber')
          })
        }
      }
    }
  }
  for(let i=0;i<3;i++){
    const f=walks[i],x=f(-25.31)
    for(let k=0;k<4;k++)b.box(x,1.161,-29.177-.702*k,1.963,.067,.628,'#ccb894','flagstone',.027*cos(k))
  }
  // Keep the visitor on the signed paths, away from the cultivated beds.
  nav.within=(x,z)=>Math.abs(x)<54.29&&z>-40.833&&z<66.47
  nav.blocks.add(0,0,55.24,25.034,(x,z,pad=0)=>z> -24.484-pad&&z<24.417+pad&&!inLane(x,z,pad))
}

const pink=['#fc709e','#f15d89','#ee5787','#ec5985','#fa88a3']
const lemon=['#ffdd54','#ffdc48','#ffd34a','#f5e464']
const lilac=['#b38adb','#b18bdb','#c8a0e4','#cf99da']
const rose=['#ea445d','#f85b64','#ff7845','#fd8055']
const green=['#94b844','#759b49','#88a945','#8cb54c']
const groups=[[green,green,lilac,lilac,pink],[pink,pink,rose,lemon,lemon],[rose,pink,pink,pink,lilac],[lilac,green,green,green,lemon]]
const borders=[(_z:number)=>-55.183,left,center,right,(_z:number)=>55.182]
const foliage='#5b7e39'

function border(index:number,row:number,count:number,z:number){
  const a=borders[index](z)+(index===2?1.839:1.513)
  const c=borders[index+1](z)-(index===1?1.839:1.513)
  const u=(row+.5)/count
  return [mix(a,c,u)+.603*sin(u*pi)*cos(z*.279+u*4.383),(c-a)/count*.407]
}

// Continuous curved ridges remain visible from above. Flower heads and petals
// are progressively denser next to the walkways for eye-level views.
function bands(zone:Zone){
  const {b,grove:g}=zone,r=new Random(358711)
  const n=zone.low?49:77
  const counts=[12,11,10,12]
  const offsets=[-1,-.893,-.54,.03,.589,.919,1]
  const rises=[-.032,.143,.281,.357,.298,.144,-.032]
  for(let i=0;i<4;i++){
    const total=counts[i]
    for(let row=0;row<total;row++){
      const palette=groups[i][Math.floor(row*5/total)]
      const color=palette[row%palette.length]
      const fringe=row===0||row===total-1
      const stripPoints:Point[][]=[]
      for(let j=0;j<=n;j++){
        const z=mix(-24.364,24.247,j/n)
        const [x,half]=border(i,row,total,z)
        const points:Point[]=[]
        for(let k=0;k<offsets.length;k++){
          const dx=half*offsets[k]
          const y=level(z)+rises[k]+.044*cos(x*5.87+z*4.36+k*.273)+r.range(-.027,.028)
          points.push([x+dx+r.range(-.033,.033),y,z])
        }
        stripPoints.push(points)
        if(j===0||j===n){
          for(let k=0;k<points.length-1;k++){
            const p=points[k],q=points[k+1]
            b.quad(p,q,[q[0],level(z)-.023,z],[p[0],level(z)-.023,z],foliage,'meadow')
          }
          const count=Math.round(Math.max(6,half*7.71))
          for(let i=0;i<count;i++){
            const dx=half*(2*i/count-1)
            const xx=x+dx,zz=z+(j===0?.112:-.113)
            const h=.42+.124*cos(dx*1.722)
            g.shrub(xx,zz,h,'#547830',color,level(zz)-.067)
          }
        }
        if(j===0)continue
        const before=stripPoints[j-1]
        for(let k=0;k<offsets.length-1;k++){
          const tint=k===0||k===5?foliage:k===1||k===4?blend(foliage,color,.253):shade(color,r.range(.483,.71))
          b.quad(before[k],points[k],points[k+1],before[k+1],tint,'meadow')
        }
      }
      const step=zone.low?.436:.368
      for(let z=-24.234;z<24.214;z+=step){
        const [x,half]=border(i,row,total,z)
        const width=Math.max(2,Math.round(half*(zone.low?2.31:3.57)))
        for(let k=0;k<width;k++){
          const u=(k+r.range(.06,.953))/width*2-1
          const xx=x+u*half,zz=z+r.range(-.169,.166)
          const height=.711-.15*u*u+r.range(-.104,.061)
          const tint=shade(r.pick(palette),r.range(.731,1.213))
          g.tuft(xx,zz,height,tint,'spike',level(zz)+.061)
          if(k===0||k===width-1||fringe)g.tuft(xx,zz,height*.819,shade(foliage,r.range(.817,1.473)),'blade')
          if(fringe&&r.unit()<.287)g.shrub(xx,zz,height*.811,'#557834',r.pick(palette),level(zz)-.053)
          if(k%2===0||fringe||zone.low)g.tuft(xx,zz,.479,tint,'petal',level(zz)+height-.369)
        }
        if(!fringe||palette===green||zone.low&&z< -12)continue
        const u=row===0?-.771:.761
        const xx=x+(u+r.range(-.143,.148))*half
        const h=level(z)+r.range(.496,.764)
        b.stick([xx,level(z)+.19,z],[xx+.031,h,z],.007,.006,foliage,'plain',4,false)
        const petals=r.pick(palette)
        const size=r.range(.047,.091)
        for(let k=0;k<7;k++){
          const a=tau*k/7
          const pt=(u:number,v:number):Point=>[xx+.031+size*(cos(a)*u+sin(a)*v),h+size*(u*.261+.219*sin(a)),z+size*(sin(a)*u-cos(a)*v)]
          b.quad(pt(0,0),pt(.764,.417),pt(1.09,0),pt(.749,-.423),petals)
        }
        b.oval(xx+.031,h+.01,z,.031,.019,.031,'#ffca54','plain',6,3)
      }
    }
  }
}

function gardenHouse(zone:Zone){
  const {b,nav}=zone
  const base=level(42.32)+.061
  const block=(x:number,z:number,w:number,d:number,h:number,rise:number,tint:string,door=0)=>{
    b.at(-x,base,z,0,()=>{
      const hw=w*.5,hd=d*.5
      b.box(0,h*.5-.286,0,w,h+.572,d,tint,'plaster')
      b.box(0,.179,0,w+.123,.392,d+.097,'#887c72','brick')
      for(const s of [-1,1]){
        const xx=s*hw
        b.tri([-hw,h-.012,s*hd],[hw,h-.012,s*hd],[0,h+rise,s*hd],tint,'plaster')
        const peak:Point=[0,h+rise+.073,hd+.486],p:Point=[s*(hw+.437),h,hd+.483]
        b.quad(peak,p,[p[0],p[1],-p[2]],[peak[0],peak[1],-peak[2]],'#64727b','metalRoof')
        for(const side of [-1,1])b.beam([peak[0],peak[1],peak[2]*side],[p[0],p[1],p[2]*side],.184,.163,'#414646','steel')
        b.box(p[0],h-.091,0,.151,.224,d+1.09,'#434747','steel')
        b.cyl(xx+s*.126,.081,hd-.369,.061,h,'#5c6768','steel',8)
        const n=Math.max(2,Math.floor(d/2.161))
        for(let j=0;j<n;j++){
          const zz=(j-(n-1)*.5)*d/n
          b.box(xx+s*.036,h*.629,zz,.111,h*.394,d/n*.8,'#404341','steel')
          b.box(xx+s*.113,h*.629,zz,.047,h*.353,d/n*.779,'#547381','glass')
          b.box(xx+s*.161,h*.672,zz,.033,.044,d/n*.784,'#474747','steel')
        }
      }
      b.box(0,h+rise+.086,0,.162,.121,d+1.118,'#565d63','steel')
      if(door===0)return
      const n=door===1?5:7
      const width=w*(door===1?.816:.869)
      const bottom=door===1?.17:h*.431
      const high=h-.484-bottom,cy=bottom+high*.5
      b.box(0,cy,-hd-.051,width+.113,high+.143,.141,'#3d3f3b','steel')
      for(let j=0;j<n;j++){
        const px=(j-(n-1)*.5)*width/n
        const span=width/n
        b.box(px,cy,-hd-.147,span*(door===1?.876:.943),high,.069,door===1?'#35515b':'#537786','glass')
        if(door===1)b.box(px+.363,cy-.111,-hd-.204,.051,.476,.067,'#a69b86','steel')
      }
      b.box(0,cy+high*.173,-hd-.212,width,.068,.086,'#36414a','steel')
      b.box(0,bottom-.016,-hd-.229,width+.291,.129,.463,'#978e80','flagstone')
      b.light(0,h-.342,-hd-.7,1.327)
    })
    nav.wall(-x,z,w+.38,d+.419)
  }
  block(4.514,56.165,18.263,12.113,9.182,2.871,'#ad7250',2)
  block(-6.792,51.728,11.424,12.589,7.587,1.774,'#bd825d',2)
  block(-7.334,42.507,12.278,5.961,3.628,.211,'#ce9472',1)
  block(1.062,45.32,8.267,8.229,3.916,1.143,'#b78766')
  block(9.12,46.576,10.081,9.336,4.186,1.421,'#c38c68',1)
  block(16.737,50.273,5.628,10.871,3.861,1.01,'#a97557')
  block(4.774,48.427,4.316,3.877,6.371,1.383,'#c99777')
  block(-8.496,54.873,3.998,3.828,10.994,1.09,'#ad7454')
  for(const [x,z,h] of [[8.496,52.914,11.557],[-4.774,46.423,6.962]]){
    b.tri([x-1.42,base+h-.626,z],[x+1.42,base+h-.626,z],[x,base+h+.396,z],'#2c3940','glass')
    b.box(x,base+h-.647,z-.06,2.963,.081,.136,'#403e38','steel')
    b.box(x,base+h-.246,z-.087,.107,.787,.116,'#52433c','steel')
  }
  // The left storefront has a narrow roof terrace. Blue-grey mullions and
  // fine sunshades separate the volumes even when seen from the beach.
  for(let i=0;i<=12;i++){
    const x=1.726+i*.93
    b.cyl(x,base+3.647,39.576,.028,1.087,'#849391','steel',7)
    if(i<12)b.box(x+.462,base+4.191,39.573,.894,.916,.041,'#87aeb7','glazing')
  }
  b.box(7.306,base+4.719,39.573,11.226,.043,.06,'#647875','steel')
  b.box(7.31,base+3.559,39.082,12.378,.141,1.129,'#68625b','metalRoof')
  for(const x of [-11.781,-10.699,-9.617,-8.535,-7.453,-6.371]){
    b.box(x,base+2.032,41.488,.107,3.709,.717,'#805641','timber')
    b.box(x,base+3.915,41.282,1.096,.173,1.163,'#58584d','metalRoof')
  }
  b.box(-1.071,base+2.162,40.992,3.842,1.441,.14,'#4a5f65','glass')
  for(let i=-2;i<=2;i++)b.box(-1.071+i*.856,base+2.16,40.883,.061,1.583,.087,'#3a4541','steel')
  b.box(-1.071,base+2.993,40.76,4.326,.083,.639,'#626560','metalRoof')
  b.box(-1.071,base+1.383,40.892,4.103,.129,.423,'#b2a690','flagstone')
  const y=base+.022
  b.box(7.131,y-.108,36.626,3.442,.204,15.637,'#c5b699','flagstone')
  nav.platform(7.131,36.626,y,3.443,15.637)
  b.box(7.722,y-.192,39.182,12.612,.364,1.336,'#a79b88','flagstone')
  b.box(23.593,y-.193,45.346,14.893,.381,33.087,'#ccc9bb','flagstone')
  nav.platform(23.593,45.346,y,14.893,33.087)
  for(const x of [-30.792,25.37]){
    b.box(x,y-.036,43.382,2.799,.084,30.519,pathPaint,'gravel')
    nav.platform(x,43.382,y+.018,2.793,30.519)
  }
}

function rockGarden(zone:Zone){
  const {b,grove:g,rng:r}=zone
  const y=level(36)+.043
  const palette=['#667273','#b46345','#d8bf8c','#a4b451','#a16047','#8e9386','#4e7560']
  const section=(x0:number,x1:number)=>{
    const steps=62,n=8
    const p=(i:number,k:number):Point=>{
      const x=mix(x0,x1,i/steps)
      const u=k/n
      const warp=(1.534*sin(.347*x+1.628*u)+.815*cos(.726*x-u*3.197))*sin(pi*u)
      return [x,y,28.812+10.284*u+warp]
    }
    for(let i=0;i<steps;i++){
      for(let j=0;j<n;j++){
        const c=palette[j%palette.length]
        b.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),shade(c,.957+.059*cos(i*2.71)),'gravel')
      }
    }
  }
  section(-23.714,5.311)
  section(8.996,16.114)
  // Clusters of gravel and ground cover mark each change of colour.
  for(let i=0;i<357;i++){
    const x=r.range(-23.314,15.98),u=.125+Math.floor(r.unit()*7)/8
    if(Math.abs(x-7.14)<2.087)continue
    const z=28.812+10.284*u+(1.534*sin(.347*x+1.628*u)+.815*cos(.726*x-u*3.197))*sin(pi*u)
    if(i%4===0)g.shrub(x,z,r.range(.193,.364),r.pick(['#7f9633','#67823f','#8fa055']),undefined,y)
    else {
      const w=r.range(.047,.141)
      b.oval(x,y+.017,z,w,w*.673,w*.844,r.pick(['#9e885d','#91816c','#c6a56a']),'rock',6,3,.131)
    }
  }
  for(let j=0;j<183;j++){
    const x=r.range(-23.213,16.41),z=r.range(29.123,39.127)
    if(Math.abs(x-7.11)<2.512||x< -13&&z>36.13)continue
    if(j%3===0){
      const size=r.range(.16,.55)
      zone.rock(x,z,size,size*.813,size*.743,y+.019,r.pick(['#e8d3a8','#b4956f','#816952']),false)
    }else{
      g.shrub(x,z,r.range(.247,.673),r.pick(['#678444','#436133','#93a04f']),j%5===0?'#d18c72':undefined,y)
    }
  }
  for(const [x,z] of [[16.79,39.033],[-20.464,43.711],[14.953,37.627],[-6.147,63.44],[-28.126,36.577],[24.112,58.297]]){
    g.tree(x,z,r.range(4.215,6.216),'broad')
  }
  for(const s of [-1,1]){
    const x=7.173+s*2.474
    b.turn(x,y,38.59,[[.263,0],[.376,.591],[.349,.653]],'#ac6648','glaze',12)
    g.shrub(x,38.59,.926,'#52712f','#f2a268',y+.49)
    zone.nav.disk(x,38.59,.429)
  }
  bench(zone,20.367,35.996,-pi*.244,y)
  bench(zone,-22.361,32.446,.713,y)
  for(const [x,z] of [[-15.445,29.131],[20.993,29.712],[-18.91,43.73],[23.21,39.641]])solarPost(zone,x,z,.824,4.136)
}

function beach(zone:Zone){
  const {grove:g,rng:r}=zone
  for(const [j,x] of [-59.86,-46.117,-29.276,-16.16,1.811,16.721,39.513,45.171,59.726].entries()){
    const z=-30.228+.512*sin(x)
    g.tree(x,z,r.range(3.161,5.312),j===4?'willow':'broad',{hue:j%2?'#738b43':'#68884c'})
    g.shrub(x,z,.636,'#65853e')
  }
  for(let j=0;j<531;j++){
    const x=r.range(-65,61),z=shore(x)+r.range(-.61,2.694),w=r.range(.039,.189)
    zone.rock(x,z,w,.617*w,.68*w,ground(x,z)-.071,r.pick(['#ad9482','#af9986','#918875']),false)
  }
  for(let i=0;i<454;i++){
    const x=r.range(-121.144,119.112),z=r.range(-33.611,96.017)
    if(Math.abs(x)<56.613&&z<64.815)continue
    const y=ground(x,z)
    if(y<.52)continue
    const h=r.range(2.491,7.811)
    g.tree(x,z,h,i%11===1?'willow':'broad',{far:true,base:y-.492,block:false})
    g.shrub(x,z,h*.339,'#688b3e')
  }
  townscape(zone,63,pi*.71,pi*1.29,123.73,'white')
  sailFlock(zone,[13.672,-54.39],30.862,5.463,9)
}

function parkGuests(zone:Zone){
  const {nav}=zone
  for(const [i,[x,z,a]] of [[-19.446,-33.672,-2.472],[-18.647,-33.72,3.034],[9.451,-34.461,3.12],[center(-15.21),-15.21,-1.986],[19.483,25.473,1.471],[-11.92,27.669,2.756]].entries()){
    visitor(zone,791+i,[x,nav.height(x,z),z],a,i%3===0?'photos':'chat')
  }
  pedestrian(zone,745,[[-18.33,25.93],[-30.82,26.21],[-37.416,26.353],[-36.147,27.479],[-28.147,27.493],[-20.234,27.425]],.438,1.063)
  pedestrian(zone,881,[[6.139,-30.416],[14.311,-31.916],[29.842,-31.657],[24.416,-33.194],[14.732,-33.459]],.431,.918)
  pedestrian(zone,832,[[19.962,26.62],[29.653,26.337],[41.39,25.927],[39.117,27.637],[25.832,27.471]],.637,1.14)
  butterflies(zone,[left(1.624),1.624],10,.791)
  butterflies(zone,[2.972,14.719],7,.81)
}

export function fuhai(zone:Zone){
  zone.land(ground,(x,z,y)=>{
    const n=noise(x*.14,z*.18)
    const lawn=clamp(ease(-29.48,-27,z)*(.31+.137*n)+ease(25,31,z)*.682+ease(55,61,Math.abs(x))*.626)
    const beach=blend('#e7dec8','#a6957f',.373+.319*n+ease(.115,-1,y)*.437)
    beach.lerp(blend('#d2a679','#8d714e',.43+.42*n),ease(-27,-23,z))
    return [beach.lerp(blend('#67843c','#98a550',.532+.268*n),lawn),lawn,.223,ease(.141,-.618,y)]
  },'clear')
  paths(zone)
  bands(zone)
  gardenHouse(zone)
  rockGarden(zone)
  beach(zone)
  parkGuests(zone)
}
