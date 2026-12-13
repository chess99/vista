import { Group } from 'three'
import { blend, clamp, cos, distanceTo, ease, hills, mix, noise, pi, Random, shade, sin, tau, type Point, type XZ } from '../../world/math'
import { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { bench } from '../../world/outdoors'
import { visitor, pedestrian } from '../../world/people'
import { boardwalk, dawnRedwood, greenway, lookout } from './marsh'
import { solarPost } from './craft'
import { gulls, restingGull, swimmingGull } from './birds'

const lane=(x:number)=>25.763+1.832*sin(x*.063)+.038*x
const deck=.995
const corner:XZ=[-14.142,-20.61]
const route:XZ[]=[[-14.142,18.227],corner,[-9.872,-24.274],[21.996,-24.274],[26.218,-19.836],[26.218,21.528]]

export const qiluLake:Destination={
  id:'qilu',name:'杞麓湖',district:'通海县',area:'湖畔湿地',theme:'湖泊',
  coord:[102.754,24.138],bearing:3,elevation:1797,
  summary:'杞麓湖在通海坝子北面。冬天，金褐色的芦苇沿堤铺开，木桩上歇满了越冬的红嘴鸥。沿栈桥走回南岸，是紧挨着村镇的大片菜田。',
  taste:['通海萝卜丝','萝卜切丝晾晒，拌入盐和辣椒，揉匀腌制。酸辣里还留着一点甜脆，当地人常拿它配粥。'],
  spots:[
    {title:'木桩观鸥',pos:[-17.109,-23.38],look:[-27.71,1.129,-33.887],portrait:[-25.119,1.292,-31.827],note:'冬天的红嘴鸥头部转白，眼后留一块深色斑。水面上一排排木桩是它们歇脚的地方，有的把头埋进翅膀里，有的迎风飞起。'},
    {title:'湖上栈桥',pos:[-5.96,-24.237],look:[21.281,2.019,-23.312],portrait:[17.447,1.876,-24.217],note:'褐色木栏沿着桥面伸向远处。格栅之间漏下来的光，在脚边和水面上排出两道长短不同的影子。'},
    {title:'芦花浅滩',pos:[25.571,4.971],look:[11.334,1.73,-3.163],portrait:[14.113,1.632,-2.154],note:'冬苇的叶子渐渐枯黄，浅滩露出一块块小洲。风吹过来，最先动的是芦秆顶端轻软的花穗。'},
    {title:'通海坝菜田',pos:[13.981,lane(13.981)+1.546],look:[5.799,1.143,51.778],portrait:[7.773,1.371,51.331],note:'湖堤这边的地势很平，细沟和田埂把土地分成狭长的菜畦。绿叶、红土和白色棚膜一直铺到山下的村镇。'}
  ]
}

const islands=[
  [8.64,-1.87,12.797,5.516,.216],
  [-3.521,8.373,8.441,3.82,-.136],
  [18.457,12.413,6.136,3.243,.374],
  [-42.151,1.443,12.139,4.827,-.611],
  [53.771,-12.664,17.247,6.641,-.147],
  [75.367,-23.626,14.366,4.167,-.441],
  [-31.761,-46.343,6.277,2.953,-.211]
]

const shore=(x:number)=>lane(x)-11.629+1.361*sin(x*.173)+1.578*cos(x*.307)
function ground(x:number,z:number){
  const d=z-shore(x),u=z-lane(x)
  const n=noise(x*.227,z*.179)
  if(z< -60)return mix(-7.911,1.15,ease(-112,-139,z+4.422*sin(x*.033)))
  if(u> -5.541){
    const road=mix(1.797,.631,ease(2.321,8.071,u))
    const ditch=ease(7.141,8.384,u)*ease(11.368,9.977,u)
    const back=ease(85,143,z)*(7.711+3.143*hills(x*.041,z*.044))
    const channel=Math.min(Math.abs(x+14.142),Math.abs(x-26.218))
    const end=x<0?21.64:24.941
    const approach=ease(3.177,1.281,channel)*ease(end+.242,end-2.73,z)
    return road-ditch*1.817+back-approach*.917
  }
  let y=clamp(d*(d>0?.318:.431),-7.843,1.788)+n*.127
  if(z> -54&&Math.abs(x)<99){
    let lift=0
    for(const [cx,cz,rx,rz,a] of islands){
      if(Math.abs(cx-x)>rx+9.116||Math.abs(cz-z)>rz+12.673)continue
      const dx=(x-cx)*cos(a)+(z-cz)*sin(a),dz=(z-cz)*cos(a)-(x-cx)*sin(a)
      const k=Math.hypot(dx/rx,dz/rz)+.127*n+.051*sin(x*.938+z*.347)
      lift=Math.max(lift,ease(1.388,.518,k))
    }
    y=mix(y,Math.max(y,.448+.207*n),lift)
  }
  const channel=Math.min(Math.abs(x+14.142),Math.abs(x-26.218))
  return mix(y,Math.min(y,.788),ease(3.177,1.281,channel))
}

function promenade(zone:Zone){
  const {b,nav}=zone
  boardwalk(zone,route,{width:2.478,elevation:deck,rail:'stiles',gaps:p=>p===corner?4.787:0,cap:'#664c3b',planks:'#ad815f'})
  const [x,z]=corner,r=4.787
  lookout(zone,x,z,deck,r,'#9c795c')
  const count=35
  for(let j=0;j<count;j++){
    const a=tau*j/count,c=tau*(j+1)/count
    const p=(u:number,h:number):Point=>[x+(r-.144)*cos(u),deck+h,z+(r-.144)*sin(u)]
    const [u,,v]=p((a+c)*.5,0)
    if(distanceTo(u,v,route)<1.228)continue
    const i0=p(a,0),i1=p(c,0)
    nav.rail([i0[0],i0[2]],[i1[0],i1[2]],.159)
    for(const h of [.173,.867,1.054])b.beam(p(a,h),p(c,h),.083,.074,'#514239','timber')
    for(const q of [a,c]){
      const [xx,,zz]=p(q,0)
      b.box(xx,deck+.55,zz,.102,1.14,.116,'#524137','timber',q)
      b.box(xx,deck+1.137,zz,.154,.044,.148,'#574437','timber',q)
    }
    for(let k=1;k<5;k++)b.beam(p(mix(a,c,k/5),.17),p(mix(a,c,k/5),.848),.042,.047,'#554136','timber')
  }
  for(const x of [7.168,9.468]){
    b.box(x,deck+.318,-23.258,.286,.511,.147,'#a73521','steel')
    b.box(x,deck+.621,-23.258,.211,.082,.104,'#8f402b','steel')
  }
  for(const x of [-14.142,26.218]){
    const start=x<0?18.227:21.528
    const end=start+3.413
    const p=(t:number,s:number,h:number):Point=>[x+s*1.243,mix(deck,1.853,t)+h,mix(start,end,t)]
    b.quad(p(0,-1,-.032),p(1,-1,-.032),p(1,1,-.032),p(0,1,-.032),'#5d4736','timber')
    for(let j=0;j<17;j++){
      const a=j/17,c=(j+.978)/17
      b.quad(p(a,-1,0),p(c,-1,0),p(c,1,0),p(a,1,0),'#9f7454','timber')
    }
    for(const s of [-1,1]){
      const [xx,,zz]=p(0,s,0)
      for(let i=0;i<=4;i++)b.beam(p(i/4,s,-.061),p(i/4,s,1.065),.109,.107,'#51433a','timber')
      for(const h of [.143,1.013])b.beam(p(0,s,h),p(1,s,h),.085,.079,'#51433a','timber')
      b.beam(p(0,s,-.129),p(1,s,-.129),.157,.282,'#654c3a','timber')
      nav.rail([xx,zz],[xx,end],.171)
    }
    nav.path([x,start],[x,end],2.477,deck,1.853)
  }
  greenway(zone,lane,1.847,4.286)
  // A modest life ring on the inner rail, with a dark mounting bracket.
  for(const [x,z] of [[-13.073,-5.442],[25.157,-8.161]]){
    const ring:Point[]=Array.from({length:27},(_,i)=>[x,deck+.624+.323*sin(i*tau/26),z+.323*cos(i*tau/26)])
    for(let i=0;i<26;i++)b.stick(ring[i],ring[i+1],.058,.061,i%6===0?'#f7e4cb':'#c14228','plain',7,false)
    b.box(x,deck+.923,z,.152,.109,.077,'#775540','timber')
  }
}

/** Coarse cut timbers in staggered curved rows form the birds' resting area. */
function birdRoost(zone:Zone){
  const {b}=zone,r=new Random(107227)
  const post=(x:number,z:number,h:number,radius:number,detailed:boolean,occupied:boolean)=>{
    const dx=r.range(-.267,.199),dz=r.range(-.175,.191)
    const tone=r.pick(['#96816a','#695844','#887968','#948b79','#6e655d'])
    const a:Point=[x-dx,-.711,z-dz],c:Point=[x,h,z]
    const n=detailed?10:6
    b.stick(a,c,radius*1.049,radius,tone,'bark',n)
    b.cyl(x,h-.013,z,radius*.937,.017,'#b19e85','timber',n)
    if(detailed){
      for(let j=0;j<4;j++){
        const t=j*pi*.5+.172
        const u=.941*radius*cos(t),v=.944*radius*sin(t)
        b.stick([x+u-dx*.61,.076,z+v-dz*.61],[x+u,h+.027,z+v],.014,.008,shade(tone,.669),'bark',5,false)
      }
      b.cyl(x,h+.001,z,radius*.542,.006,'#978266','timber',9)
    }
    if(occupied)restingGull(zone,x,h+.012,z,r.range(-2.481,2.641),r.range(.904,1.128),detailed&&Math.abs(cos(x+z))>.987)
  }
  for(let j=0;j<41;j++){
    const t=j*tau/41
    const u=5.879*cos(t),v=3.118*sin(t)
    const x=-25.926+u*.756+v*.657+r.range(-.162,.171)
    const z=-32.563-u*.657+v*.756+r.range(-.162,.16)
    post(x,z,r.range(.742,1.419),r.range(.094,.138),true,j%6!==2)
  }
  for(let j=0;j<17;j++){
    const u=(j-8)*.533
    const x=-25.316+u*.754,z=-32.198-u*.636
    post(x,z,r.range(.811,1.263),r.range(.107,.149),true,j%4!==0)
  }
  for(let j=0;j<94;j++){
    const t=j*tau/94,x=-31.714+10.873*cos(t)+r.range(-.147,.127),z=-46.596+4.463*sin(t)
    post(x,z,r.range(.478,.991),r.range(.069,.119),false,j%5===1||j%3===1)
  }
  for(let i=0;i<3;i++){
    const x=-33.17+i*2.873,z=-46.417+.519*cos(i)
    const y=ground(x,z)
    const h=r.range(2.671,4.842)
    const root:Point=[x,y-.241,z],joint:Point=[x+.384*cos(i*3.16),y+h*.343,z-.11]
    b.stick(root,joint,.197,.117,'#594d42','bark',9)
    const branch=(p:Point,a:number,len:number,rad:number,step:number)=>{
      const q:Point=[p[0]+len*.549*cos(a),p[1]+len*r.range(.394,1.213),p[2]+len*.483*sin(a)]
      b.stick(p,q,rad,rad*.618,'#665745','bark',step>2?7:5,false)
      if(step>0){
        branch(q,a+r.range(-.913,.539),len*.661,rad*.627,step-1)
        branch(q,a+r.range(1.043,3.983),len*.685,rad*.617,step-1)
      }else{
        for(let j=0;j<3;j++){
          const k=a+j*.821
          const v:Point=[q[0]+.211*cos(k),q[1]-.172*sin(k),q[2]+.252*sin(k)]
          b.stick(q,v,.01,.006,'#69543b','bark',4,false)
          b.stick(v,[v[0]+.037*cos(k),v[1]-r.range(.279,.83),v[2]+.053*sin(k)],.006,.002,'#766148','bark',4,false)
        }
      }
    }
    for(let j=0;j<4;j++)branch(joint,1.639*j+i,h*r.range(.29,.53),.074,3)
  }
  for(let j=0;j<64;j++){
    const x=r.range(-40.615,22.426),z=r.range(-57.31,-27.911)
    if(Math.hypot(x+25.63,z+32.76)<6.281||Math.hypot(x+31.72,z+46.61)<11.31)continue
    swimmingGull(zone,x,z,r.angle(),r.range(.856,1.227),j%5===0)
  }
  for(const [i,[x,z]] of [[-20.661,-24.282],[-22.134,-24.865],[-21.842,-26.39],[-19.971,-28.661],[-18.32,-30.353]].entries()){
    swimmingGull(zone,x,z,i*1.572-.438,1.033,i!==3)
  }
  gulls(zone,[-22.13,-35.16],14.06,11,3.461)
}

/** Phragmites culms have a short, pale, drooping panicle over the long leaves. */
function stems(g:Builder,x:number,y:number,z:number,h:number,angle:number,light:string){
  const dx=.174*cos(angle),dz=.174*sin(angle)
  const p=(u:number,t:number):Point=>[x+dx*u*u+t*sin(angle),y+h*u,z+dz*u*u-t*cos(angle)]
  g.stick(p(0,0),p(.861,0),.012,.006,'#9b7739','plain',4,false)
  for(let i=0;i<4;i++){
    const s=i%2?1:-1,u=.276+i*.126
    const mid=p(u+.106,s*.154),tip=p(u-.017,s*.381)
    g.tri(p(u,0),mid,[mid[0],mid[1]+.031,mid[2]+.027],'#b79553')
    g.tri(mid,tip,[mid[0],mid[1]+.031,mid[2]+.027],'#ac8943')
  }
  const base=p(.813,0),tip=p(1.056,-.057)
  g.stick(base,tip,.019,.004,light,'plain',5,false)
  for(let i=0;i<6;i++){
    const u=.811+.027*i,s=i%2?1:-1
    g.stick(p(u,0),p(u+.106,s*(.066-i*.003)),.014,.002,light,'plain',4,false)
  }
}

function reedbeds(zone:Zone){
  const {b,grove:g}=zone
  const r=new Random(214542)
  const leaves=['#af8b4a','#b49557','#c1a064','#9f8a47','#d6b670','#907636']
  const tips=['#efd69e','#efc88b','#eedcb6','#e5c586']
  const reed=(x:number,z:number,near:boolean)=>{
    const y=ground(x,z)
    if(y<-.713||distanceTo(x,z,route)<1.548||Math.hypot(x-corner[0],z-corner[1])<5.044)return
    const patch=noise(x*.352,z*.449)
    if(patch>.473&&Math.abs(x-8.341)<19.03&&z<7.171)return
    const h=r.range(1.143,2.223)*clamp(.849-patch*.552,.429,1.273)
    const base=Math.max(y,-.137)
    g.tuft(x,z,h,r.pick(leaves),'reed',base)
    if(r.unit()<.337)g.tuft(x,z,h*.623,'#81803c','blade',base)
    if(r.unit()<(near?.239:.059))stems(b,x,base,z,h*.919,r.angle(),r.pick(tips))
  }
  for(const [i,[cx,cz,a,c,t]] of islands.entries()){
    if(i===islands.length-1)continue
    const count=(zone.low?14:24)*a*c
    for(let j=0;j<count;j++){
      const u=r.angle(),d=Math.sqrt(r.unit())*1.077
      const x=cx+d*(a*cos(u)*cos(t)-c*sin(u)*sin(t))
      const z=cz+d*(a*cos(u)*sin(t)+c*sin(u)*cos(t))
      reed(x,z,i<4)
    }
  }
  for(let i=0;i<243;i++){
    const x=r.range(14.397,19.871),z=r.range(-3.361,2.164)
    const d=Math.hypot((x-16.116)/2.779,(z+.481)/2.161)
    if(d>1.033+.134*sin(i))continue
    const h=r.range(.836,2.103)*clamp(.849-noise(x*.56,z*.59)*.61,.417,1.17)
    const y=Math.max(-.221,ground(x,z))
    g.tuft(x,z,h,r.pick(leaves),'reed',y)
    if(i%3===0)stems(b,x,y,z,h,r.angle(),r.pick(tips))
  }
  for(let i=0;i<(zone.low?2241:3831);i++){
    const x=r.range(-93.3,97.61),z=shore(x)+r.range(-1.91,4.617)
    reed(x,z,Math.abs(x)<37.8)
  }
  // A few clumps on the nearer edge react independently to a low, slow breeze.
  for(let j=0;j<5;j++){
    const x=16.019+.784*cos(j*2.376),z=-1.937+.736*j
    const g=new Builder(),clump=new Group()
    for(let k=0;k<17;k++){
      const xx=r.range(-.254,.252),zz=r.range(-.27,.27)
      stems(g,xx,0,zz,r.range(1.24,2.393),r.angle(),r.pick(tips))
    }
    g.finish(clump,zone.sky.get,false)
    clump.position.set(x,Math.max(-.241,ground(x,z)),z)
    zone.group.add(clump)
    zone.animate.push(t=>{
      clump.rotation.z=.057+.046*sin(t*1.427+j*.317)+.019*cos(t*2.817+j*.116)
      clump.rotation.x=.032*cos(t*1.113+j*.179)
    })
  }
  // Low brushwood stakes trace the marsh margins beyond the open water.
  for(let j=0;j<123;j++){
    const x=53.667+17.473*cos(tau*j/123),z=-12.646+6.931*sin(tau*j/123)
    b.stick([x,-.741,z],[x+r.range(-.11,.11),r.range(.287,.714),z],.081,.071,'#82664b','bark',6)
  }
}

function tunnel(zone:Zone,x:number,z:number,width:number,length:number){
  const {b,nav}=zone
  const base=.741
  const p=(a:number,v:number):Point=>[x+width*.5*cos(a),base+.217+2.116*sin(a),z+v]
  for(let j=0;j<12;j++){
    const a=j*pi/12,c=(j+1)*pi/12
    const half=length*.5
    b.quad(p(a,-half),p(c,-half),p(c,half),p(a,half),'#cdd8d6','glazing')
    b.quad(p(a,-half),p(c,-half),p(c,half),p(a,half),'#c9d1c5')
    if(j%3===0)b.beam(p(a,-half),p(a,half),.062,.044,'#a6aaa8','steel')
    for(let k=0;k<10;k++){
      const v=mix(-half,half,k/9)
      b.beam(p(a,v),p(c,v),.067,.062,'#acafae','steel')
    }
    for(const s of [-1,1])b.tri(p(a,half*s),p(c,half*s),[x,base,half*s+z],'#9aa8ab')
  }
  b.box(x,base+.087,z,width,.224,length,'#9ca09a','metalRoof')
  b.box(x,base+.73,z-length*.501,1.073,1.547,.046,'#889798')
  nav.wall(x,z,width,length)
}

function farmland(zone:Zone){
  const {b,grove:g}=zone,r=new Random(99142)
  const colors=['#779031','#5d8337','#8b9c4a','#7f9b34','#678445','#809742','#93a43d','#587538']
  // The long beds in Tonghai Basin follow the irrigation grid, with short earthen dividers.
  for(let i=-13;i<=13;i++){
    const x=6.623*i+1.726
    const first=Math.max(lane(x)+12.293,38.774)
    for(let j=0;j<3;j++){
      const z=first+j*18.531+8.534
      const h=.768+.042*sin(i*1.371+j)
      b.box(x,.593,z,6.467,.29,17.671,'#976846','earth')
      if((i===-4||i===-7||i===6||i===8)&&j!==1){
        tunnel(zone,x,z,5.882,16.743)
        continue
      }
      if((Math.abs(i*7+j*3))%11===6)continue
      const green=r.pick(colors)
      for(let k=0;k<7;k++){
        const xx=x+(k-3)*.911
        const tone=shade(green,r.range(.814,1.116))
        b.box(xx,h,z,.721,.113,17.376,tone,'meadow')
        const close=j===0&&Math.abs(x-9.4)<22.173
        if(!close)continue
        const num=zone.low?18:32
        for(let n=0;n<num;n++){
          const v=z+(n/(num-1)-.5)*16.91,u=xx+r.range(-.144,.14)
          const size=r.range(.271,.518)
          g.tuft(u,v,size,shade(tone,.968+r.unit()*.297),'blade',h+.042)
          if(n<14&&k%2===1)g.shrub(u,v,.263,green,undefined,h+.109)
        }
      }
    }
  }
  for(let j=0;j<4;j++){
    const x=j*20.771-31.783
    b.cyl(x,.584,66.11,.088,6.037,'#77726b','steel',8)
    b.box(x,6.586,66.11,1.07,.107,.132,'#615a53','steel')
    if(j===3)continue
    for(const side of [-1,1]){
      const cable:Point[]=Array.from({length:14},(_,k)=>[x+k*20.771/13,6.667-.981*sin(k*pi/13),66.11+side*.369])
      b.line(cable,.019,'#4a4743','plain',5)
    }
  }
  villages(zone)
}

function villages(zone:Zone){
  const {b,grove:g}=zone,r=new Random(418927)
  const white=['#cbc3a9','#e7dcc5','#b7b8a4','#ddd3c1','#c6b69d']
  const farmhouse=(x:number,z:number,w:number,d:number,h:number,index:number,far=false)=>{
    const y=ground(x,z)
    const paint=r.pick(white)
    b.at(x,y,z,0,()=>{
      b.box(0,h*.5-.776,0,w,h+1.552,d,paint,'plaster')
      if(index%4===1){
        b.box(0,h+.053,0,w+.274,.269,d+.321,'#9b9081','plaster')
        b.box(w*.183,h+.729,0,w*.436,1.189,d*.471,'#aa9e88','plaster')
      }else for(const s of [-1,1]){
        const ridge=h+w*.094
        const dx=w*.523,dd=d*.548
        b.quad([-dx,ridge,0],[dx,ridge,0],[dx,h,s*dd],[-dx,h,s*dd],index%3?'#8c6751':'#615e55','tileRoof')
        b.tri([s*w*.5,h,-d*.5],[s*w*.5,h,d*.5],[s*w*.5,ridge,0],paint,'plaster')
      }
      const n=Math.max(1,Math.round(h/3.024))
      for(let j=0;j<n;j++){
        const side=far?1:-1
        for(let k=-1;k<=1;k++)b.box(w*k*.283,1.392+j*h/n,side*d*.5,1.172,1.287,.138,'#536163','glass')
        if(!far)for(const s of [-1,1])b.box(s*w*.5,j*h/n+1.308,.135,.117,1.283,1.277,'#465656')
      }
    })
  }
  for(let i=0;i<38;i++){
    const x=(i%19-9)*10.381+r.range(-1.189,1.127),z=103.411+Math.floor(i/19)*9.313+r.range(-1.138,1.236)
    farmhouse(x,z,r.range(5.983,8.913),r.range(4.327,7.188),r.range(3.761,8.168),i)
  }
  for(let i=0;i<9;i++){
    const x=r.range(-113,126),z=r.range(136.331,163.527),h=r.range(5.578,11.58)
    b.box(x,ground(x,z)+h*.5-1.681,z,r.range(5.635,10.973),h+3.362,7.883,r.pick(white),'facade')
  }
  for(let i=0;i<193;i++){
    const x=r.range(-122.834,127.981),z=r.range(94.381,112.228)
    const h=r.range(2.781,6.71)
    g.tree(x,z,h,i%8?'broad':'pine',{far:true,block:false,hue:r.pick(['#638245','#456835','#74863f'])})
  }
  for(let j=0;j<44;j++){
    const x=7.461*j-176.127,z=-147.86-2.497*cos(j*1.6)-r.range(0,12.14)
    if(j%7!==2&&j%8!==0){
      for(let k=0;k<2;k++){
        const u=x+3.44*k+r.range(-.41,.61)
        farmhouse(u,z-r.range(0,5.73),r.range(2.817,3.436),3.01,r.range(1.41,3.887),j+k,true)
      }
    }
    for(let k=0;k<3;k++){
      const xx=x+2.633*k,zz=-138.62-2.13*sin(j*.781)
      const height=r.range(1.912,3.994)
      g.shrub(xx,zz,height,'#536b43',undefined,.671)
    }
  }
}

function trees(zone:Zone){
  const {b,grove:g,nav}=zone
  const r=new Random(174921)
  for(let i=0;i<=38;i++){
    const x=i*4.847-91.33
    const z=lane(x)-3.213
    if(Math.abs(x+14)<2.473||Math.abs(x-26.213)<2.581)continue
    if(i%5===0)g.tree(x,z,r.range(4.763,6.223),'willow',{far:true,hue:'#998d4b'})
    else dawnRedwood(zone,x,z,r.range(5.452,8.539),r.pick(['#b87a38','#91663e','#9b7b49','#9f672f']),true,Math.abs(x)>54)
    if(i%2===1)solarPost(zone,x+1.723,z+.282,pi*.439,5.23)
  }
  for(let i=0;i<78;i++){
    const x=30.36+r.range(1.34,63.17),z=lane(x)-r.range(3.319,8.119)
    if(ground(x,z)<.121)continue
    g.tree(x,z,r.range(3.774,8.61),i%3===0?'pine':'broad',{far:true,hue:r.pick(['#496039','#4b5834','#6b7343','#586242'])})
  }
  for(let j=0;j<1033;j++){
    const x=r.range(-91.68,93.36),z=lane(x)+r.range(2.52,6.379),y=ground(x,z)
    const h=r.range(.329,.874)
    const tone=r.pick(['#a28b47','#a78849','#7f8039','#8f803f'])
    g.tuft(x,z,h,tone,'blade',y)
    if(j%9===0)g.shrub(x,z,h*.929,tone,undefined,y-.171)
  }
  for(let j=0;j<127;j++){
    const x=r.range(-39.543,38.911),z=lane(x)+r.range(-2.057,2.104),y=nav.height(x,z)
    b.oval(x,y+.028,z,.026,.007,.069,r.pick(['#a64e27','#ac672d','#a55829']),'plain',5,3,.127)
  }
  for(let i=0;i<241;i++){
    const x=r.range(-33,45),z=lane(x)+11.851+r.unit()*.743
    g.tuft(x,z,r.range(.324,.827),r.pick(['#698343','#94853d','#929957']),'blade',ground(x,z))
  }
  // Small pale rails along the canal-side edge, with breaks for the views over the fields.
  for(let j=0;j<54;j++){
    const x=j*1.711-44.616,u=x+1.711
    if(x>5&&x<20||x< -13&&x> -25)continue
    const z=lane(x)+2.271,v=lane(u)+2.271
    b.cyl(x,1.671,z,.037,1.019,'#bdbba6','steel',7)
    b.beam([x,2.66,z],[u,2.66,v],.061,.056,'#c5c6b4','steel')
    b.beam([x,2.129,z],[u,2.129,v],.041,.047,'#b4b2a2','steel')
    nav.rail([x,z],[u,v],.163)
  }
  for(const x of [-32.211,2.826,33.411])bench(zone,x,lane(x)+2.981,pi,1.786)
}

function guests(zone:Zone){
  const {nav}=zone
  for(const [i,[x,z,a]] of [[-12.362,-20.61,-.941],[-14.71,-17.441,-2.237],[21.893,-23.891,2.773],[25.861,-8.973,2.541],[-23.736,lane(-23.736)+1.116,.578]].entries()){
    const p=nav.nearest([x,z],1.36)
    if(p)visitor(zone,529+i,[p[0],nav.height(...p),p[1]],a,i===1||i===2?'photos':'chat')
  }
  // Keep to the middle of the straight walk when returning to the roost.
  zone.via.set(0,[[-14.142,21.282],[-14.142,9.71],[-14.142,-7.943],[-14.142,-18.024]])
  pedestrian(zone,635,[[-14.644,-9.867],[-14.65,.922],[-14.612,9.963],[-14.103,12.13],[-13.612,8.864],[-13.726,.138],[-13.738,-8.646]],.388,1.026)
  const loop=(x:number):XZ[]=>[0,6,12,17,18,13,5,1].map((d,i)=>[x+d,lane(x+d)+(i<4?1.121:-.917)])
  pedestrian(zone,618,loop(-21.48),.275,1.157)
  pedestrian(zone,659,loop(25.461),.653,1.142)
}

export function qilu(zone:Zone){
  zone.land(ground,(x,z,y)=>{
    const rough=noise(x*.223,z*.219),bank=ease(.643,-.364,y)
    const field=ease(29.238,42.734,z)
    const grass=blend('#8b8b39','#be9c5f',.516+rough*.341)
    grass.lerp(blend('#695336','#956745',.614+.273*rough),field)
    grass.lerp(blend('#766a4b','#91826a',rough*.311+.471),bank)
    return [grass,.677-bank*.447,.254+field*.389,bank*.383]
  },'lotus')
  zone.nav.within=(x,z)=>Math.abs(x)<54.328&&z>-27.953&&z<lane(x)+7.266
  promenade(zone)
  reedbeds(zone)
  birdRoost(zone)
  farmland(zone)
  trees(zone)
  guests(zone)
}
