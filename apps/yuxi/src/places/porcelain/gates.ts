import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, pi, sin, tau, Random, type Point } from '../../world/math'
import { sign } from '../../world/shopfront'
import { visitor } from '../../world/people'
import { ceramic } from '../../world/outdoors'
import type { Zone } from '../../world/zone'
import { iron } from './detail'

function porcelainChips(zone:Zone){
  const r=new Random(15249)
  const t=paintTexture(768,768,c=>{
    c.fillStyle='#415773';c.fillRect(0,0,768,768)
    const n=28,s=768/n
    for(let j=-1;j<n+1;j++)for(let k=-1;k<n+1;k++){
      const x=k*s+.5*s,y=j*s+.5*s
      c.save();c.translate(x,y);c.rotate(r.range(-.56,.56))
      c.beginPath();c.moveTo(-s*.45,-s*.52);c.lineTo(s*.49,-s*.37)
      c.lineTo(s*.48,s*.46);c.lineTo(-s*.48,s*.47);c.closePath()
      c.fillStyle=r.pick(['#92a5b3','#a5bdd0','#8398ae','#788698','#a9b8b8','#77879b','#7f9fba'])
      c.fill()
      c.lineWidth=1.4;c.strokeStyle='#394865';c.stroke()
      c.clip();c.strokeStyle=r.pick(['#1c365d','#2d4567','#294768','#4a6380'])
      for(let q=1;q<4;q++){
        c.beginPath();c.arc(.46*s,-.36*s,s*q*.27,.74,2.99);c.stroke()
      }
      c.fillStyle='#dddac8';c.fillRect(-s*.46,-s*.42,s*.15,s*.64)
      c.restore()
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4
  zone.textures.add(t)
  return zone.surface('瓷片墙',zone.sky.lambert('瓷片墙',t))
}

/** The masonry screen inside Gate 2 sits behind the freestanding steel frame. */
export function innerCourt(zone:Zone){
  const {b,nav}=zone
  const tile=porcelainChips(zone)
  const x=4.089,z=39.426
  b.at(x,.136,z,0,()=>{
    const cladding='#fcf6f1',rust='#a9483e',deep='#71352d'
    const R=1.389,H=1.533
    const q=(i:number,r:number,d:number):Point=>[r*cos(i*pi/34),H+r*sin(i*pi/34),d]
    for(let j=0;j<34;j++){
      // Stagger the two ring courses in front of a red reveal.
      const u=j+.023,v=j+.979
      b.quad(q(u,R,.044),q(u,R+.302,.044),q(v,R+.302,.044),q(v,R,.044),j%2?rust:'#b2554a')
      b.quad(q(u,R+.298,.021),q(u,R+.523,.021),q(v,R+.523,.021),q(v,R+.298,.021),j%2?'#ba5a4b':rust)
      b.quad(q(j,R,-.744),q(j,R,.042),q(j+1,R,.042),q(j+1,R,-.744),deep)
      const a=q(j,R+.516,-.037),p=q(j+1,R+.516,-.037)
      b.quad(a,p,[p[0],4.159,p[2]],[a[0],4.159,a[2]],cladding,tile,[j*.109,0,(j+1)*.109,0,(j+1)*.109,1.01,j*.109,1.01])
      b.quad(q(j,R,-.744),q(j+1,R,-.744),[R*cos((j+1)*pi/34),4.129,-.744],[R*cos(j*pi/34),4.129,-.744],deep,'masonry')
    }
    for(const k of [-1,1]){
      b.box(k*(R+.263),H*.5,-.351,.53,H,.769,rust,'masonry')
      b.box(k*1.667,2.822,-.51,.542,2.596,.382,deep,'masonry')
      b.box(k*1.686,.133,.031,.698,.261,.212,'#876456','rock')
    }
    b.box(2.126,2.06,-.414,.495,4.128,.807,cladding,tile)
    // Braced wall with five square apertures per row, and two narrow reveals below.
    const center=-3.213
    for(const k of [-1,0,1])b.box(center+k*1.092,.983,-.374,.434,1.966,.743,cladding,tile)
    for(let j=0;j<6;j++){
      const y=1.835+j*.437
      b.box(center,y,-.377,2.62,.237,.754,cladding,tile)
      if(j===5)break
      for(let k=0;k<6;k++){
        const wid=k===0||k===5?.151:.286
        b.box(center+(k-2.5)*.49,y+.216,-.379,wid,.206,.75,cladding,tile)
      }
    }
    b.box(-1.076,4.174,-.357,7.148,.226,.883,'#5c6062','masonry')
    for(let j=-1;j<=1;j++){
      const xx=-4.967+j*.23
      b.cyl(xx,.012,.08,.038,4.186,'#49382d','bark',5,.023)
      for(let k=0;k<6;k++){
        for(let m=0;m<2;m++){
          const p=b.point(xx+.123*sin(k+j+m),.113+.571*k+.218*m+.241*sin(k+2*j),.123)
          zone.grove.shrub(p.x,p.z,.381+.141*cos(k+2*j),'#647542',k%4?undefined:'#e8687c',Math.max(.15,p.y))
        }
      }
    }
    b.light(0,2.61,.583,.91)
  })
  nav.wall(x-3.077,z-.351,3.497,.821);nav.wall(x+1.894,z-.351,1.018,.864)
  // Glazed ticket hut. The bevel and red gabled roof stand out in front of the porcelain screen.
  b.at(-3.263,.136,42.236,0,()=>{
    const wall='#e2d9c3',steel='#48423b'
    b.box(0,.493,0,2.836,.978,1.877,'#504a42','metalRoof')
    b.box(0,.52,.956,2.736,.858,.096,'#33445a','steel')
    b.box(0,1.686,0,2.77,1.419,1.797,'#44514a','glass')
    for(let j=-2;j<=2;j++)for(const s of [-1,1])b.box(j*.692,1.676,s*.935,.069,1.481,.083,steel,'steel')
    for(const s of [-1,1]){
      b.box(s*1.423,1.693,.04,.063,1.516,.053,steel,'steel')
      b.tri([s*1.497,2.357,-1.078],[s*1.497,2.357,1.078],[s*1.497,3.058,0],wall,'metalRoof')
      for(let i=-1;i<=1;i++)b.box(s*1.511,2.581,i*.157,.013,.28,.081,'#b0ab9e','steel')
      b.quad([-1.617,3.126,0],[1.617,3.126,0],[1.617,2.382,s*1.224],[-1.617,2.382,s*1.224],'#9b463d','metalRoof')
      b.box(0,2.345,s*1.206,3.29,.101,.139,'#663226','steel')
      for(const k of [-1,1])b.beam([k*1.616,3.121,0],[k*1.616,2.391,s*1.234],.094,.087,'#792f2a')
    }
    b.box(0,3.106,0,3.296,.112,.133,'#9e4a3b','steel')
    b.box(0,.976,.998,3.001,.082,.396,'#827054','steel')
    for(let k=0;k<6;k++)b.box(-.788+k*.238,.467,1.019,.186,.512,.009,'#293748','steel')
    b.box(.401,1.366,1.011,.549,.068,.031,'#b3b19d')
    b.box(1.381,1.435,.433,.096,.123,.136,'#a49d88','steel')
    b.box(-.429,1.046,1.348,.292,.079,.17,'#66534b','timber')
    b.box(-.424,1.197,1.381,.054,.267,.042,iron)
    b.box(-.449,1.297,1.361,.431,.237,.062,'#423e3b','steel')
    b.box(-.449,1.297,1.397,.389,.216,.012,'#365296','glass')
    for(let i=0;i<3;i++){
      b.cyl(-.95+.929*i,1.011,1.061,.074,.226,i===0?'#d29142':'#ddd7c4','plain',8)
      b.cyl(-.95+.929*i,1.235,1.061,.081,.03,'#3c4a44','plain',8)
    }
    b.light(0,1.921,.793,.87)
  })
  nav.wall(-3.263,42.381,2.94,2.216)
  for(const s of [-1,1]){
    const x=s<0?-1.39:4.728
    b.cyl(x,.134,45.035,.157,.052,'#787161','steel',12)
    b.cyl(x,.14,45.035,.045,.986,'#b7ac9b','steel',12)
    b.cyl(x,1.019,45.035,.064,.147,'#82715c','steel',12)
    nav.disk(x,45.035,.226)
  }
  b.at(-4.887,.151,44.86,.037,()=>{
    b.box(0,1.015,0,.996,2.003,.082,'#5e7895','steel')
    b.box(0,.967,.047,.875,1.847,.017,'#e9e5d9')
    sign(zone,'陶瓷文化街区',0,.563,.083,.775,.159,{transparent:true,ink:'#34475c',face:'brush'})
    b.quad([-.367,.711,.075],[.367,.711,.075],[.367,1.492,.075],[-.367,1.492,.075],'#f1f4ed','porcelain',[0,.12,.52,.12,.52,.95,0,.95])
    sign(zone,'青花街',0,1.675,.083,.718,.264,{transparent:true,ink:'#34475c',face:'song'})
  })
  nav.wall(-4.887,44.86,1.039,.111)
  for(let i=0;i<3;i++){
    const u=-4.37+.392*i
    ceramic(b,u,.143,45.31,.201,.348,'#bc8b57')
    zone.grove.shrub(u,45.31,.317,'#537034',i===1?'#f08074':'#d06591',.464)
  }
  nav.wall(-4,45.31,1.272,.424)
}

export function curbside(zone:Zone){
  const {b,nav}=zone
  const x=-13.247,z=45.337
  // Removable pale cloth tent under the two bays of the grill.
  b.at(x,.136,z,-.024,()=>{
    const cover='#d9c69c',w=2.689,d=1.719
    for(const s of [-1,1]){
      b.quad([-w,2.366,d*s],[w,2.366,d*s],[1.34,3.096,0],[-1.34,3.096,0],cover,'plaster')
      b.tri([s*w,2.366,d],[s*w,2.366,-d],[s*1.34,3.096,0],cover,'plaster')
      b.box(0,2.253,s*d,2*w,.234,.024,'#bfae82','plaster')
      b.box(s*w,2.253,0,.027,.234,2*d,'#c6b888','plaster')
      for(const u of [-1,1]){
        b.cyl((w-.108)*s,0,(d-.131)*u,.031,2.318,'#7c725d','steel',8)
        const pt=b.point((w-.108)*s,0,(d-.131)*u)
        nav.disk(pt.x,pt.z,.182)
        b.tri([s*w,2.174,u*d],[s*(w-.683),2.174,u*d],[s*(w-.098),1.061,u*(d-.039)],'#b8a780','plaster')
        b.beam([s*(w-.086),2.263,u*(d-.124)],[0,3.061,0],.031,.049,'#73644e','steel')
      }
    }
    sign(zone,'九零后 · 昭通小肉串',0,2.261,d+.029,2.52,.209,{transparent:true,ink:'#614632',face:'brush'})
    b.box(0,.468,.705,4.39,.863,.716,'#7a523a','timber')
    b.box(0,.906,.708,4.496,.087,.831,'#b5aa8a','steel')
    b.box(0,.486,1.069,4.277,.695,.038,'#74423b')
    for(let i=0;i<6;i++){
      const x=i*.681-1.681
      b.box(x,1.006,.711,.592,.115,.581,'#6d685b','steel')
      b.box(x,1.069,.711,.574,.016,.558,'#37322d')
      for(let j=0;j<8;j++){
        const t=x-.21+j*.063
        b.stick([t,1.078,.439],[t+.059,1.132,1.085],.009,.009,'#b69568','plain',5)
        b.stick([t,1.088,.526],[t+.032,1.105,.839],.023,.028,i%2?'#ba7942':'#815033','plain',5)
      }
    }
    for(let i=0;i<5;i++){
      const t=1.644-i*.799
      b.cyl(t,1.834,1.051,.082,.163,'#e7ac52','lantern',9)
      b.cyl(t,1.995,1.051,.008,.424,iron,'plain',4)
      b.light(t,1.877,.943,.831)
    }
    sign(zone,'昭 通 小 肉 串',0,.518,1.104,3.82,.51,{ink:'#f4d5a3',transparent:true,face:'brush'})
  })
  nav.wall(x,z+.701,4.52,.862,-.024)
  visitor(zone,714,[x-.843,.15,z-.061],0,'host')
  for(const s of [-1,1]){
    const sx=-18.34+.57*s
    b.at(sx,.155,46.371,-.29,()=>{
      b.box(0,.819,0,.793,1.63,.076,iron,'steel')
      sign(zone,s===1?'特色烧烤':'美食街',0,1.236,.049,.73,.257,{ink:'#fae6cd',ground:'#8c4233'})
      for(let i=0;i<5;i++)b.box(0,.934-.135*i,.045,.536-.03*i,.021,.025,'#c59960')
      for(const j of [-1,1])b.beam([j*.335,1.373,-.016],[j*.314,.009,-.462],.061,.046,iron)
    })
    nav.wall(sx,46.37,.806,.573,-.29)
  }
  ceramic(b,x+3.591,.142,z+1.69,.241,.382,'#a76939')
  zone.grove.shrub(x+3.591,z+1.69,.417,'#3c7641','#df6c6b',.52)
  nav.disk(x+3.591,z+1.69,.279)
  for(let j=0;j<10;j++){
    const t=(j+.5)*tau/10
    b.stick([x+3.591,.143,z+1.69],[x+3.591+.184*cos(t),.349,z+1.69+.184*sin(t)],.018,.022,'#866443','timber',6)
  }
}

/** Curved tiled hips, two tiers of painted purlins and blue-green bracket seats. */
export function paintedEaves(zone:Zone){
  const {b}=zone
  const base=4.462,d=4.914,w=8.943
  function point(x:number,t:number,s:number,off=0):Point{
    const turn=x**8*(1-t)**3
    return [x*(w-1.471*t),base+2.276*(.346*t+.654*t*t)+.738*turn+off,-2.079+s*(d*(1-t)+.241*turn)]
  }
  for(const side of [-1,1]){
    const h=[-1,1] as const
    const tile='#596367'
    const total=zone.low?56:88
    for(let i=0;i<total;i++){
      const x=i*2/total-1,u=x+2/total
      for(let j=0;j<7;j++){
        const t=j/7,e=(j+1)/7
        b.quad(point(x,t,side),point(u,t,side),point(u,e,side),point(x,e,side),tile,'tileRoof',[i*.064,t*1.67,(i+1)*.064,t*1.67,(i+1)*.064,e*1.67,i*.064,e*1.67])
        if(side===1||i%2===1)b.stick(point(x,t,side,.034),point(x,e,side,.034),.041,.043,'#8d8e84','plain',6,false)
      }
      const p=point(x,0,side),q=point(u,0,side)
      b.beam(point(x,0,side,-.082),point(u,0,side,-.082),.201,.151,'#334750','timber')
      b.beam(point(x,0,side,-.196),point(u,0,side,-.196),.176,.075,'#a25338','timber')
      b.stick(p,[p[0],p[1]-.032,p[2]+.17*side],.056,.077,'#66665d','plain',8)
      b.stick([p[0],p[1]-.031,p[2]+side*.165],[p[0],p[1]-.031,p[2]+side*.184],.037,.037,'#3d3b38','plain',6)
      if(i%3===0)b.beam([p[0]*.974,base-.209,-2.079+side*3.53],[q[0],q[1]-.097,q[2]],.089,.144,'#76432b','timber')
    }
    for(const end of h){
      const tip=point(end,0,side)
      for(let j=0;j<8;j++){
        const p=point(end,j/8,side),q=point(end,(j+1)/8,side)
        b.tri(p,q,[end*w,base-.16,-2.079],tile,'tileRoof')
        b.beam(p,q,.159,.197,'#47565b','tileRoof')
      }
      b.line([[tip[0]-end*.678,tip[1]-.419,tip[2]-.146*side],tip,[tip[0]+.199*end,tip[1]+.497,tip[2]+side*.167],[tip[0]+.227*end,tip[1]+.853,tip[2]+side*.213]],.114,'#394445','plain',7)
      b.stick([tip[0]+.239*end,tip[1]+.594,tip[2]+side*.211],[tip[0]+.251*end,tip[1]+1.064,tip[2]+side*.211],.09,.031,'#626d68','plain',8)
    }
  }
  b.box(0,6.769,-2.079,15.11,.213,.256,'#364348','tileRoof')
  b.box(0,6.933,-2.079,15.443,.117,.154,'#767972','tileRoof')
  b.box(0,4.217,2.543,16.651,.298,.224,'#1c475c','timber')
  for(let i=-3;i<=3;i++){
    const x=i*2.661
    b.cyl(x,2.649,1.894,.157,.588,'#4f8586','plain',12)
    b.cyl(x,3.215,1.894,.172,.238,'#c4ad6e','plain',12)
    for(let j=0;j<4;j++){
      const c=j%2?'#366d67':'#213e69',h=3.623+j*.179
      b.box(x,h,2.054+.139*j,.329+j*.437,.131,.381,c,'timber')
      b.box(x,h-.076,2.083+.139*j,.318+j*.428,.037,.408,'#9f9869','timber')
      for(const k of [-1,1]){
        const u=x+(.113+.227*j)*k
        b.box(u,h+.058,2.228+.156*j,.163,.157,.241,c,'timber')
        b.box(u,h+.082,2.353+.156*j,.079,.061,.015,'#c89259')
      }
    }
    if(i<3){
      const px=x+1.33
      b.box(px,3.959,2.282,1.706,.394,.138,'#224970','timber')
      b.box(px,3.961,2.36,1.356,.218,.035,'#72999a')
      b.oval(px,3.962,2.384,.553,.087,.014,'#d0b384','plain',11,5)
      for(const u of [-.74,.74]){
        b.beam([px+u-.103,3.949,2.378],[px+u,4.086,2.378],.027,.027,'#ac976b')
        b.beam([px+u+.103,3.949,2.378],[px+u,4.086,2.378],.027,.027,'#ac976b')
      }
      for(const s of [-1,1]){
        b.box(px+.469*s,1.409,1.24,.842,2.656,.024,'#475b61','glass')
        b.box(px+.062*s,1.311,1.293,.032,.712,.036,'#c19a65','steel')
      }
    }
  }
  b.box(0,3.269,2.282,16.451,.823,.232,'#315670','timber')
  b.quad([-8.132,2.942,2.408],[8.132,2.942,2.408],[8.132,3.598,2.408],[-8.132,3.598,2.408],'#9fbafa','mural',[0,0,6,0,6,1,0,1])
  for(const y of [2.891,3.633])b.box(0,y,2.439,16.223,.035,.056,'#b38b58')
}
