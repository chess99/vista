import { blend, clamp, cos, ease, hills, mix, noise, pi, shade, sin, type Point } from '../world/math'
import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import {cruise} from './shore/craft'
import { bench, sailFlock } from '../world/outdoors'
import { fishChannel, handrail, pedalo, solarPost, stoneSteps } from './shore/craft'
import { summitPavilion, tiledHall } from './shore/temples'
import { lantern } from '../world/architecture'
import { letters } from '../world/lettering'
import { visitor, pedestrian } from '../world/people'

export const fuxian:Destination={
  id:'fuxian',name:'抚仙湖',area:'禄充风景区',district:'澄江市',theme:'湖泊',
  coord:[102.84351,24.56067],bearing:18,elevation:1721,
  summary:'禄充在抚仙湖西岸。沿金沙滩向北，笔架山的岩壁一直落到水边，山背后藏着波息湾。往南是老渔村和古榕树下的渔沟。',
  taste:['铜锅洋芋饭','洋芋切块，先在铜锅里煎成金黄，再覆上米饭慢慢焖。揭盖时，把焦香的锅巴一起翻进饭里。'],
  spots:[
    {title:'金沙滩',pos:[8.18,38.86],look:[-20.81,7.156,-45.46],portrait:[-4.537,8.51,-39.31],note:'沙滩沿村子铺开。近处是笔架山临湖的陡崖，后面像一口大钟的山是尖山，也叫金钟山、玉笋山。'},
    {title:'湖边船埠',pos:[5.07,6.32],look:[23.2,3.01,-18.4],note:'蓝绿篷顶的小船在水面排开。回望岸边，茂密的榕树把沿街店铺遮去了大半。'},
    {title:'笔架山',pos:[-5.52,-42.29],look:[2.05,22.45,-41.33],portrait:[2.27,22.51,-42.22],note:'亭子立在临湖的石峰上，身后是观音寺的橙瓦。沿山脊向北，另一侧的湖湾渐渐展开。'},
    {title:'波息湾',pos:[-.31,-66.53],look:[-6.52,12.18,-122.41],portrait:[-28.73,20.36,-126.8],note:'从笔架山下到北侧，岸线在两山之间向内收成一道弧。这一带避风，湖面常比外面平静。'},
    {title:'渔村老巷',pos:[-30.24,1.1],look:[-32.59,4.51,17.59],note:'临湖一排民宿背后还有窄巷。石脚、土墙和小瓦檐保留着老渔村的样子。'},
    {title:'榕树湾渔洞',pos:[1.46,51.03],look:[3.61,.93,54.67],portrait:[3.24,.81,53.99],note:'老渔民在鱼沟上架木板，双手交替扯动木柄，让水从鱼洞向湖里流。顺着水沟往里看，竹编须笼就横放在石壁之间。'}
  ]
}

function edge(z:number){
  const hill=14.7*ease(-20,-39,z)*ease(-69,-50,z)
  const fish=10.2*ease(40,53,z)*ease(83,68,z)
  return .52+1.53*sin(z*.157)+1.22*cos(z*.233)+hill+fish-5.9*ease(-62,-79,z)+ease(-84,-122,z)*31
}

const terrace=18.96
function land(x:number,z:number){
  const d=edge(z)-x
  const grit=noise(x*.381,z*.38)
  let y=d>0 ? 1.93*ease(-.76,15.4,d)+.034*grit : Math.max(-10,d*.492)+grit*.068
  // A small stone lookout on the southern point overlooking the sand cove.
  const lookout=ease(7.07,4.29,Math.hypot((x-3.011)*.689,z-40.911))
  y=mix(y,1.677,lookout)
  if(z>41&&z<76&&x>-13){
    const creek=ease(41,45,z)*ease(76,66,z)*ease(-13,-3,x)
    const channel=ease(1.42,.761,Math.abs(x-3.25))*ease(39,44,z)*ease(66.33,63.87,z)
    y=mix(y,Math.min(1.24,d*.282),creek)-channel*2.39
  }
  if(z<-14&&z>-72&&x>-49&&x<18){
    const u=(x-1.38)/(x<1.38?34.88:10.51)
    const w=(z+42)/25.46
    const rock=hills(x*.121,z*.131)
    const hill=20.38*ease(1.15,.07,Math.hypot(u,w)+.034*rock)+1.13*rock
    const ridge=17.64*ease(1.13,.16,Math.hypot((x+8.41)/15,(z+48.3)/18.3))
    if(d>0)y=Math.max(y,Math.max(hill,ridge)*ease(0,2.28,d))
    // The visitor's stair traverses the landward face; the eastern edge remains a cliff.
    const south=mix(1.89,terrace,clamp((-z-16.2)/24.7))
    const north=mix(terrace,1.47,clamp((-z-52.9)/16.8))
    const stair=Math.min(south,north)
    const weight=ease(5.2,1.8,Math.abs(x+8.87))*ease(-14,-16,z)*ease(-72,-69.74,z)
    const plateau=ease(-32.71,-40.76,z)*ease(-58.49,-53.02,z)*ease(-17.77,-14.06,x)*ease(6.44,2.46,x)
    y=mix(y,terrace,plateau)
    y=mix(y,stair-.102,weight)
    const peak=ease(5.936,2.091,Math.hypot(x-2.42,z+42.19))
    const ramp=clamp((x+4.137)/4.31)*ease(3.915,1.49,Math.abs(z+42.19))*ease(8.73,2.13,x)
    y+=1.519*Math.max(peak,ramp)
    if(z<-41.072&&z>-43.343&&x>-4.63&&x<.32)y=terrace-.163+1.624*clamp((x+4.25)/4.536)
  }
  // Pointed near peak and much larger, rounded bell silhouette north of Boxi Bay.
  if(z<-84){
    const a=Math.hypot((x+75)/40,(z+149)/44)
    const b=Math.hypot((x+79)/58,(z+152)/59)
    const hill=38.66*ease(1.25,.014,a)+12.37*ease(1.05,.02,b)
    const apron=ease(-84,-133,z)*ease(22,-17,x)
    if(d>0)y=Math.max(y,hill*(1+.062*hills(x*.071,z*.073))+5.37*apron)
  }
  y+=ease(-55,-117,x)*(21.3+7.3*hills(x*.042,z*.048))
  y+=ease(84,151,z)*ease(7.34,-23,x)*(17.71+5.37*hills(x*.06,z*.079))
  return y
}

// A narrow modern frontage on the lake side, often four or five storeys.
function pension(zone:Zone,x:number,z:number,width:number,floors:number,style:number) {
  const b=zone.b,h=3.06*floors
  const pale=['#eee8d9','#e7e4db','#d5d6d0','#f8f6e9'][style%4]
  const glass=['#4e7f96','#2d5165','#4e6975','#688fa4'][style%4]
  const y=1.865
  b.at(x,y,z,pi*.5,()=>{
    b.box(0,h*.5-.47,0,width,h+.94,10.33,pale,'plaster')
    b.box(0,.282,-5.207,width,.945,.115,'#9e9583','plaster')
    b.box(0,h+.061,0,width+.272,.305,10.61,'#bec5c0','plaster')
    b.box(0,h+.658,-1.36,width*.49,1.24,4.12,'#d8dbd5','plaster')
    b.cyl(-width*.286,h+.253,-3.12,.588,1.317,'#bfc2ba','steel',13)
    if(style%3===0){
      b.box(.18,h+1.578,-1.36,width*.54,.263,4.53,'#bb6235','metalRoof')
      b.box(0,h+.58,5.232,width*.68,.92,.171,'#c9b594','plaster')
    }
    const bays=Math.max(3,Math.floor(width/2.254))
    for(const s of [-1,1])b.cyl(s*(width*.5-.29),0,-5.268,.066,h+.31,'#938e88','steel',7)
    for(let j=0;j<floors;j++){
      const cy=3.06*j+1.613
      for(let k=0;k<bays;k++){
        const span=width/bays,xx=(k-(bays-1)*.5)*span
        if(k%2===0||j===0&&k===1){
          if(j===0&&k===1) {
            b.box(xx,1.206,-5.227,1.72,2.601,.186,'#65523e','timber')
            b.box(xx,1.206,-5.351,1.57,2.407,.133,'#6d5441','timber')
            b.box(xx,2.591,-5.568,2.137,.089,.959,'#6d6c61','metalRoof')
            b.box(xx,.106,-5.56,1.729,.177,.848,'#a79d8e','flagstone')
            b.box(xx+.526,1.256,-5.457,.057,.471,.091,'#b5b3a4','steel')
            b.light(xx,2.365,-5.647,.854)
          }else{
          b.box(xx,cy,-5.216,1.474,1.438,.192,'#b8b7a7')
          b.box(xx,cy,-5.32,1.331,1.366,.067,glass,'glass')
          b.box(xx,cy,-5.369,.051,1.374,.039,'#e6e4d9')
          b.box(xx,cy-.756,-5.341,1.537,.118,.407,'#f1efe5','plaster')
          }
        }
        const w=span*(style%2?.817:.94)
        const h=j===0?2.684:1.823
        b.box(xx,cy,5.186,w+.12,h+.126,.106,'#b7b3a8','plain')
        b.box(xx,cy,5.252,w,h,.073,glass,'glass')
        for(let n=-1;n<=1;n++)b.box(xx+n*w*.49,cy,5.304,.051,h,.059,'#ced6d6','steel')
        b.box(xx,cy+.373,5.321,w,.046,.056,'#eff1eb')
        if(j&&k%3===1){
          b.box(xx+.276,cy-1.274,5.458,.782,.413,.412,'#cdc9bd','steel')
          b.stick([xx+.435,cy-1.274,5.663],[xx+.435,cy-1.274,5.686],.159,.159,'#758487','plain',10)
        }
      }
      for(const s of [-1,1]){
        for(let n=0;n<3;n++){
          const zz=n*3-2.75
          b.box(s*width*.5,cy,zz,.168,1.74,1.514,'#a2b2ba')
          b.box(s*(width*.5+.087),cy,zz,.092,1.61,1.379,glass,'glass')
          b.box(s*(width*.5+.141),cy,zz,.06,1.57,.06,'#e1dacc')
        }
      }
      b.box(0,cy+1.197,5.333,width+.209,.212,.477,'#efe8d6','plaster')
    }
    if(style%3===1) {
      for(const side of [-1,1]){
        b.quad([-2.737,h+1.946,-1.368],[2.74,h+1.946,-1.368],[2.74,h+1.158,-1.368+2.521*side],[-2.737,h+1.158,-1.368+2.521*side],'#c05928','tileRoof')
        b.tri([side*2.491,h+1.22,-3.626],[side*2.491,h+1.22,.86],[side*2.491,h+1.957,-1.368],pale,'plaster')
      }
    }
    b.box(0,2.91,5.731,width+.3,.211,1.513,'#786052','timber')
    b.box(0,2.864,6.42,width+.3,.424,.181,['#a74632','#697a67','#536e80','#ad7c3c'][style%4])
    for(const s of [-1,1])b.box(s*(width*.5-.23),1.417,6.26,.252,2.867,.284,'#bdbcb4','plaster')
    b.light(0,2.561,6.2,1.135)
  })
  zone.nav.wall(x+.59,z,11.69,width+.17)
}

function oldLane(zone:Zone) {
  const {b,nav}=zone
  for(let i=0;i<14;i++){
    const z=-9+i*5.64,y=land(-37,z)
    const w=5.568,h=i%3===0?5.48:3.24
    b.at(-36.09,y,z,pi*.5,()=>{
      b.box(0,h*.5-.2,0,w,h+.45,7.1,['#ac714f','#98704b','#d4ccc1'][i%3],i%3===2?'plaster':'earth')
      for(let j=0;j<Math.floor(h*2.5);j++){
        b.box(0,j*.397+.142,3.553,w,.021,.022,i%3===2?'#ccc4b6':'#805b43',i%3===2?'plaster':'earth')
      }
      b.box(0,.306,0,w+.17,.939,7.25,'#777162','brick')
      const top=h+1.12
      for(const s of [-1,1]){
        b.quad([-2.94,top,0],[2.94,top,0],[2.94,h,s*4.12],[-2.94,h,s*4.12],'#4c504c','tileRoof')
        b.box(s*2.61,h*.5,3.64,.119,h,.174,'#66472d','timber')
        b.tri([s*w*.5,h,3.57],[s*w*.5,h,-3.57],[s*w*.5,top,0],'#92704f','masonry')
      }
      b.beam([-2.96,h,4.17],[2.96,h,4.17],.135,.143,'#634735','timber')
      for(let j=0;j<15;j++){
        const xx=(j-7)*.379
        b.beam([xx,h+.233,3.13],[xx,h-.04,4.21],.079,.075,'#634a36','timber')
      }
      if(i%3===2)lantern(b,-.198,h-.117,4.16,.169)
      if(i%4===1)lantern(b,1.52,h-.117,4.03,.166)
      b.box(0,top,0,5.884,.139,.274,'#554f41')
      b.box(.64,1.188,3.627,1.777,2.426,.16,'#533421','timber')
      for(let j=0;j<8;j++)b.box(j*.19,1.134,3.719,.161,2.19,.049,'#845236','timber')
      b.box(.637,2.477,3.732,2.14,.129,.396,'#533529','wood')
      b.box(-1.516,1.776,3.568,1.164,1.128,.093,'#2c3235')
      for(let j=0;j<7;j++)b.box(-2.03+j*.175,1.791,3.697,.041,1.14,.066,'#75553c')
      b.light(.649,2.48,3.486,.684)
      if(h>4.51){
        b.box(.077,4.091,3.626,3.753,1.27,.074,'#43342a','timber')
        for(let j=0;j<12;j++)b.box(-1.667+j*.31,4.09,3.691,.053,1.288,.046,'#86654d','timber')
      }
    })
    nav.wall(-36.09,z,7.32,5.62)
  }
  for(let i=0;i<4;i++){
    const poleZ=-8.63+19.25*i
    b.cyl(-32.074,1.86,poleZ,.112,6.142,'#756451','timber',9,.076)
    b.box(-32.074,7.659,poleZ,.773,.109,.121,'#654d3b','timber')
    nav.disk(-32.074,poleZ,.274)
    if(i===3)continue
    for(let j=0;j<3;j++){
      const line:Point[]=[]
      for(let k=0;k<9;k++)line.push([-32.375+j*.294,7.847-.511*sin(k*pi/8),poleZ+k*19.25/8])
      b.line(line,.016,'#363531','plain',5)
    }
  }
  for(const x of [-32.206,-28.693]){
    for(let j=0;j<50;j++)b.box(x,1.99,j*1.486-12,.386,.081,1.462,'#978b7a','flagstone')
  }
  b.box(-30.034,1.895,22,5.187,.174,71.64,'#c7b19b','flagstone')
  for(let j=0;j<5;j++){
    const z=j*12.476-4.742
    b.turn(-31.92,1.987,z,[[.251,0],[.351,.421],[.313,.467]],'#a76139','glaze')
    zone.grove.shrub(-31.921,z,.971,'#578039',j%2?'#e9a09b':'#e25572',2.36)
    nav.disk(-31.92,z,.46)
  }
  for(let i=0;i<3;i++) {
    const z=11.56+i*18.87
    solarPost(zone,-32.026,z,0,4.53)
  }
}

function relief(zone:Zone) {
  const {b,grove:v}=zone
  const r=zone.rng
  // Leave room for the wind-blown crowns on both sides of the stair rail.
  const besideStair=(x:number,h:number)=>Math.min(h,Math.abs(x+8.87)-1.47)
  // Fractured limestone ribs. Irregular, joined sections avoid the silhouette of a pile of pebbles.
  for(let j=0;j<59;j++){
    const t=j/58,z=-61.7+33.21*t
    const x=4.41+2.907*sin(t*3.7)+.461*cos(17*t)
    const y=land(x,z)
    if(y<1.2)continue
    const width=r.range(.61,1.47)
    const rise=r.range(1.41,4.27)
    const tone=r.pick(['#bcaa8c','#9f8b72','#b9aa94','#87857c','#cfb799'])
    const cuts:Point[]=[]
    for(let i=0;i<7;i++){
      const a=i*2*pi/7
      cuts.push([x+width*cos(a),y+rise*(.512+.32*cos(a+.6)),z+width*sin(a)*1.413])
    }
    const foot=(j:number):Point=>[cuts[j][0]+r.range(.77,1.983),y-rise-1.3,cuts[j][2]]
    const roots=cuts.map((_,i)=>foot(i))
    for(let i=0;i<7;i++){
      const k=(i+1)%7
      b.quad(cuts[i],cuts[k],roots[k],roots[i],shade(tone,.817+r.unit()*.294),'rock')
      b.tri(cuts[i],cuts[k],[x,y+rise,z-.11],tone,'rock')
    }
  }
  for(let i=0;i<390;i++){
    const x=r.range(-38.52,9.76),z=r.range(-67.81,-17.73),y=land(x,z)
    if(y<1.8||Math.abs(x+8.87)<2.54&&z<-15||y>15.1&&x>-15&&x<6.2||x>-7&&z>-46&&z<-32)continue
    if(x>3.1&&z<-31.1&&z>-54.2&&r.unit()<.76)continue
    const k=besideStair(x,r.range(1.75,4.06))
    const col=r.pick(['#405d32','#4f743a','#65803d','#647d3a','#7f9242'])
    v.shrub(x,z,k,col,undefined,y-.89)
    if(i%3===0&&x<2.1)v.tree(x,z,k*1.37,'broad',{hue:col,block:false,far:true})
  }
  for(let i=0;i<75;i++){
    const x=r.range(-15,6.36),z=r.range(-40.17,-27.71)
    if(Math.abs(x+8.87)<2.53||x>-6.3&&z<-34.14||x>.12)continue
    const y=land(x,z)
    const size=besideStair(x,r.range(1.43,3.98))
    v.shrub(x,z,size,r.pick(['#395433','#527339','#5a713b','#4f6929']),undefined,y-.18)
    if(i%4===0&&z>-34.78)v.tree(x,z,size*1.07,'broad',{block:false,far:true})
  }
  for(let i=0;i<128;i++){
    const z=-64.8+37.19*r.unit(),x=edge(z)-r.range(.39,5.817)
    if(x<1)continue
    const w=r.range(.52,2.133)
    zone.rock(x,z,w,w*r.range(.76,1.99),w*r.range(.6,1.82),land(x,z)-.12,r.pick(['#98836e','#7e7266','#8a8a7b','#6e6359']),false)
  }
  for(let i=0;i<106;i++){
    const z=r.range(-43.1,-22.76),x=r.range(-3.87,6.244),y=land(x,z)
    if(y<1.47||z<-38&&x<3.71)continue
    const w=r.range(.63,2.82)
    zone.rock(x,z,w,w*.63,w*.871,y-.91,r.pick(['#9d8e7e','#ad9781','#a08e73']),false)
    if(i%2===0&&y<15)v.shrub(x,z,w*.97,r.pick(['#839046','#616f35','#455d30']),undefined,y-.41)
  }
  for(let j=0;j<178;j++){
    const x=r.range(-103,-48),z=r.range(-149,-117)
    const w=r.range(.33,1.06),y=land(x,z)
    const a:Point=[x,y-r.range(2.44,5.57),z+2.13],p:Point=[x+w,y+r.range(.076,.451),z-1.22]
    const q:Point=[x-w,y+r.range(.22,1.234),z-.8],c:Point=[x+1.57*w,y-1.78,z+.85]
    b.tri(p,a,q,'#897869','rock')
    b.tri(p,c,a,'#a79787','rock')
  }
  for(let i=0;i<161;i++){
    const x=r.range(-21.93,1.472),z=r.range(-39.8,-32.99)
    if(Math.abs(x+8.87)<2.294||x>-7.53&&z<-37.83)continue
    const y=land(x,z)
    const span=besideStair(x,r.range(1.7,3.43))
    v.shrub(x,z,span,r.pick(['#4d6237','#5d773d','#384b29']),undefined,y-.123)
    if(i%7===0&&x<-1.41)v.tree(x,z,span*1.327,'broad',{far:true,block:false})
  }
  for(let i=0;i<117;i++){
    const x=r.range(-36,-11),z=r.range(-124,-81),y=land(x,z)
    if(y>.36&&y<8.31)v.shrub(x,z,r.range(1.241,3.47),'#677841')
  }
  for(let i=0;i<289;i++){
    const x=r.range(-92,12),z=r.range(-163,-89),y=land(x,z)
    if(y>1.21&&z<-95&&y<24)v.tree(x,z,r.range(1.28,5.73),'broad',{far:true,block:false})
  }
}

function terraces(zone:Zone){
  const {b,nav}=zone
  const lower=1.92
  const south:Point[]=[[-8.87,lower,-16.21],[-8.87,terrace,-40.91]]
  const north:Point[]=[[-8.87,terrace,-52.92],[-8.87,1.47,-69.71]]
  for(const [a,c] of [south,north]){
    stoneSteps(zone,a,c,2.814)
    for(const s of [-1,1]){
      const line:Point[]=[]
      for(let i=0;i<=12;i++)line.push([a[0]+s*1.297,mix(a[1],c[1],i/12),mix(a[2],c[2],i/12)])
      handrail(zone,line)
    }
  }
  b.box(-8.87,1.793,-15.967,2.81,.254,1.041,'#b7ad9a','flagstone')
  nav.platform(-8.87,-15.967,1.92,2.81,1.04)
  b.box(-5,terrace-.099,-42.04,14.68,.253,2.249,'#baaa96','flagstone')
  nav.platform(-5,-42.04,terrace+.028,14.68,2.248)
  b.box(-8.58,terrace-.083,-47.34,3.519,.208,11.28,'#c1b096','flagstone')
  nav.platform(-8.58,-47.34,terrace+.021,3.52,11.28)
  const rise=terrace+1.665
  stoneSteps(zone,[-4.25,terrace+.028,-42.19],[.286,rise,-42.19],2.11)
  for(const s of [-1,1]){
    const z=-42.19+s*1.077
    b.beam([-4.25,terrace-.031,z],[.286,rise-.081,z],.151,.323,'#998975','flagstone')
    handrail(zone,[[-4.25,terrace+.028,z],[.286,rise,z]],'#625638',.677)
  }
  tiledHall(zone,-14.061,terrace,-47.982,7.56,5.21,pi/2,'#bc4131','#da8236',3.811,true)
  tiledHall(zone,-3.814,terrace-.441,-51.031,6.472,4.21,-pi/2,'#aa4a36','#d98434',3.819)
  tiledHall(zone,-16.72,terrace-1.06,-52.47,3.07,4.84,-pi/2,'#b7543d','#5d6161',3.426)
  zone.label('觀音寺',[-10.566,terrace+3.151,-47.99],.426,1.24,pi/2,'#ffdc84','#171a20')
  summitPavilion(zone,2.42,rise,-42.19,.931,pi/2)
  for(const [x,z] of [[-6.2,-45.16],[-4.11,-46.3],[-5.62,-50.92],[-4.66,-38.22],[-1.03,-38.31],[2.26,-38.92],[4.19,-39.52],[2.6,-45.87],[-1.23,-45.87],[-5.49,-46.282]]){
    zone.grove.shrub(x,z,2.03,'#567132')
  }
}

function fleet(zone:Zone){
  const {b,nav}=zone
  const shades=['#74c9de','#77d8d7','#d0e7df','#6fcef2','#b1edda']
  // Reserve the arc between the beach landing and the outer moorings for the ride.
  for(let i=0;i<12;i++){
    const z=-10.4+i*2.68,x=edge(z)+2.31+.373*sin(i*.94)
    if(Math.abs(z-6.38)<2.89)continue
    pedalo(zone,x,z,-pi*.437+.121*sin(i),i%3===0?'#158c8c':'#187bb2',shades[i%shades.length],true)
  }
  for(let k=0;k<4;k++)for(let j=0;j<10;j++){
    const x=53.237+k*5.627+1.233*cos(1.724*j),z=30.29-j*7.04-1.228*k
    pedalo(zone,x,z,-.88+.119*cos(j),k%2?'#248673':'#2b89b3',shades[(j+2*k)%shades.length])
  }
  for(const [i,[x,z]] of [[12.96,12.27],[16.2,19.34],[21.4,22.3],[22.74,8.25],[27.3,16.82],[19.33,.627],[14.44,-5.81],[27.56,-8.94],[23.83,-3.36],[32.8,2.84],[39.8,7.54],[35.9,11.47]].entries()){
    pedalo(zone,x,z,i*.411-.827,i%4?'#207da4':'#2c999b',shades[i%5],i<2)
  }
  for(let i=0;i<9;i++){
    const x=19+i*3.66,z=-38.56+.92*cos(i)
    pedalo(zone,x,z,-.738,'#288980',shades[i%shades.length])
  }
  for(const z of [6.3,-15.12]){
    const end=z>0?5.862:7.833
    b.box((end-4.61)*.5,.12,z,end+5.48,.328,4.717,'#aca393','flagstone')
    nav.platform((end-4.61)*.5,z,.284,end+5.48,4.717)
    b.box((end-4.61)*.5,-.41,z,end+4.61,1.727,3.62,'#86847a','brick')
    b.box((end-4.61)*.5,.458,z,end+4.61,.134,3.791,'#d5cabe','flagstone')
    nav.platform((end-4.61)*.5,z,.525,end+4.61,3.787)
    for(const side of [-1,1]){
      b.cyl(end-.27,.525,z+side*1.39,.074,.211,'#3c4542','steel',10)
      b.cyl(end-.27,.692,z+side*1.39,.121,.071,'#6d716c','steel',10)
    }
  }
}

function beach(scene:Zone){
  const {b,grove:v,nav}=scene
  const r=scene.rng
  for(let i=0;i<12;i++){
    const z=-14.43+i*5.53+(i===2?1.966:0),x=-17.41+1.14*cos(i*3.47)
    v.tree(x,z,r.range(7.29,10.178),'banyan',{hue:r.pick(['#557634','#426632','#6b843e'])})
    nav.disk(x,z,i===7||i===6?2.619:1.833)
    if(i%2===0)bench(scene,x+1.6,z,pi/2)
    if(i%3===0)solarPost(scene,x+2.82,z+2.82,0,4.674)
  }
  v.tree(-2.927,-18.64,6.114,'banyan',{hue:'#526632'})
  v.tree(-12.543,-19.846,7.636,'broad',{hue:'#486f34'})
  // The sandy swim beach on the village side has a row of low sun shelters.
  for(const [i,z] of [-11.6,-3.4,4.24,14.18,22.26].entries()){
    const x=-10.826+.472*cos(i),y=land(x,z)
    b.cyl(x,y-.21,z,.049,2.718,'#826040','timber',8)
    b.turn(x,y,z,[[2.012,2.081],[2.013,2.12],[.67,2.47],[.051,2.557]],i%3===0?'#665c4d':'#b0a383','straw',8)
    b.oval(x,y+2.541,z,.089,.161,.089,'#6d5847')
    for(const s of [-1,1]){
      b.box(x,.434+y,z+s*.672,1.89,.09,.441,'#af734c','timber')
      for(const e of [-1,1])b.box(x+e*.73,y+.171,z+s*.672,.11,.547,.249,'#705638','timber')
    }
    nav.wall(x,z,2.077,1.95)
  }
  for(const z of [18.67,-7.84,29.54]){
    const x=-6.831
    const y=land(x,z)
    b.cyl(x,y,z,.038,3.021,'#b2a08a','steel',8)
    b.cyl(x,y+2.86,z,.119,.121,'#deb976','steel',8)
    b.light(x,y+2.68,z,.684)
    nav.disk(x,z,.221)
  }
  for(const [i,[x,z,a]] of [[-4.661,3.84,1.81],[-8.374,-14.39,1.326],[-7.145,20.86,.331],[-7.283,22.35,-3.027],[-15.38,32.63,2.018],[-10.581,-72.363,1.844],[-30.617,47.76,-.973]].entries()){
    visitor(scene,51+i,[x,nav.height(x,z),z],a,i%3===0?'photos':'chat')
  }
  pedestrian(scene,163,[[-13.36,-8.63],[-12.926,2.82],[-12.951,14.45],[-13.321,24.8],[-13.867,26.13],[-13.85,19.62],[-13.952,5.43],[-13.762,-6.84]],.632,1.187)
  pedestrian(scene,146,[[-2.268,10.22],[-3.127,14.747],[-3.147,21.382],[-1.541,26.35],[-.927,25.123],[-1.664,18.929],[-1.372,13.252]],.421,1.047)
  pedestrian(scene,183,[[-30.697,15.172],[-30.437,28.37],[-30.242,38.437],[-29.411,39.373],[-29.398,29.336],[-29.428,17.47]],.037,1.087)
  pedestrian(scene,191,[[-4.732,-9.172],[-3.857,-12.317],[-3.272,-9.341],[-2.743,-3.816],[-4.631,1.11],[-5.43,-5.13]],.291,1.109)
  for(let i=0;i<362;i++){
    const z=r.range(-17,34),x=edge(z)+r.range(-.52,1.58),a=r.range(.028,.144)
    scene.rock(x,z,a,a*.463,a*.611,land(x,z),r.pick(['#bc9f85','#7e6a5a','#ceae8e','#9b8467']),false)
  }
  for(let j=0;j<16;j++){
    const z=12+j*.903,x=-5.739+.62*sin(j)
    const y=land(x,z)
    for(let i=0;i<3;i++){
      const a=(i+j)*1.32
      b.oval(x+.28*sin(a),y+.061+i*.089,z+.13*cos(a),.397,.093,.256,r.pick(['#dc6335','#fbb946','#669bc1','#f1c2bc']),'glaze',8,4)
    }
  }
  for(let i=0;i<38;i++){
    const a=i*.096,x=2.91+6.133*cos(a),z=40.911-4.334*sin(a)
    const w=.436+.169*sin(i*4.4)
    scene.rock(x,z,w,w*.601,w,land(x,z)-.164,'#9c927d',false)
  }
  v.tree(-.33,38.68,7.14,'banyan')
  nav.disk(-.33,38.68,1.741)
  // Southern banyan cove and its traditional sluice.
  for(const [x,z] of [[-9.1,39.62],[-2.41,42.73],[-4.18,52.72],[8.54,59.14],[-8.81,61.16],[.81,67.16],[-9,73.54]]){
    v.tree(x,z,r.range(8.1,12.18),'banyan')
    v.shrub(x,z,1.076,'#598331')
    nav.disk(x,z,2.671)
  }
  fishChannel(scene,3.25,45.43,63.89,1.186)
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const x=3.25+s*(1.419+.237*j),z=64.93+sin(.3*j)*1.51
    scene.rock(x,z,1.227,1.183+.773*cos(j),1.436,land(x,z),'#8d846b')
  }
}

export function luchong(zone:Zone){
  const {b,nav}=zone
  zone.land(land,(x,z,y,slope)=>{
    const k=noise(x*.27,z*.17)
    const bald=ease(-99,-119,z)*ease(12,26,y)
    const grass=(1-bald)*clamp(ease(1.92,5.346,y)+ease(37,50,z)*.549+ease(-15,-22,x)*.834)
    const cliff=Math.max(ease(.24,.61,slope),bald)
    const sand=blend('#f4ddac','#b98c61',.116+k*.151+ease(.61,-.11,y)*.437)
    sand.lerp(blend('#7a913c','#385b38',.412+.347*k),grass).lerp(blend('#81715e','#a69170',k+.43).lerp(blend('#706055','#a89482',.53+.45*k),bald),cliff)
    return [sand,grass,ease(37,52,z)*.297,cliff]
  },'clear')
  nav.within=(x,z)=>x>-41.21&&x<15.41&&z>-83.7&&z<71.72
  // Cliff faces are not shortcuts between the two beaches. The stone stair,
  // ridge walk and pavilion landing are the contiguous walkable surfaces.
  nav.blocks.add(-13.35,-42.61,40.23,29.17,(x,z,pad=0)=>{
    if(z>=-16.411||z<=-64.437)return false
    if(Math.abs(x+8.87)<1.028-pad)return false
    if(z< -40.882-pad&&z> -43.212+pad&&x>-10.744+pad&&x<2.942-pad)return false
    if(Math.hypot(x-2.42,z+42.19)<2.127-pad)return false
    if(x< -7.313-pad&&x>-10.869+pad&&z>-52.764+pad&&z< -41.419-pad)return false
    return true
  })
  for(let i=0;i<9;i++)pension(zone,-49.61,-11+i*9.63,9.427,3+i%3,i)
  for(const [i,z] of [-10.11,2.184,13.61,28.38,40.11,52.04,63.29].entries()){
    pension(zone,-23.637,z,9.67,3+(i+1)%3,i+1)
  }
  letters(zone,'禄充',[-18.262,11.602,13.66],2.37,.79,pi/2,'#a24435',.058)
  zone.label('铜锅鱼',[-17.093,4.746,2.184],1.542,.381,pi/2,'#ffe392','#98492f')
  zone.label('洋芋饭',[-17.093,4.746,13.613],1.542,.381,pi/2,'#fff3ce','#5d4740')
  oldLane(zone)
  b.box(-14.57,1.58,17.56,5.27,.579,70.43,'#c8bba9','flagstone')
  nav.platform(-14.57,17.56,1.87,5.27,70.43)
  relief(zone)
  terraces(zone)
  fleet(zone)
  beach(zone)
  sailFlock(zone,[26,-7],25,8.2,9)
  cruise(zone,1,[7.69+20.55,-.91+7.231],19.97,31.877,pi,0,'#107a91')
}
