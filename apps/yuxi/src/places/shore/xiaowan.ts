import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { blend, clamp, cos, ease, hills, mix, noise, pi, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { ceramic, sailFlock } from '../../world/outdoors'
import { letters } from '../../world/lettering'
import { visitor, pedestrian } from '../../world/people'
import { parkedCar, movingCar } from '../../world/vehicles'
import { dinghy, handrail, solarPost, stoneSteps } from './craft'
import { bougainvillea, inn } from './inn'

export const village:Destination={
  id:'xiaowan',name:'小湾村',district:'澄江市',area:'抚仙湖东岸',theme:'湖泊',
  coord:[102.961,24.589],bearing:265,elevation:1752,
  summary:'小湾村在抚仙湖东岸。白色民宿沿山坡一层层向上铺开，环湖路在坡脚拐弯。走上露台，能越过近处的屋顶，一直望到湖对岸的山脊。',
  taste:['澄江藕粉','先用少量凉水把藕粉搅散，再冲入沸水，边冲边搅。等碗里的藕粉变得半透明，撒一点红糖和坚果。'],
  spots:[
    {title:'观湖露台',pos:[15.157,30.571],look:[13.672,30.697,5.041],portraitPos:[22.131,28.446],portrait:[6.732,30.47,17.411],note:'面朝西边，山坡把视线托得很高。白伞下是近处的一汪池水，越过村舍和环湖路，远处的蓝色才是抚仙湖。'},
    {title:'白墙花巷',pos:[-4.251,21.496],look:[-19.044,33.371,27.751],portrait:[-19.414,33.669,25.588],note:'窄巷里有并排的拱窗，也有整面方形落地窗。白墙上爬满三角梅，最显眼的玫红色来自花朵外面的苞片。'},
    {title:'弯道看湖',pos:[-1.46,-3.18],look:[-8.47,12.112,-26.474],portrait:[-6.633,12.02,-26.37],note:'路沿着山腰弯下来，红褐色条石砌出一层层台地。到了转弯处，白墙后面会露出一段湖面。'},
    {title:'小湾村口',pos:[-12.733,-54.874],look:[-14.811,12.129,-19.74],portrait:[-21.675,14.134,-21.11],note:'村口紧靠环湖路，入口的棕红色弧墙沿着台阶绕了半圈。回头往山上看，半坡的白房子一直排到林子边。'}
  ]
}

const highwayY=5.81
const ring=(x:number)=>-62.41+3.426*sin(x*.037)+2.051*cos(x*.061)
const edge=(x:number)=>-103.931+7.712*sin(x*.046)+5.437*cos(x*.034)
const lane=(z:number)=>-1.722+5.137*sin((z+3.51)*.081)+1.463*sin((z+7.23)*.214)
const roadY=(z:number)=>highwayY+.321*clamp(z+44,0,141)
const stepZ=(row:number)=>-29+19*row
const stepY=(row:number)=>roadY(stepZ(row))

function terrace(z:number){
  if(z<-38.5)return mix(highwayY,stepY(0),ease(-43.84,-34.8,z))
  const row=Math.floor((z+38.5)/19)
  const t=z-stepZ(row)
  if(row===0&&t<0)return mix(highwayY,stepY(0),ease(-43.84,-34.8,z))
  if(t<0)return mix(stepY(row-1),stepY(row),ease(-11.34,-7.66,t))
  return mix(stepY(row),stepY(row+1),ease(7.66,11.34,t))
}
function ground(x:number,z:number){
  const bank=z-edge(x)
  const n=noise(x*.217,z*.201)
  if(bank<0)return Math.max(-12,bank*.473)+n*.173
  const base=highwayY*ease(-.712,31.62,bank)
  if(z<-77.51)return base+n*.11
  if(z<-44)return mix(base,highwayY,ease(-77.51,-73,z))
  const t=terrace(z)
  const gap=Math.abs(x-lane(z))
  const inner=mix(roadY(z),t,ease(3.18,5.819,gap))
  const raw=roadY(z)+hills(x*.064,z*.084)*3.446
  let y=mix(inner-.161,raw,Math.max(ease(43,81,Math.abs(x)),ease(89,113,z)))
  const entry=ease(-39,-33,x)*ease(-8,-11,x)*ease(-45,-42,z)*ease(-17,-21,z)
  y=mix(y,highwayY-.143,entry)
  const a=ease(99,178,z)
  y+=a*(13.928+11.871*hills(x*.044,z*.039))
  y+=ease(58,113,Math.abs(x))*ease(-74,-22,z)*(17.117+9.526*hills(x*.036,z*.024))
  return y
}

function hillLane(zone:Zone){
  const {b,nav}=zone
  const p=(z:number,dx:number,h=0):Point=>[lane(z)+dx,roadY(z)+h,z]
  const yAt=(z:number,dx:number):number=>{
    const [x,,a]=p(z,dx)
    return ground(x,a)
  }
  // The road is a continuous ribbon. Retaining walls follow the difference
  // between its grade and the level foundations of the houses.
  for(let j=0;j<140;j++){
    const z=j-44
    b.quad(p(z,-3.283),p(z+1,-3.283),p(z+1,3.283),p(z,3.283),'#b6ac9c','gravel',[0,z/4,0,(z+1)/4,1.619,(z+1)/4,1.619,z/4])
    nav.decks.add(lane(z),z+.5,4.23,.52,(u,v)=>v>=z&&v<=z+1&&Math.abs(u-lane(v))<3.274?roadY(v):-1e4)
    for(const s of [-1,1]){
      const x=s*3.219
      b.beam(p(z,x,-.036),p(z+1,x,-.036),.198,.146,'#cdc0ad','flagstone')
      const y0=yAt(z,s*5.58),y1=yAt(z+1,s*5.58)
      const dy0=y0-roadY(z),dy1=y1-roadY(z+1)
      if(Math.max(Math.abs(dy0),Math.abs(dy1))<.54)continue
      if(z>17&&z<34&&s>0)continue
      const u=p(z,s*3.377),w=p(z+1,s*3.377)
      const top:Point=[u[0],y0+.081,z],end:Point=[w[0],y1+.081,z+1]
      const low:Point=[u[0],u[1]-.168,z],last:Point=[w[0],w[1]-.168,z+1]
      b.quad(top,end,last,low,'#9e6e50','brick',[0,-dy0/2.91,.36,-dy1/2.91,.36,0,0,0])
      b.beam(top,end,.317,.113,'#b79972','flagstone')
      b.quad(top,end,[lane(z+1)+s*5.61,y1,z+1],[lane(z)+s*5.61,y0,z],'#b69069','earth')
      if(Math.min(Math.abs(dy0),Math.abs(dy1))>.481)nav.rail([u[0],z],[w[0],z+1],.178)
    }
  }
  for(let row=0;row<=5;row++){
    const y=stepY(row),zz=stepZ(row)
    for(const s of [-1,1]){
      if(row===0&&s<0||row===3&&s>0)continue
      const a=lane(zz)+s*4.717,c=s*42
      const mid=(a+c)*.5
      b.box(mid,y-.159,zz-5.462,Math.abs(c-a),.331,4.581,'#c4b5a2','flagstone')
      nav.platform(mid,zz-5.462,y+.011,Math.abs(c-a),4.581)
      b.box(mid,y-3.448,zz-7.659,Math.abs(c-a),6.896,.751,'#a8734f','brick')
      b.box(mid,y+.089,zz-7.799,Math.abs(c-a),.206,.764,'#d2baa0','flagstone')
      for(let j=0;j<9;j++){
        const x=mix(a,c,(j+.77)/10)
        if(j%4===3)continue
        zone.grove.shrub(x,zz-7.61,.646+.19*cos(j),'#547736',j%3?'#f4b454':'#d7516c',y+.093)
      }
      handrail(zone,[[a,y,zz-7.548],[c,y,zz-7.548]],'#63564c',.977)
    }
  }
  const entry=lane(28)
  b.box(entry-4.293,stepY(3)-.178,28,4.83,.374,2.44,'#bdaf9c','flagstone')
  nav.platform(entry-4.293,28,stepY(3)+.011,4.83,2.441)
  for(const k of [-35.61,-22.87,-5.16,12.647,33.46,54.44]){
    const x=lane(k)+2.793
    solarPost(zone,x,k,-pi*.637,4.307)
  }
}

function ringRoad(zone:Zone){
  const {b,nav}=zone
  const p=(x:number,z:number,y=.034):Point=>[x,highwayY+y,ring(x)+z]
  for(let j=-82;j<82;j++){
    const x=2*j,u=x+2
    b.quad(p(x,-6.45),p(x,6.45),p(u,6.45),p(u,-6.45),'#5e6061','gravel',[x*.238,0,x*.238,3.054,u*.238,3.054,u*.238,0])
    for(const s of [-1,1]){
      b.beam(p(x,s*.119,.062),p(u,s*.119,.062),.083,.011,'#e4b64a')
      if(j%3!==1)b.beam(p(x,s*3.25,.055),p(u,s*3.25,.055),.098,.013,'#f5f0e0')
      b.beam(p(x,s*6.22,.054),p(u,s*6.22,.054),.113,.014,'#efeadd')
      b.beam(p(x,s*6.428,.073),p(u,s*6.428,.073),.292,.184,'#b2a799','flagstone')
      b.quad(p(x,s*6.43,.124),p(x,s*8.41,.124),p(u,s*8.41,.124),p(u,s*6.43,.124),'#bea381','flagstone')
    }
    if(Math.abs(x)<82)nav.path([x,ring(x)+7.417],[u,ring(u)+7.417],2.316,highwayY+.124)
    if(j%7===0&&Math.abs(x)<83&&Math.abs(x+13)>7.32)solarPost(zone,x,ring(x)+6.917,-pi*.5,6.586)
  }
  // Right-hand driving on the four-lane lakeside road. Keep both reset points off the walk.
  const lanePath=(s:number,k:number):XZ[]=>Array.from({length:32},(_,j)=>{
    const x=s*(j*10-155)
    return [x,ring(x)+s*k]
  })
  for(const s of [-1,1]){
    const colors=s>0?['#deded9','#303f4f','#eaeae7']:['#c4c5c4','#cad2d6','#a52220']
    for(let j=0;j<3;j++)movingCar(zone,lanePath(s,j===1?4.613:1.727),.16+j*.283+(s>0?.04:.188),{
      kind:j===1?'suv':'sedan',color:colors[j],speed:j===1?7.815:10.348,y:highwayY+.053
    })
  }
  for(const [j,x] of [-45.61,-37.864,29.53,36.17,54.66].entries()){
    const z=ring(x)-10.61
    parkedCar(zone,x,z,pi*.5+(x>0?.117:-.073),{kind:j%2?'sedan':'suv',color:j%3?'#ebe9e1':'#2f383d',block:false,detail:false})
  }
}

function amphitheatre(zone:Zone){
  const {b,nav,grove:g}=zone
  const cx=-20.842,cz=-31.317,y=highwayY+.138
  const pt=(u:number,r:number,h:number):Point=>[cx+r*cos(u),y+h,cz+r*sin(u)]
  const roof=4.673,r=11.543,start=pi*.982,end=pi*1.671
  b.cyl(cx,y-.374,cz,11.85,.384,'#d7c2a9','flagstone',64)
  nav.decks.add(cx,cz,11.846,11.846,(x,z)=>Math.hypot(x-cx,z-cz)<11.84?y+.012:-1e4)
  // Concentric brick seating, interrupted by two thin stair aisles.
  for(let j=0;j<40;j++){
    const a=mix(.211*pi,start,j/40),c=mix(.211*pi,start,(j+1)/40)
    const steps=j===9||j===10||j===25||j===26
    const n=steps?24:12
    for(let k=0;k<n;k++){
      const inner=mix(5.173,r,k/n),outer=mix(5.173,r,(k+1)/n)
      const h=roof*(k+1)/n
      const face=steps?'#c6b7a4':'#814c39'
      b.quad(pt(a,inner,h),pt(c,inner,h),pt(c,outer,h),pt(a,outer,h),steps?'#f0e4d0':'#a16751','flagstone')
      b.quad(pt(a,inner,h),pt(c,inner,h),pt(c,inner,h-roof/n),pt(a,inner,h-roof/n),face,'brick')
      if(j===0||j===39){
        const u=j===0?a:c
        b.quad(pt(u,inner,.0),pt(u,inner,h),pt(u,outer,h),pt(u,outer,.0),'#b0a493','plaster')
      }
    }
    b.quad(pt(a,r,roof),pt(c,r,roof),pt(c,r,-.581),pt(a,r,-.581),'#79523c','brick')
    const p=pt(a,r,roof),q=pt(c,r,roof)
    if(j%2===0)b.cyl(p[0],p[1],p[2],.023,.909,'#847966','steel',6)
    b.beam(pt(a,r,roof+.884),pt(c,r,roof+.884),.047,.059,'#625444','steel')
    nav.rail([p[0],p[2]],[q[0],q[2]],.169)
  }
  nav.decks.add(cx,cz,r,r,(x,z)=>{
    const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz)
    if(a<.211*pi||a>start||d>r)return -1e4
    return y+roof*clamp((d-5.08)/(r-5.09))
  })
  const out=11.856,inside=6.061
  for(let j=0;j<48;j++){
    const a=mix(start,end,j/48),c=mix(start,end,(j+1)/48)
    const faceColor=shade('#915135',.97+.053*sin(j*1.71))
    b.quad(pt(a,r,-.413),pt(c,r,-.413),pt(c,r,roof),pt(a,r,roof),faceColor,'masonry')
    b.quad(pt(a,out,roof),pt(c,out,roof),pt(c,out,roof+.366),pt(a,out,roof+.366),'#f3eee5','plaster')
    b.quad(pt(a,inside,roof+.371),pt(c,inside,roof+.371),pt(c,out,roof+.371),pt(a,out,roof+.371),'#e9e3d7','flagstone')
    b.quad(pt(a,inside,-.23),pt(c,inside,-.23),pt(c,inside,roof+.368),pt(a,inside,roof+.368),'#faf4e9','plaster')
    b.beam(pt(a,r,roof-.024),pt(c,r,roof-.024),.88,.147,'#dedad1','plaster')
    if(j>6&&j<35)b.beam(pt(a,r+.026,roof-.419),pt(c,r+.026,roof-.419),.051,.248,'#414743','steel')
    const u=pt(a,inside,0),v=pt(c,inside,0)
    nav.rail([u[0],u[2]],[v[0],v[2]],.173)
    const p=pt(a,r,0),q=pt(c,r,0)
    nav.rail([p[0],p[2]],[q[0],q[2]],.339)
    if(j<30)g.shrub(p[0]+.422*cos(a),p[2]+.422*sin(a),.64,j%2?'#506328':'#5c5b29',j%4===3?'#e6aa42':undefined,y-.117)
  }
  for(const a of [start,end]){
    b.quad(pt(a,inside,roof+.377),pt(a,out,roof+.377),pt(a,out,-.164),pt(a,inside,-.164),'#ede9e2','plaster')
    b.beam(pt(a,inside,roof+.376),pt(a,out,roof+.376),.263,.324,'#fff8ec','plaster')
    const u=pt(a,inside,0),v=pt(a,out,0)
    nav.rail([u[0],u[2]],[v[0],v[2]],.263)
  }
  for(let k=0;k<2;k++){
    const line:Point[]=[]
    for(let j=0;j<74;j++){
      const a=mix(pi*1.122,pi*1.613,j/73)
      const v=j/73
      const ridge=.379*sin(v*14.38+k*1.318)+.243*cos(v*22.47+k*.13)
      line.push(pt(a,r+.058,1.921+ridge*(k?.461:1.27)))
    }
    b.line(line,.041,'#f6eddd','plain',6)
  }
  const sign=pi*1.578
  letters(zone,'小湾',pt(sign,r+.174,3.338),2.099,.946,pi/2-sign,'#fbf0da',.084)
  const light=pt(sign,r+.444,3.637)
  b.light(...light,1.047)
  b.light(cx-7.232,y+2.162,cz+1.33,1.137)
  // The entry promenade follows the shallow S-shaped plant beds beside the seats.
  b.box(-10.71,highwayY-.053,-40.173,9.287,.486,4.467,'#d9bea1','flagstone')
  nav.platform(-10.71,-40.173,highwayY+.19,9.287,4.467)
  for(let j=0;j<2;j++){
    const n=23
    for(let i=0;i<n;i++){
      const a=i/n,c=(i+1)/n
      const p=(t:number,k:number):Point=>[
        -14.41+t*7.716,highwayY+.49+.157*k,-38.168+j*2.849+1.162*sin(t*5.116+j*.314)+k*.162
      ]
      b.beam(p(a,0),p(c,0),1.072,.86,'#ad7651','brick')
      b.beam(p(a,2),p(c,2),1.127,.196,'#af976d','earth')
      const [x,,z]=p(a,2)
      g.shrub(x,z,.453+.162*cos(i),'#69853b',i%3===0?'#ef9a44':'#f4d159',highwayY+.831)
      nav.disk(x,z,.575)
    }
  }
  for(const x of [-36.18,-31.716,-27.819,2.858,11.1,18.553,27.33,35.332]){
    const z=ring(x)+9.604
    g.tree(x,z,4.841+.524*cos(x),'palm',{hue:'#728437'})
    g.shrub(x,z,1.049,'#648240')
  }
  stoneSteps(zone,[-9.018,highwayY+.131,-51.812],[-9.018,highwayY+.228,-42.294],4.358)
}

function courtyard(zone:Zone){
  const {b,nav,grove:g}=zone
  const y=stepY(3)+1.768
  b.box(19.218,y-4.171,28.191,22.222,8.323,15.331,'#a67a61','brick')
  b.box(19.218,y-.073,28.191,22.386,.226,15.441,'#f1e8d9','flagstone')
  nav.platform(19.218,28.191,y+.043,22.386,15.441)
  // A short ramp joins the hill lane half way up the village.
  const from=lane(28)+2.064
  const to=8.25
  const span=to-from
  stoneSteps(zone,[from,y-1.768,28.173],[to,y+.034,28.173],2.783,'#b4af9f',false)
  nav.decks.add((from+to)*.5,28.173,span/2+.064,1.438,(x,z)=>x>=from&&x<=to&&Math.abs(z-28.173)<1.386?mix(y-1.768,y+.034,(x-from)/span):-1e4)
  for(const s of [-1,1]){
    const z=28.173+s*1.327
    b.beam([from,y-1.824,z],[to,y-.08,z],.194,.382,'#efe9de','plaster')
    handrail(zone,[[from,y-1.736,z],[to,y+.062,z]],'#685e57',.894)
  }
  const lower=(u:number,z:number)=>mix(roadY(z)+.027,y-1.761,clamp((u-from+1.279)/1.279))
  const step=(u:number,s:number):Point=>[u,lower(u,28.173+s*1.342),28.173+s*1.342]
  for(let i=0;i<5;i++){
    const a=from-(5-i)*.2558,c=a+.256
    b.quad(step(a,-1),step(a,1),step(c,1),step(c,-1),'#c2ad9b','flagstone')
  }
  nav.decks.add(from-.64,28.173,.654,1.356,(u,v)=>u>from-1.28&&u<from&&Math.abs(v-28.173)<1.342?lower(u,v):-1e4)
  const z=20.66
  for(let j=0;j<14;j++){
    const x=8.12+j*1.576
    b.box(x+.776,y+.534,z,1.541,1.01,.042,'#8fb0ba','glazing')
    b.box(x,y+.113,z,.056,.147,.113,'#b5bcc0','steel')
  }
  b.box(19.217,y+1.059,z,22.247,.039,.044,'#b6c4c7','steel')
  nav.rail([8.081,z],[30.266,z],.171)
  for(const x of [8.119,30.281]){
    for(const [a,c] of [[20.566,26.083],[30.171,35.761]]){
      b.box(x,y+.389,(a+c)*.5,.244,.829,c-a,'#ede5da','plaster')
      nav.rail([x,a],[x,c],.235)
    }
  }
  const water='#2698ab'
  const px=23.338,pz=24.026
  const p=(j:number,s:number,h:number):Point=>{
    const a=tau*j/46
    const u=cos(a)*s,v=sin(a)*s
    return [px+u*5.332,y+h,pz+v*2.947+.59*sin(2.437*u)]
  }
  for(let j=0;j<46;j++){
    b.tri([px,y+.161,pz],p(j,1,.162),p(j+1,1,.162),water,'glaze')
    b.quad(p(j,1,.211),p(j+1,1,.211),p(j+1,1.059,.211),p(j,1.059,.211),'#e7dfd1','flagstone')
    b.quad(p(j,1.059,.211),p(j+1,1.059,.211),p(j+1,1.059,.029),p(j,1.059,.029),'#c4bcaa','plaster')
    b.quad(p(j,1,.163),p(j+1,1,.163),p(j+1,1,.211),p(j,1,.211),'#56a7a9','glaze')
    const a=p(j,1,.17),c=p(j+1,1,.17)
    nav.rail([a[0],a[2]],[c[0],c[2]],.217)
  }
  const glints=new Builder(),waterLight=new Group()
  for(let j=0;j<46;j++)b.tri([px,y+.166,pz],p(j,1,.166),p(j+1,1,.166),'#93c0b5','glazing')
  for(let j=0;j<87;j++){
    const x=3.836*cos(j*2.473),z=1.372*sin(j*2.633)
    glints.oval(x,.174,z,.133+.067*cos(j*.774),.004,.024,j%4?'#c8ebe7':'#75b8c5','glazing',6,3)
  }
  glints.finish(waterLight,zone.sky.get,false)
  zone.group.add(waterLight)
  zone.animate.push(t=>{
    waterLight.position.set(px+.137*cos(t*.629),y+.006*cos(t*1.17),pz+.188*sin(t*.816))
    waterLight.scale.x=1+.037*sin(t*.97)
    waterLight.scale.z=1+.084*cos(t*.719)
  })
  b.box(28.861,y+1.306,27.174,1.407,2.592,11.293,'#f5ede2','plaster')
  nav.wall(28.84,27.173,1.461,11.297)
  for(let i=0;i<6;i++)bougainvillea(zone,28.18,22.214+i*1.974,y,3.26+.768*sin(i*1.349),-pi/2,i%3?'#db3783':'#bf2f79')
  for(const [i,[x,z,a]] of [[12.22,24.49,-.229],[24.847,31.783,.293],[12.258,32.671,-.113]].entries()){
    parasol(zone,x,y+.046,z,a,i)
  }
  for(let j=0;j<4;j++){
    const x=9.221+.647*j
    g.shrub(x,21.583,.996,'#738940',j%2?'#efbfc9':'#e66696',y+.117)
  }
  for(let j=0;j<6;j++){
    const x=15.477-j*.55
    g.shrub(x,21.236,.867+.341*sin(j),'#4b722d',j%3?'#ff569e':'#ed3f7d',y+.476)
    b.box(x,y+.286,21.329,.677,.477,.914,'#e5ddcd','plaster')
  }
}

function parasol(zone:Zone,x:number,y:number,z:number,angle:number,k:number){
  const {b,nav}=zone
  b.at(x,y,z,angle,()=>{
    const cloth=k===1?'#eee3cf':'#faf7ec'
    const pt=(j:number,t:number):Point=>[cos(j*pi/5)*2.23*t,3.092-.637*t**1.32,sin(j*pi/5)*2.23*t]
    b.cyl(0,0,0,.391,.089,'#3a3f3b','steel',19)
    b.cyl(0,.029,0,.043,3.179,'#6a5a42','timber',10)
    for(let j=0;j<10;j++){
      b.tri(pt(0,0),pt(j,.291),pt(j+1,.291),cloth)
      b.quad(pt(j,.291),pt(j,1),pt(j+1,1),pt(j+1,.291),shade(cloth,j%2?.949:1))
      b.beam(pt(j,1),pt(j+1,1),.015,.038,'#e4dcca')
      b.stick([0,2.947,0],pt(j,1),.023,.012,'#554536','steel',6)
      b.stick([0,2.373,0],pt(j,.364),.022,.018,'#564639','steel',6)
    }
    // Tapered cane table with an inset glazed top.
    b.turn(0,.078,.166,[[.371,0],[.463,.119],[.488,.509],[.41,.607]],'#b26e3b','straw',23)
    b.cyl(0,.665,.166,.652,.061,'#ac7642','timber',24)
    b.cyl(0,.722,.166,.637,.028,'#a2bfb6','glazing',24)
    for(const s of [-1,1]){
      ceramic(b,.273*s,.757,.154,.076,.112,'#e7e2d8','cup')
      b.cyl(.273*s,.832,.154,.062,.009,'#4b3426','plain',10)
      b.at(s*1.023,0,.468,-s*.611,()=>{
        const bone='#e1ceaa'
        for(const u of [-1,1])for(const v of [-1,1]){
          b.stick([u*.262,.007,v*.281],[u*.229,.466,v*.234],.019,.022,bone,'steel',7)
        }
        b.box(0,.454,0,.522,.061,.493,'#bf9c72','straw')
        b.box(0,.506,.028,.493,.049,.471,'#f2e7d0')
        for(const u of [-1,1]){
          b.stick([u*.225,.437,-.224],[u*.269,.953,-.327],.024,.022,bone,'steel',7)
          const arm:Point[]=[[u*.227,.449,.191],[u*.284,.634,.134],[u*.285,.686,-.134],[u*.238,.667,-.24]]
          b.line(arm,.019,bone,'steel',7)
        }
        b.beam([-.273,.953,-.328],[.273,.953,-.328],.054,.048,bone,'steel')
        for(let j=-4;j<=4;j++){
          b.stick([j*.05,.51,-.224],[j*.059,.94,-.333],.011,.011,'#cda871','straw',5)
          b.stick([-.243,.529+(j+4)*.049,-.221-(j+4)*.013],[.243,.529+(j+4)*.049,-.221-(j+4)*.013],.01,.01,'#c6a061','straw',5)
        }
      })
    }
    b.light(0,2.44,0,.967)
  })
  nav.wall(x,z,2.582,1.617,angle)
}

function buildings(zone:Zone){
  const plans:[number,number,number,number,number,number,number,number][]=[
    // row, x, z offset, frontage, depth, storeys, style, rotation
    [0,13.956,1.581,10.92,8.57,3,6,-.096],[0,29.383,1.19,12.636,9.456,3,10,.086],
    [1,-15.497,1.547,10.522,8.61,3,1,.068],[1,11.917,1.364,12.046,9.439,2,3,-.152],
    [1,28.836,1.383,10.85,8.42,3,8,.111],[1,-31.146,1.491,11.743,8.751,3,4,.178],
    [2,-13.727,1.475,12.713,8.857,4,9,.032],[2,23.746,1.796,11.01,8.21,1,2,-.136],
    [2,-31.571,1.381,14.783,9.162,4,5,-.164],[2,38.793,2.167,10.14,8.618,3,6,.178],
    [3,-10.739,1.611,11.717,9.218,4,4,.092],[3,-28.836,1.441,12.817,9.159,3,12,-.144],
    [3,38.388,1.637,11.942,8.214,3,1,-.126],
    [4,-19.423,1.517,12.827,8.577,3,0,.134],[4,14.214,1.347,13.918,8.677,4,6,.041],
    [4,30.641,1.327,10.817,8.882,3,7,-.177],[4,-35.821,1.583,12.647,8.574,3,8,-.088],
    [5,-13.834,1.671,12.452,9.387,4,7,.041],[5,8.847,1.334,11.755,8.121,5,1,-.061],
    [5,-31.617,1.544,11.684,8.932,3,3,.166],[5,28.446,1.433,15.828,9.618,3,8,.067]
  ]
  for(const [row,x,d,w,depth,n,style,a] of plans){
    const y=stepY(row),z=stepZ(row)+d
    inn(zone,x,z,y,w,depth,n,style,a,row<5&&Math.abs(x)<31)
    if(row<4&&Math.abs(x)<26){
      const side=x>0?-1:1
      const u=x+side*(w*.5+.217)*cos(a)-depth*.47*sin(a)
      const v=z-side*(w*.5+.217)*sin(a)-depth*.47*cos(a)
      bougainvillea(zone,u,v,y,4.938+.76*cos(x),pi+a)
      zone.nav.disk(u,v,.581)
    }
  }
  // Additional roofs beyond the walk provide the dense, staggered hillside silhouette.
  for(let i=0;i<21;i++){
    const x=i%2?(46.422+6.712*cos(i*.423)):(-51.64+4.837*sin(i*.61))
    const z=-30+i*6.807,y=ground(x,z)
    if(i%2&&z<41)continue
    inn(zone,x,z,y,8.951,7.479,2+i%3,i+1,.119*sin(i),false)
  }
  for(let j=0;j<6;j++){
    const x=j*15.417-37.426
    inn(zone,x,85.147+1.121*sin(j),stepY(6),10.257,8.13,2+j%3,4+j,.086*cos(j),false)
  }
}

function lakeEdge(zone:Zone){
  const {b,grove:g,rng:r}=zone
  for(const x of [-47.61,-35.672,-23.877,18.741,32.154,46.714,60.319]){
    const z=ring(x)-17.321,y=ground(x,z)
    b.at(x,y,z,.137,()=>{
      b.box(0,2.633,0,8.477,6.321,7.319,'#daccaa','plaster')
      for(const s of [-1,1]){
        b.quad([-4.751,7.641,0],[4.751,7.641,0],[4.751,5.977,s*4.343],[-4.751,5.977,s*4.343],'#a64c2c','tileRoof')
        b.tri([s*4.239,5.673,4.021],[s*4.239,5.673,-4.021],[s*4.239,7.616,0],'#ddd0b0','plaster')
        for(let j=-1;j<=1;j++)for(let k=0;k<2;k++){
          b.box(j*2.512,1.624+k*2.75,s*3.683,1.833,1.648,.122,'#41545a','glass')
        }
      }
    })
  }
  for(let i=0;i<289;i++){
    const x=r.range(-105.31,99.43),z=edge(x)+r.range(.997,17.3)
    if(z>ring(x)-17.21)continue
    const h=r.range(1.677,5.441)
    g.tree(x,z,h,'broad',{far:true,block:false,hue:r.pick(['#597c3a','#78913f','#587944'])})
    g.shrub(x,z,h*.629,'#587733')
  }
  for(let j=0;j<28;j++){
    const x=(j-14)*5.168,z=ring(x)-8.923
    if(Math.abs(x)<17.6)continue
    g.tree(x,z,r.range(5.633,8.024),'palm',{far:true,block:false})
  }
  for(const [x,z,s] of [[-36.743,-131.632,1.417],[15.462,-142.681,1.036],[58.75,-125.541,1.123]]){
    dinghy(zone,x,z,.941+.471*sin(x),s)
  }
  sailFlock(zone,[4.468,-108.318],42.761,13.277,7)
}

function green(zone:Zone){
  const {grove:g,rng:r}=zone
  for(let i=0;i<676;i++){
    const x=r.range(-117,115),z=r.range(-39.72,141)
    if(Math.abs(x)<53.71&&z<94.88)continue
    const y=ground(x,z)
    if(y<4.23)continue
    const hue=r.pick(['#567237','#456039','#677c36','#6d8e3c'])
    const h=r.range(2.71,8.817)
    g.tree(x,z,h,i%5===0?'pine':'broad',{far:true,block:false,hue})
    if(i%2===0)g.shrub(x,z,h*.472,hue)
  }
  for(const [i,[x,z]] of [[7.612,-24.39],[21.456,-27.09],[-10.936,-14.421],[3.47,-6.721],[4.119,-14.831],[-23.362,10.49],[10.843,9.271],[13.141,14.61],[-19.51,28.411],[-12.471,42.713],[4.437,46.317],[23.252,47.69],[31.616,25.147],[28.163,35.728]].entries()){
    if(Math.abs(x-lane(z))<3.716)continue
    const h=3.263+1.697*cos(i*1.378)
    const y=ground(x,z)
    g.tree(x,z,h+2.612,i%3===0?'pine':'broad')
    for(let j=0;j<4;j++)g.shrub(x+.745*cos(j),z+.823*sin(j),r.range(.596,1.034),'#537434',j%3===0?'#e8b459':undefined,y)
  }
  for(const [x,z,h] of [[-18.632,26.842,5.27],[-34.816,24.46,4.826],[-6.468,32.913,5.871],[7.619,-22.41,3.735],[-32.771,-16.551,3.865],[-35.311,-13.632,4.638]]){
    g.tree(x,z,h,'broad',{base:ground(x,z)})
    g.shrub(x,z,1.367,'#598334')
  }
  for(const z of [-19.482,-8.227,8.823,16.363,40.766]){
    const x=lane(z)-4.117
    bougainvillea(zone,x,z,ground(x,z),2.138,pi/2,z<0?'#df5c76':'#df4783')
  }
}

function visitors(zone:Zone){
  const {nav}=zone
  for(const [i,[x,z,a]] of [[-17.131,-33.167,-1.163],[14.271,1.977,.643],[-10.674,5.136,1.232],[24.822,29.452,-2.837]].entries()){
    visitor(zone,691+i,[x,nav.height(x,z),z],a,i%2?'photos':'chat')
  }
  const route=(z:number):XZ[]=>[0,4,9,13,14,10,5,1].map((j,k)=>[lane(z+j)+(k<4?-1.51:1.48),z+j])
  pedestrian(zone,672,route(33),.371,.981)
  pedestrian(zone,612,route(-31),.143,1.112)
  pedestrian(zone,604,route(3.17),.611,.866)
  parkedCar(zone,13.526,-33.99,pi*.488,{color:'#c8d0d3',y:stepY(0)+.017})
  parkedCar(zone,-16.684,3.712,pi*.516,{kind:'suv',color:'#efede9',y:stepY(2)+.011})
}

export function xiaowan(zone:Zone){
  zone.land(ground,(x,z,y,slope)=>{
    const n=noise(x*.18,z*.17)
    const rock=ease(.237,.679,slope)*.893
    const grass=clamp(ease(-.217,3.737,y)*(.697+n*.314))
    const paint=blend('#ddbc89','#758944',grass)
    paint.lerp(blend('#a47554','#8c5640',.511+n*.341),rock)
    return [paint,grass,.194,rock]
  },'clear')
  zone.nav.within=(x,z)=>x>-39.78&&x<43.46&&z>ring(x)+6.618&&z<76.648
  // Each hotel occupies a level terrace. Cross the retaining walls at
  // the level entrances rather than cutting diagonally through the planting.
  zone.nav.blocks.add(0,18,19,67,(x,z,pad=0)=>{
    if(z< -39.481||z>76.612)return false
    const offset=x-lane(z),a=Math.abs(offset)
    const row=Math.round((z+29)/19)
    if(a<2.692-pad||a>5.994+pad)return false
    if(row===3&&offset>0)return Math.abs(z-28.173)>1.079-pad
    return Math.abs(z-stepZ(row))>1.031-pad
  })
  ringRoad(zone)
  hillLane(zone)
  amphitheatre(zone)
  courtyard(zone)
  buildings(zone)
  lakeEdge(zone)
  green(zone)
  streetGarden(zone)
  visitors(zone)
}

function streetGarden(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const y=stepY(3)
  // Ceramic plant pots under the arcade, with flower boxes along the outer rail.
  for(const [j,x] of [-7.038,-7.69,-11.92,-15.672,-20.52,-21.711,-27.671].entries()){
    const z=24.439+.291*cos(x)
    b.turn(x,y,z,[[.208,0],[.326,.341],[.349,.44],[.321,.496]],j%2?'#b56744':'#c5ae8f','glaze',13)
    g.shrub(x,z,.732+.191*cos(j),'#5e8436',j%3?'#e95165':'#f7ca6e',y+.41)
    nav.disk(x,z,.396)
  }
  for(let i=0;i<5;i++){
    const x=-13.09-i*2.584,z=20.847
    b.box(x,y+.371,z,1.931,.492,.479,'#a36d45','timber')
    for(let j=-1;j<=1;j++)g.shrub(x+j*.53,z,.672,'#658b37','#f96e80',y+.538)
  }
  for(let j=0;j<3;j++){
    const x=-18.415+j*.547
    b.cyl(x,y,25.26,.22,.31,'#baa681','glaze',9)
    g.shrub(x,25.26,.983,'#538134','#ff7782',y+.197)
  }
  for(const [start,end,sign] of [[-38.4,-29.7,-1],[-25.1,-14.22,1],[-18.2,-9.84,-1],[.42,7.047,1],[10.332,17.63,1],[32.157,38.801,-1]]){
    const count=Math.ceil((end-start)/.557)
    const p=(j:number,h:number):Point=>{
      const z=mix(start,end,j/count)
      return [lane(z)+sign*3.047,roadY(z)+h,z]
    }
    for(let j=0;j<count;j++){
      const [x,,z]=p(j+.51,.337)
      b.beam(p(j,.067),p(j+1,.067),.548,.557,'#ccad8d','brick')
      b.beam(p(j,.371),p(j+1,.371),.529,.129,'#c3a074','flagstone')
      g.shrub(x,z,.462+.153*r.unit(),'#5d843d',j%4?'#f39967':'#f5cf69',roadY(z)+.381)
      nav.disk(x,z,.316)
    }
  }
  for(const [start,end,s] of [[-42.37,-34.441,-1],[-39.246,-33.223,1],[-23.643,-18.827,-1],[-18.227,-14.47,1],[-10.43,-6.976,1],[.11,4.827,-1]]){
    for(let j=0;j<33;j++){
      const z=r.range(start,end),x=lane(z)+s*r.range(3.531,5.221)
      const base=Math.min(ground(x,z),roadY(z)+.383),k=r.range(.636,1.039)
      g.shrub(x,z,k,r.pick(['#5d8039','#4d793e','#618a44']),j%3===0?'#ea8272':undefined,base-.185)
    }
  }
  for(const [x,z] of [[-.983,-13.33],[-.113,-10.033],[-.614,-7.61],[1.041,-15.648]]){
    g.shrub(x,z,1.044,'#5b8336','#e78497',ground(x,z)-.171)
  }
  for(const [x,z,h] of [[-5.141,-46.013,4.283],[-30.571,-43.44,4.43],[1.076,-41.263,4.768],[21.273,-18.346,6.317],[-26.337,-17.469,7.96]]){
    if(z>-44&&Math.abs(x-lane(z))<3.411)continue
    g.tree(x,z,h,'palm')
    g.shrub(x,z,.813,'#739440',undefined,ground(x,z)-.156)
  }
  for(let i=0;i<167;i++){
    const x=r.range(-35.37,-16.761),z=r.range(-52.188,-43.69)
    const u=z+46.238+1.742*sin(x*.45)
    if(u<-.359||u>2.533)continue
    g.shrub(x,z,r.range(.37,.913),'#638039',i%4===0?'#eab840':undefined,ground(x,z))
  }
  for(let j=0;j<18;j++){
    const x=-33.384+j*1.874,z=-46.143-1.74*sin(x*.45)
    if(x>-16.4)continue
    b.box(x,highwayY+.196,z,1.899,.411,.288,'#9c7c5d','brick',.53*cos(x*.45))
    g.tuft(x,z-.357,.981,'#6c8435','fern',highwayY+.086)
  }
  // The cactus beds sit below the rust-red entrance wall.
  for(let j=0;j<24;j++){
    const x=-24.388+j*.538,z=-46.927+.713*sin(x*.758),end=-46.927+.713*sin((x+.539)*.758)
    const high=highwayY+.261
    b.beam([x,highwayY+.043,z],[x+.544,highwayY+.043,end],1.648,.449,'#af8b6d','gravel')
    b.beam([x,highwayY+.158,z-.851],[x+.544,highwayY+.158,end-.851],.139,.271,'#9e7451','brick')
    b.beam([x,highwayY+.29,z-.846],[x+.544,highwayY+.29,end-.846],.179,.082,'#bd977b','flagstone')
    if(j%7===2||j%11===6){
      const h=.393+.387*Math.abs(sin(x*1.663))
      b.stick([x,high,z],[x,high+h,z],.078,.068,'#5d7936','plain',7)
      b.oval(x,high+h,z,.069,.072,.072,'#648742','plain',7,4)
      for(const s of [-1,1]){
        const reach=h*(.423+.189*s)
        b.stick([x,high+reach,z],[x+s*.203,high+reach+.143,z],.057,.049,'#58703c','plain',6)
        b.stick([x+s*.203,high+reach+.124,z],[x+s*.222,high+reach+.393,z],.052,.041,'#577538','plain',6)
        b.oval(x+s*.222,high+reach+.392,z,.041,.042,.043,'#62833c','plain',6,4)
      }
    }else if(j%4===0){
      for(const s of [-1,0,1]){
        const h=.21+.168*sin(j*.217)
        b.oval(x+s*.13,high+h*.648,z+.291,h*.389,h,.071,'#5d803c','plain',8,6,.187,-s*.514)
        b.oval(x+s*.209,high+h*1.594,z+.291,h*.273,h*.671,.041,'#658a42','plain',7,6,.165,-s*.262)
      }
    }else{
      g.shrub(x,z,.383+.174*sin(x*1.743),'#62833d',j%2?'#e6a045':undefined,high)
      g.tuft(x+.119,z-.356,.472,'#678036','fern',high)
    }
    b.oval(x+.086,high+.024,z-.51,.173,.076,.229,'#998169','rock',8,5,.112)
    nav.disk(x,z,.41)
  }
  for(let j=0;j<34;j++){
    const x=lane(-37.36)+5.713+r.range(.7,4.8),z=r.range(-32,-22.463)
    if(Math.abs(lane(z)-x)<3.86)continue
    g.shrub(x,z,r.range(.362,.985),j%3?'#5a7936':'#607c34','#f3ad42',ground(x,z)-.134)
  }
  for(const [x,z] of [[-29.94,-21.828],[-26.563,-20.514],[-16.272,-19.452],[-11.134,-19.423],[-6.033,-31.116]]){
    if(Math.abs(x-lane(z))<3.647)continue
    const h=ground(x,z)
    g.tree(x,z,r.range(3.37,5.62),'broad',{base:h,far:true})
    g.shrub(x,z,1.757,'#5a843b')
  }
}
