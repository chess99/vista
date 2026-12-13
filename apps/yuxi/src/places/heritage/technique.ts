import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, Random, pi, shade, sin, tau, type Paint, type Point, type XZ } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

export const stone='#e8ddc8', vermilion='#ad3828', cypress='#50372e', ink='#282c31', ochre='#ebb25d', blue='#255371', jade='#377768'
export const signs=[-1,1]

/** 通海石作取温白色细粒石面，避免把山石上深浅相间的岩斑带到柱础和栏板。 */
export function stonework(zone:Zone){
  if(zone.surfaces.has('xiuStone'))return
  const t=paintTexture(512,512,c=>{
    const r=new Random(34182)
    c.fillStyle='#f2f0ef';c.fillRect(0,0,512,512)
    for(let i=0;i<220;i++){
      const x=r.unit()*512,y=r.unit()*512,radius=r.range(12,62)
      const g=c.createRadialGradient(x,y,.01,x,y,radius)
      g.addColorStop(0,'#665d4e1a');g.addColorStop(1,'#7d716200')
      c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)
    }
    for(let j=0;j<18043;j++){
      c.fillStyle=j%3?'#5448361a':'#ffffff98'
      c.fillRect(r.unit()*512,r.unit()*512,r.range(.27,2.8),r.range(.39,1.48))
    }
    for(let j=0;j<213;j++){
      c.strokeStyle=j%2?'#987d6523':'#ffffff34';c.lineWidth=r.range(.7,2.9)
      const x=r.unit()*512,y=r.unit()*512
      c.beginPath();c.moveTo(x,y);c.lineTo(x+r.range(3,23),y+r.range(-6,6));c.stroke()
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping
  zone.textures.add(t)
  zone.surface('xiuStone',zone.sky.lambert('xiuStone',t))
  const relief=paintTexture(768,218,c=>{
    c.clearRect(0,0,768,218)
    for(const [dy,col] of [[4,'#e0d7c5'],[0,'#8f897c']] as const){
      c.save();c.translate(0,dy);c.strokeStyle=col;c.lineWidth=4.3
      c.beginPath();c.roundRect(9,9,750,195,23);c.stroke()
      for(const s of signs){
        c.save();c.translate(384,109);c.scale(s,1)
        for(let i=0;i<4;i++){
          c.beginPath()
          c.moveTo(62,-8+i*9)
          c.bezierCurveTo(105,113,193,-82,278,-43+i*6)
          c.bezierCurveTo(345,3,281,76-i*7,243,35)
          c.stroke()
        }
        for(let j=0;j<8;j++){
          c.rotate(pi/4)
          c.beginPath();c.moveTo(0,0)
          c.bezierCurveTo(-50,-26,-11,-61,0,-65)
          c.bezierCurveTo(11,-61,50,-26,0,0);c.stroke()
        }
        c.restore()
      }
      c.restore()
    }
  })
  zone.textures.add(relief)
  const reliefMat=zone.sky.lambert('xiuRelief',relief)
  reliefMat.alphaTest=.3
  zone.surface('xiuRelief',reliefMat)
  const orchid=paintTexture(292,512,c=>{
    c.fillStyle='#e5decc';c.fillRect(0,0,292,512)
    const rand=new Random(2117)
    for(let i=0;i<15;i++){
      const x=rand.range(87,176),a=rand.range(-128,138),y=rand.range(48,324)
      c.fillStyle=rand.pick(['#506647','#778165','#485849','#383d36'])
      c.beginPath();c.moveTo(x,477)
      c.quadraticCurveTo(x+a*.28,y+25,x+a,y)
      c.quadraticCurveTo(x+a*.27+18,y+40,x,477);c.fill()
      if(i%4===1){
        c.save();c.translate(x+a,y)
        c.fillStyle='#836054'
        for(let k=0;k<5;k++){
          c.rotate(tau/5)
          c.beginPath();c.ellipse(0,-11,5,15,0,0,tau);c.fill()
        }
        c.restore()
      }
    }
    c.fillStyle='#a84c36';c.fillRect(223,411,32,41)
    c.strokeStyle='#efdbb5';c.strokeRect(228,416,22,31)
  })
  zone.textures.add(orchid)
  zone.surface('inkOrchid',zone.sky.lambert('inkOrchid',orchid))
}

/** 每根枋上的旋花与彩带。图案沿梁长重复，端头和转角保留木构的厚度。 */
function paintedBeam(zone:Zone){
  if(zone.surfaces.has('xiuFrieze'))return
  const t=paintTexture(1536,256,c=>{
    c.fillStyle='#214865';c.fillRect(0,0,1536,256)
    for(const flip of signs){
      c.save()
      if(flip<0){c.translate(0,256);c.scale(1,-1)}
      for(const [index,col] of ['#f6cd83','#af4629','#66b49b','#f7de9c'].entries()){
        c.fillStyle=col;c.fillRect(0,index*6,1536,5)
      }
      c.strokeStyle='#f0c787';c.lineWidth=3.5
      for(let i=0;i<49;i++){
        const x=i*32
        c.beginPath();c.moveTo(x,27);c.lineTo(x,43);c.lineTo(x+21,43);c.lineTo(x+21,34);c.lineTo(x+12,34);c.stroke()
      }
      c.restore()
    }
    const flower=(x:number,y:number,r:number)=>{
      c.save();c.translate(x,y)
      for(let k=0;k<12;k++){
        c.rotate(pi/6)
        c.fillStyle=k%2?'#c36137':'#ead49e'
        c.strokeStyle='#773230';c.lineWidth=2
        c.beginPath();c.moveTo(0,-r)
        c.quadraticCurveTo(r*.48,-r*.41,0,0);c.quadraticCurveTo(-r*.48,-r*.41,0,-r);c.fill();c.stroke()
      }
      c.fillStyle='#efbc63';c.beginPath();c.arc(0,0,r*.24,0,tau);c.fill();c.restore()
    }
    for(let i=0;i<4;i++){
      const x=i*384
      c.save();c.translate(x,128)
      c.fillStyle=i%2?'#45846e':'#a84430'
      c.strokeStyle='#f5ce87';c.lineWidth=4
      c.beginPath();c.moveTo(7,0);c.lineTo(94,-74);c.lineTo(290,-74);c.lineTo(377,0)
      c.lineTo(290,74);c.lineTo(94,74);c.closePath();c.fill();c.stroke()
      for(const flip of signs){
        c.save();c.translate(192,0);c.scale(flip,1)
        for(let j=0;j<4;j++){
          c.strokeStyle=['#f0cc8d','#2a635c','#80aa92','#f7d5a4'][j]
          c.lineWidth=6;c.beginPath()
          c.moveTo(40,-54+j*6);c.bezierCurveTo(229,-98+12*j,84,114-j*8,41,46)
          c.bezierCurveTo(2,1,97,-43+4*j,98,3);c.stroke()
        }
        flower(77,12,25)
        c.restore()
      }
      flower(192,0,67)
      for(const s of signs)flower(0,s*52,28)
      c.restore()
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping
  zone.textures.add(t)
  zone.surface('xiuFrieze',zone.sky.lambert('xiuFrieze',t))
}

export function frieze(zone:Zone,x:number,y:number,z:number,w:number,h:number,d:number,tint='#ffffff'){
  paintedBeam(zone)
  const {b}=zone
  b.box(x,y,z,w,h,d,blue,'timber')
  const n=Math.max(1,Math.round(w/h/6))
  for(const s of signs){
    const a=x-w*s*.5,q=x+w*s*.5,r=z+(d*.5+.006)*s
    b.quad([a,y-h*.5,r],[q,y-h*.5,r],[q,y+h*.5,r],[a,y+h*.5,r],tint,'xiuFrieze',[0,0,n,0,n,1,0,1])
    b.box(x,y+s*(h*.5+.014),z,w+.012,.028,d+.033,ochre)
  }
}

export function plaque(zone:Zone,name:string,x:number,y:number,z:number,w:number,h:number,bg='#8f291d',fg='#ffd47a',frame=ochre){
  const {b}=zone
  b.box(x,y,z,w,h,.071,bg,'timber')
  const trim=Math.min(h,w)*.065
  for(const s of signs){
    b.box(x+s*(w-trim)*.5,y,z+.034,trim,h,.066,frame,'timber')
    b.box(x,y+s*(h-trim)*.5,z+.034,w,trim,.066,frame,'timber')
  }
  const p=b.point(x,y,z+.045),forward=b.point(x,y,z+1).sub(p),width=b.point(x+1,y,z+.045).sub(p).length()
  const vertical=w/h<.63
  zone.label(name,[p.x,p.y,p.z],width*w*(vertical?.93:1.03),width*h*(vertical?1.05:1),Math.atan2(forward.x,forward.z),fg,'transparent')
}

type Roof={tile?:string;flare?:number;edge?:string;plain?:boolean;flat?:boolean;soffit?:string}

/** 屋面以檐口为起点。四角斜向收分至山花，两片大坡继续举折到正脊。 */
export function xieshan(b:Builder,w:number,d:number,y:number,rise:number,opts:Roof={}){
  const {tile='#686b67',edge=tile,soffit='#59392f',flare=Math.min(.92,rise*.46),plain=false,flat=false}=opts
  const a=w*.5,c=d*.5,hip=flat?0:Math.min(c*.65,a*.55)
  const u0=.55,rx=a-hip
  const height=(u:number,v:number)=>y+rise*(.43*v+.57*v*v)+flare*u**4*(.085+.915*(1-v)**3)
  const front=(u:number,v:number,s:number):Point=>[u*(a-hip*Math.min(1,v/u0)),height(u,v),c*(1-v)*s]
  const side=(u:number,v:number,s:number):Point=>[(a-hip*v/u0)*s,height(1,v)-flare*(1-u**4)*(.75-.73*v/u0),c*u*(1-v)]
  const down=([x,y,z]:Point,k:number):Point=>[x,y-k,z]
  const levels=plain?[0,.26,u0,1]:[0,.091,.21,.369,u0,.712,.867,1]
  const n=plain?8:16
  const fascia=Math.min(.15,.05+c*.042)
  const part=(ring:(u:number,v:number)=>Point,isSide:boolean)=>{
    const k=isSide?levels.indexOf(u0):levels.length-1
    for(let i=0;i<n;i++){
      const r=i*2/n-1,t=(i+1)*2/n-1
      for(let j=0;j<k;j++){
        const m=levels[j],q=levels[j+1]
        const p0=ring(r,m),p1=ring(t,m),p2=ring(t,q),p3=ring(r,q)
        const uv=[p0,p1,p2,p3].flatMap(p=>[p[isSide?2:0]/3.6,p[isSide?0:2]/3.6])
        b.quad(p0,p1,p2,p3,tile,'tileRoof',uv)
        b.quad(down(p0,fascia),down(p1,fascia),down(p2,fascia),down(p3,fascia),soffit,'timber')
        if(!j){
          b.quad(p0,p1,down(p1,fascia),down(p0,fascia),edge,'timber')
          b.beam(down(p0,fascia),down(p1,fascia),.107,.164,soffit,'timber')
          if(!plain)b.beam(down(p0,fascia-.043),down(p1,fascia-.043),.122,.026,shade(edge,1.22))
        }
      }
    }
    if(plain)return
    const count=Math.ceil((isSide?d:w)/.225)
    for(let i=0;i<count;i++){
      const u=(i+.5)*2/count-1
      const p=ring(u,0),q=ring(u,.28)
      const lip:Point=[p[0]+(p[0]-q[0])*.089,p[1]-.002,p[2]+(p[2]-q[2])*.089]
      b.stick(p,lip,.067,.07,edge,'plain',9,true)
      const r=down(p,fascia+.061)
      b.beam(r,down(q,fascia+.044),.083,.104,shade(soffit,.69),'timber')
      if(i%2===0)b.beam(down(q,fascia+.044),down(ring(u,.55),fascia+.046),.072,.091,shade(soffit,.69),'timber')
    }
  }
  for(const s of signs){
    part((u,v)=>front(u,v,s),false)
    if(!flat)part((u,v)=>side(u,v,s),true)
    // 斜脊尽端向上卷起，压住出挑的角梁。
    for(const f of signs){
      let prev:Point|undefined
      for(const v of levels){
        const pt=front(f,v,s),top=down(pt,-.073)
        if(prev){
          b.beam(prev,top,plain?.128:.156,plain?.111:.19,edge,'timber')
          if(!plain)b.stick(down(prev,-.112),down(top,-.112),.064,.064,shade(edge,1.12),'plain',7,false)
        }
        prev=top
      }
      const p=front(f,0,s)
      if(flare>.12){
        b.stick([p[0],p[1]+.053,p[2]],[p[0]+.157*f,p[1]+flare*.51,p[2]+.148*s],.138,.046,edge,'plain')
        b.stick([p[0]+.157*f,p[1]+flare*.51,p[2]+.148*s],[p[0]+.29*f,p[1]+flare*.65,p[2]+.208*s],.05,.01,edge)
      }
    }
    const idx=flat?0:levels.indexOf(u0)
    for(let j=idx;j<levels.length-1;j++){
      const prev=levels[j],next=levels[j+1]
      const p=front(s,prev,-1),q=front(s,next,-1)
      const bottom=height(0,flat?0:u0)-.25
      const tab=(p:Point):Point=>[p[0],bottom,p[2]]
      for(const end of signs){
        p[2]=-Math.abs(p[2])*end;q[2]=-Math.abs(q[2])*end
        b.quad(p,q,tab(q),tab(p),soffit,'timber')
      }
    }
    if(!flat)b.box(rx*s,height(0,u0)-.192,0,.21,.187,d*(1-u0),soffit,'timber')
    const ridgeH=Math.min(.401,rise*.27),r=front(s,1,1)
    // 正脊鸱吻。
    if(!plain){
      const t:Point=[r[0],r[1]+ridgeH,r[2]]
      b.stick(r,t,.193,.199,edge,'xiuStone',10)
      const end:Point=[t[0]+.082*s,t[1]+.293,t[2]]
      b.stick(t,end,.157,.068,edge,'xiuStone',9)
      b.oval(end[0],end[1]+.036,0,.124,.128,.118,edge,'xiuStone',9,5)
      b.stick([end[0]-.065*s,end[1]-.081,0],[end[0]-.24*s,end[1]-.02,0],.097,.032,edge)
    }
  }
  const ridgeH=Math.min(.401,rise*.27)
  for(let i=0;i<6;i++){
    const p=front(i/3-1,1,1),q=front((i+1)/3-1,1,1)
    b.beam(down(p,-ridgeH*.47),down(q,-ridgeH*.47),.228,ridgeH,edge,'tileRoof')
    b.beam(down(p,-ridgeH),down(q,-ridgeH),.275,.071,edge)
  }
}

/** 一攒出跳斗栱。每跳依次为坐斗、纵向翘、横向栱臂和两枚散斗。 */
export function bracket(b:Builder,x:number,y:number,z:number,steps:number,scale=1,warm=false,fine=true){
  b.at(x,y,z,0,()=>{
    const deep=warm?'#742b25':'#213854',arm=warm?'#b4472a':'#277887',accent=warm?'#46705f':'#50947c'
    for(let i=0;i<steps;i++){
      const dy=i*.32,dz=i*.31,u=.189+Math.min(2,i)*.042
      b.box(0,dy+.058,dz,.204,.152,.186,deep,'timber')
      b.box(0,dy+.166,dz+.044,.137,.121,.74,arm,'timber')
      b.box(0,dy+.154,dz+.425,.137,.122,.03,'#b93829')
      b.box(0,dy+.233,dz+.321,.18,.047,.196,'#fed3a5')
      b.box(0,dy+.198,dz,u*2,.121,.157,accent,'timber')
      if(fine)for(const s of signs){
        b.beam([s*(u-.064),dy+.201,dz],[s*(u+.102),dy+.27,dz],.138,.121,arm,'timber')
        b.box(s*(u+.079),dy+.319,dz,.132,.084,.133,deep)
        b.box(s*(u+.092),dy+.33,dz+.076,.093,.048,.026,'#f5cd82')
      }
    }
    b.beam([0,.089,-.22],[0,steps*.319,steps*.314],.116,.129,deep,'timber')
  },scale)
}

/** 圆窗和八角窗用带孔洞的墙体，框内保留真实视线。 */
export function opening(b:Builder,x:number,y:number,z:number,r:number,w:number,h:number,wall:string,frame:string,options:{n?:number;mat?:string;grid?:boolean;depth?:number}={}){
  const {n=48,mat='plaster',grid=false,depth=.226}=options
  const ray=(i:number,extent:boolean,face:number):Point=>{
    const a=tau*i/n+pi/4
    const k=extent?Math.max(Math.abs(cos(a)),Math.abs(sin(a))):1
    return [x+cos(a)*(extent?w/2:r)/k,y+sin(a)*(extent?h/2:r)/k,z+face*depth*.5]
  }
  for(let i=0;i<n;i++){
    for(const s of signs){
      b.quad(ray(i,false,s),ray(i+1,false,s),ray(i+1,true,s),ray(i,true,s),wall,mat)
      b.beam(ray(i,false,s),ray(i+1,false,s),.093,.082,frame,'timber')
    }
    b.quad(ray(i,false,-1),ray(i+1,false,-1),ray(i+1,false,1),ray(i,false,1),frame,'timber')
  }
  if(grid){
    const count=Math.round(r/.118)
    for(let i=-count+1;i<count;i++){
      const k=r*i/count,a=Math.sqrt(r*r-k*k)
      b.box(x+k,y,z,.041,2*a,.045,frame,'timber')
      b.box(x,y+k,z,2*a,.035,.052,frame,'timber')
    }
  }
}

export function balustrade(zone:Zone,from:XZ,to:XZ,y:number,span=1.86,shadeColor=stone,terminal=true){
  const [x,z]=from,dx=to[0]-x,dz=to[1]-z,l=Math.hypot(dx,dz)
  const count=Math.max(1,Math.round(l/span)),w=l/count
  const {b}=zone
  zone.nav.rail(from,to,.267)
  b.at(x,y,z,Math.atan2(-dz,dx),()=>{
    for(const [dy,h,d] of [[.061,.122,.27],[.276,.35,.11],[.482,.082,.158],[.761,.116,.15]]){
      b.box(l*.5,dy,0,l,h,d,shadeColor,'xiuStone')
    }
    for(let i=0;i<=count;i++){
      const xx=i*w
      if(terminal||i<count){
        b.box(xx,.493,0,.175,.986,.177,shadeColor,'xiuStone')
        b.box(xx,.825,0,.218,.066,.218,shadeColor,'xiuStone')
        b.box(xx,.977,0,.202,.053,.202,shadeColor,'xiuStone')
      }
      if(i===count)continue
      for(const s of signs){
        const a=xx+.109,c=xx+w-.109,z=.061*s
        b.quad([a,.128,z],[c,.128,z],[c,.437,z],[a,.437,z],'#ffffff','xiuRelief',[0,0,1,0,1,1,0,1])
      }
      b.box(xx+w*.5,.611,0,.173,.218,.122,shadeColor,'xiuStone')
      b.box(xx+w*.5,.537,0,.301,.061,.121,shadeColor,'xiuStone')
      b.box(xx+w*.5,.68,0,.301,.061,.121,shadeColor,'xiuStone')
    }
  })
}

export function stairs(zone:Zone,x:number,y:number,z:number,w:number,steps:number,rise:number,tread:number,sides=true,paint:Paint='#b4a48d'){
  const {b,nav}=zone
  for(let i=0;i<steps;i++){
    const p=z-(i+.5)*tread,top=y+(i+1)*rise
    b.box(x,(y+top)*.5,p,w,top-y,tread+.004,shade(paint,i%2?.93:1),'xiuStone')
    b.box(x,top-.027,p+tread*.5,w,.054,.038,'#cbbb9f','xiuStone')
    nav.platform(x,p,top,w,tread+.002)
  }
  if(sides)for(const s of signs){
    const a=x+s*w*.5
    b.beam([a,y+.092,z],[a,y+.092+steps*rise,z-steps*tread],.171,.283,stone,'xiuStone')
    nav.wall(a,z-steps*tread*.5,.14,steps*tread)
  }
}

export function dado(b:Builder,x:number,y:number,z:number,r:number,col=stone){
  b.turn(x,y,z,[[r,0],[r,.135],[r*.82,.177],[r*.85,.216],[r*.69,.232],[r*.76,.293],[r*.72,.332],[.004,.332]],col,'xiuStone',14)
}

export function gridDoor(b:Builder,x:number,y:number,z:number,w:number,h:number,solid=true,paint=cypress){
  b.at(x,y,z,0,()=>{
    if(solid)b.box(0,h*.5,-.057,w,h,.085,'#281d1a','timber')
    for(const s of signs)b.box(s*(w-.063)/2,h*.5,0,.067,h,.098,paint,'timber')
    const sill=h*.347
    b.box(0,sill*.5,0,w-.06,sill,.066,paint,'timber')
    for(const dy of [.062,.259,sill-.128,sill,h-.108,h-.031])b.box(0,dy,.034,w,.074,.083,paint,'timber')
    const n=Math.max(2,Math.round(w/.14)),m=Math.round((h-sill-.071)*n/w)
    const sy=(h-sill-.071)/m
    for(const s of signs)for(let i=1;i<m+n;i++){
      const point=(j:number):Point=>[s*(j/n-.5)*w,sill+(i-j)*sy,.021*s]
      b.beam(point(Math.max(0,i-m)),point(Math.min(i,n)),.031,.028,paint,'timber')
    }
  })
}

export function pillar(b:Builder,x:number,y:number,z:number,h:number,r:number,col=vermilion){
  b.cyl(x,y,z,r,h,col,'timber',16,r*.937)
  dado(b,x,y,z,r*1.55)
  for(const t of [.361,h-.26,h-.17])b.cyl(x,y+t,z,r*1.027,.038,ochre,'timber',15)
}

export function deck(zone:Zone,x:number,z:number,w:number,d:number,top:number,thick:number,paint:Paint='#d1c3ad',mat='flagstone'){
  zone.b.box(x,top-thick*.5,z,w,thick,d,paint,mat)
  zone.nav.platform(x,z,top,w,d)
}

export function scrollRail(b:Builder,x:number,y:number,z:number,w:number,wood:string,count:number){
  for(const k of [.093,.642,.83])b.box(x,y+k,z,w,.079,.105,wood,'timber')
  for(let i=0;i<=count;i++){
    const px=x+w*(i/count-.5)
    b.box(px,y+.45,z,.075,.79,.075,wood,'timber')
    if(i<count)for(const s of signs){
      for(const a of [-.028,.028]){
        b.beam([px,y+.367+a,z],[px+w/(2*count),y+.367+a+s*.267,z],.037,.029,wood,'timber')
        b.beam([px+w/count,y+.367+a,z],[px+w/(2*count),y+.367+a+s*.267,z],.037,.029,wood,'timber')
      }
    }
  }
}
