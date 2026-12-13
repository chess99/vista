import type { Zone } from '../../world/zone'
import type { Builder } from '../../world/mesh'
import { cos, pi, sin, tau, shade, polar, type Point } from '../../world/math'
import { marketReturns, stallGuests } from './returns'
import { flowerTerraces } from './terraces'
import { visitor, pedestrian } from '../../world/people'
import { sign } from '../../world/shopfront'
import { ceramic } from '../../world/outdoors'
import { veil } from '../../render/effects'
import { brick, iron, cream, pointOnLane, floor, LampGrid, table, planter, laneYaw, outline, windows } from './detail'

const staff=new WeakMap<Zone,number[][]>()
function backOfHouse(zone:Zone){
  if(!staff.has(zone))staff.set(zone,[])
  return staff.get(zone)!
}
const menu=[
  ['昭通小串','烤饵块','石屏豆腐','峨山舂鸡','鲜榨木瓜水','玫瑰冰粉','玉溪凉米线','炸洋芋'],
  ['铁板烧','铁板鱿鱼','小锅米线','炸串','傣味烧烤','烤乳扇','卤面','冰稀饭'],
  ['鲜花饼','咖啡','手工米线','砂锅煮品','花腰小吃','现烤小饼','云南小吃']
]
function bowls(zone:Zone,x:number,z:number,h:number,tone:string){
  const {b,rng:r}=zone
  ceramic(b,x,h,z,.128,.112,'#fff9f0','bowl')
  b.cyl(x,h+.08,z,.111,.01,'#eed5ad','plain',12)
  for(let k=0;k<8;k++)b.oval(x+r.range(-.06,.06),h+.099,z+r.range(-.064,.05),.029,.019,.036,k%2?'#49692a':tone,'plain',6,3)
  for(const s of [-1,1])b.beam([x-.03,h+.104,z+.014*s],[x+.199,h+.167,z-.016+s*.024],.009,.008,'#694734')
}
function copper(g:Builder,x:number,y:number,z:number){
  for(let i=0;i<3;i++){
    const dx=x+(i-1)*.437
    g.cyl(dx,y,z,.164,.07,'#3e3933','steel',12)
    g.turn(dx,y+.054,z,[[.07,.008],[.141,.055],[.182,.149],[.171,.172],[.156,.16],[.118,.063],[.006,.039]],'#d98d52','glaze',14)
    g.cyl(dx,y+.156,z,.145,.009,'#cb9950','plain',12)
    g.stick([dx,y+.154,z-.159],[dx,y+.659,z-.227],.013,.018,'#81482b','steel',7)
    g.stick([dx,y+.411,z-.196],[dx,y+.698,z-.237],.026,.031,'#392922','steel',7)
  }
}
function stall(zone:Zone,j:number,side:number,title:string,withCanopy:boolean){
  const {b,rng:r}=zone
  const x=0,d=-2.73,w=4.115
  const tint=r.pick(['#233637','#252833','#5e382c','#435462','#392d29','#743b27'])
  b.box(x,1.61,d,w,3.21,.45,'#734c34','timber')
  b.box(0,1.858,-2.312,3.731,1.763,.104,'#303835','steel')
  b.box(0,1.735,-2.223,3.616,1.479,.064,r.pick(['#393949','#7a6b58','#504c3c']),'glass')
  b.box(0,3.079,-1.376,4.17,.122,3.174,cream,'displayCase')
  b.box(0,.451,.168,3.97,.851,.899,'#9c643c',side===1?'timber':'masonry')
  b.box(0,.916,.143,4.02,.098,.973,'#c5b699','steel')
  for(const s of [-1,1]){
    b.box(s*1.958,1.61,.239,.092,3.24,.142,iron,'steel')
    b.box(s*1.664,1.251,.679,.037,.618,.04,iron)
    b.box(s*1.801,2.462,.574,.131,.191,.143,iron)
    b.box(s*1.801,2.367,.574,.109,.017,.107,'#ffffdd','ceilingLamp')
  }
  for(const s of [-1,1])b.box(s*1.995,1.66,-1.246,.069,3.18,2.531,tint,'timber')
  b.box(0,.973,-1.996,3.91,.852,.498,'#c6b6a9','steel')
  for(let i=0;i<5;i++)b.cyl(-1.211+i*.46,1.412,-1.976,.077,.272,r.pick(['#863b1a','#7c9434','#ac653b','#815c33']),'glaze',7)
  const hot=j%3===1||title==='小锅米线'
  if(hot){
    copper(b,.49,.963,.236)
    const steam=b.point(.49,1.441,.316)
    veil(zone,[steam.x,steam.y,steam.z],[1.35,.972],laneYaw+(side>0?pi:0),'#fffbf6',.57,true)
  }else{
    for(let k=-3;k<=3;k++){
      const xx=k*.385
      b.box(xx,1.084,.236,.341,.138,.59,'#c4b6a6','steel')
      b.box(xx,1.167,.236,.293,.021,.456,r.pick(['#b34d2e','#c4b749','#bb9647','#97ac61','#924a27','#d69a57']))
      for(let i=0;i<4;i++)b.stick([xx+i*.064-.086,1.174,.442],[xx+i*.064-.086,1.348,.064],.012,.014,'#dca258','plain',5)
    }
    b.box(0,1.337,.693,3.29,.69,.027,'#717d7a','glazing')
    b.box(0,1.699,.684,3.312,.037,.081,'#c1b9ac','steel')
  }
  for(let k=0;k<3;k++)bowls(zone,-1.621+k*.252,.286,.963,'#b74323')
  b.box(0,2.317,.178,3.61,.286,.147,'#ebccb0','displayCase')
  for(let k=-3;k<=3;k++){
    const xx=k*.497
    b.oval(xx-.061,2.319,.261,.123,.086,.017,r.pick(['#95552a','#a7852c','#7e762f','#ab3b1c']),'plain',8,5)
    b.box(xx+.131,2.338,.272,.15,.027,.019,tint)
    b.box(xx+.131,2.282,.272,.12,.023,.019,tint)
  }
  b.box(0,2.773,.264,4.088,.698,.338,tint,'steel')
  sign(zone,title,0,2.765,.451,2.937,.631,{ground:tint,ink:r.pick(['#ffdf98','#fff9dd','#fff8de']),weight:700,face:j%3===1?'brush':'modern'})
  outline(b,[-1.966,2.405,.459],[1.966,2.405,.459],.049,'#ffe8b2')
  b.box(0,3.186,.531,4.147,.114,1.143,tint,'steel')
  b.light(0,1.775,1.14,.764)
  const keeper=b.point(j%2?.54:-.71,.019,-.638)
  backOfHouse(zone).push([564+j*221+side,keeper.x,keeper.z,laneYaw+(side===1?pi:0)])
  if(withCanopy){
    const tone=r.pick(['#764338','#3a5648','#86463c','#dccda3','#405749'])
    for(const s of [-1,1])b.stick([1.845*s,3.126,.529],[1.845*s,2.66,1.442],.017,.017,iron,'steel',6)
    b.quad([-2,3.114,.471],[2,3.114,.471],[2,2.807,1.621],[-2,2.807,1.621],tone,'plaster')
    b.box(0,2.743,1.603,4,.158,.043,tone)
  }
  if(j%2===1){
    sign(zone,title,1.65,1.469,.799,.501,.721,{ground:'#eee0ac',ink:'#ad3320',vertical:true})
    b.box(1.763,.33,.91,.682,.644,.394,r.pick(['#a34532','#e6ad44','#698b4c']),'steel')
  }
}
function parasol(g:Builder,x:number,z:number,col:string,open:boolean){
  g.cyl(x,0,z,.038,2.931,'#614636','steel',8)
  if(open){
    g.turn(x,0,z,[[1.477,2.059],[1.473,2.219],[.93,2.601],[.066,2.911]],col,'plaster',10)
    for(let j=0;j<10;j++){
      const a=tau*j/10
      g.stick([x,2.841,z],[x+1.471*cos(a),2.194,z+1.471*sin(a)],.011,.012,'#544338','plain',4)
    }
  }else{
    g.turn(x,0,z,[[.234,.79],[.081,1.583],[.173,2.352],[.102,2.689],[.241,2.69],[.05,2.926]],col,'plaster',12)
    for(let j=0;j<10;j++){
      const a=j*tau/10,mid=[x+cos(a)*.084,1.575,z+sin(a)*.084] as Point
      g.tri(mid,[x+.27*cos(a-.31),.714+.128*sin(j*4),z+.27*sin(a-.31)],[x+.286*cos(a),.854,z+.288*sin(a)],shade(col,.71+j*.041))
      g.stick(mid,[x+.116*cos(a+.367),2.76,z+.127*sin(a+.367)],.015,.016,shade(col,.721),'plain',4)
    }
    g.cyl(x,1.612,z,.111,.089,'#472d32','plain',9)
  }
}
function dining(zone:Zone,x:number,z:number,tint:string,open:boolean,bay:number,side:number){
  const {b}=zone
  b.at(x,0,z,0,()=>{
    table(zone,0,0,2.43,.856,.762)
    for(const s of [-1,1]){
      table(zone,0,.787*s,2.416,.351,.426)
      const guests=(bay+side)%4!==1&&bay!==0
      const at=s===side?.579:-.511
      if(guests&&(s===side||bay%3!==0)){
        bowls(zone,at,s*.176,.773,bay%3===0?'#bd7042':'#a34324')
        b.cyl(.997*Math.sign(at),.779,s*.191,.051,.137,bay%2?'#efe5ce':'#a55532','glaze',8)
      }
    }
    if(bay%3!==1||side===1){
      const xx=bay%2?-.862:.866
      b.box(xx,.841,.037,.217,.141,.166,bay%2?'#99523c':'#486758','timber')
      b.box(xx+.032,.918,.037,.088,.061,.015,'#f1ede6')
    }
    if((bay+side)%3===0){
      const xx=bay%2?.857:-.901
      for(let i=0;i<3;i++){
        b.cyl(xx,.769,i*.131-.144,.057,.151,['#905735','#c59245','#874b33'][i],'glaze',7)
        b.cyl(xx,.916,i*.131-.144,.049,.035,'#e3d5b1','plain',7)
      }
    }
    if(bay===0||bay===3||bay===5){
      b.cyl(.394,.781,.078,.071,.177,'#cb9f70','timber',7)
      for(let i=0;i<8;i++)b.stick([.394,.842,.079],[.387+.058*cos(i*1.54),1.098+.028*sin(i),.069+.054*sin(i*2.15)],.008,.007,'#91542d','plain',4)
    }
    if(!(bay===1&&side===1||bay===3&&side===-1))parasol(b,0,0,tint,open)
    const p=b.point(0,0,0)
    zone.nav.wall(p.x,p.z,2.396,1.924,laneYaw)
    zone.grove.shadow(p.x,.131,p.z,2.63,2.23)
  })
}

function bowlMarket(zone:Zone,lights:LampGrid){
  const {b,rng:r,nav}=zone
  // The evergreen-wrapped central support and single-colour radial strings.
  const n=42,px=11.151
  b.at(px,0,0,0,()=>{
    const H=7.84
    b.cyl(0,0,0,1.592,.342,'#a06b45','masonry',42)
    b.cyl(0,.289,0,1.523,.087,'#756153','timber',42)
    b.cyl(0,.32,0,1.411,H-.355,'#3a522f','meadow',48,.222)
    b.cyl(0,H-.131,0,.261,.161,'#4b422f','steel',28)
    // The centre is a trellis, with vertical strings of fairy lights caught in the climbing plants.
    for(let j=0;j<36;j++){
      const a=j*tau/36
      const cord:Point[]=[]
      for(let k=0;k<19;k++){
        const t=k/19
        const q=a+.007*sin(t*18+j)
        const radius=1.439-t*1.217
        const y=.361+(H-.317)*t
        const pt:Point=[cos(q)*radius,y,sin(q)*radius]
        cord.push(pt)
        if((j+k*3)%4===1){
          const p=b.point(...pt)
          zone.grove.shrub(p.x,p.z,r.range(.241,.378),r.pick(['#637043','#486233','#2d4d38']),k%3===2?'#d56375':undefined,p.y)
        }
        if(j%2===k%2){
          const u=radius+.106+.021*cos(j+k*2)
          const color=j%7===1?'#e46842':'#ffda82'
          b.oval(cos(q)*u,y,sin(q)*u,.027,.035,.027,color,'edgeLight',5,3)
          const p=b.point(cos(q)*u,y,sin(q)*u)
          lights.glow([p.x,p.y,p.z],color,.379)
        }
      }
      b.line(cord,.009,'#584833','plain',4)
    }
    for(let i=0;i<25;i++){
      const [x,z]=polar(0,0,1.634,tau*i/25)
      planter(zone,x,.011,z,.797,i%3?'#ea7b8e':'#ffd783')
    }
    const nodes:Point[]=[]
    for(let i=0;i<n;i++){
      const a=tau*(i+.32)/n,c=cos(a),s=sin(a)
      const span=Math.min(16.61,13.41/Math.max(Math.abs(s),Math.abs(c)))
      const end:Point=[span*c,4.931,span*s]
      nodes.push(end)
      lights.wire([.21*c,H,.21*s],end,22,1.14,i,false,true)
      if(i%7===0){
        b.cyl(span*c,.01,span*s,.054,4.99,'#414042','steel',7)
        const p=b.point(span*c,0,span*s)
        nav.disk(p.x,p.z,.18)
      }
    }
    b.line([...nodes,nodes[0]],.024,'#463c36','steel',5)
    b.light(0,5.33,0,1.921)
    const p=b.point(0,0,0)
    nav.disk(p.x,p.z,1.91)
  })
  for(let j=0;j<4;j++){
    if(j===1)continue
    const x=j*4.086+8.612
    b.at(x,0,13.24,pi,()=>stall(zone,j,1,menu[2][j],true))
    const p=b.point(x,0,14)
    nav.wall(p.x,p.z,4.196,4.33,laneYaw)
  }
}
function coveredLane(zone:Zone,lights:LampGrid){
  const {b,nav}=zone
  const from=25.171,width=4.117
  for(const side of [-1,1]){
    const dist=side===-1?6.794:5.578
    for(let i=0;i<8;i++){
      const x=from+width*(i+.5),z=dist*side
      b.at(x,0,z,side<0?0:pi,()=>{
        stall(zone,i,side,menu[side<0?0:1][i],i%3===2)
        if(side===1){
          for(const k of [-1,1])b.beam([width*k*.503,3.243,.883],[0,4.541,.883],.128,.122,cream,'timber')
          b.tri([-width*.5,3.211,.85],[width*.5,3.211,.85],[0,4.483,.85],brick,'masonry')
          for(const k of [-1,1]){
            outline(b,[width*k*.503,3.265,.981],[0,4.566,.981],.055)
            b.quad([0,4.514,.983],[0,4.514,-3.214],[k*2.081,3.236,-3.214],[k*2.081,3.236,.983],'#753932','metalRoof',[0,0,0,1.4,1,1.4,1,0])
          }
        }else{
          b.cyl(-2.06,0,1.93,.089,4.672,'#b48856','timber',10)
          b.box(0,4.47,1.93,4.17,.238,.187,'#ab8456','timber')
          b.box(0,4.913,-.437,4.141,1.839,.186,'#8894a2','glass')
          b.beam([-2.048,4.453,1.927],[-2.048,6.549,-1.197],.144,.114,iron,'steel')
          b.quad([-2.048,4.507,2.016],[2.076,4.507,2.016],[2.076,6.59,-1.241],[-2.048,6.59,-1.241],'#674e44','metalRoof')
          b.quad([-2.046,6.59,-1.241],[2.076,6.59,-1.241],[2.076,4.5,-4.416],[-2.046,4.5,-4.416],'#674e44','metalRoof')
          b.box(0,5.943,-.046,4.139,.083,.093,iron,'steel')
        }
      })
      const p=b.point(x,0,z+side*1.066)
      nav.wall(p.x,p.z,4.168,3.641,laneYaw)
      if(side===-1){
        const q=b.point(x-2.06,0,z+1.93)
        nav.disk(q.x,q.z,.217)
      }
    }
    for(let j=0;j<8;j++){
      const x=26.936+j*4.125+(side>0?.22:0)
      dining(zone,x,side*2.112,side>0?j%2===0?'#8a2042':'#374840':j%3===2?'#385552':'#b03737',(j+side)%4===1&&j>0,j,side)
    }
    const p=b.point(from,0,side*4.7)
    nav.disk(p.x,p.z,.081)
  }
  for(let i=0;i<18;i++){
    const z=i*.577-4.929
    lights.wire([24.92,5.765,z],[58.234,5.767,z],44,.71,i,false,false,true)
  }
  for(let i=0;i<9;i++){
    const x=from+i*4.117
    b.stick([x,5.818,-5.257],[x,5.818,5.381],.026,.026,iron,'plain',5)
    for(const side of [-1,1])b.cyl(x,3,side*5.233,.042,2.864,iron,'steel',6)
  }
  b.at(62.32,0,0,-pi/2,()=>{
    b.box(0,1.67,-1.5,14.67,3.36,3.144,'#aa764c','masonry')
    for(let j=-1;j<=1;j++)windows(b,j*4.061,1.586,.128,3.726,2.318,4)
    b.box(0,3.582,0,14.71,.171,5.516,'#74564c','metalRoof')
    const p=b.point(0,0,-1.28)
    nav.wall(p.x,p.z,14.79,3.46,laneYaw-pi/2)
  })
}

/** The pink return of the hotel is the terminating mass of the aerial view. */
export function foodDistrict(zone:Zone,lights:LampGrid){
  const {b}=zone
  b.at(0,floor,-17,laneYaw,()=>{
    bowlMarket(zone,lights)
    coveredLane(zone,lights)
    marketReturns(zone,lights)
    for(let i=0;i<2;i++){
      b.at(72.1+i*4.369,0,-7.85+i*16.96,-pi/2+i*.371,()=>{
        const h=i?18.99:12.32
        b.box(0,h/2,-5.61,22.15,h,11.22,'#d7867b','plaster')
        for(let j=0;j<Math.floor(h/3);j++){
          b.box(0,3*j+.594,.026,22.132,.104,.521,cream)
          for(let k=-3;k<=3;k++)windows(b,k*3.039,3*j+1.872,.074,2.162,1.944,3)
        }
        if(i)sign(zone,'合和酒店',.38,h+.658,.082,8.327,1.421,{transparent:true,ink:'#cc342c',weight:700})
      })
    }
  })
  for(const [x,z] of [[34.91,10.11],[24.07,25.662],[41.518,10.969],[54.89,10.08],[39.46,-37.81]]){
    zone.grove.tree(x,z,10.36,'palm')
  }
  flowerTerraces(zone,lights)
  stallGuests(zone)
  for(const [seed,x,z,yaw] of backOfHouse(zone))visitor(zone,seed,[x,.137,z],yaw,'host',false)
  for(let i=0;i<8;i++){
    for(const side of [-1,1]){
      const x=26.936+i*4.125+(side>0?.22:0)
      const seat=i%3===0?1:2
      if((i+side)%4!==1&&i!==0){
        visitor(zone,110*i+12+side,pointOnLane(x+.58,.135,side*(2.112+.787)),laneYaw+(side>0?pi:0),'seated',false)
        if(seat>1)visitor(zone,255*i+41-side,pointOnLane(x-.48,.135,side*(2.112-.787)),laneYaw+(side<0?pi:0),'seated',false)
      }
      if(i===2||i===4||i===7){
        const p=pointOnLane(x-1.753,.14,(side>0?3.613:-4.318))
        visitor(zone,711+i*13+side,p,laneYaw+(side<0?pi:0),'shopper')
      }
    }
  }
  const tour=(s:number,z:number):[number,number]=>{const q=pointOnLane(s,0,z);return [q[0],q[2]]}
  const alley=[tour(27,.615),tour(37,.618),tour(50,.594),tour(57,0),tour(49,-.561),tour(32,-.626),tour(26.2,-.618),tour(24.07,-.322)]
  const plaza=Array.from({length:12},(_,i)=>tour(11.151+9.272*cos(tau*i/12),8.741*sin(tau*i/12)))
  for(let j=0;j<5;j++)pedestrian(zone,717+j*173,alley,(j+.152)/5,1.127)
  for(let j=0;j<5;j++)pedestrian(zone,1917+j*121,plaza,(j+.402)/5,1.074)
  for(const [i,u,v,rot] of [[38,6.328,.127,1.76],[125,7.19,-.962,-.74],[99,18.6,-2.01,-1.12],[565,18.47,-2.99,-.51],[472,6.79,5.06,2.74],[87,7.54,5.69,-1.74],[114,18.7,10.3,-.02]]){
    visitor(zone,i,pointOnLane(u,.137,v),rot,i%2?'chat':'photos')
    const p=pointOnLane(u,0,v)
    zone.nav.disk(p[0],p[2],.542)
  }
  const center=pointOnLane(11.151,floor,0)
  zone.grove.shadow(center[0],center[1],center[2],4.38,4.38)
}
