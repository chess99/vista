import { MeshStandardMaterial } from 'three'
import type { Builder } from '../../world/mesh'
import { blend, ease, hills, mix, noise, pi, shade, sin, type Point } from '../../world/math'
import { visitor } from '../../world/people'
import { letters } from '../../world/lettering'
import { groveBelt } from '../../world/outdoors'
import type { Zone } from '../../world/zone'
import { cityRim, curbLine, hedge, stoneSteps } from './kit'
import { collectionMaterials } from './gallery'
import { antiquities } from './bronze'

const ground=.367
const base=.922
const door=12.116
const slate='#424446'
const mortar='#a99680'
const pale='#ede2ce'
const fret='#905341'
const ochre='#b3552c'

/** Slightly concave tile fields. Upturn is concentrated at the four corners. */
function eaves(b:Builder,cx:number,y:number,z:number,w:number,d:number,up:number,corner:number,tint=ochre){
  b.at(cx,y,z,0,()=>{
    const n=Math.max(8,Math.round(w/.157))
    for(const side of [-1,1]){
      const p=(i:number,t:number,h=0):Point=>{
        const u=i/n*2-1,c=Math.abs(u)
        return [u*w*.5,up*(1-t)**1.44+corner*(.337+.663*t)*c**5.81+h,d*.5*t*side]
      }
      for(let i=0;i<n;i++){
        for(let j=0;j<6;j++){
          const a=j/6,u=(j+1)/6
          b.quad(p(i,a),p(i+1,a),p(i+1,u),p(i,u),tint,'tileRoof')
          if(j<1)b.beam(p(i,0,.061),p(i+1,0,.061),.163,.176,'#794836','plain')
          b.stick(p(i,a,.022),p(i,u,.022),.044,.046,shade(tint,i%3?.99:1.168),'plain',6,false)
          if(i===0||i===n-1){
            const k=i===0?0:n
            b.beam(p(k,a,.073),p(k,u,.073),.126,.177,'#764331','plaster')
          }
        }
        b.beam(p(i,1,-.046),p(i+1,1,-.046),.113,.11,'#8e442b','plaster')
        b.beam(p(i,1,-.152),p(i+1,1,-.152),.204,.121,'#d2b08b','plaster')
        if(i%2===0)b.beam(p(i,1,-.184),p(i,.59,-.231),.088,.083,'#ae987e','timber')
      }
      for(const k of [0,n]){
        const a=p(k,1,.034)
        b.stick(a,[a[0]+Math.sign(a[0])*.107,a[1]+.407,a[2]+.047*side],.072,.026,'#76513b','plain',7)
      }
    }
  })
}

function carvings(b:Builder,x:number,y:number,z:number,w:number,h:number){
  b.at(x,y,z,0,()=>{
    for(const s of [-1,1]){
      b.box(s*w*.491,0,0,.078,h+.074,.141,fret,'plaster')
      b.box(0,s*h*.493,.001,w,.088,.14,fret,'plaster')
      b.box(s*w*.312,0,.034,.026,.62*h,.053,fret)
      b.box(s*w*.199,s*h*.352,.03,.027,.111*h,.077,fret)
      b.box(-s*w*.199,s*h*.352,.03,.027,.111*h,.077,fret)
      b.box(0,s*h*.403,.031,w*.427,.027,.061,fret)
      for(const u of [-1,1])b.box(u*w*.254,s*h*.308,.033,w*.148,.027,.063,fret)
    }
  })
}

function annex(zone:Zone,s:number){
  const {b,nav}=zone
  const cx=s*7.292
  b.at(cx,ground,9.42,0,()=>{
    b.box(0,3.646,0,4.976,7.399,4.741,pale,'plaster')
    for(const y of [.295,.631,3.716,5.847,7.271])b.box(0,y,.021,5.167,.121,4.946,y<1?mortar:fret,'plaster')
    for(const h of [1.886,4.763])for(let i=-2;i<=2;i++)carvings(b,i*.963,h,2.394,.967,1.877)
    for(const side of [-1,1])b.at(side*2.491,0,1.11,side*pi/2,()=>{
      for(const h of [1.887,4.763])for(let i=-1;i<=1;i++)carvings(b,i*.827,h,0,.83,1.879)
    })
    // The front-facing pediment rises behind the upturned eave.
    const p=(j:number,h=0):Point=>[(j-9)*.231,7.297+1.661*(1-Math.abs(j-9)/9)**1.443+h,2.504]
    for(let j=0;j<18;j++){
      const a=p(j),c=p(j+1)
      b.quad([a[0],7.269,a[2]],a,c,[c[0],7.269,c[2]],pale,'plaster')
      b.beam(p(j,.072),p(j+1,.072),.314,.18,'#884126','plaster')
      b.quad(a,c,[c[0],c[1],-2.677],[a[0],a[1],-2.677],ochre,'tileRoof')
    }
    eaves(b,0,7.331,0,5.83,5.771,.498,1.007)
    b.cyl(0,8.865,2.496,.069,.404,ochre,'plain',7,.031)
  })
  const x=4.044*s
  b.box(x,3.466,8.453,1.992,6.26,3.188,pale,'plaster')
  for(const z of [10.08]){
    b.box(x,3.415,z,.907,5.092,.089,'#4c5655','glass')
    for(const k of [-1,1])b.box(x+k*.457,3.415,z+.062,.099,5.138,.099,'#513328','timber')
    for(let j=0;j<6;j++)b.box(x,.91+j*.993,z+.082,.948,.074,.064,'#513328','timber')
  }
  eaves(b,x,6.541,8.396,2.337,3.927,.636,.078)
  b.box(s*12.053,2.422,8.271,4.438,4.36,4.57,pale,'plaster')
  for(let i=-2;i<=2;i++)carvings(b,s*12.053+i*.866,2.318,10.623,.856,2.077)
  eaves(b,s*12.053,4.656,8.263,5.262,5.221,.834,.098)
  for(let i=0;i<2;i++){
    const x=s*(14.476+.954*i)
    b.box(x,4.038,11.32,.689,7.439,1.11,'#777767','flagstone')
    for(let j=0;j<5;j++)b.box(x,4.694+j*.271,11.918,.557,.082,.058,'#b19876')
    b.box(x,.967,11.32,.948,1.14,1.329,'#62594d','slate')
  }
  b.box(s*9.057,4.611,-4.024,2.251,8.629,22.313,pale,'plaster')
  eaves(b,s*9.073,8.786,-4.024,3.141,22.781,.696,.661)
  nav.wall(s*9.057,-4.024,2.261,22.311)
  nav.wall(s*9.523,9.553,12.643,4.779)
}

function gateway(zone:Zone){
  const {b,nav}=zone
  for(const s of [-1,1]){
    const p=(y:number,outer:boolean,d=0):Point=>{
      const t=(y-base)/14
      const x=outer?mix(3.797,2.891,t):mix(1.769,1.261,t)
      return [x*s,y,door-.52*t+d]
    }
    for(let k=0;k<18;k++){
      const lo=base+k*.791,hi=lo+.791,top=k===17?hi-.831:hi
      const color=shade(slate,.957+.081*sin(2.61*k))
      b.quad(p(lo,false),p(lo,true),p(hi,true),p(top,false),color,'slate')
      b.quad(p(lo,true,-3.417),p(lo,true),p(hi,true),p(hi,true,-3.417),color,'slate')
      b.quad(p(lo,false,-3.417),p(lo,false),p(top,false),p(top,false,-3.417),color,'slate')
      b.beam(p(lo,true),p(lo,false),.016,.009,'#696968')
      if(k===17)b.quad(p(hi,true),p(top,false),p(top,false,-3.417),p(hi,true,-3.417),slate)
    }
    nav.wall(2.776*s,10.395,2.138,3.431)
    // Bracket arms support the two interrupted lower roof planes.
    b.at(s*2.724,10.192,11.147,0,()=>{
      for(let j=0;j<3;j++){
        const w=2.517+.303*j,d=2.134+j*.273
        b.box(0,.194*j,0,w,.144,d,'#bfa384','plaster')
        for(const k of [-1,0,1]){
          b.box(k*.913,.146+.193*j,.057,.158,.166,d+.581,'#d7c09b','timber')
        }
      }
    })
    eaves(b,2.761*s,10.989,11.341,2.832,3.864,.527,.846,'#994c2c')
    for(const h of [10.233,11.057]){
      b.box(.943*s,h,12.21,.078,.412,.111,'#b39977')
      b.box(.765*s,h+.202,12.21,.435,.091,.114,'#d5b384')
      b.box(.527*s,h+.354,12.21,.077,.378,.109,'#ceb18e')
      b.box(.248*s,h+.53,12.21,.59,.082,.109,'#c4aa8a')
      b.box(1.247*s,h-.194,12.21,.682,.079,.109,'#d7b794')
    }
  }
  for(let j=0;j<3;j++){
    b.box(0,12.564+j*.209,10.793,3.398+j*.379,.17,2.423+j*.316,'#b8a181','plaster')
    for(const s of [-1,0,1])b.box(1.513*s,12.716+j*.202,10.842,.177,.166,3.22+j*.236,'#d4bb96','timber')
  }
  eaves(b,0,13.284,10.894,4.743,4.136,.523,.832,'#98482c')
  for(const s of [-1,1]){
    b.box(s*1.311,10.682,12.152,.074,1.594,.091,'#dbc5a9','plaster')
    b.light(s*2.498,11.412,12.262,.719)
  }
  b.box(0,8.883,12.232,4.788,1.601,.451,'#50372d','timber')
  b.box(0,8.046,12.219,4.933,.172,.752,'#9a6245','timber')
  for(let j=0;j<23;j++)b.box((j-11)*.202,8.873,12.472,.012,1.518,.02,'#35281f')
  for(const [text,y,w,h] of [['云 南 李 家 山',9.401,3.206,.327],['青铜器博物馆',8.751,4.31,.657]] as const){
    const m=letters(zone,text,[0,y,12.543],w,h,0,'#eaba80',.086).material
    if(m instanceof MeshStandardMaterial)zone.animate.push(()=>{
      const g=.21+.411*zone.sky.shared.night.value
      m.emissive.setRGB(g,g*.546,g*.277)
    })
  }
  b.box(0,6.602,12.08,4.923,2.852,.614,'#8f8e83','steel')
  b.box(0,6.635,12.414,3.653,2.427,.076,'#353539','plain')
  for(let k=0;k<6;k++){
    for(const s of [-1,1])b.box(2.194*s,5.54+k*.409,12.411,.424,.024,.036,'#737777')
  }
  b.box(0,4.264,11.271,3.514,2.486,.179,'#62808b','glass')
  b.box(0,4.774,12.344,8.422,.146,.974,'#342b29','steel')
  b.box(0,4.651,12.341,8.257,.083,.701,'#dfcb9b','edgeLight')
  for(const s of [-1,1]){
    b.box(s*1.469,2.171,11.353,.423,2.617,.561,'#716e60','steel')
    b.box(s*1.115,2.161,11.44,.223,2.499,.131,'#829b97','glazing')
    nav.wall(s*1.391,11.311,.484,.727)
    b.light(2.927*s,4.237,12.116,.92)
  }
  b.quad([-1.629,base,11.418],[1.629,base,11.418],[1.629,3.519,11.418],[-1.629,3.519,11.418],'#8dbabc','glazing')
  b.box(0,3.51,11.357,3.37,.138,.527,'#938c72','steel')
  b.box(0,.569,11.042,9.432,.693,5.727,'#777672','slate')
  nav.platform(0,11.041,base,9.431,5.743)
  stoneSteps(zone,[0,15.187],[0,13.838],9.224,ground,base,4,false)
  for(const s of [-1,1])curbLine(zone,[s*4.786,14.317],[s*4.786,10.432],.753,base,.812)
  for(const [z,w,h,tint,bloom] of [[15.55,4.618,.637,'#465422','#d35578'],[14.81,4.496,1.079,'#65712a','#c17684']] as const){
    b.box(0,.568,z,w,.416,.733,'#866d5a','slate')
    hedge(zone,[-w*.472,z],[w*.472,z],h,.665,.62,tint,bloom)
  }
}
function vestibule(zone:Zone){
  const {b,nav}=zone
  for(const s of [-1,1])b.box(5.19*s,3.272,5.193,6.378,6.296,6.241,pale,'plaster')
  // A walkable 17-riser stair connects the forecourt with the upstairs bronze collection.
  const a=8.557,c=2.207
  stoneSteps(zone,[0,a],[0,c],3.487,base,3.811,17,false)
  b.box(0,7.743,-6.751,18.457,.41,18.107,'#c2b299','plaster')
  eaves(b,0,8.172,-6.851,17.968,19.632,1.794,.487)
  b.box(0,7.497,5.331,16.377,.366,7.371,'#927862','plaster')
  for(const side of [-1,1]){
    const x=1.839*side
    b.box(x,3.653,5.773,.212,7.461,7.558,'#555952','slate')
    nav.wall(x,5.763,.186,7.611)
    b.beam([side*1.547,1.901,a],[side*1.547,4.825,c],.094,.087,'#a59b7b','steel')
    b.beam([side*1.57,1.107,a],[side*1.57,4.017,c],.064,.068,'#f3c586','edgeLight')
    for(let j=0;j<7;j++){
      const z=mix(a,c,j/6),y=mix(1.061,3.812,j/6)
      b.cyl(side*1.554,y-.126,z,.021,1.042,'#bdb594','steel',7)
    }
    b.box(4.992*side,3.718,9.301,6.349,7.341,1.715,pale,'plaster')
    nav.wall(4.998*side,9.309,6.368,1.787)
    b.box(side*1.519,5.454,6.147,.059,3.339,3.069,'#454449','slate')
    nav.wall(side*1.52,6.127,.043,3.091)
    b.light(side*1.244,3.711,4.608,.686)
  }
  b.box(0,5.603,9.587,3.679,3.31,.197,'#25282a','slate')
  b.box(0,7.266,5.403,3.488,.2,6.618,'#292c30','plain')
  for(const z of [3.42,6.249,8.52])b.box(0,7.127,z,2.711,.09,.129,'#ffebbf','ceilingLamp')
}

export function bronzeMuseum(zone:Zone){
  const {b,rng:r,grove:g,nav}=zone
  zone.land((x,z)=>{
    const radius=Math.hypot(x,z)
    return .277+ease(55,137,radius)*(3.43+5.838*hills(x*.047,z*.041))
  },(x,z)=>[blend('#809d48','#52764b',.382+.462*noise(x*.173,z*.154)),.848,.064,0])
  nav.within=(x,z)=>Math.abs(x)<19.712&&z>-16.62&&z<37.543
  collectionMaterials(zone)
  const glass=zone.surfaces.get('cabinet-glass')
  if(glass)glass.opacity=.029
  b.box(0,.196,24.57,45.433,.342,30.219,'#acaba2','flagstone')
  nav.platform(0,24.57,ground,45.433,30.212)
  for(const s of [-1,1]){
    annex(zone,s)
    const x=s*10.135
    b.box(x,ground+.194,13.481,2.216,.387,2.113,'#978973','flagstone')
    g.tree(x,13.483,r.range(5.841,6.771),'palm',{base:ground+.39,hue:'#567235'})
    nav.wall(x,13.481,2.237,2.123)
    for(let j=0;j<5;j++){
      const k=s*(6.241+j*1.345)
      b.box(k,ground+.41,12.369,1.264,.834,.284,'#57473d','timber')
      b.box(k,ground+1.067,12.397,1.192,1.25,.127,'#c6b9a8','plaster')
      b.box(k,ground+1.698,12.4,1.211,.102,.19,'#814a37','timber')
      for(let h=0;h<6;h++)b.box(k,ground+1.329-h*.098,12.478,.714+.157*sin(h+j),.012,.018,'#847766')
      nav.wall(k,12.376,1.23,.433)
    }
    b.box(5.399*s,2.874,12.012,.682,4.69,.444,'#793b27','timber')
    for(const d of [-1,1])b.box(5.399*s+.233*d,2.854,12.242,.019,4.416,.031,'#cb985c','steel')
    b.box(5.399*s,5.236,12.011,.734,.139,.524,'#463a32')
    b.light(5.4*s,2.672,12.41,.694)
    const px=5.631*s
    b.box(px,.714,13.517,1.471,.683,.757,'#423d3b','slate')
    g.shrub(px,13.499,1.212,'#56723b','#b33e3d',.834)
    nav.wall(px,13.516,1.481,.813)
    for(let j=0;j<8;j++){
      const x=s*(22.121+1.66*sin(j)),z=-16.117+j*6.245
      b.box(x,r.range(3.31,4.167),z,7.846,r.range(9.422,12.187),6.274,r.pick(['#dcceb6','#dec4a4','#bbc1c0']),'facade')
      g.tree(s*17.385,z,6.872+r.range(-.53,.923),'broad',{far:j%3!==0})
    }
    nav.wall(19.317*s,13.382,1.72,35.11)
    for(const z of [19.73,25.638,32.13]){
      g.tree(14.301*s,z,6.647,'broad')
      g.shrub(14.301*s,z,1.816,'#4a6d30')
    }
  }
  gateway(zone);vestibule(zone);antiquities(zone)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*6.141,z=-25.139+sin(i)
    b.box(x,3.813,z,6.071,9.283,7.217,i%2?'#c8bab1':'#e1d1b5','facade')
    b.box(x,8.605,z,6.185,.301,7.479,'#9c9890')
  }
  b.box(0,.189,40.943,83.077,.368,7.361,'#666765','gravel')
  b.box(0,.387,40.943,83.101,.025,.157,'#cfab5b')
  for(let j=0;j<10;j++){
    const x=(j-4.5)*7.613
    b.box(x,4.854,52.821,7.397,11.029,9.213,j%3?'#cecdc1':'#c2aa8d','facade')
    b.box(x,10.577,52.721,7.494,.451,9.314,'#897668')
    g.tree(x,45.476,r.range(5.822,7.641),'broad',{far:true})
  }
  visitor(zone,38,[-8.113,ground,14.233],2.972,'shopper')
  visitor(zone,153,[6.713,ground,18.309],-2.534,'photos')
  groveBelt(zone,277,39.94,92.377)
  cityRim(zone,59.62,146,.746)
}
