import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { clamp, cos, ease, sin, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'

const white='#f7f4e9',dark='#333638',slate='#9ca9b0',vermilion='#bb4627'

function eyes(b:Builder,z:number,y:number,x:number,r:number){
  for(const s of [-1,1]){
    b.oval(s*x,y,z,r,r*1.073,r,dark,'plain',7,4)
    b.oval(s*(x+.003),y+.002,z-.007,.002,.002,.003,white,'plain',4,3)
  }
}

/** Egrets hunt with a folded neck and long, dark legs. Pivot the neck at the shoulder. */
export function egret(zone:Zone,x:number,z:number,angle:number,size=1,animated=true){
  const {b}=zone
  const base=Math.max(-.183,zone.h(x,z)-.047)
  b.at(x,base,z,angle,()=>{
    for(const side of [-1,1]){
      const dz=.092*side
      b.stick([.041*side,.446,dz*.362],[.052*side,.247,.048+dz],.016,.011,'#564636','plain',7)
      b.stick([.052*side,.259,.048+dz],[.069*side,.026,dz],.012,.009,'#3c3b35','plain',7)
      for(let j=-1;j<=1;j++)b.stick([.069*side,.026,dz],[.073*side+.036*j,.016,dz-.087],.007,.005,'#a57939','plain',5)
      b.oval(.089*side,.484,.081,.061,.124,.236,'#e5e4db','plain',10,6,.038)
    }
    b.oval(0,.473,.027,.137,.144,.274,white,'plain',11,7,.037)
    b.tri([-.074,.551,.143],[.066,.551,.143],[0,.44,.399],'#dee2dc')
    for(let i=-3;i<=3;i++){
      const xx=i*.031
      b.tri([xx-.03,.531,.157],[xx+.03,.531,.157],[xx*.823,.427,.339+.031*cos(i*3.78)],white)
    }
  },size)
  const neck=(g:Builder)=>{
    const path:Point[]=[[0,0,0],[0,.079,-.097],[0,.18,-.146],[0,.25,-.134],[0,.319,-.082],[0,.402,-.09],[0,.484,-.149],[0,.523,-.234]]
    const widths=[.096,.079,.058,.046,.039,.037,.039,.043]
    for(let i=1;i<path.length;i++){
      g.stick(path[i-1],path[i],widths[i-1],widths[i],white,'plain',9,false)
      g.oval(...path[i],widths[i],widths[i],widths[i],white,'plain',8,5)
    }
    g.oval(0,.519,-.248,.054,.059,.104,white,'plain',11,7)
    g.stick([0,.512,-.299],[0,.496,-.543],.023,.003,'#c89136','plain',7)
    g.stick([0,.511,-.411],[0,.496,-.549],.011,.001,'#483b26','plain',6)
    eyes(g,-.286,.536,.049,.009)
  }
  const start:Point=[x-.154*size*sin(angle),base+.519*size,z-.154*size*cos(angle)]
  if(!animated){
    b.at(...start,angle,()=>neck(b),size)
    return
  }
  const g=new Builder(),head=new Group()
  neck(g);g.finish(head,zone.sky.get)
  head.position.set(...start);head.scale.setScalar(size)
  zone.group.add(head)
  const phase=x*.741+z*.251
  zone.animate.push(t=>{
    const u=t*.73+phase,dip=ease(.739,.994,cos(u))
    head.rotation.set(-.213-.132*cos(t*.73+phase)-1.049*dip,angle+.274*sin(u*.771),.033*sin(u*.641),'YXZ')
  })
}

function gull(b:Builder,onFoot:boolean,tucked=false){
  const height=onFoot?.183:.056
  b.oval(0,height,.023,.096,.088,.193,white,'plain',10,6,.027)
  if(tucked){
    b.oval(0,height+.073,-.091,.071,.069,.077,white,'plain',9,6)
    b.oval(-.031,height+.103,-.036,.059,.057,.067,white,'plain',9,6)
    b.oval(-.088,height+.104,-.045,.007,.013,.011,'#46413a','plain',6,4)
  }else{
    b.oval(0,height+.081,-.111,.057,.074,.073,white,'plain',9,6)
    b.oval(0,height+.111,-.133,.056,.053,.069,white,'plain',10,6)
  }
  for(const side of [-1,1]){
    b.oval(.048*side,height+.017,.056,.052,.072,.134,slate,'plain',8,5)
    b.tri([side*.012,height+.067,.03],[side*.097,height+.019,.087],[side*.033,height+.08,.274],slate)
    b.tri([side*.032,height+.074,.168],[side*.069,height+.053,.146],[side*.02,height+.082,.279],dark)
    if(!tucked)b.oval(side*.049,height+.112,-.11,.007,.014,.011,'#44474b','plain',7,4)
    if(onFoot){
      b.stick([.028*side,height-.041,.031],[.034*side,.012,.008],.008,.006,vermilion,'plain',6)
      b.tri([.034*side,.013,.016],[.053*side,.013,-.044],[.013*side,.013,-.044],vermilion)
    }
  }
  b.tri([-.059,height+.016,.14],[.059,height+.016,.14],[0,height+.034,.293],'#dce1df')
  if(tucked)return
  eyes(b,-.156,height+.121,.049,.008)
  b.stick([0,height+.109,-.178],[0,height+.101,-.246],.014,.005,vermilion,'plain',6)
  b.stick([0,height+.104,-.233],[0,height+.098,-.25],.005,.001,'#773121','plain',6)
}

export function restingGull(zone:Zone,x:number,y:number,z:number,angle:number,size:number,animated=false){
  if(!animated){
    zone.b.at(x,y,z,angle,()=>gull(zone.b,true,sin(x*2.481+z*5.238)>.563),size)
    return
  }
  const g=new Builder(),bird=new Group()
  gull(g,true)
  g.finish(bird,zone.sky.get,false)
  bird.position.set(x,y,z)
  bird.scale.setScalar(size)
  zone.group.add(bird)
  zone.animate.push(t=>{
    const check=ease(.65,.963,sin(t*.831+z))
    bird.rotation.set(-.134*check,angle+.467*check*cos(t*.68+x),.036*sin(t*1.343+x),'YXZ')
  })
}

export function swimmingGull(zone:Zone,x:number,z:number,angle:number,size:number,animated=false){
  if(!animated){
    zone.b.at(x,.001,z,angle,()=>gull(zone.b,false),size)
    return
  }
  const g=new Builder(),group=new Group()
  gull(g,false)
  g.finish(group,zone.sky.get,false)
  group.scale.setScalar(size)
  zone.group.add(group)
  zone.animate.push(t=>{
    const a=angle+.132*sin(t*.433+x)
    group.position.set(x+.466*cos(t*.329+x),.009+.016*sin(t*1.69+z),z+.271*sin(t*.467+x))
    group.rotation.set(.042*cos(t*.861+x),a,.066*sin(t*1.171+z),'YXZ')
  })
}

/** Winter-plumage black-headed gulls. The forewing and narrow black-tipped
 * primary feathers flex independently, pausing on glides. */
export function gulls(zone:Zone,center:XZ,span:number,n:number,height:number){
  const body=new Group(),arm=new Group(),tip=new Group()
  const g=new Builder()
  g.oval(0,.012,.011,.089,.094,.221,white,'plain',10,6)
  g.oval(0,.049,-.166,.058,.061,.071,white,'plain',8,6)
  g.stick([0,.049,-.208],[0,.043,-.291],.014,.002,vermilion,'plain',6)
  g.tri([-.131,.026,.307],[.129,.026,.307],[0,.013,.077],'#e2e7e8')
  for(const side of [-1,1]){
    g.oval(side*.052,.067,-.147,.009,.017,.011,dark,'plain',6,3)
    g.stick([side*.026,-.061,.066],[side*.033,-.102,.194],.009,.006,vermilion,'plain',5)
  }
  eyes(g,-.18,.057,.051,.007)
  g.finish(body,zone.sky.get,false)
  g.quad([0,.02,-.11],[.166,.067,-.129],[.203,.06,.092],[0,.017,.141],white)
  g.quad([.166,.067,-.129],[.314,.069,-.161],[.319,.037,.037],[.203,.06,.092],'#ced8de')
  g.finish(arm,zone.sky.get,false)
  g.quad([0,.068,-.161],[.165,.029,-.118],[.231,.017,.048],[0,.036,.037],'#d4dce1')
  g.tri([.157,.029,-.117],[.34,.001,.086],[.2,.016,.048],dark)
  for(let k=0;k<4;k++)g.tri([.133,.027,-.053+k*.024],[.291-k*.027,.001,.088],[.14,.024,-.017+k*.024],k%2?slate:dark)
  g.finish(tip,zone.sky.get,false)
  const r=zone.rng
  for(let i=0;i<n;i++){
    const bird=body.clone(),left=arm.clone(),right=arm.clone(),l=tip.clone(),p=tip.clone()
    l.position.x=p.position.x=.313
    left.add(l);right.add(p)
    left.scale.x=-1;bird.add(left,right)
    const phase=i*2.398+r.range(-.18,.38)+.542,radius=span*r.range(.612,1.191)
    const h=r.range(height*.523,height*1.432),speed=r.range(2.316,4.841)
    const factor=r.range(.944,1.313)
    bird.scale.setScalar(factor);zone.group.add(bird)
    zone.animate.push(t=>{
      const a=phase+t*speed/radius
      const cycle=t*(6.51+1.331*cos(phase))+phase
      const skim=i%4===1?ease(.873,.997,cos(a-1.064)):0
      const activity=clamp(.634+.726*sin(t*.74+phase)+skim*.411)
      const beat=sin(cycle)*activity
      const yaw=-Math.atan2(cos(a),-.638*sin(a))
      bird.position.set(center[0]+radius*sin(a),(h+.412*sin(t*.914+phase))*(1-skim)+.724*skim-.076*beat,center[1]-.638*radius*cos(a))
      bird.rotation.set(.081*cos(t*.914+phase)+1.42*skim*sin(a-1.064),yaw,.134+.163*sin(a),'YXZ')
      left.rotation.z=-.073-.622*beat;right.rotation.z=.073+.622*beat
      l.rotation.z=.306+.36*activity*cos(cycle-.416)
      p.rotation.z=l.rotation.z
    })
  }
}
