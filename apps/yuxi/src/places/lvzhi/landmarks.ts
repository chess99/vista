import { paintTexture } from '../../render/assets'
import { cos, pi, Random, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { parkedCar } from '../../world/vehicles'
import type { Zone } from '../../world/zone'
import { brick, grey, green, iron, panel, pavement, plant, sash, seat, sides, white, wood } from './materials'

function casement(b:Builder,x:number,y:number,z:number,open:number,lit=false){
  const paint='#984334'
  b.box(x,y,z+.008,1.417,2.087,.049,'#513628','timber')
  b.box(x,y,z+.037,1.288,1.961,.045,lit?'#edbb7c':'#272025',lit?'displayCase':'plain')
  b.box(x,y-.996,z+.107,1.616,.141,.325,'#897668','plaster')
  b.box(x,y+1.024,z+.085,1.456,.109,.213,'#9e7252','lvBrick')
  for(const s of sides){
    b.box(x+.677*s,y,z+.107,.073,1.971,.223,'#654633','timber')
    b.box(x+s*.321,y+.707,z+.074,.594,.477,.048,'#423d35','glass')
    b.at(x+s*.629,y-.231,z+.091,s*open,()=>{
      b.box(-s*.303,0,0,.579,1.382,.042,'#53696c','glass')
      for(const k of sides){
        b.box(-s*.303+k*.291,0,.031,.051,1.437,.064,paint,'timber')
        b.box(-s*.303,k*.705,.031,.63,.054,.061,paint,'timber')
      }
    })
  }
  b.box(x,y,z+.096,.061,1.936,.063,paint,'timber')
  b.box(x,y+.461,z+.089,1.267,.075,.073,paint,'timber')
}

function wallWriting(zone:Zone){
  const r=zone.rng
  const t=paintTexture(2048,256,c=>{
    c.font='bold 224px YuxiBrush,KaiTi,serif'
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#ac3024';c.strokeStyle='#efb651';c.lineWidth=15;c.lineJoin='round'
    Array.from('毛主席万岁！').forEach((ch,i)=>{
      const x=(i+.5)*2048/6+(i===5?28:0)
      c.strokeText(ch,x,135,259);c.fillText(ch,x,135,259)
    })
    for(let j=0;j<9580;j++)c.clearRect(r.unit()*2048,r.unit()*256,r.range(.2,4.5),r.range(.34,1.91))
    for(let i=0;i<12;i++)c.clearRect(0,i*22+5,2048,1.61)
  })
  const mat=zone.sky.lambert('lvPaint',t)
  mat.alphaTest=.28
  zone.textures.add(t)
  zone.surface('lvPaint',mat)
}

function ivy(zone:Zone,z:number){
  const {b}=zone,r=new Random(81293)
  const map=paintTexture(768,704,c=>{
    for(let j=0;j<36;j++){
      const x=r.range(42,714),y=r.range(7,58)
      const h=r.range(.5,1)*(108+487*(.5+.5*sin(x*.028+1.6)))
      const turn=r.range(-.21,.21)
      for(let u=0;u<h;u+=6){
        const cx=x+sin(u*.056+j)*8.6+turn*u,cy=u+y,s=u%12?-1:1
        c.fillStyle='#6a6434';c.fillRect(cx-2,cy-3,4,11)
        c.save();c.translate(cx,cy);c.rotate(-s*r.range(.15,1.428))
        const size=r.range(.41,1.07)*(1.06-u/h*.42)
        c.scale(size,size)
        c.fillStyle=r.pick(['#375623','#49842c','#7a9b38','#719541','#556f24'])
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-9,-7,-28,5,-16,21)
        c.lineTo(0,36);c.bezierCurveTo(12,23,27,13,18,3);c.bezierCurveTo(12,-5,6,-4,0,0);c.fill()
        c.fillStyle='#bcc17782';c.fillRect(-.689,4,1.34,26)
        c.restore()
      }
    }
  })
  zone.textures.add(map)
  zone.surface('lvIvy',zone.sky.lambert('lvIvy',map,.018))
  for(let j=0;j<3;j++)panel(b,5.418+.159*j,pavement+3.611+.148*j,z+1.638+.043*j,2.59-.047*j,2.565-.332*j,'lvIvy','#d9e4bd')
  for(let j=0;j<5;j++)panel(b,7.176-.132*cos(1.726*j),pavement+4.665+1.103*j,z+.349,.792+.138*j,1.94,'lvIvy','#90ab6c')
}

/** 转角绿墙上的老百货橱窗画，票证和收音机均为现场题材的重绘。 */
function cornerMural(zone:Zone){
  const r=new Random(72394)
  const t=paintTexture(640,768,c=>{
    c.fillStyle='#185c47';c.fillRect(0,0,640,768)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=21+152*i,y=21+176*j
      c.fillStyle='#e6e0c8';c.fillRect(x,y,138,159)
      c.strokeStyle='#847a50';c.lineWidth=2;c.strokeRect(x+7,y+7,124,145)
      c.fillStyle=j===0?'#895951':'#556855'
      for(let k=0;k<6;k++)c.fillRect(x+18,y+52+k*11,83+28*r.unit(),2.7)
      c.strokeStyle='#a64b38';c.beginPath();c.arc(x+94,y+115,19,0,tau);c.stroke()
      c.font='bold 23px YuxiSong,SimSun,serif';c.textAlign='center'
      c.fillText(i%2===0?'粮票':'油票',x+69,y+42)
    }
    c.fillStyle='#784131';c.fillRect(17,550,218,165)
    c.fillStyle='#4e493c';c.fillRect(30,562,147,136)
    c.fillStyle='#b3c6b9';c.beginPath();c.ellipse(102,629,66,54,0,0,tau);c.fill()
    for(let i=0;i<14;i++)c.fillRect(188,618+i*5,34,1.8)
    for(let j=0;j<2;j++){
      c.fillStyle='#a59373';c.beginPath();c.arc(205,575+j*24,9,0,tau);c.fill()
    }
    c.fillStyle='#363d3c';c.fillRect(356,574,259,137)
    c.fillStyle='#a8a38f';c.fillRect(369,586,232,25)
    c.fillStyle='#816045';c.fillRect(451,639,69,45)
    for(const x of [408,566]){
      c.strokeStyle='#726c56';c.lineWidth=6;c.beginPath();c.arc(x,658,31,0,tau);c.stroke()
      for(let i=-2;i<=2;i++)c.fillRect(x-24,656+i*9,47,3)
    }
    c.fillStyle='#b7ab81';c.fillRect(167,721,331,12)
    for(let j=0;j<2;j++){
      c.save();c.translate(281+j*92,479+j*32);c.scale(1-j*.173,1-j*.173)
      c.lineCap='round';c.lineWidth=19
      for(const s of sides){
        c.strokeStyle='#273e52';c.beginPath();c.moveTo(8*s,113);c.lineTo(17*s,195);c.stroke()
        c.strokeStyle='#f4e2bc';c.beginPath();c.moveTo(22*s,62);c.lineTo(47*s,29);c.stroke()
      }
      c.fillStyle='#322b26';c.beginPath();c.arc(0,10,37,0,tau);c.fill()
      c.fillStyle='#ebc29e';c.beginPath();c.arc(0,22,28,0,tau);c.fill()
      c.fillStyle=j===0?'#aa3a32':'#ded1af';c.fillRect(-26,50,52,77)
      c.fillStyle='#372b24';c.fillRect(-12,17,6,6);c.fillRect(8,17,6,6)
      c.restore()
    }
    for(let i=0;i<7707;i++){
      c.fillStyle=i%3?'#37271a32':'#ffe9b957'
      c.fillRect(r.unit()*640,r.unit()*768,r.range(.33,5.2),r.range(.36,3.8))
    }
  })
  zone.textures.add(t);zone.surface('lvMuralShop',zone.sky.lambert('lvMuralShop',t))
}

function packages(zone:Zone,x:number,y:number,z:number,w:number,h:number,n:number,m:number){
  const {b,rng:r}=zone
  for(let j=0;j<m;j++){
    const t=y+j*h/m
    b.box(x,t,z,w,.056,.342,'#9b744a','timber')
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5)
      const col=r.pick(['#365482','#d3b76b','#c44434','#6d9050','#f5ce65','#c7c5bc','#a73f29'])
      const d=h/m*r.range(.52,.942)
      b.box(a,t+d*.5,z,w/n*.937,d,.264,col)
      b.box(a,t+d*.6,z+.136,w/n*.852,d*.276,.009,'#e7e0ca')
    }
  }
}

/** 十字路口的三层梯形大楼，第一进斜收，侧边第二进错开一道墙垛。 */
export function department(zone:Zone){
  const {b,nav,rng:r}=zone
  const z0=17.2
  wallWriting(zone)
  cornerMural(zone)
  b.at(0,pavement,z0,0,()=>{
    b.box(0,5.81,-10.695,13.739,11.62,19.011,brick,'lvBrick')
    b.box(0,5.792,-15.816,14.418,11.584,8.934,'#c5764f','lvBrick')
    b.box(0,7.696,-.714,14.508,7.91,1.428,brick,'lvBrick')
    for(const s of sides){
      b.at(s>0?7.247:-6.873,0,s>0?0:-11.342,s*pi/2-.033,()=>{
        b.box(5.672,5.795,-.24,11.345,11.59,.489,brick,'lvBrick')
        b.box(5.664,.538,.036,11.351,1.076,.164,grey,'flagstone')
        b.box(5.668,1.123,.094,11.347,.103,.195,'#bfb3a1','plaster')
        b.box(5.672,10.934,.093,11.426,.178,.239,'#705143','timber')
        b.box(5.672,11.615,.047,11.431,.156,.276,'#594f45','plaster')
        for(let i=0;i<4;i++){
          const x=1.282+i*2.768
          casement(b,x,5.297,.013,i===1?.578:0,i===2)
          casement(b,x,8.977,.013,i===3?.869:0)
        }
        b.box(5.448,7.51,.144,.584,7.583,.231,'#b57452','lvBrick')
        b.box(5.449,11.293,.204,.689,.793,.26,'#c67851','lvBrick')
        b.box(5.449,11.738,.171,.749,.141,.353,'#655344','plaster')
        if(s>0)for(let j=0;j<4;j++)sign(zone,'中国人民'[j],1.282+j*2.768,7.153,.052,1.683,1.467,{ink:'#a73829',face:'brush',transparent:true})
        sash(b,8.488,2.251,.089,1.93,1.895,green,3,4)
        b.box(2.666,1.905,.112,5.369,3.81,.226,green,'timber')
        b.box(2.668,3.768,.448,5.472,.196,1.01,white,'plaster')
        b.box(1.305,2.13,.242,2.126,2.43,.083,'#d2c8ad')
        for(let j=0;j<4;j++)b.box(.345+.661*j,2.19,.302,.067,2.456,.076,green,'timber')
        for(let j=0;j<3;j++)b.box(1.345,1.128+j*1.034,.303,2.11,.101,.108,green,'timber')
        if(s>0)panel(b,1.328,1.96,.371,2.437,2.922,'lvMuralShop')
        b.box(3.961,2.066,.246,1.978,2.386,.109,'#553e2b','timber')
        packages(zone,3.946,1.01,.314,1.89,2.267,5,4)
        panel(b,3.946,2.083,.495,1.882,2.371,'glazing')
        b.box(2.653,.296,.159,5.414,.419,.494,'#2b6253','timber')
      })
      b.at(s*7.235,0,-15.749,s*pi/2,()=>{
        b.box(0,.447,.032,9.071,.876,.182,grey,'flagstone')
        b.box(0,10.972,.058,9.128,.215,.245,'#665747','timber')
        for(let i=0;i<3;i++){
          const x=(i-1)*2.847
          casement(b,x,5.321,.01,i?.132:.921)
          casement(b,x,8.979,.01,i===2?.42:0,i===0)
        }
        if(s>0)for(let j=0;j<5;j++)sign(zone,'解放军万岁'[j],(j-2)*1.654,7.174,.049,1.549,1.371,{ink:'#a7362a',face:'brush',transparent:true})
        b.box(0,3.421,.626,8.586,.213,1.394,white,'plaster')
        b.box(0,1.76,.055,4.13,3.213,.118,'#b4aaa0','metalRoof')
        for(let j=0;j<23;j++)b.box(0,.189+.13*j,.121,4.13,.023,.035,grey,'steel')
        for(const k of sides)sash(b,3.186*k,1.977,.044,1.653,2.28,green,3,4)
      })
    }
    b.box(0,11.009,.091,14.76,.206,.341,'#735348','plaster')
    b.box(0,10.841,.084,14.78,.09,.286,'#554339','timber')
    b.box(0,11.642,.038,14.807,.159,.354,'#5d554e','plaster')
    b.box(0,11.652,-10.236,13.95,.136,20.394,'#8b7663','flagstone')
    for(const s of sides){
      b.box(6.911*s,11.869,-10.107,.185,.371,20.156,'#aa6549','lvBrick')
      b.box(6.911*s,12.072,-10.107,.254,.114,20.184,'#705346','plaster')
    }
    b.box(0,11.873,-20.103,13.972,.371,.203,'#aa6549','lvBrick')
    b.box(-2.044,12.045,-16.414,4.878,.818,3.422,'#b37559','lvBrick')
    b.box(-2.044,12.515,-16.414,5.118,.171,3.69,'#806b58','metalRoof')
    b.cyl(-3.795,12.557,-17.454,.042,2.021,iron,'steel',6)
    for(let j=0;j<4;j++)b.box(-3.795,14.143+.107*j,-17.454,.832+j*.113,.022,.031,iron,'steel')
    for(let j=0;j<4;j++){
      const x=(j-1.5)*4.672
      b.box(x,7.42,.072,.839,7.446,.421,'#ce744d','lvBrick')
      b.box(x,11.032,.147,.976,.219,.495,'#835c45','lvBrick')
      b.box(x,10.886,.128,.942,.087,.464,'#68493a','timber')
      b.box(x,11.521,.082,.829,.755,.418,brick,'lvBrick')
      b.box(x,11.901,.123,.973,.169,.523,'#615349','plaster')
    }
    for(let j=0;j<6;j++){
      const x=(j-2.5)*2.336
      casement(b,x,5.241,.009,[1.134,.898,0,.562,.23,.974][j],j===3)
      casement(b,x,9.007,.009,[.93,.768,1.065,.284,0,.609][j],j===4)
    }
    panel(b,0,7.154,.021,14.087,1.545,'lvPaint')
    // 营业厅内退，卷帘、橱窗、冰柜分处三开间。
    b.box(0,1.981,-1.244,14.491,3.953,.178,'#3a3026','timber')
    b.box(0,.056,-.429,14.61,.124,1.904,'#beb6a1','flagstone')
    b.box(0,3.705,.422,14.988,.262,1.831,'#d7c9aa','plaster')
    b.box(0,3.988,1.257,14.995,.687,.279,'#dfb090','lvCeramic')
    b.box(0,3.598,1.189,14.997,.108,.241,'#8f7460','plaster')
    for(let i=0;i<4;i++)b.box(-7.055+i*4.703,1.885,.003,i===0||i===3?.557:.793,3.77,.788,i===3?green:i===0?white:'#875143',i===3?'timber':'lvCeramic')
    for(const j of sides){
      const x=2.338*j
      sign(zone,j<0?'万问万答万人称心':'百货百款百样品种',x,1.736,.412,.538,3.066,{vertical:true,face:'song',border:'#e6be76',ink:'#ffdaa0',ground:'#752a1d'})
      b.box(x,1.819,-.602,.337,3.673,1.242,grey,'plaster')
      packages(zone,j*4.682,.213,-.796,3.726,2.392,9,4)
      const q=j>0?1.936:.375
      b.box(j*4.682,3.537-q*.5,.083,3.965,q,.137,'#b8b6a8','steel')
      for(let i=0;i<q/.081;i++)b.box(j*4.682,3.53-i*.081,.175,3.958,.02,.028,'#8a8279','steel')
      b.box(j*4.682,3.498-q,.159,3.934,.085,.139,'#69675c','steel')
      panel(b,j*4.682,1.555,.051,3.898,2.80,'glazing')
      b.box(j*4.682,.413,.031,3.947,.561,.143,'#825041','lvCeramic')
    }
    b.box(0,1.419,-1.136,2.064,2.729,.117,'#1c1916')
    b.box(0,3.237,.019,3.993,.549,.181,'#59363a','timber')
    sign(zone,'绿汁百货超市',.641,3.211,.151,2.427,.52,{ground:'#5e4274',ink:white})
    b.box(-1.221,3.21,.129,1.283,.547,.148,'#d1c4a8')
    for(let j=0;j<3;j++){
      for(const s of sides)packages(zone,s*1.265,.416+j*.667,-.985,1.183,.713,5,2)
      b.box(-.892+j*.881,2.738,-.368,.548,.052,.083,'#ffe9c3','ceilingLamp')
    }
    for(const s of sides)b.box(s*.684,1.507,-1.046,.079,2.762,.067,'#554839','timber')
    b.box(1.21,.541,.136,1.126,.896,.882,'#bd3128','steel')
    b.box(1.21,.998,.136,1.179,.091,.919,'#5196bb','glaze')
    b.box(1.21,.186,.537,1.137,.126,.127,white)
    b.oval(1.19,.659,.582,.301,.127,.017,'#f0dfbb')
    for(let j=0;j<4;j++){
      const h=.472+.21*(j%2)+r.unit()*.249,x=-1.85+.38*j
      const col=['#ba282c','#e2ddd3','#2d619a','#e9b75c'][j]
      b.box(x,h*.5+.077,.613,.343,h,.422,col,'plaster')
      b.box(x,h*.637,.829,.339,.136,.019,white)
    }
    b.box(0,4.188,1.458,8.995,1.638,.174,'#9d3027','timber')
    b.box(0,4.191,1.559,8.845,1.483,.047,'#eee1bf','plaster')
    for(let i=0;i<4;i++)sign(zone,'百货商店'[i],(i-1.5)*1.923,4.168,1.601,1.619,1.414,{face:'brush',transparent:true,ink:'#a22323',inset:.03})
    for(let j=-2;j<=2;j++){
      const x=1.837*j
      b.line([[x,4.713,1.292],[x,5.071,1.393],[x,5.08,1.891]],.028,iron,'steel',6)
      b.box(x,5.003,1.914,.241,.157,.201,'#372e2a','steel')
      b.box(x,4.922,1.909,.188,.031,.141,'#fff0c7','ceilingLamp')
      b.light(x,4.239,2.005,.468)
    }
    b.light(0,2.391,.833,.94)
  })
  nav.wall(0,7.064,14.619,20.379)
  nav.wall(.064,z0+.326,4.883,.98)
  nav.wall(7.351,14.57,1.05,5.422)
  nav.wall(-7.351,14.57,1.05,5.422)
  seat(zone,4.848,18.082,0,3.144)
  visitor(zone,733,[5.533,pavement,18.075],-.133,'seated',false,{coat:'#347466'})
  for(let j=0;j<7;j++)plant(zone,-7.571+j*.456,z0+.661+r.range(-.18,.16),r.range(.523,1.252))
  ivy(zone,z0)
  for(let j=0;j<5;j++)zone.grove.shrub(-6.61+j*.483,z0+1.073,.473,'#69943d',j%2===0?'#c84c5d':undefined,pavement+4.31)
  for(const s of sides){
    plant(zone,s*7.961,6.137,1.264)
    plant(zone,s*7.917,5.171,.924)
    plant(zone,s*8.015,-.443,1.079)
  }
  b.at(0,pavement,-3.068,pi,()=>{
    for(let j=0;j<6;j++){
      for(const y of [1.976,5.37,8.974])sash(b,5.696-2.251*j,y,.037,1.572,2.013,wood,2,3)
    }
  })
  b.box(8.134,pavement+.689,7.291,.638,1.382,.842,'#bd3f24','steel')
  b.box(8.464,pavement+1.096,7.291,.025,.083,.42,'#372b24')
  nav.wall(8.134,7.291,.638,.842)
}

function column(b:Builder){
  b.turn(0,0,0,[[.538,0],[.538,.256],[.505,.302],[.43,.318],[.41,.411],[.477,.489],[.477,.553],[.395,.619],[.329,.624],[.329,.731],[.311,.773],[.288,6.31],[.364,6.376],[.364,6.47],[.422,6.51],[.437,6.634],[.548,6.682],[.565,6.793]],'#c6c2b3','plaster',21)
  b.cyl(0,6.792,0,.581,.088,grey,'flagstone',18)
  b.cyl(0,.647,0,.346,.061,'#afa89d','plaster',21)
}

function railPanel(b:Builder,w:number){
  const cement='#b7b09f'
  b.box(0,.336,0,.112,.739,.166,cement,'plaster')
  b.box(0,.722,0,.167,.089,.193,grey,'plaster')
  for(const s of sides){
    const h=w*.5
    b.box(s*h*.5,.127,0,h,.168,.142,grey,'plaster')
    b.box(s*h*.5,.539,0,h,.102,.127,cement,'plaster')
    b.box(s*h*.5,.329,0,h,.047,.068,cement,'plaster')
    for(const t of sides)b.beam([s*h*.5-t*.137,.179,0],[s*h*.5+t*.137,.513,0],.087,.068,cement,'plaster')
  }
}

export function cinema(zone:Zone){
  const {b,nav,grove:v}=zone
  const cx=-18,cz=42,base=pavement+.324,outer=7.648
  const front=(x:number,z:number,yaw:number,w:number,i:number)=>{
    b.at(x,base,z,yaw,()=>{
      b.box(0,3.568,-.151,w+.064,7.178,.317,'#f2e8d2','plaster')
      b.box(0,.533,.011,w+.056,1.067,.061,'#d4c3ab','plaster')
      const door=i%3===0
      sash(b,0,door?1.664:2.192,.056,2.011,door?3.298:2.166,wood,4,door?6:4,i===3)
      if(door)b.box(0,.402,.211,1.962,.804,.081,wood,'timber')
      sash(b,0,5.237,.054,2.009,1.889,wood,4,3)
      b.box(0,9.027,-.129,w+.028,3.957,.316,'#afbec8','lvCeramic')
      sash(b,0,8.62,.034,2.05,1.994,wood,5,4,i===2)
      b.box(0,10.985,.018,w+.082,.208,.372,white,'plaster')
      b.box(0,11.178,.054,w+.123,.168,.468,white,'plaster')
      b.box(w*.5-.103,3.461,.099,.374,6.923,.186,white,'plaster')
      b.box(0,7.048,1.558,w+.076,.414,3.174,grey,'plaster')
      b.box(0,7.196,3.138,w+.099,.124,.282,'#807767','plaster')
      for(const s of sides)b.at(s*w*.25,7.213,3.037,0,()=>railPanel(b,w*.5))
      b.at(-w*.5,0,2.676,0,()=>column(b))
      b.cyl(0,6.776,1.461,.184,.056,'#fae7c2',i%2?'displayCase':'ceilingLamp',12)
      b.light(0,4.968,1.525,i%2===0?.921:.493)
    })
  }
  b.box(-27.5,base+5.488,48,18.99,10.97,21.283,'#baa88e','plaster')
  b.box(-15.62,base+5.481,50.081,4.764,10.978,16.164,white,'plaster')
  b.box(-27.471,base+11.021,47.87,19.091,.182,21.789,'#98928c','flagstone')
  for(let i=0;i<5;i++)front(cx-(i+.5)*3.798,37,pi,3.798,i)
  for(let i=0;i<4;i++)front(-13,cz+(i+.5)*4.053,pi*.5,4.053,i+3)
  const point=(a:number,r:number,h:number):Point=>[cx+r*sin(a),base+h,cz-r*cos(a)]
  for(let j=0;j<16;j++){
    const a=j*pi/32,d=a+pi/32
    const arc=(r:number,y:number,h:number,col:string,key='plaster')=>{
      b.quad(point(a,r,y),point(d,r,y),point(d,r,y+h),point(a,r,y+h),col,key)
    }
    const ring=(r:number,f:number,y:number,col:string,key='plaster')=>{
      b.quad(point(a,r,y),point(a,f,y),point(d,f,y),point(d,r,y),col,key)
    }
    arc(5,0,7.136,white);arc(5.026,0,1.061,'#d7c6af')
    arc(5.047,7.156,3.887,'#b9c7cd','lvCeramic')
    arc(5.173,10.886,.227,white);arc(5.289,11.102,.175,white)
    ring(.01,5.272,11.107,'#9d9990')
    arc(8.159,6.828,.431,grey)
    arc(8.238,7.138,.117,'#847a70')
    ring(4.928,8.186,6.837,'#d7c7b2')
    ring(4.932,8.222,7.251,'#c0b7a9')
    if(j%2===0){
      const yaw=pi-a-pi/32
      b.at(...point(a+pi/32,8.049,7.24),yaw,()=>railPanel(b,1.579))
    }
    if(j%4===0)b.at(...point(a,outer,0),pi-a,()=>{column(b);b.light(0,2.219,.47,.566)})
    for(let q=0;q<2;q++){
      const radius=8.599-q*.375
      ring(.001,radius,-.162+q*.162,'#c6bba8','flagstone')
      arc(radius,-.324+q*.162,.162,grey)
    }
    if(j>=2&&j<11)arc(5.058,1.397,1.389,'#3b413e','plaster')
  }
  b.at(...point(pi*.5,outer,0),pi*.5,()=>column(b))
  for(let q=0;q<2;q++){
    const r=8.599-q*.375,h=.162*(q+1)
    b.box(-27.48,pavement+h*.5,cz-r*.5,19.144,h,r,'#c1b9a7','flagstone')
    nav.platform(-27.48,cz-r*.5,pavement+h,19.144,r)
    b.box(cx+r*.5,pavement+h*.5,50.081,r,h,16.207,'#c1b9a7','flagstone')
    nav.platform(cx+r*.5,50.081,pavement+h,r,16.207)
    nav.decks.add(cx,cz,r,r,(x,z)=>x>=cx&&z<=cz&&Math.hypot(x-cx,z-cz)<r?pavement+h:-1e4)
  }
  b.at(-39.211,base,36.316,pi,()=>{
    b.box(0,5.427,-10.878,4.396,10.897,21.765,'#948876','lvBrick')
    b.box(0,10.873,-10.651,4.627,.261,22.117,white,'plaster')
    for(let j=0;j<5;j++)b.box(0,1.123+j*2.144,-.027,4.563,.296,.208,white,'plaster')
    for(const s of sides)b.box(s*.963,5.424,.114,.167,10.489,.217,white,'plaster')
    b.box(0,5.881,.104,1.781,8.243,.056,'#342b23')
    for(let i=0;i<6;i++)b.at(0,3.527+i*1.035,.228,0,()=>{
      for(const q of sides)b.box(.413*q,0,0,.071,1.041,.074,white,'plaster')
      for(const s of sides)for(const k of sides)b.beam([.419*k-s*.289,-.513,0],[.419*k+s*.289,.5,0],.063,.071,'#e2ddcc','plaster')
      b.box(0,-.5,0,1.77,.09,.153,white,'plaster')
    })
    b.box(0,1.297,.207,1.812,2.61,.148,green,'steel')
  })
  nav.wall(-25.713,45.976,31.167,25.003)
  nav.disk(cx,cz,8.083)
  nav.wall(-13.885,49.996,8.548,16.608)
  // 路口的齿轮形标牌独立于电影院本体。
  b.at(-9.19,pavement,34.029,2.583,()=>{
    b.box(0,1.217,0,.533,2.431,.174,'#442f29','timber')
    b.box(0,.127,0,.837,.236,.599,grey,'flagstone')
    b.box(-.641,1.173,0,.873,1.802,.106,iron,'steel')
    b.box(-.641,1.211,.056,.784,1.631,.035,white)
    for(let i=0;i<17;i++)b.box(-.634,1.648-i*.063,.079,.536-(i%4)*.035,.013,.011,'#928577')
    sign(zone,'绿汁电影院',-.639,1.787,.085,.642,.116,{ink:'#564c37',face:'song',transparent:true})
    for(let i=0;i<16;i++){
      const a=i*tau/16
      b.stick([.363+.418*cos(a),2.034+.418*sin(a),0],[.363+.569*cos(a),2.034+.569*sin(a),0],.098,.069,iron,'steel',6)
    }
    b.stick([.363,2.034,-.093],[.363,2.034,.071],.493,.493,iron,'steel',29)
    b.stick([.363,2.034,.071],[.363,2.034,.092],.356,.356,'#a0b3a6','glaze',29)
    b.box(.413,2.001,.094,.479,.231,.019,'#789196')
    for(let j=0;j<5;j++)b.box(.224+j*.083,2.041,.107,.034,.229,.013,'#f4e6ce')
    b.box(.403,2.157,.104,.463,.041,.023,'#4e5f59')
    b.box(.403,1.923,.106,.469,.019,.021,'#f7e7cd')
    sign(zone,'绿汁电影院',0,1.297,.119,.453,2.156,{vertical:true,ink:white,face:'song',ground:'#342e2a'})
    b.light(0,1.817,.411,.528)
  })
  nav.disk(-9.19,34.029,1.431)
  for(let j=0;j<9;j++)v.shrub(-8.862+sin(j*2.394)*.831,34.199+cos(j*2.394)*.641,.818,'#5c7e48',undefined,pavement)
  parkedCar(zone,-34.669,31.983,-pi*.485,{kind:'van',color:'#e4d9bd'})
  parkedCar(zone,-28.916,31.913,pi*.498,{kind:'sedan',color:'#77848a'})
  visitor(zone,621,[-20.249,pavement,32.39],-.083,'photos')
}
