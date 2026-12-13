import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { paintTexture } from '../render/assets'
import { Builder } from './mesh'
import { along, dist, ease, pi, shade, sin, cos, tau, type Paint, type XZ, type Point, type Random } from './math'
import { house, railing } from './architecture'
import type { Zone } from './zone'

export function pathStone(zone:Zone,points:XZ[],width:number,color:Paint='#c9b89c',surface='pavers',step=false){
  const b=zone.b
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i],len=dist(p,q)
    const n=Math.ceil(len/(step?.44:.84)),cols=step?1:Math.max(1,Math.round(width/1.34))
    for(let j=0;j<n;j++){
      const t=j/n,u=(j+1)/n
      const pt=(v:number,side:number,drop=0):Point=>{
        const xz=along(p,q,v,width*side)
        const y=step?zone.h(...along(p,q,(t+u)/2)):zone.h(...xz)
        return [xz[0],y+(step?.115:.057)+drop,xz[1]]
      }
      for(let k=0;k<cols;k++){
        const s=k/cols-.5,a=(k+1)/cols-.5
        const base=shade(color,.94+.08*zone.rng.unit())
        b.quad(pt(t,s),pt(t,a),pt(u,a),pt(u,s),base,surface)
        if(step){
          b.quad(pt(u,s),pt(u,a),pt(u,a,-.39),pt(u,s,-.39),shade(base,.61),'slate')
          b.quad(pt(t,s),pt(t,a),pt(t,a,-.39),pt(t,s,-.39),shade(base,.61),'slate')
        }
      }
    }
  }
}
export function fence(zone:Zone,pts:XZ[],style:'wood'|'stone'|'red'|'rope'='wood'){
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i]
    railing(zone,a,b,zone.h(...a)+.016,zone.h(...b)+.016,style)
  }
}
export function groveBelt(zone:Zone,n:number,r0=47,r1=131,kind:'mixed'|'rainforest'|'dry'|'pine'|'bamboo'='mixed',skip?:(x:number,z:number)=>boolean){
  const r=zone.rng
  for(let i=0;i<(zone.low?Math.round(n*.69):n);i++){
    const a=r.angle(),rad=r.range(r0,r1)
    const x=rad*sin(a),z=rad*cos(a),y=zone.h(x,z)
    if(y<zone.nav.min+.31||skip?.(x,z))continue
    const name=kind==='bamboo'?'bamboo':kind==='pine'?'pine':kind==='dry'?r.pick(['palm','palm','broad'] as const):
      kind==='rainforest'?r.pick(['banyan','broad','broad','bamboo'] as const):r.pick(['broad','broad','pine'] as const)
    const col=r.pick(kind==='rainforest'?['#38593c','#3a6135','#547442','#5c7d39']:['#567041','#54784c','#597634','#507238','#638037'])
    zone.grove.tree(x,z,r.range(4.5,12)*(kind==='rainforest'?1.5:1),name,{base:y,hue:col,far:true,block:false})
  }
}
export function townscape(zone:Zone,n:number,from:number,to:number,radius:number,style:'modern'|'stone'|'tile'|'white'='tile'){
  const {b,rng:r}=zone
  for(let i=0;i<n;i++){
    const a=r.range(from,to),d=radius*r.range(1,1.89)
    const x=sin(a)*d,z=-cos(a)*d,y=zone.h(x,z)
    if(y<zone.nav.min)continue
    const w=r.range(4,11),dep=r.range(4.1,9.3),h=style==='modern'?r.range(12,45):r.range(3.35,9.46)
    if(style==='modern'){
      const tall=r.range(.71,1.35),height=Math.max(4.5,h*tall*.51),width=w*r.range(.81,1.4)
      const pale=r.pick(['#cac6bb','#e1d3b9','#a9afad','#b9bab0','#c1cbc9','#9eacba'])
      const theta=Math.round(-a*2/pi)*pi/2+r.range(-.094,.094)
      b.at(x,y,z,theta,()=>{
        b.box(0,height/2-2.75,0,width,height+5.5,dep,pale,'facade')
        for(const s of [-1,1]){
          b.box(width*.432*s,height/2-1.1,dep*.499,width*.054,height+2.41,.326,shade(pale,.814))
          b.box(width*.36*s,height/2-1.1,-dep*.499,width*.107,height+2.53,.419,shade(pale,.78))
        }
        b.box(0,height+.117,0,width+.239,.3,dep+.22,shade(pale,.712))
        b.box(.106*width,height+.742,-.15*dep,width*.36,1.38,dep*.32,pale)
        if(height>13)b.cyl(.102*width,height+1.431,0,.056,2.1,'#7a8282','plain',4)
      })
      continue
    }
    if(style==='tile'){
      house(zone,x,z,{angle:-a,detail:false,w,d:dep,y:y-.68,floors:r.pick([1,1,2]),walls:r.pick(['#d4ccad','#fcf0d5','#dbceb9','#efe5d0'])})
    }else b.at(x,y,z,-a,()=>{
      const pall=style==='white'?'#fff4d9':'#b69b7a'
      b.box(0,h/2-1.6,0,w,h+3.2,dep,pall,'plaster')
      b.box(0,h,0,w+.18,.36,dep+.18,shade(pall,.84))
      for(let j=0;j<Math.floor(h/3.27);j++){
        const a=j*3.27+1.74
        for(const s of [-1,1])b.box(s*w*.23,a,dep*.5+.068,1.38,1.59,.147,'#4c5354')
        b.box(0,a-.84,dep*.5+.136,w*.94,.18,.35,shade(pall,.81))
      }
    })
  }
}
export function bench(zone:Zone,x:number,z:number,angle:number,y=zone.h(x,z),w=2.34){
  const {b}=zone
  b.at(x,y,z,angle,()=>{
    for(const side of [-1,1])for(const end of [-1,1]){
      b.box(side*w*.39,.21,end*.234,.11,.44,.113,'#3e4540')
    }
    for(let i=0;i<6;i++)b.box(0,.47,i*.112-.28,w,.086,.103,'#a7653e','wood')
    for(const side of [-1,1])b.beam([side*w*.39,.11,-.198],[side*w*.39,1.07,-.393],.075,.071,'#493d2f')
    for(let j=0;j<3;j++)b.box(0,.7+j*.14,-.26-j*.029,w,.123,.068,'#ae693d','wood')
  })
  zone.nav.wall(x,z,w,.71,angle)
  zone.grove.shadow(x,y,z,w*1.5,1.37)
}
export function ceramic(b:Builder,x:number,y:number,z:number,r:number,h:number,c:Paint,shape:'cup'|'jar'|'bowl'|'vase'='jar'){
  const p: XZ[]=shape==='cup'?[[.05,.014],[.69,.012],[.91,.17],[1,.954],[.94,1],[.857,.981],[.833,.31],[.612,.11],[0,.11]]:
    shape==='bowl'?[[0,0],[.4,0],[.42,.12],[.68,.35],[.89,.62],[1,1],[.94,1],[.8,.63],[.46,.26],[0,.15]]:
    shape==='vase'?[[0,0],[.6,0],[.62,.079],[.53,.148],[.89,.36],[1,.53],[.92,.67],[.48,.8],[.39,.91],[.54,.98],[.46,1],[.405,.963],[.29,.87],[0,.77]]:
    [[0,0],[.65,0],[.87,.17],[1,.58],[.94,.77],[.76,.88],[.78,.94],[.84,.96],[.84,1],[.74,1],[.71,.89],[.53,.73],[.004,.59]]
  b.turn(x,y,z,p.map(([a,d])=>[a*r,d*h]),c,'plain',18)
  if(shape==='vase'||shape==='jar'){
    b.cyl(x,y+h*.948,z,r*(shape==='jar'?.82:.486),.018,shade(c,.48),'plain',18)
    b.cyl(x,y+h*.116,z,r*(shape==='jar'?.813:.61),.017,shade(c,.57),'plain',18)
  }
}
export function sunshade(g:Builder,x:number,y:number,z:number,r:number,col:string){
  g.cyl(x,y,z,.039,2.62,'#946747','wood',9)
  g.oval(x,y+2.7,z,.097,.11,.097,'#66523c')
  const n=16
  for(let i=0;i<n;i++){
    const a=i*tau/n,u=(i+1)*tau/n
    const p=(angle:number,t:number,s=0):Point=>[x+cos(angle)*t*r,y+2.66-.55*t**1.53-s,z+sin(angle)*t*r]
    const c=i%2===0?col:'#fff2d9'
    g.tri(p(a,0),p(a,.47),p(u,.47),c)
    g.quad(p(a,.47),p(a,1),p(u,1),p(u,.47),c)
    g.quad(p(a,1),p(u,1),p(u,1,.127),p(a,1,.127),shade(c,.86))
    g.line([p(a,0,.06),p(a,.47,.022),p(a,1,.027)],.017,'#88653d','plain',5)
  }
}
export function cafe(zone:Zone,x:number,z:number,y:number,angle:number,tint='#db7748'){
  const b=zone.b
  b.at(x,y,z,angle,()=>{
    sunshade(b,0,0,0,1.92,tint)
    b.cyl(0,.768,0,.681,.078,'#ac743e','wood',30)
    b.cyl(0,.011,0,.26,.055,'#3a4d4f')
    b.cyl(0,.03,0,.067,.77,'#3f514f')
    for(const i of [-1,1]){
      const cx=i*.358
      b.cyl(cx,.853,0,.157,.016,'#f3e1bc')
      ceramic(b,cx,.861,0,.084,.124,'#ffefd8','cup')
      b.cyl(cx,.956,0,.069,.007,'#542e19')
      b.line([[cx,.96,.061],[cx,.97,.136],[cx,.901,.131],[cx,.887,.05]],.012,'#ffefd8')
      const px=i*1.137
      b.cyl(px,.423,0,.34,.071,'#b0794c','wood',16)
      for(const sign of [-1,1])for(const side of [-1,1]){
        b.stick([px+.247*sign,.017,side*.243],[px+sign*.156,.448,side*.166],.026,.038,'#85613d','wood',6)
      }
      for(let j=0;j<9;j++){
        const a=(j-4)*.31
        const xx=px+i*cos(a)*.337,zz=.33*sin(a)
        b.stick([xx,.43,zz],[xx,.902,zz],.019,.023,'#a36f43','wood',6)
        const xx2=px+i*cos(a+.31)*.337,zz2=.33*sin(a+.31)
        if(j<8)b.stick([xx,.906,zz],[xx2,.906,zz2],.045,.045,'#a36f43','wood')
      }
    }
  })
  zone.grove.shadow(x,y,z,3.15,2.47)
  zone.nav.wall(x,z,2.85,1.23,angle)
}
export function bouquet(zone:Zone,x:number,z:number,y:number,r:number,color='#e26083'){
  ceramic(zone.b,x,y,z,r,r*1.67,'#bf6944')
  zone.grove.shrub(x,z,r*2.96,'#65803b',color,y+r*1.32)
  zone.nav.disk(x,z,r+.17)
}

export function sailFlock(zone:Zone,center:XZ,span:number,height:number,count=9){
  const r=zone.rng
  const gull=new Builder(),wing=new Builder()
  gull.oval(0,0,0,.081,.081,.252,'#f5f3eb','plain',9,6)
  gull.oval(0,.056,-.194,.073,.08,.084,'#fffdf2')
  gull.stick([0,.051,-.25],[0,.044,-.34],.024,.002,'#e7a759','plain',5)
  gull.tri([-.1,.026,.338],[.1,.026,.338],[0,.021,.09],'#dad8d2')
  wing.quad([0,.014,-.116],[.306,.09,-.128],[.423,.076,.01],[0,.026,.146],'#f1f2ed')
  wing.quad([.306,.09,-.128],[.598,-.035,.014],[.617,-.061,.092],[.423,.076,.01],'#dbddd7')
  wing.tri([.594,-.031,.008],[.771,-.131,.193],[.617,-.061,.092],'#4f5050')
  const body=new Group(),w=new Group()
  gull.finish(body,zone.sky.get,false);wing.finish(w,zone.sky.get,false)
  for(let i=0;i<count;i++){
    const g=body.clone(),left=w.clone(),right=w.clone()
    g.add(left,right);left.scale.x=-1
    const a=r.range(-.58,.58)+i*.196,rad=r.range(.51,1.17)*span,y=height+r.range(-1.8,2.2),freq=r.range(3,7)
    g.scale.setScalar(r.range(.7,1.19));zone.group.add(g)
    zone.animate.push(t=>{
      const theta=a+t*3.49/span
      g.position.set(center[0]+sin(theta)*rad,y+.66*sin(t*.74+i),center[1]-cos(theta)*rad*.61)
      g.rotation.set(.12*cos(t*.74+i),-Math.atan2(cos(theta),-.61*sin(theta)),.078*sin(t*.85+i),'YXZ')
      const beat=.22+.58*sin(t*freq+i)*ease(-.5,.27,sin(t*.83+i))
      left.rotation.z=-beat;right.rotation.z=beat
    })
  }
}

export function meadow(zone:Zone,n:number,x0:number,x1:number,z0:number,z1:number,allow:(x:number,z:number,y:number)=>boolean,flowers=false){
  const {rng:r,grove}=zone
  for(let i=0;i<(zone.low?.46:1)*n;i++){
    const x=r.range(x0,x1),z=r.range(z0,z1),y=zone.h(x,z)
    if(!allow(x,z,y))continue
    const flower=flowers&&r.unit()<.22
    const col=flower?r.pick(['#fff3af','#f29fb9','#f5d66a','#fcf7e7']):r.pick(['#6f9335','#99ad47','#c4c966','#76a641'])
    grove.tuft(x,z,r.range(.29,.91),col,flower?'spike':'blade')
  }
}
export function drift(zone:Zone,rng:Random,color:string,count:number,origin:Point,bounds:Point,scale=.022){
  const tex=paintTexture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'white');g.addColorStop(.44,'#ffdf71d0');g.addColorStop(1,'#ffc65d00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  })
  const mat=new MeshBasicMaterial({color,map:tex,depthWrite:false,transparent:true,side:DoubleSide,forceSinglePass:true})
  zone.privateMaterials.add(mat);zone.textures.add(tex)
  const geo=new PlaneGeometry(1,1)
  for(let i=0;i<count;i++){
    const spark=new Mesh(geo,mat)
    const [x,y,z]=origin.map((a,i)=>a+bounds[i]*rng.range(-1,1)),s=scale*rng.range(.75,1.7)
    zone.group.add(spark)
    zone.animate.push(t=>{
      const k=t+i*1.9
      spark.position.set(x+sin(k)*.6,y+.28*sin(k*.6),z+.55*cos(k*.81))
      spark.rotation.y=k
      spark.scale.setScalar(s*(1+.65*sin(2*k)))
    })
  }
}
