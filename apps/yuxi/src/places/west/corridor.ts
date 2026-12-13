import { paintTexture } from '../../render/assets'
import { cos, pi, Random, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { bracket, cypress, deck, frieze, ochre, opening, pillar, plaque, signs, stone, xieshan } from '../heritage/technique'
import { canopy } from './pagoda'

export const height=3.411
export const line=(z:number)=> -10.137+4.424*sin(z*.044)+.522*sin(z*.091)
export const dam=-50.192,corner=line(dam)
const tile='#f28a35',teal='#235969',red='#c32e22',green='#27625a'

/** 额枋彩画分成数种构图，在柱间穿插山水和花鸟。 */
export function landscape(zone:Zone){
  const t=paintTexture(1536,1024,c=>{
    const r=new Random(47131)
    for(let m=0;m<6;m++){
      c.save();c.translate((m%2)*768,Math.floor(m/2)*341)
      c.beginPath();c.rect(0,0,768,341);c.clip()
      c.fillStyle=m===4?'#e8b889':'#f2dfb7';c.fillRect(0,0,768,341)
      if(m%2===0){
        c.fillStyle='#d9723a';c.beginPath();c.arc(482-52*m,82,28,0,tau);c.fill()
        for(let k=0;k<4;k++){
          c.fillStyle=['#b6b797','#809686','#587a70','#2c5b5e'][k]
          c.beginPath();c.moveTo(0,290)
          for(let x=0;x<778;x+=9){
            const p=x*.019+k*3+m
            c.lineTo(x,134+k*54+sin(p)*33+sin(p*.41)*41+sin(p*3.63)*12+r.range(-8,8))
          }
          c.lineTo(768,341);c.lineTo(0,341);c.closePath();c.fill()
        }
        for(let i=0;i<7;i++){
          const x=r.range(91,637),y=r.range(130,210),h=r.range(51,98)
          c.fillStyle='#264339';c.fillRect(x-2,y,5,h)
          for(let j=0;j<6;j++){
            const u=h*(.34-.041*j)
            c.beginPath();c.moveTo(x-u,y+h*.876-j*h*.144);c.lineTo(x,y+h*.432-j*h*.128);c.lineTo(x+u,y+h*.876-j*h*.144);c.closePath();c.fill()
          }
        }
      }else{
        c.strokeStyle='#594931';c.lineWidth=9;c.beginPath();c.moveTo(129,306);c.bezierCurveTo(238,121,513,204,655,44);c.stroke()
        for(let i=0;i<38;i++){
          const x=r.range(136,647),y=288-.304*x+r.range(-72,86)
          c.save();c.translate(x,y);c.rotate(r.angle())
          if(i%3===0){
            for(let k=0;k<5;k++){
              c.rotate(tau/5);c.fillStyle=m===1?'#ba5437':'#ac514d'
              c.beginPath();c.ellipse(0,-13,11,14,0,0,tau);c.fill()
            }
            c.fillStyle='#dea746';c.beginPath();c.arc(0,0,8,0,tau);c.fill()
          }else{
            c.fillStyle='#41694f';c.beginPath();c.ellipse(0,-11,8,31,0,0,tau);c.fill()
          }
          c.restore()
        }
      }
      for(const s of signs){
        c.save()
        if(s<0){c.translate(768,0);c.scale(-1,1)}
        c.fillStyle='#155f67'
        c.beginPath();c.moveTo(0,0);c.lineTo(157,0);c.quadraticCurveTo(33,110,97,174);c.quadraticCurveTo(64,252,161,341);c.lineTo(0,341);c.fill()
        for(let j=0;j<4;j++){
          c.strokeStyle=j%2?'#36776c':'#f0b85e';c.lineWidth=4
          c.beginPath();c.arc(48,168,16+j*9,.12,tau-.4);c.stroke()
        }
        c.restore()
      }
      c.strokeStyle='#185774';c.lineWidth=19;c.strokeRect(1,1,766,339)
      c.strokeStyle='#e6be76';c.lineWidth=4;c.strokeRect(13,13,742,315)
      c.restore()
    }
  })
  zone.textures.add(t)
  zone.surface('yimenPaint',zone.sky.lambert('yimenPaint',t))
}

function image(b:Builder,x:number,y:number,z:number,width:number,h:number,index:number){
  const a=x-width*.5,c=x+width*.5,l=y-h*.5,u=y+h*.5
  const v=index%2*.5,k=Math.floor((index%6)/2)/3
  b.quad([a,l,z],[c,l,z],[c,u,z],[a,u,z],'#fffdf9','yimenPaint',[v,k,v+.5,k,v+.5,k+1/3,v,k+1/3])
}

function crossbeam(zone:Zone,z:number,index:number,reverse=false){
  const {b}=zone
  b.at(0,0,z,reverse?pi:0,()=>{
    b.box(0,2.746,0,2.638,.401,.207,teal,'timber')
    for(const s of signs){
      const x=s*1.159
      b.box(x,1.408,0,.229,2.834,.226,red,'timber')
      b.box(x,2.363,0,.241,.088,.239,ochre,'timber')
      b.box(x,2.497,0,.264,.197,.247,teal,'timber')
      b.box(x,2.955,0,.421,.135,.461,green,'timber')
      b.beam([x,2.451,0],[s*.824,2.617,0],.163,.127,green,'timber')
      b.beam([x,2.456,0],[s*.81,2.639,0],.167,.022,ochre,'timber')
      for(const k of signs){
        b.beam([x,2.412,0],[x,2.664,k*.476],.168,.164,green,'timber')
        b.box(x,2.694,k*.141,.258,.216,.211,teal,'timber')
      }
      const p=b.point(x,0,0)
      zone.nav.disk(p.x,p.z,.329)
      if(index===22)plaque(zone,s===1?'勝境風光秀':'山環美譽揚',x,1.654,.128,.211,1.313,'#77302a','#ecca84','#946338')
    }
    for(const s of signs){
      image(b,0,2.739,s*.118,1.354,.327,index%6)
      b.box(0,2.929,s*.108,2.542,.035,.044,'#8dac80')
      b.box(0,2.549,s*.108,2.235,.025,.035,ochre)
    }
    if(index===21)plaque(zone,'榮偕物萬',0,3.103,.136,1.263,.329,'#633628','#e1b66a')
  })
}

/** 每跨以相邻两根柱子的平面坐标为基准，随水岸转弯。 */
export function gallery(zone:Zone,a:XZ,c:XZ,index:number,options:{open?:boolean;far?:boolean;level?:number;end?:boolean;bench?:boolean}={}){
  const {b,nav}=zone
  const x=(a[0]+c[0])*.5,z=(a[1]+c[1])*.5,len=Math.hypot(a[0]-c[0],a[1]-c[1]),yaw=Math.atan2(a[0]-c[0],a[1]-c[1])
  const l=len*.5,{open=false,far=false,level=height,end=false,bench=true}=options
  b.at(x,level,z,yaw,()=>{
    b.box(0,-.277,0,2.94,.539,len+.07,'#c0a681','flagstone')
    b.box(0,-.025,0,2.93,.05,len+.065,'#d5c5ab','flagstone')
    if(!far)nav.platform(x,z,level,2.93,len+.058,yaw)
    crossbeam(zone,l,index)
    if(end)crossbeam(zone,-l,index+1,true)
    for(const s of signs){
      const dx=s*1.159
      if(!open&&bench){
        b.box(dx,.411,0,.359,.092,len-.206,stone,'xiuStone')
        for(const k of signs){
          const t=k*l*.55
          b.box(dx,.222,t,.139,.388,.13,'#dccdb7','xiuStone')
          b.box(dx,.073,t,.217,.147,.141,stone,'xiuStone')
          b.box(dx,.341,t,.208,.079,.14,stone,'xiuStone')
        }
        if(!far){
          const q=b.point(dx,0,0)
          nav.wall(q.x,q.z,.339,len-.179,yaw)
        }
      }
      b.at(dx,0,0,s*pi*.5,()=>{
        frieze(zone,0,2.742,0,len+.037,.358,.217)
        b.box(0,3.056,0,len+.067,.159,.282,teal,'timber')
        b.box(0,3.19,0,len+.065,.121,.342,green,'timber')
        for(const k of signs)image(b,0,2.745,k*.123,len*.562,.256,(index+(s>0?1:3))%6)
        b.box(0,2.97,.084,len+.019,.036,.14,'#fab657','edgeLight')
      })
      // 橙釉瓦下露出深绿色檩条、赤褐色椽子。
      for(const [u,v] of [[0,.5],[.5,1]]){
        const p=(t:number,i:number,dy=0):Point=>[s*1.722*(1-t),3.112+.917*(.687*t+.313*t*t)+dy,i*(l+.063)]
        b.quad(p(u,-1),p(u,1),p(v,1),p(v,-1),tile,'tileRoof',[0,u*.57,len/3.6,u*.57,len/3.6,v*.57,0,v*.57])
        b.quad(p(u,-1,-.094),p(u,1,-.094),p(v,1,-.094),p(v,-1,-.094),'#77412c','timber')
        if(!u){
          b.box(s*1.683,3.074,0,.118,.147,len+.119,'#a25227','timber')
          b.box(s*1.686,3.012,0,.134,.026,len+.127,'#ffd077','edgeLight')
        }
      }
      b.box(s*.567,3.57,0,.154,.132,len+.086,green,'timber')
      const n=Math.round(len/.214)
      for(let k=0;k<n;k++){
        const zz=(k+.5)/n*len-l
        if(!far){
          b.stick([s*1.658,3.139,zz],[s*1.771,3.116,zz],.066,.072,shade(tile,1.12),'glaze',7)
          b.beam([s*1.72,2.969,zz],[0,3.846,zz],.073,.096,'#8b492e','timber')
        }else if(k%2===0)b.beam([s*1.694,3.019,zz],[0,3.883,zz],.094,.081,cypress,'timber')
      }
    }
    b.box(0,4.052,0,.213,.173,len+.086,'#ce7432','timber')
    if(index%3===0)b.light(0,2.478,0,.731)
  })
}

export function dragonTower(zone:Zone,x:number,z:number,y=height,small=false){
  const {b,nav}=zone
  const scale=small?.813:1,w=6.684*scale
  deck(zone,x,z,w,w,y,.747,'#c8baa1')
  b.at(x,y,z,0,()=>{
    for(let k=0;k<8;k++){
      const a=(k+.5)*pi*.25,dx=3.081*cos(a),dz=3.081*sin(a)
      pillar(b,dx,0,dz,3.721,.149,'#b62e21')
      const p=b.point(dx,0,dz)
      nav.disk(p.x,p.z,.431)
      b.at(0,0,0,k*pi*.25,()=>{
        frieze(zone,0,3.476,2.822,2.521,.414,.278)
        for(let j=-1;j<=1;j++)bracket(b,j*.757,3.725,2.859,2,.736)
        b.box(0,3.854,2.942,2.617,.044,.111,'#ffcc68','edgeLight')
        b.box(0,5.423,1.798,1.493,1.524,.148,'#593729','timber')
        b.box(0,5.483,1.889,1.294,.883,.089,'#273937','timber')
        for(let i=-3;i<=3;i++)b.box(i*.177,5.484,1.937,.053,.831,.067,'#9a5b37','timber')
        frieze(zone,0,6.144,1.841,1.653,.268,.237)
        b.box(0,6.292,1.982,1.638,.051,.084,'#ffbd58','edgeLight')
      })
    }
    b.box(0,3.831,0,4.998,.316,4.992,'#884531','timber')
    canopy(b,{base:4.047,radius:4.482,rise:1.313,upper:1.95,lit:true,tile,flare:.736,sides:8})
    canopy(b,{base:6.509,radius:3.647,rise:2.348,lit:true,tile,flare:.946,sides:8})
    b.light(0,3.343,0,1.68)
  },scale)
}

/** 水榭亭尽端的一组小山花，中间留有八角漏窗。 */
export function waterside(zone:Zone,x:number,z:number){
  const {b}=zone
  const floor=.46
  deck(zone,x,z,34.186,3.848,floor,2.682,'#a7977a')
  for(let j=0;j<9;j++){
    const a=x+16.1-3.56*j
    if(j<4)continue
    gallery(zone,[a,z],[a-3.562,z],j+21,{level:floor,far:true,end:j===8})
    if(j===5||j===6)opening(b,a-1.771,1.951,z+1.393,1.067,3.568,3.081,'#c1bcb1','#5f5145',{n:8,mat:'flagstone'})
  }
  dragonTower(zone,x-15.979,z,floor,true)
  // 左端小山花经踏步回到林岸。
  for(let i=0;i<10;i++){
    const px=x+16.031+.306*i,top=floor+.154*(i+1)
    b.box(px,top-1.234,z,.319,2.463,2.28,'#b8b294','flagstone')
    if(i%3===0)for(const s of signs)b.box(px,top+.325,z+s*1.016,.093,.743,.084,'#e1dbc6','xiuStone')
  }
  for(const s of signs)b.beam([x+15.978,floor+.829,z+s*1.016],[x+19.162,floor+2.397,z+s*1.016],.089,.079,'#dfd6c5','xiuStone')
  b.box(x+20.271,1.771,z+2.945,3.317,.522,8.237,'#b69c7b','flagstone')
  b.box(x+20.267,.162,z+2.958,3.046,3.317,7.981,'#907e61','flagstone')
  for(const [dx,dz] of [[-12.977,0],[-7.651,0],[-2.423,.012],[-10.041,-4.298]]){
    deck(zone,x-dx,z+dz,5.891,5.327,floor,1.983,'#b1997d')
    b.at(x-dx,floor,z+dz,0,()=>{
      for(const k of signs)for(const s of signs)pillar(b,2.232*k,0,2.047*s,3.475,.14)
      for(const s of signs)frieze(zone,0,3.079,2.063*s,4.824,.381,.242)
      xieshan(b,7.196,6.413,3.543,1.367,{flare:.841,tile,edge:'#b6743a'})
      b.light(0,2.97,-1.142,1.158)
    })
  }
}
