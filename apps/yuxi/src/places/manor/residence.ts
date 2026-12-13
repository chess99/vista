import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { deck, signs, stairs } from '../heritage/technique'
import { azure, court, cream, dark, front, gateSlot, gray, hall, middle, pot, red, roof, screen, stone, tile } from './craft'

const lacquer='#7b3226'

export function windows(b:Builder,x:number,y:number,z:number,w:number,h:number,n:number,lattice=false){
  b.box(x,y,z,w,h,.131,'#241d1c','timber')
  for(const s of signs){
    b.box(x+s*(w-.083)*.5,y,z+.087,.079,h,.137,red,'timber')
    b.box(x,y+s*(h-.072)*.5,z+.094,w,.072,.126,red,'timber')
  }
  const span=(w-.136)/n
  for(let j=0;j<n;j++){
    const xx=x-.5*w+.068+span*(j+.5)
    b.box(xx-span*.5,y,z+.128,.041,h-.036,.061,lacquer,'timber')
    if(lattice){
      b.box(xx,y,z+.071,span-.043,h-.161,.096,'#513529','timber')
      screen(b,xx,y,z+.129,span-.089,h-.267,'longxiPanel')
      for(const s of signs){
        b.box(xx+s*(span*.5-.04),y,z+.143,.012,h-.176,.013,'#bc975e')
        b.box(xx,y+s*(h*.5-.112),z+.143,span-.058,.014,.018,'#bc965f')
      }
    }
  }
  if(!lattice)for(let j=1;j<4;j++)b.box(x,y+h*(j/4-.5),z+.15,w,.039,.043,'#8f4e34','timber')
}

function flowerbed(zone:Zone,x:number,y:number,z:number,w:number,d:number){
  const {b,nav}=zone
  b.box(x,y+.211,z,w,.422,d,'#c2bfb4','xiuStone')
  b.box(x,y+.072,z,w+.112,.091,d+.089,'#aaa597','xiuStone')
  b.box(x,y+.422,z,w+.097,.079,d+.098,'#d2c8b4','xiuStone')
  b.box(x,y+.459,z,w-.149,.028,d-.151,'#5b4632','earth')
  for(const s of signs){
    for(const t of signs)b.box(x+s*(w/2-.086),y+.244,z+d*.5*t,.085,.29,.086,'#b9b5a4','xiuStone')
    screen(b,x,y+.237,z+d*.5*s+.007*s,w-.268,.205,'xiuRelief')
  }
  nav.wall(x,z,w,d)
}

function cypressTree(zone:Zone,x:number,z:number,base:number,s:number){
  const {b,grove:v,rng:r}=zone
  const branch:Point=[x+.373*s,base+2.021,z-.141]
  b.stick([x,base,z],branch,.249,.185,'#725a47','bark',13)
  b.stick(branch,[x+s*.539,base+6.546,z-.37],.191,.053,'#6f5741','bark',11)
  for(let i=0;i<16;i++){
    const a=tau*i*.381,t=i/16,k=r.range(.312,1.182)*(1-.533*t)
    const end:Point=[x+.498*s+k*cos(a),base+2.318+t*4.284,z-.247+k*sin(a)]
    b.stick([x+.421*s,base+1.776+t*4.261,z-.211],end,.059,.019,'#604735','bark',7)
    v.shrub(end[0],end[2],r.range(1.074,2.013),r.pick(['#3d6235','#315a35','#467448']),undefined,end[1]-.374)
  }
}

function cycad(zone:Zone,x:number,y:number,z:number,height:number){
  const {b,rng:r}=zone
  b.cyl(x,y,z,.137,height,'#624c37','bark',12,.189)
  for(let i=0;i<51;i++){
    const a=tau*i*.382,rad=.137+.043*i/51
    b.oval(x+rad*cos(a),y+.119+i*(height-.121)/51,z+rad*sin(a),.035,.051,.035,i%3?'#795935':'#644532','bark',6,4,.22,.19)
  }
  for(let i=0;i<7;i++){
    const a=i*tau/7
    b.stick([x,y+height-.116,z],[x+.241*sin(a),y+height+.063,z+.241*cos(a)],.045,.027,'#544727','bark',8)
  }
  for(let i=0;i<26;i++){
    const a=tau*i*.381966,p=r.range(.701,1.372),q=r.range(-.47,.697)
    const pos=(u:number,k=0,offset=0):Point=>[x+p*u*cos(a)-k*sin(a),y+height+.626*sin(pi*u*.833)+q*u+offset,z+p*u*sin(a)+k*cos(a)]
    for(let j=0;j<15;j++){
      const t=j/15,s=(j+1)/15
      b.stick(pos(t),pos(s),.012,.011,'#778549','plain',5,false)
      if(j<2)continue
      for(const side of signs){
        const w=.186*sin(pi*t)+.024
        b.tri(pos(t),pos(s),pos(s+.126,w*side,.061),'#406938')
      }
    }
  }
}

function forewing(zone:Zone,s:number){
  const {b,nav}=zone,x=s*8.582,z=s===1?-6.784:-5.583,l=s===1?10.119:12.412
  b.at(x,front,z,-s*pi*.5,()=>{
    b.box(0,1.676,-.328,l,3.354,3.664,cream,'plaster')
    b.box(0,.365,1.517,l,.736,.194,'#9e917b','flagstone')
    b.box(0,2.752,1.591,l,.799,.263,red,'timber')
    for(let i=0;i<4;i++){
      const xx=(i-1.5)*l*.25
      b.box(xx,1.408,1.629,.973,2.308,.146,'#692b21','timber')
      windows(b,xx,1.897,1.692,.893,.887,3)
      b.box(xx,.847,1.723,.743,.769,.083,'#7b392b','timber')
      b.box(xx-l*.125,1.457,1.744,.116,2.824,.122,red,'timber')
      b.box(xx,2.811,1.752,2.109,.042,.074,'#b47249','timber')
    }
    b.box(0,.119,1.733,l,.238,.737,'#9b917e','flagstone')
    roof(b,l+.07,4.971,3.233,1.183)
  })
  nav.wall(x,z,l,4.351,-s*pi*.5)
}

function landing(zone:Zone){
  const {b,nav,grove:v}=zone
  // 中院的两株铁树、低层白墙和屋顶露台。
  const y=middle
  for(const s of signs){
    b.box(s*7.011,y+1.399,-15.911,2.94,2.82,6.667,cream,'plaster')
    b.box(s*7.011,y+.378,-15.911,3.073,.782,6.668,'#b5a086','flagstone')
    b.at(s*7.011,y,-15.911,pi*.5,()=>roof(b,6.873,3.981,2.955,1.071))
    nav.wall(s*7.011,-15.911,3.028,6.45)
    for(const z of [-13.741,-17.516])b.at(s*5.492,y,z,-s*pi*.5,()=>windows(b,0,1.52,0,1.24,1.381,4))
    flowerbed(zone,2.804*s,y,-14.626,1.986,1.504)
    cycad(zone,s*2.806,y+.433,-14.636,s===1?.862:1.077)
    v.shrub(s*3.288,-14.682,.681,'#577039','#d87971',y+.434)
    b.box(s*5.317,y+1.865,-20.773,8.361,3.726,3.658,cream,'plaster')
    b.box(s*5.317,y+.589,-20.697,8.439,1.177,3.921,'#887969','flagstone')
    for(const x of [2.768,4.814]){
      const xx=s*x
      windows(b,xx,1.857+y,-18.901,.861,1.318,3)
      b.box(xx,2.587+y,-18.868,1.036,.086,.173,gray,'xiuStone')
    }
    for(const xx of [1.944,5.896,8.764]){
      b.box(xx*s,y+1.778,-18.463,.258,3.552,.263,'#dfd7c7','plaster')
      nav.wall(xx*s,-18.461,.26,.27)
    }
    b.box(s*6.019,y+3.773,-20.797,7.136,.288,4.362,'#aa9b84','flagstone')
    nav.wall(s*5.232,-20.761,8.469,3.934)
    for(const i of [0,1,2])pot(zone,s*(3.271+i*.556),y,-18.247,.183,i!==0)
  }
  b.box(0,y+3.86,-20.873,19.233,.302,4.938,'#b3a997','flagstone')
  b.box(0,y+4.303,-18.439,19.207,.692,.235,'#e7e3d9','plaster')
  for(const s of signs){
    b.box(0,y+4.237,-22.431+s*.097,11.438,.081,.114,'#e7dbc5','xiuStone')
    b.box(s*3.346,court+1.337,-22.68,4.193,2.647,.129,'#bfb698','flagstone')
    for(const n of [2.05,3.856])b.at(s*n,court+1.473,-22.816,pi,()=>windows(b,0,0,0,1.206,1.49,4))
    b.box(s*4.798,court+1.411,-23.071,.228,2.814,.227,gray,'xiuStone')
    b.box(s*3.367,court+2.897,-22.841,4.412,.241,.725,cream,'plaster')
    b.box(s*3.366,court+2.751,-23.092,4.421,.08,.138,'#866144','timber')
    b.box(s*1.057,court+1.315,-21.502,.086,2.63,1.919,'#713b2d','timber')
    b.box(s*.967,court+1.227,-21.741,.031,2.207,.071,red,'timber')
    nav.wall(s*4.798,-23.071,.237,.238)
    b.at(s*6.461,y+4.011,-21.011,0,()=>{
      b.box(0,1.168,0,4.916,2.335,3.371,cream,'plaster')
      windows(b,0,1.279,1.729,.913,1.172,3)
      roof(b,5.68,4.341,2.4,1.16)
    })
  }
  for(let i=-18;i<=18;i++){
    const x=i*.286
    b.beam([x-.137,y+4.004,-22.474],[x+.137,y+4.493,-22.474],.057,.048,stone,'xiuStone')
    b.beam([x+.137,y+4.004,-22.474],[x-.137,y+4.493,-22.474],.057,.048,stone,'xiuStone')
  }
  b.box(0,y+4.531,-22.513,11.417,.112,.183,'#dbceb3','xiuStone')
  b.box(0,y+4.664,-18.433,19.34,.098,.329,gray,'xiuStone')
  b.light(0,y+1.822,-15.396,.611)
  gateSlot(b,0,court,-19.137,1.153,2.442,.113,.435,3.376)
  for(const s of signs){
    b.box(s*.993,court+1.167,-19.838,.105,2.396,1.892,red,'timber')
    nav.wall(s*1.037,-19.863,.125,2.148)
  }
  b.light(0,court+2.061,-18.971,1.271)
  b.box(0,court+2.978,-19.112,2.442,.511,.421,cream,'plaster')
  for(let j=0;j<4;j++)b.box(0,court+2.714,-19.164-j*.824,2.433,.152,.152,dark,'timber')
  b.box(0,court+2.612,-21.963,2.463,.176,.161,'#785242','timber')
  b.light(0,court+1.48,-21.816,.698)
  stairs(zone,0,y,-17.873,2.396,3,.168,.333,false,'#b8aa91')
  deck(zone,0,-20.686,2.499,3.649,court,.869,'#baa88f')
}

function balusters(b:Builder,x:number,y:number,z:number,w:number){
  for(const h of [.057,.536,1.007])b.box(x,y+h,z,w,.079,.095,'#934431','timber')
  const count=Math.round(w/.238)
  for(let i=0;i<count;i++){
    const xx=x+w*((i+.5)/count-.5)
    for(const h of [.079,.541]){
      b.turn(xx,y+h,z,[[.034,0],[.042,.059],[.027,.163],[.044,.217],[.026,.351],[.041,.417],[.036,.442]],i%2?azure:'#427183','timber',7)
    }
  }
}

function gallery(zone:Zone,s:number){
  const {b,nav}=zone
  const x=s*8.493,z=-28.851
  b.at(x,court,z,-s*pi*.5,()=>{
    b.box(0,4.314,-.177,14.115,3.244,4.168,red,'timber')
    b.box(0,2.978,.581,14.031,.181,5.012,red,'timber')
    // 南侧留出通往养晦园的横向过道。
    const gate=s<0
    for(let i=0;i<5;i++){
      const u=(i-2)*2.762
      if(!(gate&&i===3)){
        b.box(u,1.388,-.301,2.776,2.782,4.073,cream,'plaster')
        b.box(u,.451,1.798,2.772,.909,.158,'#746e65','masonry')
        windows(b,u,1.759,1.827,2.25,1.713,5,i%2===1)
      }else{
        for(const k of signs){
          b.box(u+1.314*k,1.412,-.01,.137,2.826,4.719,cream,'plaster')
          const p=b.point(u+1.314*k,0,-.011)
          nav.wall(p.x,p.z,4.726,.151)
        }
        b.light(u,1.971,.788,.786)
      }
      b.box(u-1.363,1.586,1.926,.136,2.803,.193,red,'timber')
      b.cyl(u-1.361,.029,2.965,.103,5.511,red,'timber',12)
      b.cyl(u-1.361,0,2.965,.139,.238,stone,'xiuStone',12)
      windows(b,u,4.376,2.023,2.381,2.294,5)
      balusters(b,u,3.051,2.91,2.773)
      const p=b.point(u,0,0),pole=b.point(u-1.361,0,2.965)
      nav.disk(pole.x,pole.z,.282)
      if(!(gate&&i===3))nav.wall(p.x,p.z,2.828,4.079,-s*pi*.5)
    }
    b.box(0,5.589,2.977,14.041,.218,.173,red,'timber')
    b.box(0,2.847,2.986,14.081,.237,.233,red,'timber')
    roof(b,14.45,6.808,5.843,1.152)
    b.light(-1.089,2.038,2.731,.798);b.light(4.28,2.182,2.738,.886)
  })
}

/** 六级半圆踏跺。实测照片中踏跺外宽约为正堂明间的两倍。 */
function roundSteps(zone:Zone,z:number){
  const {b,nav}=zone
  const n=6,r=2.203,run=.316,k=(hall-court)/n
  for(let i=0;i<n;i++){
    const y=court+(i+1)*k
    const p=(j:number,a:number,y:number):Point=>[cos(j*pi/38)*a,y,z+a*sin(j*pi/38)]
    for(let j=0;j<38;j++){
      const a=r-i*run,q=i===n-1?0:a-run
      b.quad(p(j,a,y-k),p(j+1,a,y-k),p(j+1,a,y),p(j,a,y),shade('#998c79',.86+.113*sin(i*2.31)),'xiuStone')
      if(q===0)b.tri(p(j,a,y),p(j+1,a,y),p(j,0,y),stone,'xiuStone')
      else b.quad(p(j,a,y),p(j+1,a,y),p(j+1,q,y),p(j,q,y),shade(stone,i%2?.903:1.022),'xiuStone')
      b.beam(p(j,a,y),p(j+1,a,y),.026,.03,'#cfc8bc','xiuStone')
    }
  }
  nav.decks.add(0,z+r*.5,r+.057,r*.5+.056,(x,p)=>{
    const d=Math.hypot(x,p-z)
    if(d>r||p<z)return -1e3
    return court+k*Math.min(n,1+Math.floor((r-d)/run))
  })
}

function mainHouse(zone:Zone){
  const {b,nav,grove:v}=zone
  const z=-34.122
  deck(zone,0,z-3.291,20.836,6.594,hall,1.918,'#c5bcaa')
  roundSteps(zone,z)
  for(const s of signs){
    stairs(zone,s*5.195,court,z+1.912,1.313,6,.173,.319,false,stone)
    for(let i=0;i<5;i++){
      const px=s*(1.725+i*.46)
      pot(zone,px,hall,z-.303,.174,i%3===0)
      v.tuft(px,z+.168,.461,'#4f8431','blade',court+.063)
    }
  }
  b.at(0,hall,z,0,()=>{
    b.box(0,2.611,-4.371,19.644,5.222,4.861,'#793528','timber')
    b.box(0,1.327,-1.83,18.993,2.652,.231,'#6e3427','timber')
    for(let j=-2;j<=2;j++){
      const x=j*2.624
      windows(b,x,1.549,-1.652,2.558,1.961,5,j!==0)
      if(j===0){
        b.box(x,1.201,-1.436,2.202,2.449,.123,'#211d1a','timber')
        b.box(x,.233,-1.343,2.311,.454,.144,'#763d29','timber')
        for(let i=-2;i<=2;i++){
          b.box(i*.421,1.426,-1.355,.047,2.159,.077,'#543329','timber')
          for(const h of [.656,1.747,2.348])b.box(i*.421,h,-1.32,.41,.039,.073,'#834c34','timber')
        }
      }
      for(const k of signs){
        b.box(x+k*1.191,1.483,-1.491,.131,2.924,.145,lacquer,'timber')
        screen(b,x+k*1.057,1.728,-1.361,.159,1.546,'longxiPanel')
      }
    }
    for(const s of signs){
      for(const p of [2.303,5.017,7.387]){
        const x=p*s
        b.cyl(x,0,-.647,.127,2.907,red,'timber',14)
        b.cyl(x,0,-.647,.167,.301,'#507781','glaze',14)
        for(const side of signs)b.beam([x,2.441,-.632],[x+.587*side,2.793,-.632],.088,.108,'#a57738','timber')
        nav.disk(x,z-.647,.324)
      }
      b.box(s*1.062,1.219,-1.272,.104,2.424,.194,dark,'timber')
      b.light(2.436*s,1.936,-.311,1.009)
    }
    b.box(0,2.791,-.676,18.677,.199,.244,red,'timber')
    b.box(0,2.947,-1.762,18.693,.149,3.896,'#582c24','timber')
    // 低矮的廊檐覆在两层正房前。
    b.quad([-8.918,2.986,.329],[8.918,2.986,.329],[8.918,3.733,-2.134],[-8.918,3.733,-2.134],tile,'tileRoof',[0,0,5.681,0,5.681,.711,0,.711])
    for(let i=-44;i<=44;i++){
      const x=i*.199
      b.stick([x,2.988,.367],[x,3.734,-2.157],.058,.058,shade(tile,1+.16*cos(i)),'xiuStone',8)
      b.beam([x,2.879,.332],[x,3.632,-2.15],.074,.069,red,'timber')
    }
    for(let i=-7;i<=7;i++){
      const x=i*.832
      if(Math.abs(i)<=1||Math.abs(i)===4)windows(b,x,4.351,-1.894,.838,1.276,2)
      else{
        b.box(x,4.344,-1.873,.702,1.271,.173,'#d4c4a7','plaster')
        screen(b,x,4.344,-1.754,.617,1.134,'inkOrchid','#dbd0ad')
      }
    }
    for(const s of signs){
      b.box(.967*s,1.183,-1.391,.127,2.392,.117,red,'timber')
      b.box(.724*s,1.161,-1.381,.036,2.331,.109,red,'timber')
      b.oval(3.41*s,2.319,-.742,.162,.198,.161,'#cf3d25','lantern',13,8)
      b.cyl(3.41*s,2.029,-.742,.011,.113,'#9c6936','timber',8)
      b.cyl(3.41*s,2.497,-.742,.009,.243,'#39291f','steel',7)
    }
    b.box(0,.412,-1.113,2.437,.056,.078,red,'timber')
    b.box(0,.757,-1.113,2.437,.062,.083,red,'timber')
    for(let i=-7;i<=7;i++)b.box(i*.164,.431,-1.102,.036,.821,.036,red,'timber')
    b.at(0,0,-4.084,0,()=>roof(b,20.214,6.243,5.168,1.176))
    b.light(0,2.121,-.848,1.214)
  })
  nav.wall(0,z-3.411,19.655,4.958)
}

export function courts(zone:Zone){
  const {b,nav,grove:v}=zone
  deck(zone,0,-6.917,21.732,10.885,front,1.47,'#c6bda8')
  deck(zone,0,-15.782,20.901,6.864,middle,1.573,'#cac2ac')
  deck(zone,0,-28.446,21.427,12.086,court,.963,'#bbae99')
  b.light(0,court+1.796,-22.918,.976)
  for(const s of signs){
    forewing(zone,s)
    gallery(zone,s)
    flowerbed(zone,s*3.081,court,-31.116,2.219,1.674)
    flowerbed(zone,s*3.287,court,-26.592,2.611,2.189)
    v.shrub(s*3.081,-31.166,1.156,'#587139',s===1?'#f6edda':'#e1759e',court+.473)
    v.shrub(s*3.156,-31.331,.974,'#617b40',s===1?'#fff1dc':'#c25978',court+.76)
    for(let i=0;i<4;i++)v.tuft(s*3.081+(i-1.5)*.36,-30.863,.781,'#557532','blade',court+.457)
  }
  cypressTree(zone,3.287,-26.594,court+.467,1)
  v.tree(-3.287,-26.594,9.13,'broad',{base:court+.387,hue:'#55743b',block:false})
  for(const s of signs)for(let j=0;j<3;j++)v.tuft(-3.287+s*.271,-26.535+.253*j,.793,'#466d33','fern',court+.459)
  b.turn(0,court,-25.264,[[.723,0],[.791,.116],[.792,.724],[.863,.788],[.864,.842],[.677,.842],[.652,.176],[0,.176]],'#aba497','xiuStone',8)
  b.cyl(0,court+.569,-25.264,.626,.012,'#435451','steel',8)
  nav.disk(0,-25.264,1.088)
  for(const s of signs){
    for(let i=0;i<12;i++){
      const a=i*tau/12
      const x=3.287*s+.951*cos(a),z=-26.594+.711*sin(a)
      v.shrub(x,z,.339,i%3?'#4c6831':'#5c7c2f',i%2===0?'#cf4b4a':undefined,court+.484)
    }
    b.box(4.917*s,court+.241,-32.238,.133,.483,.137,'#806247','timber')
    b.box(4.917*s,court+.422,-32.238,.142,.064,.151,'#ffda99','edgeLight')
    b.light(4.917*s,court+.512,-32.238,.453)
  }
  landing(zone)
  mainHouse(zone)
}
