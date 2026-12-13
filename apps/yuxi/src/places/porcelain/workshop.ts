import { Group, RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { Builder } from '../../world/mesh'
import { visitor } from '../../world/people'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { sign, arch } from '../../world/shopfront'
import { ceramic } from '../../world/outdoors'
import { amber, brick, cream, floor, iron, outline, planter, rack, shopPortal, table, vessel, windows, wood } from './detail'

function workshopTables(zone:Zone,x:number,z:number){
  const {b,rng:r,nav}=zone
  b.at(x,floor,z,0,()=>{
    const span=6.04
    table(zone,0,0,span,1.137,.815)
    for(let j=0;j<2;j++){
      const zz=j*.438-.231
      for(let i=0;i<11;i++){
        const xx=(i-5)*.518
        const kind=r.pick([1,2,3,3,0])
        const h=kind===0?.166:r.range(.309,.548)
        vessel(b,xx,.827,zz,.144+(i%3)*.023,h,kind===3?'#d9c5b7':'#fcf1e2',kind,j===0&&i%4===1,14)
      }
    }
    for(const s of [-1,1]){
      b.box(0,.433,s*1.13,6.041,.073,.359,'#855c41','timber')
      for(let i=0;i<4;i++){
        const k=1.84*i-2.71
        b.box(k,.212,s*1.13,.071,.461,.26,iron,'steel')
      }
    }
  })
  nav.wall(x,z,6.18,2.7)
  zone.grove.shadow(x,floor,z,7.26,3.2)
}
/** The table and splash pan stay still. Only the indexed bat and clay revolve. */
function spinningClay(zone:Zone,x:number,z:number){
  const disk=new Builder(),group=new Group()
  disk.cyl(0,0,0,.294,.054,'#987553','timber',48)
  disk.cyl(0,.051,0,.287,.018,'#c6b093','plain',48)
  for(const r of [.244,.276])disk.turn(0,0,0,[[r,.07],[r+.005,.07]],'#8e745e','plain',44)
  for(let j=0;j<3;j++){
    const a=j*2.094
    disk.cyl(.243*cos(a),.07,.243*sin(a),.009,.003,'#4c473e','steel',6)
  }
  const profile:[number,number][]=[]
  for(let i=0;i<=22;i++){
    const t=i/22
    const r=.108+.038*sin(t*2.17)+.009*sin(t*5.74)+.018*t**5+.0011*sin(i*2.4)
    profile.push([r,.069+.241*t])
  }
  profile.push([.152,.317],[.139,.317],[.135,.313],[.126,.253],[.121,.19],[.103,.129],[.026,.113],[.001,.114])
  disk.turn(.002,0,0,profile,'#b47659','glaze',44)
  for(const [x,z,dx,dz] of [[-.11,.046,.052,.037],[.017,.112,.094,.027],[.112,-.063,.058,.035],[-.049,-.102,.062,.034]]){
    disk.oval(x,.072,z,dx,.0035,dz,'#ae775c','plain',10,4,.16)
  }
  disk.finish(group,zone.sky.get,false)
  group.position.set(x,floor+.722,z)
  group.name='拉坯轮与湿泥'
  zone.group.add(group)
  zone.animate.push(t=>{
    group.rotation.y=t*6.04+.19*sin(t*2.1)
  })
  visitor(zone,621,[x,floor,z-.809],0,'potter',false,{
    feminine:false,coat:'#973c34',pants:'#353943',cap:false,style:1,sleeves:false,
    accessories:(b,_pose,hip)=>{
      for(const y of [.308,.334,.36])b.box(0,hip+y,.143,.315,.014,.009,'#f2e4cc')
      b.line([[-.103,hip+.38,.15],[-.067,hip+.501,.053],[.066,hip+.501,.053],[.103,hip+.38,.15]],.014,'#334956','plain',6)
    }
  })
}
function wheels(zone:Zone,x:number,z:number){
  const {b,rng:r}=zone
  b.at(x,floor,z,0,()=>{
    table(zone,0,0,6.041,1.21,.655)
    for(let i=0;i<3;i++){
      const dx=(i-1)*1.92
      b.at(0,-.135,0,0,()=>{
        b.cyl(dx,.792,0,.431,.059,'#aaa89b','steel',26,.466)
        b.cyl(dx,.85,0,.414,.013,'#7e6250','plain',25)
        if(i!==1){
          b.cyl(dx,.865,0,.281,.058,'#c7ac89','plain',28)
          vessel(b,dx,.929,0,.187,.363,r.pick(['#c98761','#e2d1ba','#ceb4a0']),i+1,i===2,24)
        }
        b.turn(dx,0,0,[[.443,.793],[.466,.859],[.463,.875],[.433,.875],[.429,.848]],'#b9b5ab','steel',28)
        b.cyl(dx-.669,.789,.16,.089,.212,'#717e86','glaze',12)
        for(let j=0;j<7;j++){
          const a=j*2.4
          const tip:Point=[dx-.669+cos(a)*.103,1.179+.086*sin(7*a),.16+sin(a)*.107]
          b.stick([dx-.669,.863,.16],tip,.011,.008,j%2?'#a76d41':'#744538','plain',6)
          b.stick(tip,[tip[0]+cos(a)*.012,tip[1]+.041,tip[2]+sin(a)*.013],.014,.006,j%3?'#ead9bc':'#26343b','plain',6)
        }
        ceramic(b,dx-.65,.795,-.32,.137,.123,'#8fa99b','bowl')
        for(let j=0;j<5;j++){
          b.cyl(dx+.614,.79,-.34+j*.133,.046,.169,['#83b390','#edd58c','#4875a6','#e58671','#cebca8'][j],'glaze',8)
          b.cyl(dx+.614,.959,-.34+j*.133,.039,.034,cream,'plain',8)
        }
      })
      b.box(dx,.431,-.859,.553,.067,.506,wood,'timber')
      for(const a of [-1,1])for(const s of [-1,1])b.box(dx+a*.196,.217,-.859+.164*s,.056,.43,.052,iron)
    }
    sign(zone,'拉 坯',0,.397,.615,1.08,.301,{face:'brush',ground:'#735038'})
  })
  zone.nav.wall(x,z-.29,6.18,1.97)
  spinningClay(zone,x,z)
  zone.grove.shadow(x,floor+.037,z,7.359,2.935)
}

export function workshop(zone:Zone){
  const {b,nav}=zone
  const cap='#566b7b',red='#884c3b',white='#fff7e9'
  // Three north–south mill roofs with their own trusses, ridge skylights and continuous brick piers.
  for(let i=0;i<3;i++){
    const x=-11.93-i*13.55,min=-4.62-4.14*i,max=30.43,len=max-min,mid=(min+max)/2
    b.box(x,.119,mid,13.57,.082,len,'#a39886','flagstone')
    nav.platform(x,mid,.161,13.55,len)
    for(const s of [-1,1]){
      const x0=x+s*6.775,x1=x+s*.755
      b.quad([x0,6.296,min],[x0,6.296,max],[x1,8.606,max],[x1,8.606,min],cap,'metalRoof',[0,0,len/3.2,0,len/3.2,2.09,0,2.09])
      b.box(x1,8.861,mid,.051,.579,len,white,'glazing')
      b.box(x0,6.264,mid,.213,.351,len+.12,'#394146','steel')
      for(let k=0;k<3;k++){
        const xx=x+s*(1.317+k*1.674)
        b.box(xx,8.87-Math.abs(x-xx)*.381,mid,.117,.139,len,'#363c41','steel')
      }
    }
    b.box(x,9.15,mid,1.79,.11,len+.15,'#afc3c9','metalRoof')
    for(let j=0;j<=7;j++){
      const z=min+len*j/7
      for(const s of [-1,1]){
        const a=x+s*6.62
        b.box(a,3.123,z,.372,6.271,.41,brick,'masonry')
        b.box(a,.296,z,.462,.467,.492,'#796452','flagstone')
        nav.wall(a,z,.419,.411)
        b.beam([a,6.079,z],[x,8.674,z],.141,.162,iron,'steel')
        b.beam([a,5.96,z],[x,5.96,z],.122,.162,iron,'steel')
        for(let k=0;k<6;k++){
          const u=s*k*1.09
          b.beam([x+u,6.089,z],[x+u,8.647-.407*k,z],.076,.071,iron,'steel')
          b.beam([x+u,6.03,z],[x+u+1.08*s,8.18-.401*k,z],.058,.056,'#493c31','steel')
        }
        const ax=x+s*3.14
        b.cyl(ax,4.677,z,.013,1.36,iron,'plain',5)
        b.cyl(ax,4.583,z,.289,.242,'#3d4949','steel',11,.098)
        b.cyl(ax,4.556,z,.267,.014,'#fffbeb','ceilingLamp',11)
        b.light(ax,3.06,z,1.012)
      }
      if(i<2&&j<7){
        // Soft textile baffles sag between the truss lines.
        for(const side of [-1,0,1]){
          const at=(k:number,a:number):Point=>[x+side*3.62+a,5.731-.605*sin(k*pi/6),z+len*k/42]
          for(let k=0;k<6;k++)b.quad(at(k,-.779),at(k,.779),at(k+1,.779),at(k+1,-.779),'#d8d4c9','plaster')
        }
      }
    }
    for(const side of [-1,1]){
      const z=side<0?min:max
      b.tri([x-6.74,6.26,z],[x+6.74,6.26,z],[x,8.797,z],cap,'metalRoof')
      b.box(x,5.33,z,13.63,1.82,.191,tint(i),'masonry')
      for(let j=0;j<3;j++)b.at(x+(j-1)*4.2,0,z,side>0?0:pi,()=>windows(b,0,5.237,.165,3.66,1.212,6))
      if(side===-1&&i===1){
        b.box(x+2.9,2.245,z,7.71,4.537,.314,tint(i),'masonry')
        b.box(x-5.79,2.245,z,1.985,4.537,.314,tint(i),'masonry')
        nav.wall(x+2.9,z,7.77,.34);nav.wall(x-5.79,z,2.008,.34)
        b.box(x-2.872,4.063,z,3.896,.901,.33,brick,'masonry')
      }else{
        b.box(x,2.31,z,13.614,4.584,.326,tint(i),'masonry')
        nav.wall(x,z,13.614,.384)
      }
    }
  }
  b.box(-45.89,3.23,8.68,.361,6.42,43.926,red,'masonry')
  nav.wall(-45.89,8.68,.362,43.913)
  b.at(-5.267,.139,12.82,pi/2,()=>{
    b.box(0,5.341,0,35.31,1.946,.21,brick,'masonry')
    for(let i=-3;i<=3;i++){
      const dx=i*5.02
      windows(b,dx,5.47,.086,4.49,1.33,6)
      if(i===1)continue
      b.box(dx,.632,0,5.053,1.269,.29,tint(i),'masonry')
      for(let k=-3;k<=3;k++)b.box(dx+k*.784,2.767,.076,.061,2.965,.106,iron,'steel')
      for(const y of [1.297,2.976,3.569,4.143])b.box(dx,y,.079,4.794,.056,.111,iron,'steel')
      b.box(dx,2.748,.071,4.691,2.861,.016,'#bbccd3','glazing')
      b.box(dx,4.177,0,5.051,.419,.191,red,'masonry')
      nav.wall(-5.233,12.82-dx,.354,5.164)
    }
    shopPortal(zone,5.02,0,3.77,3.869,false)
    sign(zone,'释也陶艺体验馆',5.02,4.234,.429,4.757,.746,{ink:'#ffecbf',ground:'#482f28',face:'song',border:'#d9a85b'})
    b.box(5.02,4.742,.649,5.107,.151,1.756,iron,'metalRoof')
    for(const s of [-1,1]){
      b.beam([5.02+s*2.31,4.806,1.479],[5.02+s*2.31,5.797,.21],.031,.031,iron)
      planter(zone,5.02+s*2.371,.04,.612,1.32,'#b7474d')
      nav.disk(-4.655,7.8-s*2.371,.52)
      nav.rail([-5.104,7.8-s*1.853],[-3.487,7.8-s*1.016],.246)
    }
    outline(b,[-17.54,4.538,.33],[17.54,4.538,.33],.081)
  })
  for(let i=0;i<3;i++){
    const x=-11.82-i*13.48
    for(const z of [1.264,6.491,14.31,20.04,26.581]){
      if(i===1&&z<12||i===0&&z===20.04)continue
      if(z===14.31&&i!==2)wheels(zone,x,z)
      else workshopTables(zone,x,z)
    }
    if(i===0||i===1){
      // A transit aisle to the right of the tables, with a wall of work-in-progress shelves behind.
      b.at(x-5.756,.168,14.878,pi/2,()=>rack(zone,0,0,0,3.867,5,i===0?'blue':'clay'))
      nav.wall(x-5.767,14.878,.489,3.883)
      sign(zone,'陶艺工坊',x+(i?2.724:.38),3.798,-4.37-i*4.14,4.271,.911,{ground:'#462f24',ink:'#f6dcc0',face:'brush'})
      for(let j=-2;j<=2;j++){
        const xx=x+j*2.11
        b.box(xx,3.527,30.208,1.816,1.579,.113,'#563622','timber')
        b.quad([xx-.821,2.826,30.147],[xx+.821,2.826,30.147],[xx+.821,4.224,30.147],[xx-.821,4.224,30.147],'#eee4d0','porcelain',[0,0,.66,0,.66,1,0,1])
      }
    }
    if(i===2){
      b.box(x,2.324,-4.791,11.1,4.55,.44,'#493628','timber')
      nav.wall(x,-4.791,11.1,.66)
      sign(zone,'青花瓷工业遗存',x,3.11,-4.488,5.513,.981,{face:'song',ground:'#34251d'})
      for(let j=-2;j<=2;j++){
        const xx=x+2.21*j
        b.box(xx,.576,-2.91,1.737,.833,1.256,'#69442d','timber')
        vessel(b,xx,.994,-2.91,.457,.916,cream,j%2===0?1:2,true,22)
        nav.wall(xx,-2.91,1.733,1.296)
      }
    }
  }
  nav.wall(-12.064,-4.186,7.55,.58)
  nav.wall(-14.74,29.921,6.82,.58)
  b.at(-12.064,0,-4.186,0,()=>rack(zone,0,.181,0,7.47,6,'blue'))
  b.at(-14.74,0,29.921,pi,()=>rack(zone,0,.181,0,6.791,5,'clay'))
  for(const x of [-31.8,-19.06]){
    for(const [start,end] of [[-4.531,3.37],[9.1,15.33],[19.1,27.11]]){
      b.box(x,1.418,(start+end)*.5,.288,2.817,end-start,'#704832','masonry')
      nav.wall(x,(start+end)*.5,.314,end-start)
    }
    for(const z of [1.12,12.07,22.98]){
      b.at(x+.371,0,z,pi/2,()=>rack(zone,0,.166,0,3.33,4,'bisque'))
      nav.wall(x+.371,z,.52,3.461)
    }
  }
  // Brick pilasters between the display racks.
  for(const x of [-31.8,-19.06]){
    for(const z of [4.17,10.05,17.66]){
      b.box(x,1.04,z,.69,1.71,1.861,brick,'masonry')
      nav.wall(x,z,.693,1.868)
    }
  }
}
function tint(n:number){return n%2===0?'#b56d51':'#d08b66'}

export function flowerKiln(zone:Zone,x:number,z:number){
  const b=zone.b
  const R=3.326
  const shell=(a:number,y:number,r=R):Point=>[r*sin(a),y,r*cos(a)]
  const finish='#c07758'
  b.at(x,.142,z,.12,()=>{
    // Smooth taper with a broad springing course and a flattened crown.
    const profile=[[3.326,2.909],[3.292,3.381],[3.112,4.089],[2.798,4.652],[2.31,5.28],[1.692,5.737],[1.04,5.998]]
    for(let j=0;j<profile.length-1;j++){
      const [r,y]=profile[j],[q,h]=profile[j+1]
      for(let k=0;k<64;k++){
        const a=k*tau/64,c=(k+1)*tau/64
        b.quad(shell(a,y,r),shell(c,y,r),shell(c,h,q),shell(a,h,q),finish,'masonry',[k*.078,y/3.84,(k+1)*.078,y/3.84,(k+1)*.078,h/3.84,k*.078,h/3.84])
      }
      if([1,3,5].includes(j))b.line(Array.from({length:49},(_,i)=>shell(i*tau/48,y+.04,r+.054)),.039,'#ff943b','edgeLight',6)
    }
    b.cyl(0,5.978,0,1.069,.166,'#b2704f','masonry',36)
    for(const s of [0,pi]){
      b.at(0,0,0,s,()=>{
        const a=Math.asin(1.053/R),step=(pi-2*a)/26
        for(let j=0;j<26;j++){
          const lo=a+step*j,hi=lo+step
          const A=shell(lo,0),B=shell(hi,0)
          b.quad(A,B,shell(hi,2.917),shell(lo,2.917),finish,'masonry',[j*.079,0,(j+1)*.079,0,(j+1)*.079,.756,j*.079,.756])
          b.quad(shell(lo,0,R-.36),shell(hi,0,R-.36),shell(hi,2.917,R-.36),shell(lo,2.917,R-.36),'#915740','masonry')
          const p=b.point(A[0],0,A[2])
          zone.nav.disk(p.x,p.z,.46)
        }
        for(let i=0;i<20;i++){
          const top=(k:number):Point=>[1.056*cos(pi*k/20),1.716+1.058*sin(pi*k/20),3.151]
          const p=top(i),q=top(i+1)
          b.quad(q,p,[p[0],2.941,3.151],[q[0],2.941,3.151],finish,'masonry')
        }
        arch(b,0,1.716,3.276,1.014,1.04,.192,.571,'#905039','masonry',25)
        for(const k of [-1,1])b.box(k*1.119,.853,3.033,.221,1.705,.51,'#af674b','masonry')
        b.light(0,1.538,3.86,1.241)
      })
    }
    const renderPos=(u:number,y:number,v:number)=>{
      const p=b.point(u,y,v)
      return [p.x,p.y,p.z] as Point
    }
    // Brick planter follows the round wall. Flowers spill over it at knee height.
    for(let j=0;j<17;j++){
      const a=-.328-.134*j,q=a-.137
      const pt=(a:number,v:number,y:number):Point=>[v*sin(a),y,v*cos(a)]
      b.quad(pt(a,4.194,.006),pt(q,4.194,.006),pt(q,4.194,.346),pt(a,4.194,.346),'#b07056','masonry')
      b.quad(pt(a,4.21,.346),pt(q,4.21,.346),pt(q,3.314,.346),pt(a,3.314,.346),'#955d46','masonry')
      planter(zone,...pt(a,3.83,.353),1.026,j%2?'#d43161':'#ed6498')
      const [x,y,z]=renderPos(...pt(a,4.052,.606))
      zone.grove.tuft(x,z,.609,j%2?'#d8284c':'#e24475','petal',y)
      zone.nav.disk(x,z,.309)
    }
    for(let j=0;j<8;j++){
      const path:Point[]=[]
      const number=j<5?16:8
      for(let k=0;k<number;k++){
        const t=k/number
        const a=(j<5?1:-1)*(.487+.343*t+.121*sin(5.674*t+j*1.347))
        const y=.06+(j<5?5.642:3.141)*t
        const r=R+.163-.318*Math.max(0,y-3.164)**1.56
        const xx=r*sin(a),zz=r*cos(a)
        path.push([xx,y,zz])
        const [u,v,w]=renderPos(xx,y,zz)
        if(k%2===j%2)zone.grove.shrub(u,w,.354+.161*sin(2*j+k),'#4c6838',undefined,v)
        if(k%5!==1){
          const px=u+.15,py=v+.057,pz=w+.206
          zone.grove.tuft(px,pz,.429,j%3?'#f14b83':'#ff7f93','petal',py)
          for(let h=0;h<5;h++){
            const a=tau*h/5
            b.oval(xx+.067*cos(a),y+.067*sin(a),zz+.298,.052,.039,.057,h%2?'#d34375':'#f25e93','plain',5,3,.171,a)
          }
        }
      }
      b.line(path,.016,'#564637','bark',5)
    }
    b.box(2.073,.146,3.797,1.851,.292,1.079,brick,'masonry')
    for(const u of [1.651,2.521]){
      ceramic(b,u,.301,3.839,.378,.703,'#d7b482')
      for(const j of [-1,1])b.oval(u+j*.342,.797,3.84,.101,.121,.056,'#c7945f','plain',9,6)
      const [px,y,pz]=renderPos(u,.925,3.839)
      zone.grove.shrub(px,pz,.488,'#5d793d','#d96793',y)
      zone.nav.disk(px,pz,.666)
    }
    b.cyl(0,5.086,0,.27,.197,amber,'ceilingLamp',13)
    b.light(0,3.456,0,1.126)
  })
}

export function chimneyPair(zone:Zone){
  const {b,nav}=zone
  const texture=paintTexture(512,512,c=>{
    c.fillStyle='#e1e2e4';c.fillRect(0,0,512,512)
    for(let j=0;j<64;j++)for(let i=0;i<64;i++){
      const x=i*8+(j%2)*4
      c.fillStyle='#4d575e';c.beginPath();c.arc(x,j*8,2.76,0,tau);c.fill()
      c.fillStyle='#646971';c.fillRect(x+3,j*8+3,1,1)
    }
  })
  texture.wrapS=texture.wrapT=RepeatWrapping
  zone.textures.add(texture)
  const key=zone.surface('冲孔钢板',zone.sky.lambert('冲孔钢板',texture))
  for(const [x,z,r,long] of [[18.256,12.315,1.31,.112],[25.869,13.617,1.575,1.228]]){
    b.at(x,.136,z,-.146,()=>{
      const n=38
      const p=(i:number,y:number,r:number):Point=>{
        const a=tau*(i+.01)/n
        return [cos(a)*r+long*(cos(a)>0?1:-1),y,sin(a)*r]
      }
      const lift=(base:number,top:number,r0:number,r1:number,tint:string,material:string)=>{
        let u=0
        for(let j=0;j<n;j++){
          const a=p(j,base,r0),d=p(j+1,base,r0)
          const span=material==='masonry'?3.84:1.356
          const t=u+Math.hypot(a[0]-d[0],a[2]-d[2])/span
          b.quad(a,d,p(j+1,top,r1),p(j,top,r1),tint,material,[u,base/span,t,base/span,t,top/span,u,top/span])
          if(material===key&&j%7===2)b.beam(a,p(j,top,r1),.043,.046,iron,'steel')
          if([1.843,4.581,7.706].includes(top))b.tri([0,top,0],p(j,top,r1),p(j+1,top,r1),material===key?'#363535':tint)
          u=t
        }
      }
      lift(0,1.843,r+.769,r+.769,'#b06b51','masonry')
      lift(1.835,4.581,r+.449,r,'#bd7254','masonry')
      lift(4.55,7.593,r+.023,r+.023,'#515458',key)
      lift(7.51,7.706,r+.203,r+.181,'#393e44','steel')
      lift(7.701,7.795,r+.136,r+.136,'#282d32','steel')
      b.line(Array.from({length:n+1},(_,j)=>p(j,1.811,r+.792)),.039,amber,'edgeLight',7)
      for(const sign of [-1,1])for(let j=-1;j<=1;j++){
        const u=j*(long+.393),zz=sign*(r+.267-(long<.9&&j!==0?.086:0))
        b.stick([u,3.211,zz-sign*.119],[u,3.211,zz+sign*.013],.217,.214,'#835c43','masonry',17)
        b.stick([u,3.211,zz],[u,3.211,zz+sign*.017],.159,.149,'#292422','plain',17)
        b.beam([u+.361,1.689,sign*(r+.629)],[u+.36,2.813,sign*(r+.351)],.063,.07,'#664931')
      }
      for(let i=0;i<n;i++){
        const [u,,v]=p(i,0,r+.831)
        if(i%2===0){
          vessel(b,u,1.294,v,.167,.362,wood,2,false,12)
          const pt=b.point(u,1.582,v)
          zone.grove.shrub(pt.x,pt.z,.223,'#697239','#c6606a',pt.y)
        }
        if(i%2===1)planter(zone,...p(i,0,r+1.116),.877,i%3?'#c04654':'#ffddbf')
      }
      b.light(0,1.821,r+.823,.94)
      nav.wall(x,z,2*(r+long+1.158),2*(r+1.209),-.146)
    })
  }
  b.box(21.662,.497,14.968,4.381,.771,2.004,brick,'masonry')
  nav.wall(21.662,14.968,4.548,2.151)
  for(let i=0;i<10;i++){
    const px=19.548+i*.442,h=.768+.417*sin(i),z=15.513+.221*cos(2.347*i)
    b.cyl(px,.785,z,.072,h,'#577444','plain',9)
    b.oval(px,.795+h,z,.071,.085,.071,'#79924c','plain',9,5)
    for(const s of [-1,1])b.stick([px,.822+h*.327,z],[px+.116*s,.925+h*.52,z],.052,.061,'#54683d','plain',8)
  }
}
