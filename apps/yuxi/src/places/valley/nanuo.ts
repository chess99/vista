import { blend, clamp, cos, ease, hills, mix, noise, pi, Random, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { visitor, pedestrian } from '../../world/people'
import { boulder, uplandSurfaces } from '../ailao/stone'
import { terraces, ground, hamlets, laneZ, laneY, levee, leveeY, trackEnd } from './fields'
import { inversion } from './inversion'
import { homestead, village } from './village'

export const paddies:Destination={
  id:'nanuo',name:'那诺梯田',district:'元江县',area:'那诺哈尼族乡',theme:'山野',mist:1.12,
  coord:[102.10832,23.37536],bearing:64,elevation:1746,
  summary:'从元江河谷上山，那诺的村寨和田埂沿着山脊层层展开。冬季蓄水以后，山坡上有的田映着天光，有的露出泥土和收割后留下的稻茬。',
  taste:['哈尼红米饭','红米蒸熟后颜色偏红褐，吃起来软韧。梯田里除了水稻，还能见到游鱼和成群的鸭子。'],
  spots:[
    {title:'云海梯田',pos:[.317,10.024],look:[-9.58,19.433,-49.773],portrait:[-7.21,17.766,-41.631],note:'向谷底看，每一小块田的水面都是平的，转过一道泥埂，旁边那块又低了一层。冷暖空气在山间相遇时，低处的云雾会漫到村寨下方。'},
    {title:'冬樱山路',pos:[-27.311,15.476],look:[-13.214,28.833,-24.39],portrait:[-12.841,26.716,-18.31],note:'冬樱开在路旁，远处山坳里还积着雾。树下的坡地里，蓄水田和没有灌水的田块呈现出深浅不同的颜色。'},
    {title:'哈尼人家',pos:[-17.711,29.193],look:[-10.44,41.86,35.227],portrait:[-11.741,40.972,35.316],note:'山上有林，林下有寨，寨外是田。保留老木梁和土墙的房屋旁，也能看见新盖的砖房和平屋顶。檐下的木架用来绕线。'},
    {title:'田埂小径',pos:[levee(-13.846),-13.846],look:[10.381,21.424,-30.441],portrait:[12.647,21.216,-27.773],note:'近看田埂，一边接着水面，另一边露出夯实的泥壁。庄稼人引水入田，靠田埂和水口调节一层又一层的水位。'}
  ]
}

function ridgeRoad(zone:Zone){
  const {b,nav}=zone
  const width=4.446
  const p=(x:number,d:number,h=0):Point=>[x,laneY(x)+.063+h,laneZ(x)+d]
  for(let i=0;i<154;i++){
    const x=i*.714-54.941,c=x+.715
    b.quad(p(x,-width*.5),p(x,width*.5),p(c,width*.5),p(c,-width*.5),'#aa957c','gravel',[x/4,0,x/4,1,c/4,1,c/4,0])
    for(const s of [-1,1]){
      b.quad(p(x,s*width*.5),p(c,s*width*.5),p(c,s*width*.5,-.871),p(x,s*width*.5,-.871),'#866945','brick')
    }
    if(x< -5.18||x>5.361&&Math.abs(x-levee(laneZ(x)))>1.36){
      b.beam(p(x,-2.161,.029),p(c,-2.161,.029),.113,.129,'#a59377','flagstone')
    }
  }
  nav.decks.add(0,15.517,55.431,5.717,(x,z)=>Math.abs(z-laneZ(x))<width*.5?laneY(x)+.064:-1e4)
  const y=laneY(0)+.113
  b.box(0,y-.286,12.484,10.623,.538,5.871,'#705134','timber')
  for(let j=0;j<52;j++){
    const x=(j-25.5)*.203
    b.box(x,y-.024,12.483,.196,.086,5.86,shade('#896342',.853+.129*sin(j*2.441)),'timber')
  }
  nav.platform(0,12.483,y+.019,10.601,5.85)
  for(let i=0;i<11;i++){
    const x=(i-5)*1.024
    b.box(x,y+.473,9.701,.113,1.073,.112,'#463526','timber')
    b.box(x,y+1.044,9.702,.142,.108,.146,'#55402d','timber')
    if(i===10)break
    for(const h of [.219,.929])b.box(x+.512,y+h,9.701,1.023,.097,.09,'#6a4b31','timber')
    for(let j=1;j<6;j++){
      const u=x+j*.171
      b.box(u,y+.579,9.701,.07,.706,.076,'#65452c','timber')
    }
    b.cyl(x,y-3.61,9.947,.157,3.414,'#665441','timber',8)
  }
  nav.rail([-5.141,9.701],[5.141,9.701],.146)
  for(const s of [-1,1]){
    b.box(s*5.164,y+.939,11.12,.111,.103,2.944,'#6b4c30','timber')
    for(let j=0;j<3;j++)b.box(s*5.164,y+.511,10.619+j*.933,.111,1.062,.114,'#543b2b','timber')
    nav.rail([s*5.163,9.712],[s*5.163,12.515],.187)
  }
  const markerX=6.41,markerZ=laneZ(markerX)-1.428
  boulder(b,markerX,laneY(markerX)+.461,markerZ,.613,.916,.477,'#9e8b73','slatePath',.041,33,2)
  zone.label('梯田人家',[markerX,laneY(markerX)+.746,markerZ+.486],.307,1.057,0,'#a34427','transparent')
  nav.disk(markerX,markerZ,.761)
}

function bundPath(zone:Zone){
  const {b,nav,grove:g}=zone
  const last=17.641,n=169
  const p=(t:number,x:number,h=0):Point=>{
    const z=mix(trackEnd,last,t)
    return [levee(z)+x,leveeY(z)+h,z]
  }
  const umber='#88734d'
  for(let j=0;j<n;j++){
    const a=j/n,c=(j+1)/n
    const turf=j%2?'#958248':'#948148'
    b.quad(p(a,-.743),p(c,-.743),p(c,.742),p(a,.742),shade('#b49c72',.92+.063*sin(j*.217)),'earth')
    for(const s of [-1,1]){
      const ca=s*.73,cb=s*1.024
      b.quad(p(a,ca),p(a,cb,-.034),p(c,cb,-.034),p(c,ca),turf,'meadow')
      b.quad(p(a,cb,-.034),p(a,cb,-2.16),p(c,cb,-2.16),p(c,cb,-.034),umber,'earth')
      if(j%3===0){
        const [u,y,v]=p(a,s*.974)
        g.tuft(u,v,.266+.143*cos(j*2.78),'#9d954e','blade',y-.041)
      }
    }
    if(j%7===0){
      const [u,y,v]=p((a+c)*.5,.123*cos(j))
      boulder(b,u,y-.073,v,.346,.098,.149,'#998973','slatePath',.13*sin(j),j,0)
    }
  }
  nav.decks.add(17.8,-8,6.71,27,(x,z)=>z>=trackEnd&&z<=last&&Math.abs(x-levee(z))<.969?leveeY(z): -1e4)
  nav.blocks.add(0,0,65,58,(x,z,pad=0)=>{
    if(z>=laneZ(x)-2.023+pad)return false
    if(Math.abs(x)<5.024-pad&&z>9.777+pad)return false
    return Math.abs(x-levee(z))>.668-pad
  })
  nav.within=(x,z)=>Math.abs(x)<42.123&&z<44.118&&z>trackEnd+.21
}

function cherry(zone:Zone,x:number,z:number,angle:number,h:number,seed:number){
  const {b,grove:g}=zone
  const y=ground(x,z),r=new Random(seed)
  const point=(u:number,v:number,w:number):Point=>[x+u*cos(angle)-w*sin(angle),y+v,z+u*sin(angle)+w*cos(angle)]
  const core=point(.167,h*.368,-.211)
  const wood='#583e35'
  b.stick([x,y-.719,z],core,.173,.136,wood,'oak',12)
  for(let i=0;i<6;i++){
    const a=i*1.047
    b.stick([x+.383*cos(a),y-.113,z+.411*sin(a)],[x+.044,y+.519,z-.073],.043,.097,wood,'oak',7)
  }
  const twig=(origin:Point,a:number,length:number,radius:number,i:number)=>{
    const dx=(.746*cos(a)+.154)*length,dz=(.713*sin(a)-.199)*length
    const tip:Point=[origin[0]+dx,origin[1]+length*(.362+.173*sin(a*2.347)),origin[2]+dz]
    b.stick(origin,tip,radius,radius*.616,wood,'oak',i>1?8:5,false)
    if(i>0){
      b.oval(...tip,radius*.674,radius*.697,radius*.672,wood,'oak',6,3)
      twig(tip,a+r.range(-.718,.176),length*.627,radius*.617,i-1)
      twig(tip,a+r.range(.531,1.719),length*.636,radius*.571,i-1)
      if(i>1)twig(tip,a-r.range(.633,2.163),length*.579,radius*.493,i-1)
      return
    }
    for(let j=0;j<3;j++){
      const u=(j+.37)/3
      const xx=mix(origin[0],tip[0],u),zz=mix(origin[2],tip[2],u),yy=mix(origin[1],tip[1],u)
      const flower=r.pick(['#e28b9b','#f4acc0','#ed8e9e','#f7b7bd'])
      g.tuft(xx,zz,r.range(.282,.571),flower,'petal',yy-.173)
      if(zone.low||j!==1)continue
      for(let k=0;k<5;k++){
        const a=tau*k/5
        b.oval(xx+.038*cos(a),yy+.034*sin(a),zz,.026,.023,.019,flower,'plain',5,3)
      }
    }
  }
  for(let k=0;k<7;k++){
    const a=angle+k*.981
    const start:Point=[core[0]+.32*cos(a),core[1]+k*.204,core[2]+.37*sin(a)]
    b.stick(core,start,.098,.071,wood,'oak',7,false)
    twig(start,a,h*r.range(.214,.316),.071,3)
  }
  zone.nav.disk(x,z,.417)
}

function countryside(zone:Zone){
  const {b,rng:r,grove:g}=zone
  for(const [x,z,h] of [[-21.473,12.571,6.34],[-30.233,14.141,5.296],[9.137,13.328,5.84]]){
    cherry(zone,x,z,-.921,h,Math.round(h*213))
  }
  for(let j=0;j<72;j++){
    const x=r.range(-52.78,48.121),z=laneZ(x)-r.range(2.567,5.837)
    if(Math.abs(x)<8.71||Math.abs(x-levee(z))<2.613)continue
    const y=ground(x,z)
    g.shrub(x,z,r.range(.448,.941),r.pick(['#77943d','#7c8d3f','#739149']))
    for(let i=0;i<3;i++){
      const u=x+.226*cos(j*i),v=z+.293*sin(i*2.73)
      const h=r.range(.581,1.361)
      b.stick([u,y-.093,v],[u+.17,y+h,v-.089],.009,.006,'#9e7d3a','plain',4)
      for(let k=0;k<8;k++){
        const s=k%2?1:-1
        b.stick([u+.17+k*.011,y+h-.143+k*.034,v-.091],[u+.187+.066*s+k*.01,y+h+.018+k*.03,v-.113+.034*sin(k)],.012,.003,'#ead8ae','plain',4,false)
      }
    }
  }
  for(const [cx,cz] of hamlets){
    for(let i=0;i<7;i++){
      const x=cx+((i%4)-1.5)*7.873+r.range(-.296,.312)
      const z=cz+Math.floor(i/4)*7.663-3.713+r.range(-.307,.602)
      const y=ground(x,z)
      if(cz>-90||i%3===1)homestead(zone,x,z,y,pi+r.range(-.212,.238),i+1,true)
      if(i%2===0)g.tree(x+.846,z-3.176,r.range(3.341,6.179),'broad',{base:y-.159,far:true,block:false})
    }
    for(let j=0;j<86;j++){
      const u=tau*j/86,x=cx+18.215*cos(u),z=cz+12.524*sin(u),y=ground(x,z)
      g.shrub(x,z,r.range(.877,2.572),r.pick(['#637331','#446029','#647638']),undefined,y-.411)
      if(j%5===1)g.tree(x,z,r.range(3.425,7.11),'broad',{base:y-.2,far:true,block:false})
    }
  }
  for(let i=0;i<466;i++){
    const x=r.range(-151.12,149.17),z=r.range(-141.44,49.643)
    const y=ground(x,z)
    if(Math.abs(x)<51&&z> -36&&z<45)continue
    if(z<11.94&&z>-127.6&&x>-109.7&&x<107.7)continue
    g.tree(x,z,r.range(3.447,8.717),i%3===0?'pine':'broad',{base:y+.374,far:true,hue:r.pick(['#4c642b','#4f693d','#6a873f'])})
  }
  for(let i=0;i<361;i++){
    const x=r.range(-106,109),z=r.range(-131,-117)
    g.shrub(x,z,r.range(2.517,5.412),'#526f3d',undefined,ground(x,z)+1.42)
  }
}

export function nanuo(zone:Zone){
  uplandSurfaces(zone)
  zone.land(ground,(x,z,y,slope)=>{
    const t=noise(x*.123,z*.173),d=clamp(ease(.237,.633,slope)*.637+ease(2,-17,y)*.269)
    const color=blend('#73883b','#ba9656',.592+.312*t+.24*hills(x*.064,z*.041))
    return [color.lerp(blend('#6b4a2c','#956639',.46+.38*t),d),.671-d*.341,.262,d*.614]
  })
  terraces(zone)
  ridgeRoad(zone)
  bundPath(zone)
  village(zone)
  countryside(zone)
  inversion(zone)
  const line=(start:number,scale=1):XZ[]=>[0,6,13,17,18,14,4,.5].map((dx,j)=>[start+dx*scale,laneZ(start+dx*scale)+(j<4?.933:-.624)])
  pedestrian(zone,339,line(-41.28,.493),.517,.938)
  pedestrian(zone,481,line(12.61),.294,1.061)
  visitor(zone,811,[3.876,laneY(0)+.136,10.866],-2.939,'photos')
}
