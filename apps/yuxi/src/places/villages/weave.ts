import { PointLight } from 'three'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { visitor } from '../../world/people'
import { veil } from '../../render/effects'
import { ceramic } from '../../world/outdoors'
import type { Zone } from '../../world/zone'

const metal='#e3e1de'
const burgundy='#b52c48'
const sap='#cb9656'
const reed='#d6b67e'

export function basket(b:Builder,x:number,y:number,z:number,scale=1){
  b.at(x,y,z,0,()=>{
    b.turn(0,0,0,[[0,.017],[.153,.018],[.188,.057],[.146,.179],[.093,.274],[.054,.291],[.022,.302]],reed,'straw',17)
    for(const [h,r] of [[.043,.186],[.137,.167],[.229,.122],[.276,.095]]){
      b.cyl(0,h,0,r,.011,'#b17e46','timber',16,r-.004)
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12
      b.line([[.177*cos(a),.024,.177*sin(a)],[.197*cos(a),.064,.197*sin(a)],[.144*cos(a),.189,.144*sin(a)],
        [.096*cos(a),.269,.096*sin(a)],[.017*cos(a),.303,.017*sin(a)]],.005,'#efd39b','plain',4)
    }
  },scale)
}

function striped(b:Builder,points:Point[],pattern=0){
  b.quad(points[0],points[1],points[2],points[3],'#fffaf4','dai-thread-'+pattern,[0,0,1,0,1,1,0,1])
}

function garment(b:Builder,levels:number[][],pattern:number,n=24){
  const p=(j:number,k:number):Point=>{
    const [y,width,depth,shift=0]=levels[j],a=k*tau/n
    return [width*cos(a),y,shift+depth*sin(a)]
  }
  const bottom=levels[0][0],dy=levels[levels.length-1][0]-bottom
  for(let j=1;j<levels.length;j++)for(let k=0;k<n;k++){
    const v=(levels[j-1][0]-bottom)/dy,w=(levels[j][0]-bottom)/dy,u=2*k/n,t=2*(k+1)/n
    b.quad(p(j-1,k),p(j,k),p(j,k+1),p(j-1,k+1),'#fcf5e8','dai-thread-'+pattern,[u,v,u,w,t,w,t,v])
  }
}

/** The red edge and green crown follow the woven hats worn in Pingzhai's paddy portraits. */
function hat(b:Builder,y:number,variant:number){
  const f=(a:number,r:number,h:number):Point=>{
    const x=r*cos(a),z=r*sin(a)
    return [x,y+h+.238*x+.114*z,z-.041]
  }
  for(let j=0;j<36;j++){
    const a=j*tau/36,c=(j+1)*tau/36
    const bands:[[number,number],[number,number],string][]=[
      [[.002,.166],[.211,.061],variant?'#adc861':'#e4bc43'],
      [[.211,.061],[.219,.056],'#e9db9a'],[[.219,.056],[.309,.003],'#d74d33'],
      [[.309,.003],[.319,0],'#f4ce82']]
    for(const [[ra,ha],[rb,hb],col] of bands){
      b.quad(f(a,ra,ha),f(c,ra,ha),f(c,rb,hb),f(a,rb,hb),col,'plain')
    }
    b.beam(f(a,.319,.004),f(c,.319,.004),.008,.009,'#d9a66e')
    if(j%2===0)b.stick(f(a,.018,.144),f(a,.31,-.007),.0028,.0026,sap,'plain',4,false)
  }
}

export function fieldCostume(zone:Zone,x:number,y:number,z:number,yaw:number,variant:number,pole=true){
  const green=variant%2?'#137855':'#137345'
  visitor(zone,31+variant,[x,y,z],yaw,'chat',true,{
    cap:false,hair:'#292128',feminine:true,style:0,sleeves:true,coat:green,pants:'#ac7856',scale:variant%2?.936:.959,
    accessories:(b,_pose,hip,head)=>{
      garment(b,[[hip-.374,.224,.158],[hip-.231,.211,.16],[hip-.038,.21,.151],[hip+.072,.188,.142]],variant%3)
      garment(b,[[hip+.032,.201,.153],[hip+.076,.183,.144],[hip+.125,.171,.137]],2)
      garment(b,[[hip+.174,.181,.164],[hip+.296,.188,.154,.011],[hip+.426,.2,.143,.009],[hip+.502,.094,.105]],0)
      for(let i=0;i<21;i++){
        const a=tau*i/21
        b.oval(.184*cos(a),hip+.164,.169*sin(a),.019,.024,.011,metal,'steel',7,4)
        b.oval(.18*cos(a),hip+.128,.164*sin(a),.011,.024,.009,'#b9c7d3','steel',6,4)
      }
      for(const s of [-1,1]){
        const x=s*.115
        b.stick([x,.105,.049*s],[x,.443,.016],.068,.082,green,'plain',12)
        for(const h of [.109,.159,.404,.439])b.cyl(x,h,.048*s*(1-h/.44)+.017*h/.44,.082,.018,h<.2?'#da5142':burgundy,'plain',12)
        const k=s*(s===1?.251:.222),z=s===1?.121:-.006
        b.cyl(k,1.028,z,.076,.069,burgundy,'plain',12,.073)
        b.cyl(k,1.069,z,.078,.008,'#eec16c','plain',12)
        b.oval(.112*s,head-.047,.012,.017,.025,.015,metal,'steel',8,5)
        for(let i=0;i<7;i++){
          const t=(i+.5)/7
          b.oval(s*(.093-.056*t),hip+.454-t*.236,.141+.031*t,.019,.022,.013,metal,'steel',8,4)
        }
      }
      b.cyl(0,head+.114,-.049,.117,.103,burgundy,'plain',18,.105)
      b.cyl(0,head+.167,-.049,.125,.027,metal,'steel',18)
      if(variant!==3){
        hat(b,head+.137,variant%2)
        for(const s of [-1,1])b.line([[.181*s,head+.23,-.023],[.122*s,head+.011,.021],
          [.117*s,head-.128,.049],[.018*s,head-.149,.112]],.0031,burgundy,'plain',5)
      }
      if(!pole)return
      b.line([[.191,hip+.48,.396],[.143,1.194,.325],[.139,1.181,.31],[.187,hip+.48,.437]],.006,'#e7c878','plain',5)
      for(const s of [-1,1]){
        const axis:Point[]=[]
        for(let i=0;i<=9;i++){
          const a=i/9
          axis.push([.197,hip+.497-.047*a*a,.021+a*.92*s])
        }
        b.line(axis,.015,sap,'plain',7)
        for(let i=0;i<3;i++){
          const x=.198+(i-1)*.157,z=s*(i===1?1.031:.848),mid=.939-.055*i
          b.stick([.198,hip+.449,.883*s],[x,mid+.18,z],.011,.0089,'#baa16c','plain',5)
          basket(b,x,mid,z,.603+i*.035)
        }
      }
    }
  })
}

export function patternRack(zone:Zone,x:number,y:number,z:number,yaw:number,traditional=false){
  const b=zone.b
  b.at(x,y,z,yaw,()=>{
    b.box(0,1.542,0,5.069,3.081,.19,traditional?'#794c32':'#834050',traditional?'timber':'plain')
    b.box(0,2.552,.207,4.79,.121,.343,'#63412a','timber')
    b.box(0,2.471,.294,4.667,.034,.074,'#ffdfad','ceilingLamp')
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.727
      b.cyl(x,1.534,.162,.028,.893,'#50301c','timber',7)
      for(let j=0;j<13;j++){
        const p=(k:number,s:number):Point=>{
          const a=k/13
          return [x+.279*s,2.334-a*(1.551+.198*cos(i)),.268+.047*sin(a*8.13)+.025*cos(a*11+i)]
        }
        const v=j/13,t=(j+1)/13
        b.quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),'#f5ebe3','dai-thread-'+(i%3),[0,v,1,v,1,t,0,t])
      }
      const h=.774-.198*cos(i)
      for(let k=0;k<17;k++){
        const u=x+.0323*(k-8)
        b.stick([u,h,.32],[u+.006,h-.114-.024*sin(k),.331],.008,.007,k%3?'#c5374b':'#d49938','plain',4)
      }
    }
    b.light(0,1.887,.922,1.134)
  })
  const warm=new PointLight('#ffedcb',5.81,5.04)
  warm.position.set(x+sin(yaw),y+2.531,z+cos(yaw));zone.group.add(warm)
  zone.nav.wall(x+.131*sin(yaw),z+.131*cos(yaw),5.169,.502,yaw)
}

export function loom(zone:Zone,x:number,y:number,z:number,angle:number){
  const b=zone.b
  b.at(x,y,z,angle,()=>{
    for(const s of [-1,1]){
      for(const j of [-1,1]){
        const px=s*.688,pz=j*.782
        b.box(px,.917,pz,.093,1.837,.092,'#834f2d','timber')
        b.beam([px,.391,pz],[px,.971,pz*.267],.081,.079,'#8a5129','timber')
      }
      for(const h of [.438,.943,1.764])b.box(s*.687,h,0,.117,.096,1.912,'#975633','timber')
      b.stick([-.818,.906,s*.753],[.818,.906,s*.753],.081,.08,sap,'timber',10)
    }
    for(let j=0;j<74;j++){
      const px=(j-36.5)*.012
      b.line([[px,.943,-.771],[px,1.028,.021],[px,.96,.37]],.0035,j%5===0?'#d65235':'#e0d5b4','plain',4)
    }
    for(const zz of [-.094,.137]){
      for(const xx of [-.543,.543])b.box(xx,1.224,zz,.047,.723,.041,'#845433','timber')
      for(const h of [.913,1.583])b.box(0,h,zz,1.121,.043,.047,'#a3693d','timber')
      for(let i=-15;i<=15;i++)b.box(i*.031,1.242,zz,.007,.594,.006,'#c5b696')
    }
    striped(b,[[-.454,.964,.297],[.454,.964,.297],[.454,1.002,.786],[-.454,1.002,.786]],1)
    striped(b,[[-.454,1,.795],[.454,1,.795],[.454,.326,.841],[-.454,.326,.841]],1)
    b.box(0,.487,1.231,1.48,.092,.37,'#925631','timber')
    for(const side of [-1,1])b.box(.577*side,.232,1.231,.113,.466,.281,'#71472d','timber')
  })
  zone.nav.wall(x+.233*sin(angle),z+.233*cos(angle),1.619,2.395,angle)
}

export function broth(zone:Zone,x:number,y:number,z:number){
  const b=zone.b
  const lamp=new PointLight('#ffe9c4',7.736,4.341)
  lamp.position.set(x,y+2.497,z-.741);zone.group.add(lamp)
  b.at(x,y,z,0,()=>{
    b.cyl(0,0,0,.656,.749,'#864327','timber',20,.538)
    b.cyl(0,.732,0,1.087,.083,'#b5783f','timber',36)
    b.cyl(0,.819,0,1.023,.048,reed,'straw',38)
    b.cyl(0,.872,0,.91,.007,'#557133','plain',36)
    for(let i=0;i<14;i++){
      const p=(j:number):Point=>[.91*cos(j*tau/14),.882,.91*sin(j*tau/14)]
      b.tri([0,.882,0],p(i),p(i+1),i%2?'#618139':'#71953e')
      b.beam([0,.882,0],p(i),.011,.004,'#91a449')
    }
    b.turn(0,.815,0,[[.978,.041],[1.048,.077],[1.054,.112],[1.023,.124],[1.004,.093]],'#bf9659','straw',48)
    b.turn(0,.875,-.047,[[.219,0],[.237,.017],[.251,.199],[.277,.214],[.277,.227],[.198,.224]],'#ae5735','plain',24)
    b.turn(0,1.092,-.047,[[.156,0],[.241,.051],[.322,.162],[.339,.272],[.361,.307],[.335,.317],[.302,.272],[.266,.129]],'#8d4c32','plain',28)
    b.cyl(0,1.372,-.047,.32,.009,'#906333','glaze',30)
    for(let j=0;j<28;j++){
      const a=j*2.681,r=.264*Math.sqrt(j/28)
      b.oval(r*cos(a),1.381,r*sin(a)-.047,.044,.023,.039,j%3?'#b18568':'#7d9c48','plain',7,4)
    }
    for(const side of [-1,1])b.oval(.353*side,1.326,-.047,.062,.041,.067,'#85482e','plain',9,6)
    for(let i=0;i<8;i++){
      const a=i*tau/8+.073
      const xx=.661*cos(a),zz=.661*sin(a)
      ceramic(b,xx,.879,zz,.182,.127,i%3?'#c4966d':'#826149','bowl')
      for(let j=0;j<17;j++){
        const t=a+2.461*j,r=.119*Math.sqrt(j/17)
        const px=xx+r*cos(t),pz=zz+r*sin(t),py=.989+.031*cos(j)
        const tint=['#ede8d3','#dd613a','#92ab48','#7c492e','#dec657','#79974c','#f1d8ab','#b63922'][i]
        if(i%3===1)b.box(px,py,pz,.068,.023,.04,tint,'plain',t)
        else b.oval(px,py,pz,i%3?.047:.029,.017,.024,tint,'plain',7,4,.133,t*.41)
      }
    }
    for(let j=0;j<4;j++){
      b.stick([.67+j*.024,.971,-.517],[.882+j*.017,.969,.036],.006,.008,'#80542e','timber',7)
      const a=.477+j*pi/2
      b.at(1.413*cos(a),0,1.413*sin(a),-a,()=>{
        b.cyl(0,0,0,.21,.424,'#915b32','straw',12,.292)
        b.cyl(0,.421,0,.291,.067,'#b88f63','timber',16)
      })
    }
    b.light(0,1.959,.261,.873)
  })
  zone.nav.disk(x,z,1.171)
  for(let j=0;j<4;j++){
    const a=.477+j*pi/2
    zone.nav.disk(x+1.413*cos(a),z+1.413*sin(a),.373)
  }
  veil(zone,[x,1.637+y,z],[.698,1.032],.282,'#fff5de',.423,true)
}
