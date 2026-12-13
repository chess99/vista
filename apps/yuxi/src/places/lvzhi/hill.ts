import { blend, clamp, ease, hills, noise, pi, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { brick, flame, green, grey, pavement, sash, sides } from './materials'

import { flight, pass, roadbed, steps, top, treadDepth } from './pass'
const river=(z:number)=>-91+sin(z*.032)*6.863+sin(z*.014)*4.24

/** 山谷东高西低，主街西面顺河布置，视点上方保留几折盘山路。 */
export function valley(zone:Zone){
  const height=(x:number,z:number)=>{
    const slope=clamp((7.501-z)*.564,0,12.211)+clamp((x-47.6)*.58,0,9.966)
    const east=ease(41.449,45.561,x)*slope
    const stretch=ease(68,118,x)
    const pass=top-1.597+(x-71)*.545
    const ridge=ease(64.72,70.583,x)*(pass-east)+stretch*3.414*hills(x*.051,z*.057)
      +ease(117,155,x)*(17.863+6.75*hills(x*.019,z*.024))
    const street=1-ease(7.5,17.153,z)*ease(78.17,68.99,x)
    const land=ease(-105,-173,x)*(49.492+7.849*hills(x*.018,z*.021))*ease(-204,-183,x)
      +ease(67,134,z)*(22.641+5.584*hills(x*.019,z*.022))
      +ease(-93,-169,z)*(31.689+7.351*hills(x*.018,z*.029))
    const stream=1-ease(4.814,12.601,Math.abs(x-river(z)))
    const base=.247+(east+ridge)*street+land*ease(181,149,Math.hypot(x,z))-2.841*stream+ease(45,88,Math.abs(x))*.094*noise(x*.102,z*.187)
    return roadbed(x,z,base)
  }
  zone.channel={center:river,level:()=>0,upstream:-176,downstream:167,halfWidth:()=>10.712}
  zone.land(height,(x,z,y,slope)=>{
    const q=hills(x*.08,z*.066)
    const stone=ease(.42,.79,slope)
    const dry=blend('#ac7c41','#4a662a',clamp(.58+.36*q-.241*stone+.271*noise(x*.034,z*.017)))
    const flat=x> -61&&x<44&&z> -73&&z<51
    return [flat?'#a78e6b':y<.08?'#a38d59':dry,flat?.126:.752,.39,stone]
  },'river')
  zone.nav.within=(x,z)=>{
    if(z< -31.024||z>34.081)return false
    if(x>64.691)return x<67.511&&z<1.331
    if(x>47.597&&z<7.501)return Math.abs(z+15.707)<1.239
    if(x>44.804&&z<7.501)return x>44.965&&z> -16.919&&(x<47.416||Math.abs(z+15.707)<1.239)
    if(z>19.324)return x> -43.265&&x<50.481
    if(z>7.498)return x> -44.39&&x<48.274
    if(z> -8.39)return x> -25.089&&x<19.517
    if(z> -19.981)return x> -13.53&&x<25.971
    return z> -23.419&&x> -12.197&&x<25.497
  }
}

function stairs(zone:Zone){
  const {b,nav}=zone
  const curb=(a:Point,q:Point)=>{
    b.beam(a,q,.157,.251,'#b7a58c','flagstone')
    b.line([[a[0],a[1]+.817,a[2]],[q[0],q[1]+.817,q[2]]],.041,'#406565','steel',7)
    b.line([[a[0],a[1]+.421,a[2]],[q[0],q[1]+.421,q[2]]],.026,'#587578','steel',6)
    for(const t of [0,.5,1]){
      const x=a[0]+t*(q[0]-a[0]),z=a[2]+t*(q[2]-a[2]),y=a[1]+t*(q[1]-a[1])
      b.cyl(x,y,z,.042,.829,'#506e6e','steel',7)
    }
  }
  const tread=(x:number,z:number,w:number,d:number,y:number)=>{
    const h=Math.max(1.1,y-zone.h(x,z)+.56)
    b.box(x,y-h*.5,z,w,h,d,'#aba18a','masonry')
    b.box(x,y-.073,z,w+.014,.153,d+.012,'#c8b8a0','flagstone')
    nav.platform(x,z,y,w+.003,d+.003)
  }
  const run=(x0:number,z0:number,n:number,start:number,east:boolean)=>{
    const p=(t:number,s:number,y:number):Point=>east?[x0+t,y,z0+1.343*s]:[x0+1.328*s,y,z0-t]
    for(let i=0;i<n;i++){
      const t=i*4.5,h=start+i*flight
      for(let j=0;j<steps;j++){
        const [x,y,z]=p(t+treadDepth*(.5+j),0,h+(j+1)*flight/steps)
        tread(x,z,east?treadDepth:2.831,east?3.211:treadDepth,y)
      }
      for(const s of sides)curb(p(t,s,h+.117),p(t+3.601,s,h+flight+.117))
      if(i<n-1){
        const [x,y,z]=p(t+4.05,0,h+flight)
        tread(x,z,east?.9:2.831,east?3.211:.9,y)
        for(const s of sides)curb(p(t+3.601,s,h+flight+.117),p(t+4.499,s,h+flight+.117))
        b.light(x,y+.963,z,.473)
      }
    }
  }
  run(46.201,7.501,5,pavement,false)
  const mid=pavement+5*flight
  tread(46.201,-15.707,2.837,3.219,mid)
  curb([44.893,mid+.103,-14.101],[44.893,mid+.103,-17.037])
  curb([44.893,mid+.103,-17.037],[47.619,mid+.103,-17.037])
  run(47.6,-15.707,4,mid,true)
  b.box(69.222,top-4.092,-14.167,9.048,8.184,45.751,'#9b866b','masonry')
  b.box(69.203,top-.092,-14.176,9.083,.192,45.769,'#77786e','plaster')
  nav.platform(69.201,-14.176,top,9.083,45.771)
  b.box(66.257,top+.007,-14.122,3.162,.019,45.661,'#b4a58c','flagstone')
  for(let j=0;j<8;j++)b.box(70.691,top+.015,-34.226+5.31*j,.109,.016,2.64,'#e6bb54','plaster')
  for(const [z0,z1] of [[-36.851,-17.271],[-14.123,8.641]]){
    for(let z=z0;z<z1;z+=2.982){
      b.cyl(64.849,top,z,.062,.852,'#797863','steel',7)
      b.box(64.941,top+.759,z,.076,.117,.123,'#d09e42','displayCase')
    }
    for(let i=0;i<2;i++)b.box(64.819,top+.583+.138*i,(z0+z1)*.5,.113,.158,z1-z0,'#a9ae9f','steel')
  }
  b.light(65.164,top+1.313,-15.978,.928)
}

function distantBlocks(zone:Zone){
  const {b,rng:r,grove:v}=zone
  for(const [u,w,d,n,rot] of [[-63,16,22,6,pi*.5],[-51,9,17,5,pi*.5],[42,17,9,4,0],[59,11,18,4,-pi*.5]]){
    for(let i=0;i<n;i++){
      const x=u>0&&u<50?u-22*i:u,z=u>0&&u<50?59.16:55.617-i*18.863
      if(x===-51&&z< -15||x===-63&&(z< -26||z>12&&z<42)||x===59&&(z<8||z>23))continue
      const h=r.pick([6.369,9.349,12.487,15.323]),y=zone.h(x,z)-.414
      const edge=(x===59||x===-51)&&z<41
      b.at(x,y,z,rot,()=>{
        const col=r.pick([brick,'#b16344','#d9b37f','#ecd1aa','#b49074'])
        b.box(0,h*.5,0,w,h,d,edge?'#bd744d':col,edge?'lvBrick':'facade')
        b.box(0,h+.112,0,w+.429,.258,d+.419,'#706954','flagstone')
        for(let j=0;j<3;j++)b.box((j-1)*3.032,h+.721,-1.291,2.368,.993,1.554,'#cdb991','lvBrick')
        if(!edge)return
        const face=(length:number,count:number)=>{
          const levels=Math.round(h/3.09)
          for(let j=0;j<levels;j++){
            b.box(0,j*h/levels+.181,.092,length,.152,.217,grey,'plaster')
            for(let k=0;k<count;k++){
              const a=(k-(count-1)*.5)*length/count
              sash(b,a,(j+.634)*h/levels,.071,1.77,1.671,green,3,3,(k*3+j*2)%7===2)
            }
          }
          b.cyl(.423*length,.318,.187,.073,h-.256,'#a48a71','lvOxide',7)
        }
        b.at(0,0,d*.5,0,()=>face(w,3))
        for(const s of sides)b.at(w*.5*s,0,0,s*pi*.5,()=>face(d,5))
      })
      if(edge)zone.nav.wall(x,z,w+.176,d+.298,rot)
    }
  }
  for(let j=0;j<88;j++){
    const x=r.range(-127,90),z=r.pick([r.range(-128,-100),r.range(66,105)])
    if(Math.abs(x-river(z))<17||x>55)continue
    const y=zone.h(x,z),h=r.range(4.756,11.335),u=r.range(5.868,14.583)
    b.at(x,y,z,r.range(-.296,.358),()=>{
      b.box(0,h*.5-1.632,0,u,h+3.264,7.851,r.pick(['#efdbc4','#c48457','#d3b286']),'facade')
      for(const s of sides)b.beam([0,h+1.198,0],[0,h,4.29*s],u+.571,.216,r.pick(['#837463','#7c8877','#765e49']),'metalRoof')
    })
  }
  for(let i=0;i<598;i++){
    const x=r.range(-154,136),z=r.range(-135,128)
    if((x> -64&&x<72&&z> -39&&z<47)||(x> -70&&x<31&&z> -91&&z< -35))continue
    if(Math.abs(x-river(z))<11.71||x>56&&x<126&&(z> -48||x>115))continue
    v.tree(x,z,r.range(4.767,12.183),r.pick(['broad','broad','pine']),{far:true,hue:r.pick(['#477244','#5b7936','#707e3a','#4e6a34'])})
  }
  for(let j=0;j<159;j++){
    const x=r.range(-141,-106),z=r.range(-99,71)
    if(Math.abs(x-river(z))<12.471||noise(x*.067,z*.054)<-.291)continue
    v.tree(x,z,r.range(5.339,10.729),r.pick(['pine','broad','broad']),{far:true,hue:r.pick(['#47783f','#3c5e35','#768045'])})
  }
  for(let i=0;i<78;i++){
    const x=r.range(49,63),z=r.range(-41,3)
    if(Math.abs(z+15.841)<4.326||z< -20&&x>55)continue
    v.shrub(x,z,r.range(.714,3.014),'#56713c',i%8===1?'#d37551':undefined)
  }
  for(const [x,z] of [[-4.632,45.294],[6.37,47.542],[-45.526,22.921],[-43.113,34.689],[-39.637,5.221],[22.903,46.752],[-49.598,-26.583]]){
    v.tree(x,z,r.range(6.332,10.872),'broad',{far:true,hue:r.pick(['#648444','#45703b']),base:pavement})
  }
  for(const [x,z] of [[42.553,-8.146],[49.061,-8.337],[55.467,-26.831],[53.655,3.63],[60.855,8.177],[39.454,-28.154],[-11.746,-15.248]]){
    if(x<0)v.tree(x,z,7.632,'broad',{base:pavement,hue:'#527c36'})
    else flame(zone,x,z,.929,zone.h(x,z),true)
  }
}

export function uphill(zone:Zone){
  stairs(zone)
  pass(zone)
  distantBlocks(zone)
}
