import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { letters } from '../../world/lettering'
import { lantern } from '../../world/architecture'
import { stoneSteps } from './craft'
import { tentRoof } from './temples'

// Oxblood joinery, pale painted architraves and saturated blue bracket ends
// tie the pier gate, the hall above it and the three roofs of Yinghailou together.
const joint='#65291e',red='#9d3826',rust='#bd5637',ivory='#e6dbc3',cyan='#688883',blue='#2c4b6b'
const brass='#ddae5e',tile='#c0692e',lightClay='#da8841',stone='#b9ae9d'

function curls(b:Builder,w:number,d:number,base:number,rise:number,tone=tile,detail=true){
  const side=w/2,front=d/2
  const pt=(u:number,t:number,s:number,y=0):Point=>[
    u*(side-t*front*.327),base+rise*Math.max(0,t)**1.783+Math.abs(u)**4*(1-t)**2*.69+y,
    front*(1-t)*s
  ]
  const n=Math.ceil(w/(detail?.246:.445)),rows=6
  for(const s of [-1,1]){
    for(let j=0;j<n;j++){
      const a=2*j/n-1,c=2*(j+1)/n-1
      for(let k=0;k<rows;k++){
        const v=k/rows,t=(k+1)/rows
        const wax=.821+.052*cos(j*1.69)
        b.quad(pt(a,v,s),pt(c,v,s),pt(c,t,s),pt(a,t,s),shade(tone,wax),'tileRoof',[
          j*.067,v*front*.312,(j+1)*.067,v*front*.312,(j+1)*.067,t*front*.312,j*.067,t*front*.312
        ])
        if(detail&&k<4)b.quad(pt(a,v,s,-.133),pt(a,t,s,-.133),pt(c,t,s,-.133),pt(c,v,s,-.133),joint,'timber')
      }
      b.beam(pt(a,0,s,-.119),pt(c,0,s,-.119),.117,.154,joint,'timber')
      b.beam(pt(a,0,s),pt(c,0,s),.143,.125,tone,'glaze')
      if(detail){
        b.stick(pt(a,.071,s,.057),pt(a,-.029,s,.053),.064,.077,lightClay,'glaze',7)
        b.beam(pt(a,.382,s,-.178),pt(a,0,s,-.163),.087,.091,j%2?red:joint,'timber')
      }
    }
    const ridge:Point=[s*(side-front*.327),base+rise,0]
    const bottom:Point=[s*(side-.417),base+.129,0]
    for(const k of [-1,1]){
      for(let j=0;j<rows;j++){
        const a=pt(s,j/rows,k),p=pt(s,(j+1)/rows,k)
        b.tri(a,p,bottom,tone,'tileRoof')
        b.beam(a,p,.168,.167,tone,'glaze')
      }
      const p=pt(s,0,k)
      b.stick(p,[p[0]+.157*s,p[1]+.392,p[2]+.176*k],.127,.024,tone,'glaze',8)
    }
    b.stick(ridge,[ridge[0]+.181*s,ridge[1]+.346,0],.139,.051,tone,'glaze',7)
  }
  b.beam(pt(-1,1,1,.053),pt(1,1,1,.053),.297,.302,tone,'glaze')
}

function panel(b:Builder,x:number,y:number,z:number,w:number,h:number,motif=false){
  b.box(x,y,z,w,h,.103,joint,'timber')
  b.box(x,y,z+.063,w-.073,h-.072,.055,motif?'#ded1ad':'#3e3b34')
  if(motif){
    for(let k=0;k<6;k++){
      const a=tau*k/6
      const c=k%2?'#8f3b29':blue
      b.oval(x+cos(a)*w*.213,y+sin(a)*h*.173,z+.107,w*.111,h*.092,.02,c,'glaze',6,3,.13,a)
    }
    b.oval(x,y,z+.116,w*.159,h*.139,.029,brass,'glaze',7,4)
    return
  }
  const count=Math.max(2,Math.floor(w/.217))
  const dx=(w-.081)/count
  for(let j=0;j<=count;j++){
    const xx=x+(j-count/2)*dx
    b.box(xx,y,z+.117,.028,h-.09,.044,'#a76f49','timber')
    if(j===count)continue
    const n=Math.floor(h/.318)
    const v=(h-.082)/n
    for(let i=0;i<n;i++){
      const yy=y+(i-n/2)*v
      b.beam([xx,yy,z+.154],[xx+dx,yy+v,z+.154],.026,.022,brass,'timber')
      b.beam([xx,yy+v,z+.154],[xx+dx,yy,z+.154],.026,.022,'#c3915e','timber')
    }
  }
}

function door(b:Builder,x:number,z:number,w:number,h:number,n=6){
  b.box(x,h*.5,z,w+.217,h+.21,.191,'#443126','timber')
  const size=w/n
  for(let i=0;i<n;i++){
    const xx=x+(i-(n-1)*.5)*size
    b.box(xx,h*.5,z+.128,size-.044,h-.073,.105,red,'timber')
    panel(b,xx,h*.707,z+.224,size*.841,h*.526)
    panel(b,xx,h*.231,z+.219,size*.842,h*.304,true)
    for(const y of [.082,.409,.964])b.box(xx,h*y,z+.297,size*.929,.047,.064,brass,'timber')
  }
}

function lintel(b:Builder,width:number,y:number,z:number,depth=.253){
  for(const [offset,h,c] of [[-.321,.061,ivory],[-.198,.184,cyan],[-.082,.058,brass],[.043,.186,ivory],[.169,.072,blue],[.266,.109,joint]] as const)
    b.box(0,y+offset,z,width,h,depth,c,'timber')
  const count=Math.ceil(width/.813)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*(width-.211)/count
    b.box(x,y-.022,z+depth*.5,.16,.438,.079,blue)
    b.box(x,y-.021,z+depth*.5+.057,.079,.141,.043,ivory)
    if(i<count-1){
      const mid=x+(width-.211)/count*.5
      b.oval(mid,y+.039,z+depth*.5+.027,.167,.044,.042,'#948355','glaze',7,4)
    }
  }
}
function bracket(b:Builder,x:number,y:number,z:number,angle=0){
  b.at(x,y,z,angle,()=>{
    for(let j=0;j<4;j++){
      b.box(0,j*.103,0,.268+j*.117,.096,.28+j*.084,j%2?cyan:blue,'timber')
      b.box(0,j*.103,.12+j*.098,.226,.106,.203,j%2?ivory:blue,'timber')
    }
    b.beam([0,-.142,.128],[0,.383,.852],.147,.149,ivory,'timber')
    b.box(0,.364,.837,.153,.167,.154,blue)
  })
}
function paintedBeam(b:Builder,x:number,y:number,z:number,w:number,h:number,all=false){
  b.box(x,y,z,w,h,.133,'#492520','timber')
  let off=x-w*.5+.046
  for(const frac of [.25,.5,.25]){
    const dx=(w-.093)*frac
    b.box(off+dx*.5,y,z+.114,dx-.05,h-.084,.092,ivory,'plaster')
    // Tiny landscapes built from overlapping mineral-coloured silhouettes.
    const tone=all?'#72624d':'#415c59'
    const p=(u:number,v:number,k:number):Point=>[off+dx*u,y+(v-.5)*(h-.128),z+.167+k*.011]
    b.quad(p(.093,.126,0),p(.911,.126,0),p(.911,.344,0),p(.093,.344,0),'#91acac')
    for(let j=0;j<4;j++){
      const a=.084+j*.171,c=.34+j*.169
      const height=.428+.284*Math.abs(sin(.796*off+1.866*j))
      const tint=j%2===0?cyan:tone
      b.tri(p(a,.348,j),p(c,.363,j),p(a+.151,height,j),tint)
      b.tri(p(a+.139,height-.028,j),p(c,.363,j),p(.029+c,height*.861,j),shade(tint,.864))
    }
    b.oval(off+.283*dx,y+h*.191,z+.218,.058,.061,.018,'#bc5e34','glaze',8,4)
    for(let j=0;j<4;j++){
      const u=.451+.139*j
      b.tri(p(u-.126,.152,4),p(u+.123,.152,4),p(u,.212,4),tone)
      if(j%2===0)b.tri(p(u,.203,4),p(u+.039,.318,4),p(u+.039,.199,4),'#e4ddc1')
    }
    off+=dx
  }
}

function stoneLion(b:Builder,x:number,z:number,s:number){
  const pale='#c9c4af'
  b.at(x,0,z,s*.186,()=>{
    b.box(0,.133,0,.858,.274,.979,'#a7a289','flagstone')
    b.box(0,.339,0,.692,.15,.779,stone,'rock')
    b.box(0,.441,0,.838,.094,.916,pale,'rock')
    b.oval(0,.744,-.057,.296,.413,.324,pale,'rock',9,6,.115)
    for(const sign of [-1,1]){
      b.stick([sign*.171,.574,.257],[sign*.148,.919,.163],.084,.094,pale,'rock',7)
      b.oval(sign*.173,.536,.219,.102,.137,.156,pale,'rock',8,5)
      b.oval(sign*.19,1.363,.127,.091,.102,.076,pale,'rock',7,5,.163)
    }
    b.oval(0,1.138,.084,.28,.267,.243,pale,'rock',10,6,.144)
    for(let i=0;i<10;i++){
      const a=tau*i/10
      b.oval(.249*cos(a),1.18+.19*sin(a),.041,.098,.119,.086,pale,'rock',6,4,.172)
    }
    b.oval(0,1.107,.28,.16,.089,.089,'#c4bfa9','rock',9,5,.15)
  })
}

export function islandGate(zone:Zone,x:number,z:number,floor:number){
  const {b,nav}=zone
  b.at(x,floor,z,-pi/2,()=>{
    b.box(0,-.682,0,15.69,1.386,4.784,'#988b7d','brick')
    b.box(0,-.06,0,15.729,.148,4.833,'#b3aa9c','flagstone')
    for(const s of [-1,1]){
      const xx=4.81*s
      b.box(xx,2.924,0,4.22,5.897,3.87,'#b76247','plaster')
      b.box(xx,2.929,2.011,4.31,5.994,.177,red,'timber')
      door(b,xx,2.13,3.773,3.289,5)
      paintedBeam(b,xx,3.657,2.218,3.968,.717)
      for(let k=-2;k<=2;k++)panel(b,xx+k*.779,4.671,2.173,.727,1.218)
      b.at(xx,0,0,0,()=>{
        lintel(b,4.524,5.698,2.266)
        curls(b,5.842,5.578,6.137,1.207,lightClay)
      })
      for(const u of [2.723,6.918]){
        b.cyl(u*s,-.092,2.183,.175,u<3?7.611:6.091,red,'timber',12)
        b.cyl(u*s,-.024,2.183,.23,.314,'#4f4539','rock',10)
        bracket(b,u*s,u<3?7.326:5.753,2.267)
      }
      b.box(s*2.534,1.749,2.27,.249,3.587,.264,ivory,'timber')
      b.box(s*2.534,1.731,2.418,.167,3.373,.026,'#c09052','timber')
      b.light(xx,2.649,2.74,.917)
      b.turn(3.671*s,.013,2.832,[[.23,0],[.416,.323],[.367,.376]],'#8f6c4d','glaze',10)
      const p=b.point(3.671*s,.401,2.832)
      zone.grove.shrub(p.x,p.z,.986,'#4d622c',undefined,p.y)
      b.box(4.813*s,-.643,2.686,3.89,1.306,.851,stone,'flagstone')
      b.at(0,-1.107,0,0,()=>stoneLion(b,3.296*s,4.731,s))
    }
    b.box(0,5.526,0,5.436,3.971,4.267,joint,'timber')
    b.box(0,3.516,0,5.476,.168,4.613,ivory,'timber')
    paintedBeam(b,0,4.291,2.194,5.378,.884,true)
    for(let i=-4;i<=4;i++){
      panel(b,i*.571,5.883,2.195,.536,1.749)
      panel(b,i*.571,4.952,2.194,.527,.347,true)
    }
    b.box(0,3.766,2.263,5.371,.418,.157,'#282425')
    for(let i=-4;i<=4;i++){
      const z=i*.454
      b.box(0,3.401,z,5.073,.089,.106,'#603327','timber')
      if(i%2===0)for(const x of [-1.581,-.624,.624,1.581]){
        b.oval(x,3.227,z,.137,.141,.126,i===0?'#b7b748':i<0?'#be4335':'#388d8f','plain',8,5)
      }
    }
    b.box(0,6.791,2.287,5.573,.131,.228,ivory,'timber')
    lintel(b,5.662,7.312,2.329)
    curls(b,7.321,6.182,7.827,1.278,lightClay)
    b.box(0,6.979,2.523,3.422,.982,.136,'#8b291e','timber')
    for(const s of [-1,1])b.box(0,6.979+s*.461,2.605,3.456,.041,.063,brass)
    b.light(0,3.303,.71,.929)
    // The two outer turnstiles leave the central bay open for the climb.
    for(const s of [-1,1])for(let j=0;j<2;j++){
      const u=s*(1.093+j*1.074)
      b.box(u,.497,1.56,.34,.982,1.189,'#8a918e','steel')
      b.box(u,.957,1.56,.327,.12,1.211,'#30485a')
      b.box(u,.553,2.161,.179,.071,.039,'#d9ac4c')
      b.box(u,.743,2.161,.232,.192,.032,'#385479')
      b.box(u,.962,2.154,.179,.027,.026,'#6cc2b1')
      nav.wall(x-1.56,z+u,1.189,.34)
    }
  })
  for(const s of [-1,1]){
    nav.wall(x,z+s*4.833,4.793,4.576)
    nav.disk(x-4.731,z+s*3.293,.587)
  }
  nav.platform(x,z,floor+.018,4.817,15.69)
  stoneSteps(zone,[x-5.265,floor-1.107,z],[x-2.341,floor+.014,z],5.607,'#aba69b')
  for(const s of [-1,1]){
    nav.rail([x-5.23,z+s*2.763],[x-2.336,z+s*2.763],.181)
    b.beam([x-5.23,floor-.983,z+s*2.763],[x-2.336,floor+.095,z+s*2.763],.174,.211,stone,'flagstone')
  }
  letters(zone,'島名下天',[x-2.646,floor+6.974,z],2.977,.713,-pi/2,'#efbd6c',.036)
}

function towerBay(b:Builder,radius:number,h0:number,h1:number,bay:number,story:number){
  // Face centers correspond to flat sides of the hexagon, including the stair axis.
  const yaw=bay*pi/3
  const face=radius*.8660254
  const hall=story===0?radius*.656:radius*.696
  b.at(0,0,0,yaw,()=>{
    b.at(0,h0,hall*.8660254,0,()=>{
      b.box(0,(h1-h0)*.5,-.211,hall+.251,h1-h0,.49,story===0?'#ae4c35':'#5e3529','plaster')
      if(story===0){
        if(bay===0||bay===3)door(b,0,.081,hall*.86,2.83,5)
        else{
          b.box(0,1.678,.082,hall*.736,1.784,.116,joint,'timber')
          for(let k=-1;k<=1;k++)panel(b,hall*.217*k,1.684,.146,hall*.204,1.616)
        }
        paintedBeam(b,0,3.178,.119,hall*.924,.53)
      }else{
        b.box(0,1.172,.069,hall*.95,1.906,.119,'#342925','timber')
        for(let i=0;i<4;i++)b.box((i-1.5)*hall*.24,1.167,.143,.043,1.826,.054,joint,'timber')
        b.box(0,.456,.117,hall*.982,.116,.211,rust,'timber')
      }
    })
    b.cyl(radius*.5,h0-.059,face,story===0?.153:.128,h1-h0,story===0?red:'#905036','timber',11)
    b.cyl(radius*.5,h0,face,.191,.186,stone,'rock',10)
    for(const y of [h0+.217,h1-.763])b.cyl(radius*.5,y,face,.164,.038,brass,'glaze',9)
    bracket(b,radius*.5,h1-.626,face,pi/6)
    lintel(b,radius+.047,h1-.421,face,.313)
    const wide=story===0?.36:.21
    b.box(0,h1-.882,face,radius+.128,.173,wide,ivory,'timber')
    for(const s of [-1,1])b.beam([s*radius*.49,h1-1.261,face],[s*radius*.381,h1-.88,face],.144,.14,cyan,'timber')
    if(bay===0&&story===0)return
    for(const y of [.439,.876])b.box(0,h0+y,face,radius-.119,.121,.138,story===0?stone:joint,story===0?'flagstone':'timber')
    for(let j=1;j<=5;j++)b.box(radius*(j/6-.5),h0+.446,face,.102,.821,.11,story===0?'#afa792':joint,story===0?'flagstone':'timber')
  })
}

export function yinghai(zone:Zone,x:number,z:number,y:number){
  const {b,nav}=zone
  b.at(x,y,z,pi,()=>{
    const tier=[
      [4.369,0,4.23,5.91,2.277],
      [3.196,5.301,8.163,4.481,1.698],
      [2.42,9.132,11.672,3.512,.047]
    ] as const
    b.cyl(0,-1.73,0,4.946,1.671,'#837967','brick',6)
    b.cyl(0,-.159,0,5.077,.179,'#c3b7a3','flagstone',6)
    for(const [level,[radius,base,h,roof,neck]] of tier.entries()){
      if(level>0){
        b.cyl(0,base-.599,0,radius+.081,.481,joint,'timber',6)
        b.cyl(0,base-.223,0,radius+.31,.267,red,'timber',6)
      }
      b.cyl(0,h-.293,0,radius+.144,.371,joint,'timber',6)
      for(let j=0;j<6;j++)towerBay(b,radius,base,h,j,level)
      const rise=level===2?2.059:1.576
      tentRoof(b,6,roof,h,rise,'#bd6129',neck)
      if(level===2){
        b.cyl(0,h+rise,0,.052,1.763,'#815835','steel',10)
        for(let k=0;k<4;k++)b.oval(0,h+rise+.061+k*.236,0,.173-k*.021,.147,.173-k*.021,brass,'glaze',11,6)
      }
    }
    b.box(0,6.471,2.897,2.628,.845,.171,'#aa271c','timber')
    for(const s of [-1,1])b.box(0,6.471+.399*s,2.992,2.664,.043,.046,'#cf773f')
    paintedBeam(b,0,3.067,3.766,2.693,.477,true)
    for(const s of [-1,1]){
      b.box(s*1.466,1.466,2.713,.243,2.635,.163,'#d89956','timber')
      b.box(s*1.466,1.463,2.798,.196,2.447,.024,'#98402c','timber')
    }
    b.light(0,2.778,3.219,1.268)
    b.light(0,6.669,2.769,.783)
  })
  letters(zone,'樓海瀛',[x,y+6.457,z-3.031],2.142,.647,pi,'#f3cd72',.043)
  nav.disk(x,z,4.254)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    nav.disk(x+4.369*cos(a),z+4.369*sin(a),.297)
  }
  nav.platform(x,z-4.161,y+.026,3.698,1.447)
  stoneSteps(zone,[x,y-1.053,z-7.248],[x,y+.015,z-4.227],3.75)
  for(const s of [-1,1]){
    const xx=x+s*1.863
    for(let j=0;j<4;j++){
      const t=j/3,h=y-1.066+t*1.058,zz=z-7.265+t*3.143
      b.box(xx,h+.357,zz,.269,1.119,.249,stone,'flagstone')
      b.box(xx,h+.946,zz,.265,.216,.274,'#c2b796','rock')
      b.box(xx,h+.82,zz,.341,.101,.334,'#968b7e','rock')
    }
    for(const h of [.226,.736])b.beam([xx,y-1.066+h,z-7.266],[xx,y+h,z-4.124],.163,.149,stone,'flagstone')
    nav.rail([xx,z-7.273],[xx,z-4.11],.183)
  }
}

export function mainHall(zone:Zone,x:number,z:number,y:number){
  const {b,nav}=zone
  b.at(x,y,z,-pi/2,()=>{
    b.box(0,-.973,0,13.831,1.942,7.934,'#9a8b75','brick')
    b.box(0,-.063,0,13.949,.157,7.981,'#b9ad97','flagstone')
    b.box(0,2.432,-.557,12.869,4.878,5.828,'#a35339','plaster')
    for(let i=-1;i<=1;i++){
      const u=i*3.949
      door(b,u,2.381,3.547,3.153,6)
      paintedBeam(b,u,3.739,2.532,3.796,.951)
    }
    for(const s of [-1,1]){
      for(const u of [1.969,5.922]){
        b.cyl(s*u,.072,3.619,.176,4.79,u<5?'#c49a4e':red,'timber',11)
        b.cyl(s*u,-.017,3.619,.26,.291,stone,'rock',11)
        bracket(b,s*u,4.231,3.619)
      }
      b.box(s*6.434,2.462,.028,.253,4.922,7.289,'#a54732','plaster')
      lantern(b,s*4.597,4.448,4.239,.273)
      b.light(s*3.849,3.74,3.588,1.237)
    }
    lintel(b,13.192,4.634,3.69)
    curls(b,15.061,9.747,5.049,1.817,lightClay)
    b.box(0,4.506,3.972,4.047,1.028,.157,'#b17538','timber')
  })
  letters(zone,'孤同月朗',[x-4.091,y+4.506,z],3.67,.801,-pi/2,'#ffe0a2',.027)
  nav.wall(x,z,7.989,13.986)
  stoneSteps(zone,[x-7.16,y-1.271,z],[x-3.922,y+.013,z],6.273)
  for(const s of [-1,1]){
    const zz=z+s*3.121
    for(let j=0;j<5;j++){
      const xx=x-7.192+j*.839,h=y-1.284+j*.327
      b.cyl(xx,h-.1,zz,.037,1.018,rust,'steel',7)
    }
    for(const k of [.463,.869])b.beam([x-7.192,y-1.284+k,zz],[x-3.824,y+k,zz],.049,.053,rust,'steel')
    nav.rail([x-7.197,zz],[x-3.819,zz],.142)
  }
}
