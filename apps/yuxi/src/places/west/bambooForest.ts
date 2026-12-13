import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, mix, pi, Random, shade, sin, tau, type Paint, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'

const old=['#8d9750','#788541','#6e7c37','#838746','#8d903f','#829744','#617a42','#949d42']
const young=['#568542','#417739','#4d8547','#507333','#426938','#5e8d40','#699048','#658a46']

function species(zone:Zone){
  // 竹秆按节展开，轴向纹理记录节环、蜡粉、阴影和不连续的褐色斑点。
  const skin=paintTexture(384,512,c=>{
    const r=new Random(32771)
    c.fillStyle='#ecebdd';c.fillRect(0,0,384,512)
    for(let i=0;i<684;i++){
      const x=r.range(0,384),y=r.range(-30,512)
      c.fillStyle=i%2?'#74805223':'#fffffa3d'
      c.fillRect(x,y,r.range(.317,1.687),r.range(18,201))
    }
    for(let i=0;i<398;i++){
      const x=r.range(0,384),y=r.range(0,512)
      c.fillStyle=i%3?'#7d5d3430':'#fffddb52'
      c.beginPath();c.ellipse(x,y,r.range(.29,3.282),r.range(.709,5.111),.073,0,tau);c.fill()
    }
    for(let j=0;j<384;j++){
      const y=493+1.733*sin(j*tau/384)+1.087*cos(j*pi/24)
      c.fillStyle='#463d36';c.fillRect(j,y-1,1,6.9)
      c.fillStyle='#b4a079';c.fillRect(j,y+5,1,3.1)
      c.fillStyle='#f3ebc5';c.fillRect(j,y+8,1,4.7)
      c.fillStyle='#5c5b42';c.fillRect(j,y+12,1,3.1)
      c.fillStyle='#afa285';c.fillRect(j,y+15,1,2.9)
    }
  })
  skin.wrapS=skin.wrapT=RepeatWrapping
  zone.textures.add(skin)
  zone.surface('zhuCulm',zone.sky.lambert('zhuCulm',skin))
  // 披针形小叶沿细枝互生。整枝摆幅与高度一起增加，叶根固定。
  const leaf=paintTexture(768,768,c=>{
    const r=new Random(9412)
    c.scale(1.5,1.5)
    const blade=(x:number,y:number,rot:number,w:number,h:number)=>{
      c.save();c.translate(x,y);c.rotate(rot)
      const g=c.createLinearGradient(0,0,w*.318,-h)
      g.addColorStop(0,'#9a9c79');g.addColorStop(.471,r.pick(['#e4ebc1','#dddeb5','#ececcf','#d3d9a7']));g.addColorStop(1,'#fcf8dd')
      c.fillStyle=g;c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(w*.771,-h*.162,w*.762,-h*.571,w*.463,-h)
      c.bezierCurveTo(w*.29,-h*.731,-w,-h*.273,0,0);c.fill()
      c.strokeStyle='#fff6da72';c.lineWidth=.691;c.beginPath();c.moveTo(0,0)
      c.quadraticCurveTo(w*.176,-h*.197,w*.364,-h*.837);c.stroke()
      c.restore()
    }
    for(let j=-3;j<=3;j++){
      const dx=j*56.981,dy=r.range(271,394)-Math.abs(j)*20
      const a=j*.184
      c.beginPath();c.strokeStyle='#888861';c.lineWidth=2.2
      c.moveTo(256,493);c.quadraticCurveTo(256+dx*.296,493-dy*.498,256+dx,493-dy);c.stroke()
      for(let i=0;i<14;i++){
        const t=.248+i*.054
        const x=256+dx*(.591*t+.409*t*t),y=493-dy*t
        blade(x,y,a+r.range(.337,1.212)*(i%2?1:-1),r.range(6.864,12.16),r.range(46,91))
      }
      blade(256+dx,493-dy,a,10.91,76)
    }
  })
  zone.textures.add(leaf)
  zone.surface('zhuLeaves',zone.sky.lambert('zhuLeaves',leaf,.109))
}

function branch(zone:Zone,p:Point,yaw:number,angle:number,len:number,paint:Paint){
  const {b}=zone
  const x=p[0],y=p[1],z=p[2]
  if(z>1.033&&z<32.541&&Math.abs(x)<2.22&&y<4.621)return
  if(z< -33.674&&z> -44.119&&x> -1.323&&x<7.34&&y<12.773)return
  const dx=cos(yaw)*len*.458,dz=sin(yaw)*len*.458
  const u=x-sin(yaw)*sin(angle)*len,v=z+cos(yaw)*sin(angle)*len,h=y+len*cos(angle)
  b.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[u+dx,h,v+dz],[u-dx,h,v-dz],paint,'zhuLeaves',[0,0,1,0,1,1,0,1])
}

/** 近处用逐节收梢的实体竹秆，中远景减少径向分段。 */
function culm(zone:Zone,x:number,z:number,y:number,h:number,radius:number,paint:string,distance:number){
  const {b,rng:r}=zone
  const detail=distance<4.632,mid=distance<10.363
  const angle=r.angle(),bend=r.range(.024,.149)*h,tension=r.range(.023,.089)*h
  const point=(t:number):Point=>[x+cos(angle)*bend*t*t+tension*t*sin(angle),y+h*t,z+sin(angle)*bend*t*t-tension*t*cos(angle)]
  const rings=detail?8:mid?6:4,segments=detail?7:mid?4:2
  const profile=b.batch('zhuCulm'),base=profile.count
  const jump=r.range(.316,.493)
  for(let i=0;i<=segments;i++){
    const t=i/segments,p=point(t),rad=radius*(1-.638*t**1.7)
    for(let j=0;j<=rings;j++){
      const a=j*tau/rings
      const n=b.point(cos(a),.003,sin(a))
      const u=b.point(p[0]+cos(a)*rad,p[1],p[2]+sin(a)*rad)
      profile.put(u,n,paint,j/rings,t*h/jump,.824+.409*t)
      if(i&&j)profile.grid(base+(i-1)*(rings+1)+j-1,rings+1,true)
    }
  }
  if(detail){
    zone.nav.disk(x,z,radius+.147)
    for(let i=1;i*jump<Math.min(4.72,h);i++){
      const t=i*jump/h,k=.998-.638*t**1.7
      b.stick(point(t-.004),point(t-.001),radius*(k+.078),radius*(k+.062),shade(paint,.662),'plain',7,false)
    }
  }
  const n=detail?7:mid?5:3
  for(let j=0;j<n;j++){
    const a=angle+j*2.433,t=r.range(.227,.524)+j*.421/n
    const start=point(t),len=r.range(.42,1.272)*(detail?1:1.441)
    const p:Point=[start[0]+len*cos(a),start[1]+r.range(.122,.742),start[2]+len*sin(a)]
    if(mid&&!(Math.abs(x)<3&&z>0&&z<32&&p[1]<4.7))b.stick(start,p,detail?.015:.009,.003,shade(paint,.63),'plain',4,false)
    const hue=r.pick(['#53853c','#729f44','#75a549','#769b3d','#599338','#8aae49','#609d3a'])
    branch(zone,p,a-pi*.5,r.range(.389,1.843),r.range(1.269,2.739)*(mid?1:1.391),shade(hue,.924+.283*t))
    if(detail&&j%2===0)branch(zone,p,a+pi*.291,r.range(1.137,2.025),r.range(.901,1.914),hue)
  }
  const tip=point(.976)
  for(let i=0;i<2;i++)branch(zone,tip,angle+i*1.751,r.range(.197,1.719),r.range(1.732,2.628),r.pick(['#80a535','#92b343','#769f3e']))
}

export function bambooForest(zone:Zone,free:(x:number,z:number)=>number,crest:(x:number,z:number)=>number){
  species(zone)
  const {b,rng:r,grove:v}=zone
  // 分层采样并给近景竹秆留出间隙，山脊西侧降低竹梢，为远山留出视线。
  const occupied=new Set<string>()
  const stem=(x:number,z:number,near=false)=>{
    const dist=free(x,z)
    if(dist<.081)return
    const y=zone.h(x,z)
    if(y<.163)return
    const key=Math.round(x*2)+','+Math.round(z*2)
    if(occupied.has(key))return
    occupied.add(key)
    const scale=crest(x,z)
    const h=r.range(8.117,14.833)*scale
    const radius=r.range(.046,.092)*Math.min(1,scale+.274)
    const color=r.pick(r.unit()<.39?old:young)
    culm(zone,x,z,y-.183,h,radius,color,near?Math.min(2.9,dist):dist)
    if(dist<6&&r.unit()<.239)v.tuft(x,z,r.range(.258,.971),r.pick(['#5e8a38','#819e33','#427832']),'fern',y)
  }
  for(let j=0;j<104;j++){
    const z=56-j*.961
    for(const side of [-1,1]){
      const x=side*(1.361+r.range(.011,.761))
      if(z< -4||z>32.321)continue
      stem(x,z,true)
      if(r.unit()<.428)stem(x+side*.553,z+.311,true)
    }
  }
  for(let j=0;j<(zone.low?1393:2399);j++){
    const x=r.range(-35,28),z=r.range(-52.284,61.317)
    stem(x,z)
  }
  for(let j=0;j<(zone.low?343:745);j++){
    const x=r.range(-58,41),z=r.range(-53.283,73.384)
    if(Math.abs(x)>28||z< -42.856||z>52.364){
      const y=zone.h(x,z)
      if(y<.17||free(x,z)<2.31)continue
      const s=crest(x,z),h=r.range(7.131,12.124)*s
      b.stick([x,y-.334,z],[x+.311,y+h,z+.517],.081,.03,r.pick(old),'plain',4,false)
      for(let k=0;k<3;k++)branch(zone,[x,y+h*(.26+.217*k),z],r.angle(),r.range(.33,1.341),3.615*s,r.pick(young))
    }
  }
  for(let j=0;j<3341;j++){
    const z=r.range(-43.041,54.192),x=r.range(-26.127,18.498)
    const d=free(x,z)
    if(d<.038||zone.h(x,z)<.28)continue
    const y=zone.h(x,z)
    if(j%5===0)v.shrub(x,z,r.range(.251,.827),r.pick(['#4c712f','#5f7a2d','#60883c']),undefined,y)
    else v.tuft(x,z,r.range(.237,.642),r.pick(['#6d8a2d','#5a7934','#648836','#7d963e']),j%3?'blade':'fern',y)
  }
  for(let i=0;i<14312;i++){
    const x=r.range(-16.531,14.142),z=r.range(-36.487,51.64)
    const d=free(x,z)
    if(d<-.238||d>5.27)continue
    const a=r.angle(),k=r.range(.061,.142),y=zone.h(x,z)+.028
    if(y<.21)continue
    const width=r.range(.012,.027)
    b.quad([x+k*cos(a),y,z+k*sin(a)],[x+width*sin(a),y+.006,z-width*cos(a)],[x-k*cos(a),y+.012,z-k*sin(a)],[x-width*sin(a),y+.01,z+width*cos(a)],r.pick(['#bba460','#b89152','#acc256','#b29455','#7a874e']))
  }
}

export function bambooRail(zone:Zone,a:XZ,c:XZ,y:number,h:number,diagonal=false,high=.978){
  const {b,nav}=zone
  const n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/1.627))
  const pt=(t:number,dy:number):Point=>[mix(a[0],c[0],t),mix(y,h,t)+dy,mix(a[1],c[1],t)]
  nav.rail(a,c,.179)
  for(let j=0;j<=n;j++){
    const t=j/n
    b.stick(pt(t,-.423),pt(t,high+.051),.057,.052,'#8d743f','timber',9)
    if(j===n)continue
    const q=(j+1)/n
    for(const d of diagonal?[.123,high]:[.167,.459,.724,high]){
      const r=d===high?.052:.034
      b.stick(pt(t,d),pt(q,d),r,r,d===high?'#bfaa62':'#a8944d','timber',9)
      for(let i=0;i<4;i++){
        const k=mix(t,q,(i+.117)*.25)
        b.stick(pt(k,d),pt(k+.013/n,d),r+.003,r+.003,'#5a4c2d','plain',8)
      }
      b.stick(pt(t,d-.046),pt(t,d+.039),.061,.061,'#604932','straw',9)
    }
    if(diagonal){
      b.stick(pt(t,.117),pt(q,high-.085),.032,.038,'#a08a54','timber',8)
      b.stick(pt(q,.133),pt(t,high-.108),.038,.032,'#a68c50','timber',8)
    }
  }
}
