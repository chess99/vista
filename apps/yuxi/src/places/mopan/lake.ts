import { blend, clamp, cos, distanceTo, ease, hills, mix, noise, pi, Random, sin, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { gateX, gateY } from './stage'

// The reservoir follows the valley from south to north, with the dam on the
// short northern edge. The orchard and entrance are on the eastern slope.
const az=20*pi/180,c=cos(az),s=sin(az)
export function lakePos(n:number,e:number):XZ{return [3+c*n-s*e,-51+s*n+c*e]}
const section=[
  [-54,-6,1],[-49,-9,4.1],[-41,-11,6.7],[-32,-13,10.7],[-26,-14.5,11.8],
  [-20,-11,10.3],[-12,-7,9.91],[-4,-3.5,10.3],[5,-.6,12.95],
  [13,.3,13.42],[23,.45,12.17],[32,.13,12.54],[37,0,11.58]
]
function coast(n:number,side:number){
  let i=1
  while(i<section.length-1&&n>section[i][0])i++
  const a=section[i-1],b=section[i],t=clamp((n-a[0])/(b[0]-a[0]))
  return mix(a[1]+side*a[2],b[1]+side*b[2],t)
}
export function bank(n:number,offset=3){
  return lakePos(n,coast(n,1)+offset)
}
export function avenue(z:number){
  return .776+1.754*ease(37,-10,z)
}

function land(x:number,z:number){
  const x0=x-3,z0=z+51,n=x0*c+z0*s,e=-x0*s+z0*c
  const lane=Math.abs(x+7),ridge=15*ease(43,101,Math.hypot(x,z))
  const rough=4.53*hills(x*.032,z*.032)
  let y=avenue(z)+ease(6,49,lane)*(3.91+rough)+ridge
  y+=ease(80,142,Math.hypot(x,z))*(13+8.5*noise(x*.021,z*.021))
  y=mix(y,.786,ease(2,6,x)*ease(35,27,x)*ease(-3,3,z)*ease(42,34,z))
  y=mix(y,gateY-.075,Math.max(ease(29,36,z)*ease(23,15,Math.abs(x-gateX))*ease(90,78,z),ease(4,8,x)*ease(33,26,x)*ease(-2,5,z)*ease(37,34,z)))
  if(z>=-9)return y
  const side=Math.max(coast(n,-1)-e,e-coast(n,1))
  const edge=Math.max(side,-n-54,n-37)+.53*noise(.31*n,.33*e)*ease(37,34,n)
  const near=Math.min(edge<0?edge*.547:edge*.197,.67)+ease(3,7,edge)*.42
  const forest=ease(5,32,edge)
  const slope=mix(near,9.6+.81*rough+ridge*.38,forest)
  const inner=ease(4,25,Math.max(side,-54-n,n-37))
  const valley=mix(slope,y,inner*ease(-53,-22,z))
  const dam=ease(18,12,Math.abs(e))*ease(34.76,37.881,n)*ease(47,41,n)
  const bay=Math.hypot((n-58)*.64,e+2)-9
  const tail=mix(Math.min(.56,bay*.287),valley,ease(2,15,bay))*ease(41,48,n)
  let h=mix(mix(mix(valley,tail,ease(42,47,n)),.83,dam),y,ease(-24,-9,z))
  const nd=n+22,ed=e-4.24,along=nd*.802+ed*.597,across=ed*.802-nd*.597
  h=mix(h,.862,ease(7.39,5.214,Math.abs(along))*ease(4.45,2.6,Math.abs(across)))
  h=mix(h,.888,ease(7.37,4.411,Math.abs(n-44.62))*ease(7.4,4.848,Math.abs(e-13.64)))
  return h
}

export function terrain(zone:Zone){
  zone.land(land,(x,z,y,slope)=>{
    const v=noise(x*.149,z*.149),w=noise(x*.64,z*.64)
    const path=Math.min(Math.abs(x+7)-2.2,Math.abs(z-1.5)-1.83)
    const dirt=ease(1.16,-.181,path+.24*v)*ease(-31,-16,z)*ease(39,31,z)*ease(40,25,Math.abs(x))
    const bank=ease(.79,.105,y)*ease(-9,-27,z)
    const sand=Math.max(dirt,bank),rock=ease(.16,.61,slope)
    let color=blend('#b7b258','#4d7537',.56+.29*v+.12*w)
    color=blend(color,bank>dirt?'#af8e5d':'#ccb08b',sand)
    return [color,1-sand,sand,rock]
  },'forest')
  zone.nav.within=(x,z)=>x>-58&&x<57&&z>-87&&z<78&&Math.hypot(x*.72,z)<88
}

function cabin(zone:Zone){
  const {b,nav}=zone
  const [x,z]=lakePos(44.62,13.64)
  const y=.988
  b.at(x,y,z,-pi*.5-az,()=>{
    b.box(0,-.4,0,6.89,.811,5.831,'#836049','rock')
    b.box(0,1.456,0,6.8,2.923,5.754,'#b45334','timber')
    for(const s of [-1,1]){
      b.tri([-3.4,2.9,s*2.877],[3.4,2.9,s*2.877],[0,4.003,s*2.877],'#a84f2e','timber')
      b.quad([s*3.926,2.84,3.49],[s*3.926,2.84,-3.49],[0,4.203,-3.49],[0,4.203,3.49],'#98331e','metalRoof')
      b.box(s*3.946,2.826,0,.156,.219,7.126,'#69382a','timber')
      b.beam([s*3.971,2.803,3.494],[0,4.176,3.494],.157,.18,'#e58651','timber')
      for(let j=-2;j<=2;j++){
        b.box(s*3.406,1.536,j*1.023,.061,1.287,.773,'#493d32','glass')
        b.box(s*3.441,1.562,j*1.023,.051,1.321,.054,'#9a6e4d','timber')
      }
      b.box(s*1.833,1.64,2.916,1.346,1.317,.098,'#463932','glass')
      b.box(s*1.83,1.618,2.971,.076,1.299,.046,'#d9a771')
      b.box(s*1.83,1.62,2.971,1.345,.073,.046,'#d9a771')
    }
    b.box(0,1.104,2.932,1.253,2.213,.091,'#522e21','timber')
    b.box(0,4.183,0,.173,.164,7.238,'#732818')
    for(const side of [-1,1]){
      b.box(side*3.286,1.522,2.982,.148,3.044,.132,'#804627','timber')
      b.box(side*2.832,1.473,4.194,.141,2.889,.149,'#7f4027','timber')
      b.box(side*2.834,.181,4.194,.216,.383,.221,'#644639','rock')
      b.box(side*1.788,2.513,2.976,1.71,.118,.26,'#ffe5be','timber')
    }
    b.box(0,.041,3.819,6.991,.138,1.894,'#b99573','timber')
    b.box(0,.019,4.98,3.194,.114,.526,'#b8a790','flagstone')
    b.box(0,2.877,3.843,7.133,.124,1.922,'#a34224','metalRoof')
    b.box(0,2.805,4.798,7.214,.134,.142,'#d4874b','timber')
    b.light(-2.2,1.814,3.46,1.371)
  })
  nav.wall(x,z,6.913,5.872,-pi*.5-az)
  for(const side of [-1,1])nav.disk(...lakePos(40.43,13.64+side*2.834),.269)
  nav.platform(...lakePos(40.8,13.64),y+.11,1.894,6.991,-az)
}

function dam(zone:Zone){
  const {b,nav}=zone
  const [x,z]=lakePos(39.46,0)
  b.at(x,0,z,-az,()=>{
    b.box(0,-.111,0,4.39,2.111,27,'#967456','rock')
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        b.box(side*2.186,-.5+j*.403,0,.155,.373,27.161,'#ad947a','flagstone')
      }
      b.box(side*2.116,.99,0,.232,.193,27,'#c3b5a3','rock')
    }
    b.box(0,.898,0,4.112,.192,27,'#c8b99c','flagstone')
  })
  nav.platform(x,z,.994,4.392,27,-az)
  for(const side of [-1,1])nav.rail(lakePos(39.46+side*2.062,-13.42),lakePos(39.46+side*2.062,13.42),.164)
  cabin(zone)
}

function shelter(zone:Zone){
  const {b,nav}=zone
  const [x,z]=lakePos(-22,4.24)
  const y=.951,a=pi-az-.639
  b.at(x,y,z,a,()=>{
    b.box(0,-.38,0,9.8,.76,4.201,'#a28869','rock')
    b.box(0,.021,0,9.921,.112,4.31,'#b8ae97','flagstone')
    for(const side of [-1,1]){
      for(const dx of [-4.39,-1.476,1.476,4.39]){
        b.box(dx,1.464,1.584*side,.164,2.895,.164,'#78553d','timber')
        b.box(dx,.124,1.584*side,.278,.232,.278,'#988e83','rock')
        b.beam([dx,2.125,1.584*side],[dx,2.722,.924*side],.119,.112,'#775444','timber')
        b.box(dx,2.773,0,.168,.139,4.686,'#70513b','timber')
      }
      b.box(0,2.586,1.58*side,9.975,.143,.136,'#895431','timber')
      b.quad([-5.07,2.759,2.443*side],[5.07,2.759,2.443*side],[5.07,3.254,0],[-5.07,3.254,0],'#a7a296','metalRoof')
      b.box(0,2.756,2.443*side,10.171,.142,.092,'#986543','timber')
    }
    b.box(0,3.263,0,10.16,.095,.167,'#837669','metalRoof')
    for(const dx of [-2.89,0,2.89]){
      for(const x0 of [dx-.863,dx+.863])b.box(x0,.263,-1.393,.135,.463,.391,'#724532','timber')
      b.box(dx,.498,-1.393,2.557,.133,.423,'#956646','timber')
    }
    b.light(0,2.602,.073,.647)
  })
  nav.platform(x,z,y+.077,9.921,4.31,a)
  nav.wall(x-1.393*sin(a),z-1.393*cos(a),8.324,.523,a)
  for(const side of [-1,1]){
    for(const dx of [-4.39,-1.476,1.476,4.39])nav.disk(x+cos(a)*dx+sin(a)*side*1.584,z-sin(a)*dx+cos(a)*side*1.584,.281)
  }
}

export const inbound:XZ[]=[[-7,-21],[-7,-26],[-7.859,-30],[-9.012,-34.61],[-9.42,-39.816],bank(-8.6,3.917)]
export const outbound:XZ[]=[bank(26,3.917),[21.42,-22.29],[17.045,-18.143],[10.348,-13.461],[7.135,-7.341],[6.735,-1.482],[6.735,1.51]]

/** A slightly bevelled earthen path on the same graded surface as the lake. */
function path(zone:Zone,points:XZ[],width:number,tint='#ad9071'){
  const track:XZ[]=[points[0]]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[xx,zz]=points[i]
    const pieces=Math.ceil(Math.hypot(xx-x,zz-z)/.791)
    for(let j=1;j<=pieces;j++)track.push([mix(x,xx,j/pieces),mix(z,zz,j/pieces)])
  }
  const at=(i:number,off:number):Point=>{
    const [x,z]=track[i]
    const [x0,z0]=track[Math.max(i-1,0)],[x1,z1]=track[Math.min(i+1,track.length-1)]
    const a=Math.atan2(z1-z0,x1-x0)
    const u=x-sin(a)*off,v=z+cos(a)*off
    return [u,zone.h(u,v)+.066,v]
  }
  for(let i=1;i<track.length;i++){
    for(const k of [-1,0]){
      const v=[at(i-1,k*width),at(i,k*width),at(i,(k+1)*width),at(i-1,(k+1)*width)] as [Point,Point,Point,Point]
      zone.b.quad(...v,tint,'earth',v.flatMap(([x,,z])=>[x*.56,z*.56]))
      zone.nav.slab(...v)
    }
  }
}

export function lake(zone:Zone){
  const {grove}=zone,r=new Random(129)
  dam(zone)
  shelter(zone)
  const passage=[...inbound,...outbound]
  // Tall uneven mixed canopy along both sides, leaving a clear view down the water.
  const groveTone=['#426838','#616f37','#72953f','#416833','#456d4a','#577234']
  for(let i=0;i<(zone.low?623:991);i++){
    const x=r.range(-108,108),z=r.range(-116,99)
    if(x>-44&&x<36&&z>34&&z<82)continue
    if(x>-55&&x<29&&z>-24&&z<37)continue
    const n=(x-3)*c+(z+51)*s,e=-(x-3)*s+(z+51)*c
    const edge=e-coast(n,1)
    if(n>31&&n<48&&e>-17&&e<21)continue
    if(n>-32&&n<37&&edge>-.6&&edge<9)continue
    if(distanceTo(x,z,passage)<2.4||x>-14&&x<-4&&z>-46&&z<-19)continue
    const y=zone.h(x,z)
    if(y<.624)continue
    const h=r.range(6.39,13.82),tone=r.pick(groveTone)
    const pine=r.unit()>.77
    grove.tree(x,z,h,pine?'pine':'broad',{hue:tone,far:true})
    if(zone.nav.within(x,z))zone.nav.disk(x,z,.039*h+.18)
  }
  for(let i=0;i<(zone.low?270:414);i++){
    const n=r.range(-54,36),flank=i%2?-1:1,d=r.range(.81,7.8)
    const [x,z]=lakePos(n,coast(n,flank)+flank*d)
    if(flank===1&&(d>1.38&&d<6.7||distanceTo(x,z,inbound)<3.73||distanceTo(x,z,outbound)<3.13))continue
    const y=zone.h(x,z)
    if(y<.074)continue
    const tone=r.pick(groveTone)
    if(d<2.3){
      if(i%4===0)zone.rock(x,z,r.range(.24,.55),.168,.239,y,'#b3997b',false)
      else grove.tuft(x,z,r.range(.217,.531),'#8a9c42')
    }else if(i%5===1){
      grove.tree(x,z,r.range(5.841,9.345),'broad',{far:zone.low,hue:tone})
    }else grove.shrub(x,z,r.range(.71,2.916),tone)
  }
  const shore:XZ[]=Array.from({length:53},(_,i)=>bank(i-16,3.917))
  shore.push(lakePos(37.291,14.61),lakePos(39.493,14.34),lakePos(39.493,13.143))
  path(zone,shore,1.18)
  path(zone,inbound,1.76)
  path(zone,outbound,1.49)
  woodland(zone)
}

function woodland(zone:Zone){
  const {b,grove,nav,low}=zone,r=new Random(1483)
  const tone=['#456832','#61763a','#7e9934','#607747','#56814e','#426d46','#51712f']
  const lower=['#274837','#365231','#506434','#406128','#495f37','#416526']
  const open=(x:number,z:number,space:number)=>distanceTo(x,z,inbound)>space+.389&&distanceTo(x,z,outbound)>space
  for(let i=0;i<(low?535:841);i++){
    const n=r.range(-51,36),side=i%3===0?-1:1
    const d=r.range(side===1?6.967:1.54,25.682)
    const [x,z]=lakePos(n,coast(n,side)+d*side)
    if(side===1&&(z>-22||!open(x,z,3.183)||n< -13&&n> -31&&d<10.4))continue
    const h=r.range(5.83,11.924)
    if(i%3===0){
      grove.tree(x,z,h,i%7?'broad':'pine',{hue:r.pick(tone),far:true})
      if(nav.within(x,z))nav.disk(x,z,.036*h+.185)
    }else{
      grove.shrub(x,z,r.range(.915,3.614),r.pick(lower))
      if(!low)grove.tuft(x,z,r.range(.457,.981),r.pick(tone),'fern')
    }
  }
  // Fill the tree line behind the low dam, leaving the small roof visible.
  for(let i=0;i<(low?53:105);i++){
    const n=r.range(45.4,79),e=r.range(-23.9,24.21)
    const [x,z]=lakePos(n,e)
    if(n<50.6&&e>7.68||zone.h(x,z)<.362||z>-2)continue
    const h=r.range(6.05,14.69)
    grove.tree(x,z,h,i%4?'broad':'pine',{far:true,hue:r.pick(tone)})
    if(nav.within(x,z))nav.disk(x,z,.036*h+.18)
    grove.shrub(x,z,r.range(1.84,3.16),r.pick(lower))
  }
  for(let i=0;i<(low?651:1164);i++){
    const n=r.range(-42.15,36),side=i%4===0?-1:1
    const d=r.range(-.14,2.031)
    const [x,z]=lakePos(n,coast(n,side)+side*d)
    const h=zone.h(x,z)
    if(h<-.39)continue
    if(i%7===0){
      const radius=r.range(.069,.41)
      zone.rock(x,z,radius,.411*radius,.74*radius,h-.066,'#947c62',false)
    }else grove.tuft(x,z,r.range(.131,.452),r.pick(['#83952d','#aaa43e','#799c45','#81843b']))
  }
  for(let i=0;i<(low?136:251);i++){
    const x=r.range(-32,26),z=r.range(-36.84,-21.75)
    if(!open(x,z,3.281)||zone.h(x,z)<.751)continue
    const n=(x-3)*c+(z+51)*s,e=-(x-3)*s+(z+51)*c
    if(e-coast(n,1)<7.216&&n<39)continue
    if(i%5===0){
      const h=r.range(4.89,10.091)
      grove.tree(x,z,h,'broad',{far:true,hue:r.pick(tone)})
      nav.disk(x,z,.036*h+.18)
    }else grove.shrub(x,z,r.range(.68,2.121),r.pick(lower))
  }
  for(const n of [-4.3,6.24,17.8,22.94,31.29]){
    const [x,z]=bank(n,1.6)
    const h=zone.h(x,z)
    const skew=.165*sin(n*1.653)
    const p0:Point=[x,h-.09,z],p1:Point=[x-.164+skew,h+1.751+skew,z-.356]
    const p2:Point=[x+.156+skew*2.3,h+3.16+skew*2.11,z-.845],p3:Point=[x+.517+skew*2.7,h+5.66+skew*4.12,z-1.39]
    b.stick(p0,p1,.252,.179,'#5b493c','bark',9,false)
    b.oval(...p1,.183,.181,.183,'#594637','bark',9,6)
    b.stick(p1,p2,.183,.148,'#524138','bark',8,false)
    b.stick(p2,p3,.153,.066,'#4e3926','bark',7,false)
    b.oval(...p2,.158,.157,.16,'#503f31','bark',9,6)
    nav.disk(x,z,.465)
    for(let i=0;i<12;i++){
      const l=1.542+r.unit()*1.867
      const a=-2.874+i*.692
      const from=i<4?p2:p3
      const middle:Point=[from[0]+.52*l*cos(a),from[1]+r.range(.392,1.397),from[2]+.59*l*sin(a)]
      const end:Point=[from[0]+l*cos(a),middle[1]+r.range(-.94,.786),from[2]+l*sin(a)]
      b.stick(from,middle,.087,.059,'#554338','bark',6,false)
      b.stick(middle,end,.065,.024,'#543f33','bark',5,false)
      for(let j=0;j<4;j++){
        const q=a+j*2.427
        const tip:Point=[end[0]+.733*cos(q),end[1]+r.range(-.336,.814),end[2]+.723*sin(q)]
        b.stick(end,tip,.026,.005,'#644635','bark',4,false)
        grove.shrub(tip[0],tip[2],r.range(.719,1.437),r.pick(tone),undefined,tip[1]-.214)
      }
    }
  }
}
