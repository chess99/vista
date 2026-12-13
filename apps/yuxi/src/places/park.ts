import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial } from 'three'
import { along, blend, clamp, cos, distanceTo, ease, hills, noise, pi, polar, sin, tau, type Point, type XZ } from '../world/math'
import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { bench, groveBelt, pathStone, sailFlock } from '../world/outdoors'
import { pedestrian, visitor } from '../world/people'
import { cityRim, gardenLamp, hedge, rim } from './civic/kit'
import { entrance, funfair } from './civic/fair'
import { ferrisWheel } from './civic/wheel'

export const fair:Destination={
  id:'park',name:'聂耳公园',district:'红塔区',area:'游乐场与湖岸',theme:'人文',
  coord:[102.5373,24.3523],bearing:135,elevation:1636,
  summary:'公园的西北角是游乐场，粉色摩天轮从树梢间升起。绕过游乐棚，沿树下的小径走，湖岸的栈道一折一折伸向远处。',
  taste:['玉溪冰稀饭','清甜的稀饭里加上红糖水、花生和水果，冰凉又带一点糯。老街的夏日午后，慢慢吃上一碗。'],
  spots:[
    {title:'粉色摩天轮',pos:[-9.631,38.54],look:[.42,14.37,10],portraitPos:[-12.461,52.347],portrait:[-1.53,14.146,10],note:'2026 年春节前，聂耳公园的游乐场重新开门。看准一只彩色座舱，等它从树梢升到最高处，轮缘上的钢索会在蓝天里交叠成网。'},
    {title:'园门树影',pos:[-46.673,15.77],look:[-43.77,2.932,6.53],portrait:[-45.88,2.707,6.53],note:'暖黄色的石墙上写着园名。进门往水池边走，几道银色拱架在池面映出一重重长圆。'},
    {title:'乘坐平台',pos:[.54,19.239],look:[-.51,3.217,10],note:'登上座舱，蓝顶游乐棚、橙白相间的圆顶和老城区的屋顶依次从眼前掠过。夜里再坐一圈，可以俯看亮起的万家灯火。'},
    {title:'杉林水岸',pos:[5.76,-43.9],look:[17.71,2.8,-57.61],portrait:[18.464,2.844,-55.937],note:'水边的白石栈道顺着曲折的湖岸展开。秋冬时，成排的杉树从青绿渐渐转向金黄，倒影在喷泉的水波里轻轻晃动。'}
  ]
}

const poolX=-39.18,poolZ=-7.76
// Compressed plan of the lake: small north basin, narrow waist and larger southern wetland.
const coast:XZ[]=[[-2.53,-35.63],[-8.14,-43.78],[-11.41,-50.58],[-12.1,-56.63],[-7.27,-61.97],
  [4.97,-60.56],[7.24,-63.61],[13.19,-64.21],[16.06,-68.61],[24.27,-68.99],[29.2,-67.03],
  [34.3,-61.54],[42.34,-62.52],[46.65,-73.1],[54.1,-74.28],[67.23,-79.18],[76.24,-75.26],
  [81.93,-64.48],[89.18,-64.09],[94.64,-61.93],[94.25,-54.09],[85.16,-44.88],[82.71,-39],
  [71.93,-32.92],[68.99,-26.46],[58.02,-25.67],[51.94,-25.87],[41.75,-29.4],[35.28,-37.82],
  [29.99,-48.21],[23.32,-49.39],[16.27,-49],[12.74,-46.25],[5.49,-44.1],[2.55,-39.2]]
function shore(x:number,z:number){
  if(x< -16||x>99||z< -83||z> -21)return 5
  let inside=false,d=25
  for(let i=0,j=coast.length-1;i<coast.length;j=i++){
    const [ax,az]=coast[j],[bx,bz]=coast[i]
    const dx=bx-ax,dz=bz-az
    const k=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))
    d=Math.min(d,(x-ax-dx*k)**2+(z-az-dz*k)**2)
    if((az>z)!==(bz>z)&&x<ax+dx*(z-az)/dz)inside=!inside
  }
  return Math.sqrt(d)*(inside?-1:1)
}

function arches(zone:Zone){
  const {b,nav,grove:g}=zone
  const finish='#e0e1da'
  for(const side of [-1,1]){
    for(const back of [-1,1]){
      const x=poolX+side*2.863,z=poolZ+back*2.08
      b.cyl(x,-.61,z,1.89,.992,'#d9c8b1','flagstone',30)
      b.cyl(x,.38,z,1.934,.091,'#ddceb1','plain',30)
      b.cyl(x,.467,z,1.791,.033,'#5d7c3c','meadow',30)
      for(let k=0;k<12;k++)g.tuft(x+cos(k*.94),z+sin(k*.94),.352,'#8ba540','blade',.5)
      b.at(x,.477,z,-side*back*.773,()=>{
        const height=back>0?7.81:6.543,r=1.276
        for(const s of [-1,1]){
          b.box(s*r,height*.5,0,.361,height,.408,finish,'steel')
          b.box(s*r,height*.5,.201,.111,height,.044,'#f7edde','plaster')
          b.box(s*r,height*.5,-.201,.084,height,.031,'#d2bfad')
          b.light(s*r,.661,.283,.936)
        }
        const p=(i:number,offset:number,d:number):Point=>[(r+offset)*cos(pi*i/21),height+(r+offset)*sin(pi*i/21),d]
        for(let j=0;j<21;j++){
          b.beam(p(j,0,0),p(j+1,0,0),.408,.367,finish,'steel')
          b.beam(p(j,0,.209),p(j+1,0,.209),.052,.111,'#e8e4cf','plain')
        }
      })
      nav.disk(x,z,1.973)
    }
  }
  b.cyl(poolX,-.269,poolZ,1.226,1.347,'#b3936f','flagstone',28)
  b.cyl(poolX,1.074,poolZ,1.566,.17,'#d2b38b','plaster',32,1.71)
  b.cyl(poolX,1.232,poolZ,1.732,.119,'#e6d4ae','flagstone',32)
  rim(b,poolX,poolZ,.031,6.04,6.492,.662,'#c2ab89','flagstone')
  rim(b,poolX,poolZ,.563,6.018,6.512,.177,'#eccda2','slate')
  for(let j=0;j<38;j++){
    const a=j*tau/38
    nav.rail(polar(poolX,poolZ,6.103,a),polar(poolX,poolZ,6.103,a+tau/38),.22)
  }
  for(const side of [-1,1])hedge(zone,[poolX+side*5.911,poolZ+3.671],[poolX+side*5.911,poolZ+7.932],.886,.982,.643,'#68903b')
}

const deck:XZ[]=[[-4.34,-34.117],[1.251,-39.98],[6.8,-44.67],[12.43,-47.3],[16.94,-50.41],
  [22.87,-50.677],[30.82,-49.213],[36.21,-38.741],[42.51,-31.33],[51.62,-27.345],[58.051,-27.19],[67.07,-28.5],[72.319,-34.72],[77.681,-36.61],[83.713,-38.12]]

function promenade(zone:Zone){
  const {b,nav}=zone
  const stone='#e0d9c6'
  for(let i=0;i<deck.length;i++){
    const [x,z]=deck[i]
    b.cyl(x,.31,z,1.373,.428,stone,'flagstone',18)
    nav.platform(x,z,.738,2.061,2.06)
    if(i===0)continue
    const a=deck[i-1],c=deck[i]
    b.beam([a[0],.57,a[1]],[x,.57,z],2.622,.363,stone,'flagstone')
    nav.path(a,c,2.638,.748)
    const n=Math.round(Math.hypot(x-a[0],z-a[1])/1.621)
    for(const s of [-1,1]){
      // Open the landward rail by the common paths.
      if(s>0&&(i===1||i===3||i===7||i===9||i===11||i===14))continue
      for(let j=0;j<=n;j++){
        const [u,v]=along(a,c,j/n,1.177*s)
        b.box(u,.92,v,.139,.496,.139,'#ccc6b6','plaster')
        if(j%2===0)b.box(u*.999,.167,v,.282,.829,.278,'#92836f','flagstone')
        if(j===n)continue
        const [p,q]=along(a,c,(j+1)/n,1.177*s)
        b.beam([u,1.099,v],[p,1.099,q],.167,.135,'#e7e1d5','plaster')
        b.beam([u,.761,v],[p,.761,q],.188,.093,'#c6b6a4','flagstone')
      }
      nav.rail(along(a,c,0,s*1.177),along(a,c,1,s*1.177),.122)
    }
    if(i%2===1)b.light(x,.98,z,.863)
  }
  for(const i of [5,10]){
    const [x,z]=deck[i]
    b.box(x,.518,z,4.788,.433,4.614,'#d9c8a8','flagstone')
    nav.platform(x,z,.747,4.788,4.614)
    for(const s of [-1,1])for(const e of [-1,1]){
      b.box(x+s*1.924,1.681,z+e*1.899,.191,3.641,.19,'#caae8d','plaster')
      nav.disk(x+s*1.924,z+e*1.899,.267)
    }
    b.box(x,3.448,z,5.74,.248,5.74,'#ded1b5','plaster')
    const p=(j:number):Point=>[x+4.017*cos(pi*.25+j*pi*.5),3.561,z+4.017*sin(pi*.25+j*pi*.5)]
    for(let j=0;j<4;j++)b.tri(p(j),p(j+1),[x,4.531,z],'#8e594a','tileRoof')
  }
}

function fountain(zone:Zone){
  const n=627,g=new BufferGeometry(),pos=new Float32BufferAttribute(new Float32Array(n*3),3)
  g.setAttribute('position',pos)
  const m=new PointsMaterial({size:.078,transparent:true,opacity:.674,depthWrite:false,blending:AdditiveBlending,color:'#c4eeff'})
  const spray=new Points(g,m)
  spray.name='湖心喷泉';spray.position.set(49.61,0,-49.22);spray.frustumCulled=false
  zone.privateMaterials.add(m);zone.group.add(spray)
  zone.animate.push(t=>{
    for(let j=0;j<n;j++){
      const a=tau*(j%21)/21
      const u=(t*.717+j*.43193)%1,r=.467+u*3.647
      pos.setXYZ(j,r*cos(a)+u*u*.171,4*u*(1-u)*(1.812+.241*sin(t*1.127+j))+.108,r*sin(a))
    }
    pos.needsUpdate=true
  })
  zone.b.cyl(49.61,-.07,-49.22,.81,.162,'#929d9d','steel')
  zone.b.light(49.61,.236,-49.22,1.56)
}

function waterfront(zone:Zone){
  const {b,rng:r,grove:g}=zone
  promenade(zone);fountain(zone)
  for(let j=0;j<coast.length;j++){
    const a=coast[j],c=coast[(j+1)%coast.length]
    const n=Math.ceil(Math.hypot(a[0]-c[0],a[1]-c[1])/.91)
    if(j>=21)continue
    for(let i=0;i<n;i++){
      const [x,z]=along(a,c,i/n,r.range(-.83,.37))
      zone.rock(x,z,r.range(.623,1.06),r.range(.304,.606),.828,.131,r.pick(['#c2926c','#a99576','#be9e7c','#d3b798']),false)
      const [u,v]=along(a,c,i/n,-1.131)
      if(i%3===0)g.tuft(u,v,r.range(.683,1.347),'#67953d','reed',.167)
    }
  }
  for(let i=0;i<36;i++){
    const z=-71.951-5.716*ease(26,54,i*1.89),x=2.4+1.829*i
    const y=zone.h(x,z)
    if(y<.193)continue
    const col=r.pick(['#8a843f','#a17036','#986031','#778544','#b9803a','#966739'])
    const height=r.range(8.143,12.887)
    b.stick([x,y-.12,z],[x,y+height*.887,z],.237,.051,'#765137','bark',8)
    for(let j=0;j<8;j++){
      const size=(2.403-.209*j)*height/10
      const green=blend(col,'#9e8854',.18*sin(j*.85))
      g.shrub(x+.184*sin(j*1.3),z,size,green,undefined,y+height*(.192+.093*j))
    }
    zone.nav.disk(x,z,.467)
    g.shrub(x,z,1.321,'#46752e')
  }
  for(let j=0;j<41;j++)g.tree(2.677+j*1.897,-77.483-j*.238,r.range(6.45,10.534),'broad',{far:true})
  for(let j=0;j<24;j++)g.tree(-23+r.range(-5.14,6.44),-45.61-j*1.271,r.range(4.924,10.184),j%3?'broad':'pine',{far:j>6})
  const x=76.35,z=-61.381
  for(const [u,v,rad,h] of [[0,0,5.864,3.72],[-2.389,-2.236,4.418,3.269],[3.26,1.469,4.361,3.482]]){
    b.cyl(x+u,-.42,z+v,rad,1.162,'#b6b29f','flagstone',42)
    b.cyl(x+u,.752,z+v,rad*.891,h-.768,'#87a3ad','glass',36)
    b.cyl(x+u,h,z+v,rad,1.017,'#e1cda0','plaster',36,rad*.953)
    for(let j=0;j<19;j++){
      const [px,pz]=polar(x+u,z+v,rad*.907,j*tau/19)
      b.cyl(px,.542,pz,.081,h-.39,'#b09973','timber',8)
    }
  }
  b.cyl(x,4.749,z,3.874,.367,'#b39467','plain',36)
  b.cyl(x,5.074,z,3.7,1.141,'#e3c78b','straw',38,3.39)
  for(let j=0;j<14;j++){
    const [u,v]=polar(x,z,10.2,j*tau/14)
    if(zone.h(u,v)>-.2)continue
    b.cyl(u,-.367,v,.966,.552,'#987455','rock',13,1.016)
    g.shrub(u,v,1.093,'#81954c',undefined,.06)
  }
  zone.nav.disk(x,z,7.81)
}
function city(zone:Zone){
  const {b}=zone
  const cx=19.413,cz=-100.45
  b.cyl(cx,-.15,cz,6.013,28.763,'#5088a2','glass',36)
  for(let j=0;j<18;j++)b.cyl(cx,1.54*j+.471,cz,6.142,.214,'#a5b5b8','steel',38)
  b.cyl(cx,28.39,cz,6.148,1.321,'#bbc6c4','steel',38)
  for(const s of [-1,1])b.box(cx+s*4.792,14.768,cz+2.856,1.281,29.72,4.286,'#c8c5b9','plaster')
  for(const x of [-15.419,-4.726]){
    b.box(x,17.762,-96.238,8.335,38.196,9.145,'#c0b5a2','facade')
    for(const s of [-1,1]){
      b.box(x+s*2.866,17.721,-91.432,.963,38.196,.608,'#d2c9bf','plaster')
      b.box(x+s*3.51,19.34,-91.583,.348,35.861,.641,'#688b9e','glass')
    }
    b.box(x+.82,37.262,-96.107,4.84,1.761,4.18,'#c4b8a7')
  }
  for(let j=0;j<6;j++){
    const x=-58.613+j*10.44
    b.box(x,4.961,-73.572,10.391,10.262,8.77,j%2?'#ded1be':'#b8584d','facade')
    b.box(x,10.421,-73.572,10.5,.529,9.036,'#e8d7bd','plaster')
  }
  // Low housing and a planted street enclose the northwest edge of the fairground.
  b.box(0,.354,53.66,171,.762,9.051,'#787873','gravel')
  for(const s of [-1,1]){
    b.box(0,.815,53.66+s*4.557,174,.231,.236,'#dfdacd')
    for(let j=0;j<36;j++)b.box((j-18)*4.36,.752,53.66+1.731*s,2.159,.023,.096,'#e9d996')
  }
  for(let j=0;j<15;j++){
    const x=(j-7)*9.672,z=66.36+1.23*sin(j),h=9.037+1.837*cos(1.36*j)
    b.box(x,h*.51,z,9.375,h+.82,10.1,j%3===2?'#c8a795':'#ebdfce','facade')
    b.box(x,h+.53,z,9.71,.319,10.47,'#cea98c')
    b.box(x+1.333,h+1.195,z,4.627,1.176,5.373,'#ad9b8b','plaster')
    for(const s of [-1,1]){
      b.box(x+s*3.485,h*.5,z-5.15,.63,h,.372,'#e0cec0')
      b.box(x+s*1.06,h*.5,z-5.18,1.246,h-.196,.293,'#aebbb9','glass')
    }
    b.box(x,1.94,z-5.036,8.162,2.537,.183,'#697f82','glass')
    b.box(x,3.385,z-5.713,8.962,.233,1.291,j%3===1?'#b35d48':'#54918e','metalRoof')
    if(j%3!==1)zone.grove.tree(j===6?x-6.619:x,48.96,6.862+1.457*sin(j*3.63),'broad',{far:true})
  }
  for(let j=0;j<84;j++){
    const x=91.19+5.756*sin(3.57*j),z=-93.148+j*1.598
    if(zone.h(x,z)<.197)continue
    zone.grove.tree(x,z,6.617+2.218*sin(j*1.783),'broad',{far:true})
  }
  for(let j=-6;j<5;j++){
    const x=14.748*j,z=87.634+2.13*sin(j),h=11.76+6.947*cos(j*.68)
    b.box(x,h*.5,z,11.904,h+2.73,9.814,'#d6d4c8','facade')
    b.box(x+.347,h+1.66,z,9.466,.684,8.673,'#ded8c8','plaster')
  }
  for(let j=0;j<11;j++){
    const x=13.846*(j-5.5),z=123.191+2.733*cos(j),h=9.471+7.682*cos(j*3.98)
    b.box(x,h*.51+2.944,z,12.994,h+7.372,11.672,j%3?'#b7bbb6':'#dbc4a1','facade')
    b.box(x,h+6.797,z,13.376,.591,11.817,'#b3ac9d')
  }
  groveBelt(zone,202,105,145,'mixed')
  cityRim(zone,119,184,.918)
}

export function park(zone:Zone){
  const {b,grove:g,rng:r,nav}=zone
  zone.land((x,z)=>{
    const boundary=shore(x,z),pool=Math.hypot(x-poolX,z-poolZ)-6.174
    const water=Math.min(pool,boundary)
    const land=.553+ease(62,103,Math.hypot(x,z))*(.947+1.417*hills(x*.034,z*.032))
      +ease(162,205,Math.hypot(x,z))*24.37
    return land*ease(-.458,1.931,water)-1.76*ease(.672,-2.87,water)
  },(x,z,y)=>[blend('#bead7d','#81a44b',ease(.1,.632,y)+noise(x*.233,z*.187)*.121),.935,.026,0],'lotus')
  nav.within=(x,z)=>x>-58.63&&x<85.728&&z>-82.61&&z<53.44
  const trails:XZ[][]=[
    [[-50.17,18.64],[-40.63,14.94],[-33.813,20.72],[-28.694,26.545],[-15.726,30.286],[-9.311,22.02]],
    [[-12.161,45.18],[-13.487,37.22],[-10.369,29.064],[-10.486,24.41]],
    [[-41.151,14.15],[-41.131,3.462],[-32.36,-1.824],[-24.6,-4.721],[-18.123,-1.441],[-12.653,4.464]],
    [[-32.36,-1.824],[-27.63,-14.39],[-22.534,-23.69],[-11.156,-30.193],[-4.34,-34.117]],
    [[-3.416,5.007],[-1.779,-5.341],[.127,-18.461],[-3.55,-28.447],[-4.34,-34.117]],
    [[14.551,4.553],[17.429,-7.134],[11.18,-18.162],[10.238,-31.8],[9.642,-39.694],[10.766,-45.89]],
    [[-4.34,-34.117],[3.545,-36.239],[9.642,-39.694],[23.551,-42.177],[29.761,-46.93]],
    [[21.861,5.686],[29.637,-7.392],[41.36,-21.374],[51.62,-27.345]]
  ]
  for(const trail of trails)pathStone(zone,trail,3.554,'#d5c4a9','flagstone')
  b.box(-44.7,.465,11.51,26.67,.37,12.321,'#b4ada0','flagstone')
  nav.platform(-44.7,11.51,.65,26.67,12.321)
  arches(zone);entrance(zone);funfair(zone);ferrisWheel(zone);waterfront(zone)
  for(const [x,z] of [[-9.56,19.12],[3.742,20.83],[11.304,25.83],[16.03,21.12],[-14.236,23.644]]){
    b.cyl(x,.643,z,1.396,.342,'#b49876','flagstone',18)
    b.cyl(x,.982,z,1.403,.061,'#efd6b4','plain',18)
    b.cyl(x,1.042,z,1.287,.036,'#537534','meadow',18)
    g.tree(x,z,r.range(4.9,6.181),'broad',{base:1.072})
    for(let i=0;i<6;i++)g.shrub(x+cos(i*tau/6)*.957,z+sin(i*tau/6)*.97,.684,'#4b7639',i%3?'#d87887':'#eedda0',1.048)
    nav.disk(x,z,1.437)
  }
  for(let i=0;i<177;i++){
    const x=r.range(-59.56,64.79),z=r.range(-39.14,41.463)
    if(zone.h(x,z)<.362||x<35.44&&x> -30.83&&z> -.157&&z<31.683||
      z>29.5&&Math.abs(x+10)<8||x< -31&&z> -.51&&z<18.63||
      Math.hypot(x-poolX,z-poolZ)<8.53||trails.some(tr=>distanceTo(x,z,tr)<2.532))continue
    g.tree(x,z,r.range(5.917,11.262),r.pick(['broad','pine','broad','broad','blossom']),{far:i>46})
    if(i%2)g.shrub(x,z,r.range(1.213,1.937),'#597438',i%3?'#d58779':undefined)
  }
  for(const s of [-1,1]){
    for(let i=0;i<14;i++){
      const x=s*(3.011+i*1.871),z=-2.91+r.range(-1.383,1.941)
      if(trails.some(tr=>distanceTo(x,z,tr)<2.21))continue
      g.tree(x,z,r.range(5.17,8.39),'broad',{far:i%3===1})
      g.shrub(x,z,1.317,'#66833f')
    }
    for(let i=0;i<11;i++){
      const x=-12.79+s*(3.39+i*.243),z=32.79+i*.991
      if(s>0&&z<36)continue
      g.shrub(x,z,r.range(.716,1.29),'#538144',i%2?'#dc7878':'#e69b86')
      if(i%5===2&&s<0)g.tree(x,z,r.range(6.349,9.8),'broad',{far:false})
    }
  }
  for(const [x,z,a] of [[-31.92,12.14,pi/2],[-2.37,29.31,-pi/2],[-15.19,22.196,.106],[7.244,-32.675,pi/2]]){
    bench(zone,x,z,a,nav.height(x,z))
    gardenLamp(zone,x+.513,z+1.784,nav.height(x+.513,z+1.784),.916)
  }
  visitor(zone,319,[-3.97,.641,16.214],2.674,'photos')
  visitor(zone,614,[-2.37,.641,29.31],-pi/2,'seated',false)
  visitor(zone,415,[-40.836,.65,8.923],-1.94,'photos')
  visitor(zone,171,[21.619,.746,-50.947],-2.37,'photos')
  visitor(zone,641,[12.61,.641,23.742],2.66,'chat')
  visitor(zone,526,[13.044,.641,22.843],-.83,'chat')
  pedestrian(zone,729,[[-6.54,23.41],[-4.752,20.67],[1.311,23.66],[-.143,26.17],[-4.439,26.744]],.211,1.047)
  pedestrian(zone,282,[[-32.33,22.71],[-24.641,24.37],[-18.322,28.64],[-16.71,30.369],[-23.14,29.86],[-30.912,26.91]],.48,1.116)
  pedestrian(zone,392,[[-43.571,10.49],[-37.846,10.911],[-36.939,14.443],[-41.27,14.611],[-43.66,13.328]],.653,.975)
  groveBelt(zone,428,37.41,105,'mixed',(x,z)=>z<0&&x>-20&&x<101&&z>-84||x< -27&&x>-58&&z>-23&&z<18||x<36&&x>-29&&z>0&&z<51)
  city(zone)
  sailFlock(zone,[-23.071,-4.883],21.276,27.17,19)
}
