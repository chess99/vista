import { paintTexture } from '../../render/assets'
import { letters } from '../../world/lettering'
import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { brick, green, grey, iron, panel, pavement, sash, sides } from './materials'

/** 旧门左侧褪色的黑白合影壁画，以灰阶小人群像重新绘制。 */
function mural(zone:Zone){
  const r=zone.rng
  const t=paintTexture(1280,672,c=>{
    c.fillStyle='#514f46';c.fillRect(0,0,1280,672)
    c.fillStyle='#ada99b';c.fillRect(0,479,1280,194)
    const circle=(x:number,y:number,w:number,h:number,color:string)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
    }
    const stroke=(x:number,y:number,u:number,v:number,w:number,color:string)=>{
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
    }
    c.lineCap='round'
    for(let j=0;j<3;j++)for(let i=0;i<12+j;i++){
      const x=640+(i-(11+j)*.5)*83+r.range(-4,4),y=127+j*87+r.range(-13,13),shirt=r.pick(['#d0cfc3','#e4ded1','#a6a598','#f0e9dc']),pants=r.pick(['#494844','#302f2b','#66685e'])
      circle(x,y+306,51,9,'#747265')
      for(const s of sides){
        stroke(x+14*s,y+156,x+17*s,y+296,25,pants)
        stroke(x+14*s,y+299,x+26*s,y+302,13,'#32312d')
        stroke(x+s*29,y+62,x+s*34,y+141,17,shirt)
        circle(x+s*35,y+153,7,12,'#bfbdac')
      }
      stroke(x,y+68,x,y+144,53,shirt)
      stroke(x,y+49,x,y+157,2,'#7e7a6c')
      stroke(x-16,y+69,x-12,y+77,6,'#747366')
      circle(x,y+23,17,25,'#dfd9cd')
      circle(x,y+6,19,10,'#3f3e37')
      stroke(x-10,y+22,x-5,y+22,2,'#4e4c48');stroke(x+4,y+22,x+9,y+22,2,'#4e4c48')
      stroke(x-3,y+34,x+4,y+34,1.6,'#777168')
      if((i+j)%3===0){
        circle(x,y+4,21,14,'#b2b0a6')
        stroke(x-21,y+8,x+22,y+9,5,'#dad2c1')
      }
    }
    for(let j=0;j<72;j++)c.clearRect(0,9.288*j,1280,1.618)
    for(let j=0;j<26194;j++)c.clearRect(r.unit()*1280,r.unit()*672,r.range(.7,5.83),r.range(.3,2.917))
  })
  zone.textures.add(t)
  const m=zone.sky.lambert('lvMural',t);m.alphaTest=.318
  zone.surface('lvMural',m)
}

function gate(zone:Zone){
  const {b,nav,rng:r}=zone
  const x=-6.371,z=-23.433
  mural(zone)
  b.at(x,pavement,z,0,()=>{
    b.box(0,5.231,-5.899,10.316,10.462,11.798,'#d1b792','lvBrick')
    b.box(0,10.511,-5.817,10.794,.191,12.723,'#786e63','flagstone')
    for(let i=0;i<5;i++)b.box((i-2)*2.324,10.328,.101,.114,.182,.898,grey,'plaster')
    b.box(0,2.173,.042,4.687,4.344,.181,'#4b382c','steel')
    for(const s of sides){
      const u=s*1.176
      b.box(u,2.151,.153,2.277,4.29,.106,'#c9cd97','lvOxide')
      for(let i=0;i<5;i++)b.box(u,.069+1.039*i,.214,2.236,.034,.043,'#8f724c','lvOxide')
      b.box(u,.149,.229,2.256,.221,.014,'#c38748','lvOxide')
      b.box(s*.091,1.553,.243,.051,1.037,.083,'#63543d','steel')
      b.box(u,3.094,.247,.626,.139,.041,'#b97536','lvOxide')
      b.stick([u,3.627,.21],[u,3.627,.259],.391,.391,'#d1823c','lvOxide',19)
      for(let j=0;j<57;j++){
        const a=r.range(-1.05,1.042),h=r.range(.069,.92)
        b.box(u+a,h*.5,.239,.01+r.unit()*.031,h,.017,r.pick(['#c18141','#86613e','#866241']),'lvOxide')
      }
    }
    b.box(0,1.728,.296,.669,.096,.077,iron,'steel')
    b.box(-.081,1.612,.382,.136,.184,.053,'#757269','steel')
    b.box(0,4.419,.191,8.943,.114,.231,iron,'lvOxide')
    b.box(0,4.502,.141,9.064,.057,.337,'#796854','steel')
    b.stick([0,4.997,.018],[0,4.997,.054],.391,.391,'#ac6031','lvOxide',21)
    b.box(-12.587,3.439,-3.517,14.818,6.876,6.682,'#988d73','lvBrick')
    b.box(-12.596,6.903,-3.463,14.966,.224,7.494,'#776b58','metalRoof')
    panel(b,-12.751,3.231,-.146,12.873,5.847,'lvMural')
    for(let j=0;j<5;j++)b.box(-5.743-j*3.412,6.738,-.022,.176,.143,.776,'#615341','timber')
    for(const s of sides){
      const x=4.155*s
      b.box(x,5.262,.42,.368,.209,.253,iron,'steel')
      b.box(x,5.376,.409,.309,.023,.196,'#f7ddb2','ceilingLamp')
      b.light(x,6.642,1.117,.758)
    }
    b.light(-11.469,2.938,.751,.908)
  })
  for(const [i,text] of ['让狮凤山低头','叫绿汁江让路'].entries())
    letters(zone,text,[x,pavement+8.437-i*1.631,z+.138],9.379,1.337,0,'#cc201a',.199)
  nav.wall(x,z-5.891,10.395,11.912)
  nav.wall(x-12.617,z-3.489,14.917,6.711)
}

/** 连续筒壳屋面沿厂房长轴排列。弧板、接缝凸肋和端墙分开收口。 */
function vault(zone:Zone,x:number,z:number,w:number,d:number,h:number,col:string){
  const {b,rng:r}=zone
  b.at(x,pavement,z,0,()=>{
    const radius=w*.532
    const pt=(v:number,depth:number,k=0):Point=>[radius*sin(v),h+.283*w*cos(v)+k,depth]
    b.box(0,h*.5,0,w,h,d,col,'lvBrick')
    for(let i=0;i<16;i++){
      const a=i*pi/16-pi*.5,q=a+pi/16
      for(const s of sides)b.tri([0,h-.016,s*d*.5],pt(a,s*d*.5),pt(q,s*d*.5),col,'lvBrick')
      const roof=shade('#99978c',.79+cos(a)*.157)
      b.quad(pt(a,-d*.503),pt(q,-d*.503),pt(q,d*.503),pt(a,d*.503),roof,'lvOxide')
      const n=Math.round(d/1.296)
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*d
        b.beam(pt(a,u,.072),pt(q,u,.072),.166,.196,r.pick(['#bbb7a3','#c6baa5','#bcb5a6']),'plaster')
      }
    }
    for(const s of sides){
      b.at(w*.5*s,0,0,pi*.5*s,()=>{
        const n=14
        b.box(0,.639,.042,d,1.278,.147,'#887b6b','flagstone')
        b.box(0,h-.144,.114,d+.257,.28,.453,'#6a6356','plaster')
        for(let i=0;i<n;i++){
          const u=d*(i/n-.5)
          b.box(u,.5*h,.088,.29,h,.308,'#b79c78','lvBrick')
          if(i%2===0)b.box(u,h*.68,.219,.094,h*.64,.113,'#685b43','lvOxide')
          sash(b,u+.5*d/n,.53*h,.011,d/n*.697,h*.449,'#45504b',5,4,r.unit()<.068,.053)
        }
      })
      b.at(0,0,s*d*.5,s<0?pi:0,()=>{
        sash(b,0,h-.866,.034,5.983,1.124,green,11,2)
        b.box(0,1.927,.083,3.361,3.849,.175,'#617e70','lvOxide')
        b.box(0,3.973,.269,4.137,.123,.523,grey,'plaster')
      })
    }
  })
}

function stack(b:Builder,x:number,z:number,k:number){
  b.at(x,pavement,z,0,()=>{
    b.cyl(0,0,0,2.268,2.612,'#8f8069','lvBrick',29,2.089)
    for(let j=0;j<13;j++){
      const r=1.96-.071*j
      b.cyl(0,j*2.299+2.427,0,r,2.303,'#bfb19c','plaster',29,r-.071)
      b.cyl(0,j*2.299+2.431,0,r+.029,.058,'#786b58','lvOxide',29)
    }
    for(let j=0;j<14;j++){
      const a=j*tau/14
      b.at(sin(a)*1.087,30.358,cos(a)*1.087,a,()=>{
        b.beam([0,-1.294,.06],[0,1.004,-.009],.031,.168,'#655849','plaster')
        b.stick([0,1.01,-.069],[0,1.01,.019],.083,.083,'#605442','steel',10)
      })
    }
    b.turn(0,32.281,0,[[1.045,0],[1.145,.031],[1.145,.344],[1.036,.399],[.993,.816],[.678,.819],[.705,-.96]],'#524b3f','lvOxide',29)
    b.cyl(0,32.889,0,1.013,.046,iron,'steel',29)
  },k)
}

function works(zone:Zone){
  const {b,nav,rng:r}=zone
  b.at(17.234,pavement,-24.364,0,()=>{
    b.box(0,4.093,-22.264,23.68,8.186,44.528,brick,'lvBrick')
    b.box(0,.669,.136,23.683,1.338,.314,'#977e63','masonry')
    b.box(0,8.216,-22.244,24.111,.376,45.341,'#7d796e','metalRoof')
    b.box(0,9.194,-22.922,9.831,1.978,42.377,'#ba916d','lvBrick')
    b.box(0,10.251,-22.922,10.591,.246,43.462,'#81776a','metalRoof')
    for(const s of sides)b.at(s*11.839,0,-22.193,s*pi*.5,()=>{
      for(let i=0;i<10;i++){
        const q=(i-4.5)*4.399
        sash(b,q,4.421,.013,3.38,5.567,'#365547',5,8,i===3)
        b.box(q+2.177,4.101,.119,.464,8.201,.343,'#c67950','lvBrick')
        sash(b,q,9.069,-6.913,3.948,1.083,iron,5,2)
      }
    })
    for(let i=0;i<6;i++){
      const x=(i-2.5)*3.941
      b.box(x+1.946,4.112,.139,.499,8.164,.452,'#bd6f42','lvBrick')
      sash(b,x,5.958,.043,2.988,2.107,green,6,4,i===2)
      if(i!==1)sash(b,x,2.431,.054,2.988,2.761,green,6,5)
      else{
        b.box(x,2.176,.272,3.412,4.372,.115,'#314239','steel')
        for(const s of sides){
          b.box(x+.786*s,2.132,.391,1.481,4.21,.149,'#3c745b','lvOxide')
          sash(b,x+.786*s,3.001,.453,1.312,2.016,green,3,4,i===1)
        }
      }
    }
    b.box(0,7.979,.194,23.797,.457,.38,'#846542','lvBrick')
    sign(zone,'安全生产',5.893,7.935,.416,5.673,.712,{face:'song',ink:'#b13420',ground:'#d1bc95'})
    for(let j=0;j<3;j++){
      b.box(-9.615+j*7.892,4.54,.612,.41,.197,1.119,iron,'steel')
      b.box(-9.615+j*7.892,4.427,1.076,.369,.061,.318,'#ffe5b9','ceilingLamp')
      b.light(-9.615+j*7.892,3.476,1.184,.819)
    }
  })
  nav.wall(17.234,-46.528,23.684,44.525)
  // 炉前露天通道有围挡，厂区完整体量供坡上回望。
  b.box(2.121,pavement+.91,-24.429,6.743,1.821,.511,'#a48f75','lvBrick')
  b.box(2.121,pavement+1.874,-24.429,6.934,.164,.594,grey,'flagstone')
  nav.wall(2.121,-24.429,6.737,.579)
  stack(b,1.569,-33.996,1.103)
  stack(b,-55.167,-60.871,.916)
  for(let j=0;j<3;j++)vault(zone,-45.753+12.117*j,-57.523,10.894,53.457-j*2.461,j===1?8.432:6.481,j===2?'#c29d7b':'#b3a180')
  for(let j=0;j<3;j++){
    const x=-61.413+j*22.771,z=-99.456
    b.box(x,4.463,z,19.939,8.09,17.661,'#ad8061','lvBrick')
    for(const s of sides)b.beam([x,10.66,z],[x+s*10.367,8.553,z],18.24,.177,r.pick(['#985941','#979077','#937063']),'metalRoof')
    for(let i=0;i<5;i++)sash(b,x+(i-2)*3.915,4.789,z+8.843,3.125,4.463,green,5,7)
  }
}

export function factory(zone:Zone){
  gate(zone)
  works(zone)
  const {grove:v,b,rng:r}=zone
  for(let i=0;i<44;i++){
    const x=r.range(-64,42),z=r.range(-92,-26)
    if(x> -51&&x< 5&&z> -83&&z< -24||x>4&&x<30&&z> -71||Math.hypot(x-1.57,z+34)<7)continue
    v.tree(x,z,r.range(5.116,13.426),'broad',{far:true,hue:r.pick(['#557738','#405f37','#708044'])})
  }
  for(let j=0;j<11;j++){
    const x=-14.376-j*1.236
    b.box(x,pavement+1.241,-20.213,.073,2.482,.071,'#696757','steel')
    for(let i=0;i<5;i++)b.box(x-.618,pavement+.317+i*.458,-20.213,1.247,.043,.048,'#666255','steel')
  }
  zone.nav.wall(-20.657,-20.213,13.63,.141)
  for(let j=0;j<8;j++)v.shrub(1.111+j*.474,-23.741,.838,'#596e3b',j%3===0?'#d25e47':undefined,pavement)
  zone.nav.wall(2.739,-23.695,4.527,.812)
}
