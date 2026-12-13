import { blend, cos, ease, hills, noise, pi, sin, tau, type Point } from '../world/math'
import { pedestrian, visitor } from '../world/people'
import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { deck, signs } from './heritage/technique'
import { court, cream, finishes, front, gray, plaza, roof, stone } from './manor/craft'
import { blessingWall, manorEntrance } from './manor/front'
import { courts, windows } from './manor/residence'
import { garden, inPond } from './manor/garden'

export const manorTrip:Destination={
  id:'manor',name:'陇西世族庄园',district:'新平县',area:'耀南村 · 大平掌',theme:'人文',
  coord:[101.542208,24.016279],bearing:262,elevation:1948,mist:1.36,
  summary:'哀牢山半坡，白墙沿着山坎层层抬高。先从斜开的石门走进前院，绕过福字照壁，再去四合院看木楼，最后沿南边的过道去养晦园。',
  taste:['新平腌菜','青菜晾过，拌上盐、辣椒等作料，封进罐中慢慢发酵。酸辣味鲜，配一碗热饭刚好。'],
  spots:[
    {title:'庄园石门',pos:[4.057,8.538],look:[.714,5.036,.018],portraitPos:[4.872,10.647],portrait:[.719,5.412,.037],note:'门楼斜对着石阶。抬头看，三角山花下面有一方红底石额，从右往左读，正是“陇西世族”。'},
    {title:'福字照壁',pos:[.286,-3.355],look:[-.064,5.683,-12.38],portraitPos:[.789,-2.886],portrait:[0,5.519,-12.381],note:'照壁正中一个大大的“福”字，外面绕了一圈菱形回纹。石阶分向左右，绕到墙后就进了中院。'},
    {title:'中院铁树',pos:[-4.982,-14.377],look:[1.046,6.093,-16.581],portraitPos:[-4.918,-14.172],portrait:[-.432,6.112,-15.992],note:'铁树长长的羽叶从花台里伸出来。站在这里，能同时看到白墙上的小窗、平坦的露台和更高一层的灰瓦屋顶。'},
    {title:'四合院',pos:[.091,-22.938],look:[.006,7.25,-34.334],portraitPos:[.147,-23.286],portrait:[0,7.814,-34.57],note:'天井两旁的木楼，用蓝色栏杆连起二层的回廊。绕过八角石缸，正堂前的石阶像半轮月，一层层往里收。'},
    {title:'养晦园',pos:[-21.148,-22.117],look:[-21.146,6.946,-28.578],portraitPos:[-21.033,-21.961],portrait:[-21.13,6.797,-28.474],note:'水池的四角削去一截，成了八角形。窄石板从池边一直连到小亭，亭下只放得下一张小圆桌。'}
  ]
}

function packHorse(zone:Zone,x:number,z:number,angle:number,k:number){
  const {b,nav}=zone
  const metal='#534b37',deep='#39352b'
  b.at(x,plaza,z,angle,()=>{
    b.oval(0,.912,0,.251,.296,.617,metal,'steel',14,8,.026)
    b.oval(0,.935,.396,.229,.277,.269,metal,'steel',12,7)
    const head=k>1?.789:.652
    b.stick([0,.939,.374],[0,head,.753],.208,.114,metal,'steel',12)
    for(let j=0;j<9;j++){
      const t=j/8
      b.oval(0,1.153+(head-.953)*t,.397+.34*t,.083,.1,.057,'#463b30','steel',8,5)
    }
    b.stick([0,head,.728],[0,head-.271,1.01],.13,.079,metal,'steel',11)
    b.oval(0,head-.274,.999,.082,.091,.117,deep,'steel',8,6)
    for(const s of signs){
      b.stick([s*.074,head+.045,.727],[s*.111,head+.227,.686],.047,.011,deep,'steel',7)
      b.oval(s*.103,head-.048,.828,.024,.019,.023,'#27251b')
      b.line([[s*.117,head+.037,.69],[s*.117,head-.137,.849],[s*.083,head-.289,.993]],.019,'#90734f','steel',6)
      b.line([[s*.157,1.212,.183],[s*.27,.803,.181],[s*.162,.697,.151]],.026,'#9b7043','steel',6)
      b.line([[s*.291,1.089,-.082],[s*.374,.992,-.143],[s*.391,1.17,-.181]],.025,deep,'steel',6)
      for(let j=0;j<6;j++)b.cyl(s*.298,.822+.061*j,-.078,.182+.004*j,.016,'#453d31','steel',13)
      b.cyl(s*.298,.787,-.078,.176,.436,'#594934','steel',11,.201)
      b.cyl(s*.298,1.204,-.078,.218,.035,deep,'steel',12)
      for(let i=0;i<8;i++){
        const a=tau*i/8
        b.stick([s*.298+.174*cos(a),.811,-.078+.174*sin(a)],[s*.298+.201*cos(a),1.225,-.078+.201*sin(a)],.009,.008,'#695943','steel',5)
      }
      for(const end of signs){
        const hip:Point=[s*.131,.953,end*.387],knee:Point=[s*.134,.441,end*.432+.095*s]
        const foot:Point=[s*.136,.056,end*.412+.184*s]
        b.stick(hip,knee,.109,.056,metal,'steel',9)
        b.stick(knee,foot,.046,.042,metal,'steel',8)
        b.oval(foot[0],foot[1],foot[2]+.012,.067,.061,.081,deep,'steel',9,5)
      }
    }
    b.oval(0,1.174,-.061,.382,.08,.292,deep,'steel',12,5)
    b.stick([0,.971,-.516],[.036,.398,-.786],.065,.039,deep,'steel',9)
  },k)
  nav.wall(x,z,1.028,1.924,angle)
}

function setting(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  deck(zone,0,8.638,38.669,20.987,plaza,.793,'#b7aa96')
  for(let j=0;j<12;j++){
    const x=-14.81+j*2.735,z=15.784+.078*x
    b.box(x,plaza+.096,z,.561,.192,.526,gray,'flagstone')
    b.box(x,plaza+1.025,z,.328,1.858,.328,stone,'longxiAshlar')
    b.box(x,plaza+1.937,z,.429,.096,.419,gray,'xiuStone')
    b.box(x,plaza+2.059,z,.341,.148,.341,stone,'xiuStone')
    nav.wall(x,z,.564,.531)
  }
  b.beam([-18,plaza+.239,14.417],[18,plaza+.239,17.222],.443,.491,'#9b8c74','flagstone')
  nav.rail([-18,14.417],[18,17.222])
  packHorse(zone,6.308,2.437,-1.31,1.151)
  packHorse(zone,7.771,2.097,-1.143,.964)
  for(const s of signs){
    b.box(10.994*s,front+1.093,-10.684,.415,4.982,20.433,cream,'plaster')
    b.at(10.997*s,front,-10.684,pi*.5,()=>roof(b,20.811,.973,3.599,.282,'#71695b',false,.047))
    nav.wall(10.993*s,-10.684,.445,20.435)
    for(let j=0;j<4;j++){
      const x=s*(12.093+j*4.987)+(s<0&&j>1?-14:0),z=-4.416-j*6.289
      b.at(x,plaza,z,s*pi*.5,()=>{
        b.box(0,1.269,0,7.873,4.861,4.439,cream,'plaster')
        windows(b,0,1.471,2.241,4.763,1.511,9)
        roof(b,8.703,5.211,3.812,1.386,'#6e6c63',false)
      })
    }
    for(let j=0;j<13;j++){
      const x=s*(12.452+r.range(.383,3.773)),z=r.range(4.171,13.773)
      v.shrub(x,z,r.range(.721,1.297),'#4c7039',j%3===0?'#db836d':undefined,plaza)
    }
    v.tree(s*13.441,9.491,8.8,'broad',{base:plaza,hue:'#5e7c39'})
    v.tree(s*8.698,17.831,11.786,'broad',{base:plaza,far:true,hue:'#678048'})
  }
  // 东面坡地下接山村，西坡林缘紧贴正堂之后。
  for(let j=0;j<334;j++){
    const x=r.range(-64,62),z=r.range(-84,42)
    if(z> -43&&z<21&&x> -33&&x<25)continue
    if(z>24&&Math.abs(x)<15)continue
    v.tree(x,z,r.range(5.153,12.628),r.pick(['broad','broad','pine']),{far:true,hue:r.pick(['#3f653b','#527a38','#496435','#617b39'])})
  }
  for(let j=0;j<114;j++){
    const x=r.range(-32,21),z=r.range(-45.74,-41.93)
    v.shrub(x,z,r.range(1.131,3.525),'#476336',j%13===1?'#c96b67':undefined)
  }
  for(let j=0;j<27;j++){
    const x=r.range(-52,48),z=r.range(34,81),y=zone.h(x,z)-1.041
    b.at(x,y,z,r.range(-.476,.264),()=>{
      b.box(0,1.586,0,6.43,4.469,4.331,r.pick(['#e3dac6','#cbb08a','#b99d76']),'plaster')
      b.box(0,2.17,-2.187,4.293,.893,.121,'#685345','timber')
      roof(b,6.994,5.185,3.943,1.237,'#6b6660',false)
    })
  }
  b.light(1.718,plaza+1.471,7.224,.611)
  visitor(zone,223,[-4.616,plaza,6.931],2.51,'photos')
  visitor(zone,596,[5.664,front,-4.883],-2.613,'chat')
  visitor(zone,83,[-3.727,court,-28.577],1.726,'shopper')
  pedestrian(zone,179,[[-8.416,5.697],[-7.421,9.054],[-1.844,11.411],[6.742,11.889],[8.336,8.226],[9.577,10.132],[6.561,13.722],[-6.212,12.807]],.513,.816)
}

export function manor(zone:Zone){
  const {nav}=zone
  const height=(x:number,z:number)=>{
    if(inPond(x,z))return court-1.247
    const rise=plaza-.431+ease(-2,-10,z)*1.117+ease(-12,-17,z)*1.311+ease(-21,-25,z)*.579
    const slope=ease(-40,-82,z)*(38.16+13.665*hills(x*.042,z*.039))-ease(18.476,95,z)*(18.213+4.338*hills(x*.061,z*.041))
    return rise+slope+ease(34,79,Math.abs(x))*(6.218+4.351*hills(x*.042,z*.051))
  }
  zone.land(height,(x,z)=>{
    const k=noise(x*.141,z*.083)
    return [blend('#506934','#8a853f',.451+.264*k),.87,.211,.1]
  },'forest')
  nav.within=(x,z)=>{
    if(z< -38.116||z>16.55||x< -28.69||x>13.721)return false
    if(inPond(x,z))return Math.abs(x+21.13)<.544||Math.hypot(x+21.13,z+28.374)<1.245
    if(x< -10.562)return z< -21.795&&z> -35.479&&(x< -11.617||Math.abs(z+31.607)<1.066)||z>2.116&&x> -15.716
    if(z> -1.541)return true
    if(z> -11.821)return Math.abs(x)<7.814
    if(z> -18.553)return Math.abs(x)<5.912
    if(z> -22.231)return Math.abs(x)<1.138
    return Math.abs(x)<10.624
  }
  finishes(zone)
  manorEntrance(zone)
  blessingWall(zone)
  courts(zone)
  garden(zone)
  setting(zone)
  zone.via.set(4,[[-5.031,-28.011],[-5.084,-31.644],[-13.631,-31.601],[-16.192,-29.897],[-16.487,-23.276]])
  zone.via.set(0,[[-16.594,-23.224],[-16.317,-31.468],[-5.217,-31.571],[-5.156,-28.143],[-1.623,-26.46],[.041,-22.817],[.113,-17.412],[4.983,-16.465],[5.061,-11.548],[4.899,-8.619],[.423,-.756],[1.757,2.581]])
}
