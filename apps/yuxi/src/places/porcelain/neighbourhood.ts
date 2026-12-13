import { ease, hills, mix, pi, shade, sin, cos, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { sign } from '../../world/shopfront'
import { movingCar, parkedCar } from '../../world/vehicles'
import { townscape } from '../../world/outdoors'
import { iron, floor, outline, windows, cream } from './detail'

export function districtSurface(zone:Zone){
  zone.land((x,z)=>.074+ease(114,217,Math.hypot(x,z))*(4.83+3.1*hills(.027*x,.034*z)),(x,z)=>{
    const park=z< -53&&z> -74
    const f=.926+.14*hills(x*.016,z*.025)
    return [shade(park?'#757f4b':'#978b77',f),park?.966:.08,park?.067:.61,.17]
  })
}

function street(zone:Zone){
  const {b,rng:r,grove}=zone
  // Red Tower Avenue. The first few metres form a separate slow lane and access apron.
  b.box(0,.071,72.368,358,.127,23.426,'#61605c','gravel')
  b.box(0,.157,66.75,171,.128,.36,'#b6b3a8','flagstone')
  b.box(0,.144,75.18,303,.126,.493,'#918c83','flagstone')
  for(const z of [71.435,79.164]){
    for(let j=-18;j<19;j++)b.box(j*7.312,.144,z,3.249,.013,.107,'#d7d4c3')
    for(const s of [-1,1])b.box(0,.144,z+s*3.48,311,.012,.127,'#e4d8b2')
  }
  for(let i=-11;i<=11;i++){
    const x=i*8.16+3.54
    b.cyl(x,.18,75.173,.052,.731,'#b4b8b8','steel',5)
    for(let j=0;j<12;j++)b.box(x+.68*j,.53,75.18,.029,.49,.031,'#e3dfce')
    for(const h of [.272,.815])b.box(x+4.076,h,75.18,8.18,.047,.039,'#d5d2c6','steel')
    if(i%3!==0)continue
    b.cyl(x,.158,75.163,.108,7.56,'#696c70','steel',8,.069)
    for(const s of [-1,1]){
      b.beam([x,7.328,75.16],[x,7.93,75.16+s*2.77],.088,.074,'#999992','steel')
      b.oval(x,7.93,75.16+s*2.956,.166,.079,.488,'#e7e1ca','steel',9,5)
      b.oval(x,7.886,75.16+s*2.937,.143,.054,.473,'#ffeac1','edgeLight',7,5)
      b.light(x,7.077,75.16+s*2.856,.84)
    }
  }
  for(let j=-12;j<=12;j++){
    const x=j*7.31-.667
    grove.tree(x,85.611+r.range(-.689,.559),r.range(6.31,10.92),'broad',{base:.142,far:true,block:false})
    if(j<-7||j>5)grove.tree(x,58.825,r.range(6.172,8.544),'broad',{base:.164,far:true,block:false})
  }
  const tones=['#bcbfba','#192532','#eae6e1','#563739','#6e797b','#d0cdb9','#b3b9bf']
  for(const [i,x] of [-84,-76,-62,-52,31,40.1,46.189,57.71,71,81.876].entries()){
    parkedCar(zone,x,62.477,(i%3===1?-1:1)*pi/2+r.range(-.046,.039),{block:Math.abs(x)<60,detail:false,kind:i%5===0?'van':i%4===0?'suv':'sedan',color:tones[i%7],y:.142})
  }
  for(let i=0;i<(zone.low?2:4);i++){
    const z=[69.233,72.983,77.235,80.987][i]
    const s=i<2?1:-1
    const path:XZ[]=[[-158*s,z],[-67*s,z],[18*s,z],[159*s,z]]
    movingCar(zone,path,[.75,.381,.439,.66][i],{kind:i===2?'van':i===1?'suv':'sedan',speed:7.13+i*1.297,color:tones[(i*3+4)%7],y:.141})
  }
  // Narrow back street and a second band of roadside trees below the factory blocks.
  b.box(0,.074,-75.116,287,.099,11.33,'#685f54','gravel',-.181)
  for(let j=-13;j<15;j++){
    for(const s of [-1,1]){
      const x=j*7.79+s+r.range(-.545,.37)
      const z=-75+x*.182+s*7.823
      grove.tree(x,z,r.range(7.126,13),'broad',{base:.12,far:true,block:false})
    }
  }
  for(let i=0;i<4;i++){
    const x=24.886+i*18.39
    b.cyl(x,.146,42.413,.136,6.791,'#867563','steel',8,.087)
    b.box(x,6.382,42.413,.093,.097,1.881,iron,'steel')
    if(i<2)zone.nav.disk(x,42.413,.29)
    for(let j=0;j<4;j++){
      const p:Point[]=[]
      for(let k=0;k<=8;k++){
        const t=k/8
        p.push([x+18.39*t,6.126-.618*sin(t*pi),42.412+(j-1.5)*.197])
      }
      b.line(p,.009,'#46413f','plain',4)
    }
  }
}

function residences(zone:Zone){
  const {b,rng:r}=zone
  const tones=['#d0c3ad','#b5b5b3','#c9b9a6','#b0a093','#d7cbb7','#c0c4b6','#d0b495']
  const roofs=['#78716a','#656968','#567084','#70665d','#697478']
  function block(x:number,z:number,w:number,d:number,h:number,theta:number,roofed=false){
    b.at(x,0,z,theta,()=>{
      const col=r.pick(tones)
      b.box(0,h*.5-.373,0,w,h+.753,d,col,'facade')
      b.box(0,h+.019,0,w+.332,.221,d+.489,r.pick(roofs))
      if(roofed){
        const tint=r.pick(roofs)
        for(const s of [-1,1]){
          b.quad([-w*.538,h+.129,d*.543*s],[w*.539,h+.129,d*.543*s],[w*.525,h+1.373,0],[-w*.525,h+1.373,0],tint,'tileRoof')
          b.tri([s*w*.5,h,d*.5],[s*w*.5,h,-d*.5],[s*w*.5,h+1.37,0],col)
        }
      }else{
        b.box(w*.173,h+.553,-d*.147,w*.445,1.041,d*.49,col)
        if(w<14&&r.unit()<.6)b.cyl(-w*.209,h+.14,d*.146,.579,1.224,'#aeac9e','steel',8)
        if(r.unit()<.45)b.box(-w*.219,h+.443,d*.273,2.144,.55,1.34,'#45687c','metalRoof')
      }
      for(const s of [-1,1])b.box(s*w*.498,h/2,0,.26,h+.139,d+.067,shade(col,.78))
      if(h>16)for(let i=0;i<Math.floor(h/3.7);i++){
        b.box(0,3.36*i+.252,d*.498,w,.163,.626,shade(col,.87))
      }
    })
  }
  // Contiguous residential blocks to the west, with flat roof extensions and water tanks.
  for(let i=0;i<4;i++)for(let j=0;j<13;j++){
    const x=-65.373-10.793*i+.072*j+r.range(-.64,.79),z=-60.12+9.124*j
    const h=r.pick([6.329,8.813,9.36,11.86,12.44,14.446])
    block(x,z,r.range(8.361,9.652),r.range(6.338,8.169),h,r.range(-.119,.117),r.unit()<.17)
  }
  for(let j=-8;j<=8;j++){
    const w=r.range(9.713,13.17)
    block(j*14.93,94.36,w,9.26,r.range(7,14.571),pi+r.range(-.051,.087),j%4===0)
    block(j*14.93+2.117,110.33,r.range(11.31,14.11),11.59,r.range(8.8,18.73),pi)
  }
  // Warehouse campus on the far side of the back lane, with a belt of taller residential buildings beyond.
  for(let i=-3;i<=3;i++){
    const x=i*33.59
    block(x,-93.126+x*.181,30.21,14.19,i%2?9.82:12.77,-.18,true)
    block(x+8.61,-118.44+x*.164,27.84,16.12,i%2?13.411:9.647,-.18)
  }
  block(-54.894,-6.164,12.421,13.093,23.84,-.057)
  zone.nav.wall(-54.894,-6.164,12.53,13.153,-.057)
  block(-56.815,2.633,12.993,6.027,22.281,-.057)
  zone.nav.wall(-56.815,2.633,13.148,6.098,-.057)
  for(let i=0;i<8;i++){
    block(98.821,13.903*i-62.1,11,12,r.range(9.67,21.682),-.14)
    block(118.626,13.903*i-62.1,14,11.98,r.range(7.6,18.397),-.14)
  }
  for(let i=0;i<12;i++){
    const ang=i*pi/6+.127
    const x=sin(ang)*177,z=cos(ang)*177
    const h=r.range(24,45)
    for(let j=-1;j<=1;j++){
      const d=j*20
      block(x+d*cos(ang),z-d*sin(ang),14,9.786,h+r.range(-1,2),-ang,i%3===0)
    }
  }
  townscape(zone,113,-pi,pi,131,'modern')
}

function serviceFront(zone:Zone){
  const {b,nav}=zone
  // Low two-storey sales block facing the avenue, with grilled roof lettering and a glass return.
  b.at(35.818,floor,44.583,0,()=>{
    b.box(0,3.344,-3.689,17.994,6.696,7.559,'#b37e57','masonry')
    for(let i=-2;i<=2;i++){
      windows(b,3.47*i,1.796,.115,3.012,2.987,4,'#6c7271')
      windows(b,3.47*i,5.09,.115,3.048,2.093,4,'#74909c')
      b.box(3.464*i-.483,4.887,-7.56,2.352,1.896,.064,'#476371','glass')
    }
    for(const s of [-1,1]){
      b.at(s*9.061,0,-3.622,s*pi*.5,()=>{
        windows(b,0,1.866,0,6.558,2.724,6)
        windows(b,0,5.12,0,6.643,2.133,6)
        outline(b,[-3.74,3.684,.313],[3.742,3.684,.313])
      })
    }
    for(const h of [3.473,6.687]){
      b.box(0,h,-3.664,18.481,.261,8.068,cream,'flagstone')
      outline(b,[-9.217,h+.11,.44],[9.217,h+.11,.44])
    }
    b.box(-1.944,7.387,-4.54,5.51,1.333,3.514,'#ded6be','plaster')
    b.box(-1.944,8.156,-4.54,5.71,.249,3.775,'#914e3a','metalRoof')
    sign(zone,'青花街',-1.171,3.604,.52,3.919,.827,{face:'song',ground:'#5b3527',ink:'#fff8ea'})
    for(let k=0;k<9;k++)b.beam([-6.432+k*1.52,6.76,-.904],[-6.432+k*1.52,8.78,.254],.06,.059,iron)
    b.box(0,7.852,.118,14.033,1.584,.082,'#443933','steel')
    sign(zone,'招商 · 营销中心',1.989,7.788,.174,9.165,1.218,{ink:'#ebe6de',transparent:true})
    sign(zone,'青花街',-4.446,7.824,.19,3.93,1.386,{ink:'#f8f1e6',transparent:true,face:'brush'})
    for(let j=-3;j<=3;j++)b.light(j*2.509,3.108,.682,.89)
  })
  nav.wall(35.818,40.88,18.247,7.929)
  for(let j=0;j<3;j++){
    const x=28.081+j*5.629
    parkedCar(zone,x,49.51+ripple(j),.066+.119*sin(j*2),{detail:false,color:j===1?'#244457':'#e2ded2'})
  }
  const colors=['#caa688','#d9b480','#dac1ab']
  for(let i=0;i<4;i++){
    const h=6.559+.917*sin(i*2.731)
    const z=-35.643+9.473*i
    b.at(66.608,0,z,-pi*.5,()=>{
      b.box(0,h/2,0,8.871,h,7.674,colors[i%3],'masonry')
      for(const v of [1.824,4.336])windows(b,0,v,3.89,7.242,1.575,6)
      b.box(0,h+.134,0,9.224,.18,8.3,'#795a48','metalRoof')
    })
  }
}
function ripple(i:number){return mix(.25,.483,.5+.5*sin(i*7))}

export function neighbourhood(zone:Zone){
  street(zone)
  residences(zone)
  serviceFront(zone)
}
