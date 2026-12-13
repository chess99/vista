import { Random, blend, cos, ease, hills, mix, noise, pi, polar, sin, tau, type Point, type XZ } from '../../world/math'
import { movingCar, parkedCar } from '../../world/vehicles'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { groveBelt } from '../../world/outdoors'
import { alignment, crazyPaving, boulder, uplandSurfaces } from './stone'
import { bough, fern, forestTree, leafFall, leafLitter, sprig } from './wood'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'

export const woods:Destination={
  id:'ailao',name:'哀牢山',district:'新平县',area:'金山原始森林',theme:'山野',
  mist:2.392,canopy:.819,coord:[101.4989,23.9462],bearing:282,elevation:2370,
  summary:'在新平与镇沅交界的哀牢山上，湿润的空气养出一片常绿阔叶林。沿着金山的游径走，脚下是浅色石片，抬头能看到附在树干上的蕨叶。',
  taste:['山茅野菜','山里的时令野菜常用清炒和凉拌的做法，入口微苦，回味清甜。'],
  spots:[
    {title:'树门',pos:[-1.852,53.483],look:[-.174,2.814,43.32],portraitPos:[-.825,55.936],portrait:[0,3.058,43.731],note:'两侧粗大的树根托起金色的「金山原始森林」六个字。往里走，石路从树荫下拐入山坡。'},
    {title:'林间石径',pos:[.013,29.27],look:[.33,3.29,21.17],portrait:[.04,3.763,21.19],note:'小径绕着树根转弯，路面用大小不一的浅色石片拼成。朝树冠的缝隙望去，能看见穿过林雾的光。'},
    {title:'苔藓林',pos:[1.661,13.726],look:[6.781,3.483,11.17],portrait:[6.726,3.444,11.516],note:'蓝字标石后面，苔藓从岩石表面一直铺到老树脚下。顺着石阶般的山坡往上看，老树桩边还坐着一尊小石像。'},
    {title:'古树之下',pos:[-1.934,1.423],look:[-4.938,4.167,-4.139],note:'枯木中空，外层的木质依旧支撑着树干。走近能看到根部的褶皱和沿树皮缝隙长出的绿叶。'},
    {title:'树冠之间',pos:[3.338,-19.74],look:[3.264,18.882,-16.381],note:'在林冠下抬头看，树枝向外散开，相邻树冠间留有细细的亮缝。扶栏在这里沿山脊折返。'}
  ]
}

const axis=alignment([[0,57],[0,43.31],[.171,36.62],[0,29],[-.57,24.673],[-.172,21.862],[1.719,18.452],[3.563,14.13],[3.525,11.43],[2.387,7.46],[-1.28,3.71],[-2.219,1.69],[-2.617,-4.26],[-1.2,-10.17],[2.69,-16.741],[3.611,-22.74],[.641,-27],[.383,-32],[4.03,-40],[5.49,-48]])
const grade=(z:number)=>.531+.049*(42-Math.min(z,42))+1.218*ease(-4,-21,z)+.115*sin(z*.34)
const gap=(x:number,z:number)=>Math.abs(axis(z)-x)
const rise=(x:number,z:number)=>{
  const u=x-axis(z),s=gap(x,z),q=hills(.113*x,.117*z)
  const ridge=2.52*Math.exp(-((z-11.994)**2/24.32+(u-6.53)**2/13.81))
  const ravine=6.749*ease(-8,-22,z)*ease(1.16,9.84,-u)
  const hillside=.237*u+.83*sin(.26*z+.07*x)+1.921*q
  const hill=ease(1.25,6.491,s)*hillside+ridge*ease(1.132,4.171,s)
  const area=ease(43.457,34.155,z)
  return grade(z)+area*(hill-ravine)+ease(11,32,s)*(1.651*q+.19*s)
}

function gateway(zone:Zone){
  const {b,nav,rng:r}=zone
  const y=grade(43.3)+.083,z=43.3
  b.at(0,y,z,0,()=>{
    for(const s of [-1,1]){
      const x=3.647*s
      b.light(x*.879,1.071,1.637,.979)
      b.light(x*.773,3.362,.714,.842)
      b.cyl(x*.796,.048,1.171,.103,.107,'#625349','steel',8)
      b.cyl(x*.796,.139,1.171,.096,.026,'#edc595','edgeLight',8)
      bough(b,[[x,-.296,.017,1.019],[x,.731,.159,.714],[x-.284*s,1.993,.041,.626],[x-.384*s,2.983,-.081,.743],[s*2.664,3.805,.083,.549],[s*1.448,4.028,.023,.408],[.013*s,4.227,.068,.39]],'#5c4841','bark',19,.182,s)
      for(let j=0;j<7;j++){
        const a=(j/7)*tau
        const endX=x+cos(a)*(1.301+.421*r.unit())
        const endZ=sin(a)*(1.234+.398*r.unit())
        bough(b,[[x,2.09,.272,.225],[x+.355*cos(a),1.036,.598*sin(a),.234],[x+.71*cos(a),.417,.847*sin(a),.314],[endX,.083,endZ,.129],[endX+.28*cos(a),-.066,endZ+.19*sin(a),.06]],'#5c4941','bark',8,.237,j)
      }
      for(let j=0;j<4;j++){
        const q=sin(j*1.412+1)
        bough(b,[[x,1.361,0,.219],[x+.623*s,2.177,.227*q,.292],[x+1.11*s,3.256,.435*q,.186],[x+.91*s,3.794,.84*q,.105],[x+(.272+.398*q)*s,4.188,.874*q,.073],[x+(.102+.423*q)*s,4.399+.251*q,.886*q,.023]],'#51403a','bark',9,.174,j)
        bough(b,[[x,3.183,.077,.21],[x-.279*s,3.896,.326*q,.131],[x+.616*s,4.169,.741*q,.089],[x+1.201*s,4.278+.426*q,.939*q,.025]],'#473830','bark',7,.109,j)
      }
      for(let j=0;j<19;j++){
        const a=r.angle()
        b.oval(x+.59*cos(a),r.range(.053,3.316),.573*sin(a),.16,.28,.156,'#5f4b42','bark',7,5,.197,.291*sin(j))
      }
      const p=b.point(x,0,0)
      nav.disk(p.x,p.z,1.23)
    }
    const beam=(i:number,h:number):Point=>[i*.387,4.627-.0138*i*i+h,.626-.004*i*i]
    for(let i=-6;i<6;i++){
      b.quad(beam(i,-.343),beam(i+1,-.343),beam(i+1,.342),beam(i,.342),'#4b332b','timber')
      for(const s of [-1,1])b.beam(beam(i,s*.353),beam(i+1,s*.353),.173,.082,'#6f5747','bark')
    }
    for(const [j,c] of Array.from('金山原始森林').entries()){
      const k=j*1.936-4.848
      const [x,y,z]=beam(k,.016)
      sign(zone,c,x,y,z+.047,.614,.663,{ink:'#ffcc62',face:'brush',transparent:true})
    }
    for(const s of [-1,1]){
      b.at(s*7.606,0,-.641,0,()=>{
        b.box(0,1.224,-.78,5.471,2.629,2.831,'#8e7f69','timber')
        for(let j=0;j<12;j++)b.box(2.532-j*.457,1.29,.671,.417,2.568,.08,j%2?'#88765f':'#786652','timber')
        b.box(0,1.449,.713,2.644,1.177,.126,'#524838','timber')
        b.box(0,1.48,.793,2.464,1.103,.078,'#617976','glass')
        for(let j=-2;j<=2;j++)b.box(j*.491,1.471,.868,.05,1.124,.066,'#49392c')
        b.box(0,.898,.836,2.89,.103,.501,'#735e4f','timber')
        b.box(0,1.422,-2.241,2.514,1.076,.115,'#697879','glass')
        for(let i=-3;i<=3;i++)b.box(i*.361,1.412,-2.319,.051,1.182,.091,'#4b4332','timber')
        b.box(0,.873,-2.334,2.721,.134,.135,'#625335','timber')
        b.box(s*1.89,1.06,-2.241,.92,2.16,.14,'#655136','timber')
        b.light(s*1.6,2.169,.953,.824)
        b.light(0,1.169,-2.438,.932)
        for(const k of [-1,1])b.quad([-2.971,2.609,-.784+k*1.968],[2.971,2.609,-.784+k*1.968],[2.971,3.268,-.784],[-2.971,3.268,-.784],'#65594a','tileRoof')
        sign(zone,s===1?'游客服务':'金山原始森林',0,2.327,.758,2.19,.412,{ground:'#683125',ink:'#f8d483',face:'brush'})
      })
      nav.wall(s*7.606,z-1.261,5.59,3.26)
    }
  })
  b.at(-6.79,y,44.148,.116,()=>{
    b.box(0,.84,0,1.881,1.65,.114,'#463c32','timber')
    b.box(0,.891,.061,1.789,1.474,.025,'#c6b181','timber')
    sign(zone,'金山原始森林',0,1.464,.089,1.413,.194,{ground:'#793229',ink:'#f6dda4'})
    for(let j=0;j<3;j++){
      b.box((j-1)*.559,.881,.094,.491,.804,.022,j===1?'#e0d7b3':'#943826')
      for(let k=0;k<9;k++)b.box((j-1)*.559,1.194-.074*k,.112,.426-.056*sin(k*2.139+j),.013,.014,j===1?'#6c5946':'#cfab87')
    }
  })
  nav.wall(-6.79,44.148,1.898,.151,.116)
  for(const s of [-1,1]){
    const u=3.741*s
    for(let j=0;j<5;j++){
      const a=j*.883+s
      const radius=.566+.338*sin(j*.97)
      const cx=u+.267*cos(a),cz=z+.41*sin(a)
      const yy=y+2.423+.633*sin(j*3.71+s*1.668)
      bough(b,[[cx,yy-.346,cz,.282],[cx+.299*s,yy+.407,cz+.178,.204],[cx+.364*s+radius*sin(j),yy+.969,cz+.201,.107],[cx+(.441+1.289*sin(2.12*j+s))*s,yy+1.263+.636*cos(j*1.238+s),cz+.429*cos(j),.078],[cx+(.597+1.453*sin(2.12*j+s))*s,yy+1.321+.711*cos(j*1.238+s),cz+.559*cos(j),.016]],'#514438','bark',8,.177,j*.49)
      if(j<=2)fern(zone,cx+.277*s,yy+.199,cz+.481,.477)
    }
    for(let j=0;j<7;j++){
      const v=.5*sin(j*3.37)+.16
      bough(b,[[u-.296*s,y+3.173,z+.479,.158],[u+s*v,y+2.409,z+.542,.104],[u+.177*s,y+1.271,z+.684,.14],[u+.247*s+v,y+.53,z+.806,.11],[u+.44*s+v,y+.165,z+1.154,.081],[u+.63*s+v,y+.038,z+1.567,.03]],'#544439','bark',7,.153,j*1.511)
    }
  }
  b.box(0,y-.086,49.243,25.161,.177,17.697,'#a6a191','flagstone')
  nav.platform(0,49.243,y+.008,25.161,17.697)
  for(let i=-2;i<=2;i++){
    const p=39.921-i*.327
    b.box(-3.469,y+.071+(i+2)*.104,p,3.214,.134,1.14,'#bdb4a0','rock')
    nav.platform(-3.469,p,y+.157+(i+2)*.104,3.26,.369)
  }
  const x=1.69
  b.box(x,y+.323,37.89,3.393,.527,2.719,'#746552','slate')
  nav.wall(x,37.89,3.482,2.838)
  zone.grove.tree(x,37.89,5.333,'broad',{base:y+.576,hue:'#649048'})
  for(let j=-3;j<=3;j++)zone.grove.shrub(x+j*.406,39.168,.681,'#537333',j%3?'#f0ead5':'#ba6357',y+.54)
  visitor(zone,98,[-2.67,y,45.96],-.943,'photos')
  visitor(zone,692,[-4.641,y,46.486],1.771,'chat')
}

function forestStone(zone:Zone){
  const x=5.348,z=11.967,y=zone.h(x,z)
  const {b,nav}=zone
  b.at(x,y,z,-1.391,()=>{
    const corners=[[-.572,-.238],[.539,-.226],[.546,.378],[.468,1.309],[.212,1.492],[-.196,1.476],[-.462,1.287],[-.53,.532]]
    const p=(k:number,a:number):Point=>[corners[k%8][0]*(1-a*.213),corners[k%8][1],.117-a*.401]
    for(let j=0;j<8;j++){
      b.tri(p(j,0),p(j+1,0),[0,.831,.115],'#9b9683','rock')
      b.tri(p(j+1,1),p(j,1),[0,.731,-.28],'#807966','rock')
      b.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),'#888571','rock')
    }
    sign(zone,'苔藓林',0,.878,.124,.335,1.186,{ink:'#326d87',transparent:true,vertical:true,face:'brush',weight:400})
    sign(zone,'Moss forest',.016,.169,.122,.628,.135,{ink:'#414036',transparent:true,weight:500})
    b.line([[-.536,.291,.123],[-.13,.332,.123],[.019,.287,.125],[.521,.344,.124]],.009,'#413e35','plain',4)
  })
  nav.wall(x,z,1.078,.462,-1.391)
  // The small weathered stone figure sits just to the right of a cut trunk, high on the slope.
  const xx=7.653,zz=12.016,yy=zone.h(xx,zz)+.419
  boulder(b,xx,yy-.346,zz,.782,.501,.946,'#726c58','greenStone',.091,551)
  b.at(xx,yy+.068,zz,-1.423,()=>{
    const stone='#b8b5a0',shade='#766f60'
    b.oval(0,.502,-.05,.197,.368,.171,stone,'rock',13,9,.072,.044)
    b.oval(.021,.805,.036,.163,.171,.142,stone,'rock',13,8,.063,.122)
    b.oval(.017,.844,-.027,.187,.196,.151,shade,'greenStone',14,9,.128)
    b.oval(.018,.812,.171,.018,.034,.025,stone,'rock',8,5)
    for(const s of [-1,1]){
      b.oval(s*.061,.837,.162,.028,.016,.017,shade,'rock',7,4,.132)
      b.stick([s*.083,.25,-.013],[s*.136,.404,.131],.091,.08,stone,'rock',10)
      b.stick([s*.136,.404,.131],[s*.172,.126,.268],.075,.049,stone,'rock',10)
      b.oval(s*.17,.088,.311,.073,.059,.131,stone,'rock',8,6,.131)
      b.stick([s*.163,.603,.039],[s*.217,.369,.131],.059,.047,stone,'rock',10)
      b.stick([s*.217,.369,.131],[s*.101,.274,.217],.054,.042,stone,'rock',8)
    }
  })
  nav.disk(xx,zz,.742)
  forestTree(zone,7.276,10.835,1.747,{stub:true,radius:.607,slope:.067,rich:true})
  const bed=new Random(8223552)
  for(let j=0;j<73;j++){
    const u=5.743+bed.range(0,4.487),v=bed.range(7.493,15.14)
    if(Math.hypot(u-xx,v-zz)<.926)continue
    const h=.242+.413*(.5+.5*sin(u*21+v*7))
    boulder(b,u,zone.h(u,v)-.129,v,h*1.32,h*1.129,h*1.17,'#776c48','greenStone',.071,j*.64)
    if(j%3===2)fern(zone,u,zone.h(u,v)+h*.611,v,h*1.39)
    for(let i=0;i<5;i++){
      const px=u+.51*h*sin(i*2.4),pz=v+.52*h*cos(i*2.4)
      zone.grove.tuft(px,pz,h*.357,'#a9b847','blade',zone.h(u,v)+h*.923-.117)
    }
  }
}

function oldGrowth(zone:Zone){
  const {b,nav}=zone
  const x=-5.113,z=-4.844,y=zone.h(x,z)
  const timber='#604132'
  for(const s of [-1,1]){
    bough(b,[[x+s*.659,y-.652,z,.439],[x+s*.618,y+.588,z-.043,.346],[x+s*.533,y+1.798,z-.092,.236],[x+s*.369,y+3.012,z-.072,.197],[x+s*.251,y+3.641,z-.21,.259],[x+.135,y+4.821,z-.336,.309],[x+.364,y+5.768,z-.386,.12]],timber,'oak',13,.141,s)
    for(let j=0;j<4;j++){
      const dx=s*(.87+j*.271),dz=cos(j*1.927)
      bough(b,[[x+s*.664,y+1.397,z,.284],[x+s*.763,y+.574,z+.199*dz,.267],[x+dx*.813,zone.h(x+dx*.813,z+dz)+.27,z+dz,.187],[x+dx*1.051,zone.h(x+dx*1.051,z+1.631*dz)-.111,z+1.631*dz,.082]],timber,'oak',7,.126,j)
    }
  }
  b.oval(x,y+1.932,z-.462,.687,2.557,.382,'#422e21','bark',17,14,.13)
  b.oval(x,y+1.491,z-.208,.461,1.818,.131,'#2c241c','bark',11,9,.071)
  nav.disk(x,z,1.126)
  bough(b,[[x+.073,y+4.119,z-.386,.316],[x-.462,y+5.327,z+.066,.233],[x-.527,y+6.284,z+.132,.092],[x-.49,y+7.029,z+.243,.014]],timber,'oak',11,.152,3)
  fern(zone,x-.618,y+.09,z+.737,.91)
}

function arcingBranch(zone:Zone){
  const {b}=zone,u=-2.21,z=24.036,y=zone.h(u,z)
  const dark='#51422e'
  bough(b,[[u-.462,y-.541,z,1.019],[u-.427,y+.594,z,.761],[u-.467,y+1.374,z,.607],[u-.031,y+2.287,z,.52],[u+.589,y+2.783,z-.081,.477],[u+1.673,y+3.461,z-.126,.427],[u+2.736,y+3.974,z-.32,.351],[u+4.37,y+4.892,z-.429,.316],[u+5.947,y+6.251,z+.43,.193],[u+6.273,y+7.896,z+.915,.107]],dark,'mossyOak',18,.144,7.451)
  bough(b,[[u+2.94,y+4.099,z-.318,.232],[u+2.893,y+5.647,z+.229,.179],[u+2.082,y+6.842,z+.521,.127],[u+2.47,y+8.623,z+1.293,.053]],dark,'mossyOak',8,.127,2)
  zone.nav.disk(u-.414,z,1.217)
  for(let j=0;j<14;j++){
    const s=j/13,x=u+.612+4.413*s,v=z-.307*s
    const h=y+3.333+2.454*s
    if(j%3===1)fern(zone,x,h-.032,v,.547)
    sprig(zone,x,h,v,.736+j*1.236,.58,'#729732',.557)
    if(j%3===0){
      const pt:Point[]=[]
      for(let k=0;k<8;k++)pt.push([x+.063*sin(k*.914),h-.439-k*.183,v+.204*cos(.651*k)])
      b.line(pt,.013,'#6d7335','bark',4)
    }
  }
}

function walkRail(zone:Zone){
  const {b,nav}=zone
  for(const s of [-1,1]){
    let last:Point|undefined
    for(let j=0;j<15;j++){
      const z=-13.38-j*1.227,x=axis(z)+s*1.075,y=zone.h(x,z)
      const p:Point=[x,y,z]
      const col=j%2?'#867555':'#a1906c'
      bough(b,[[x,y-.14,z,.104],[x-.041*s,y+.542,z,.074],[x+.012,y+1.136,z,.091]],col,'bark',8,.071,j)
      b.cyl(x+.012,y+1.134,z,.092,.016,'#585d49','plain',8)
      if(last){
        const [a,h,v]=last
        nav.rail([a,v],[x,z],.135)
        for(const dy of [.257,.891]){
          bough(b,[[a,h+dy,v,.068],[mix(a,x,.5),mix(h,y,.5)+dy+.076*sin(j*4+dy*3),mix(v,z,.5),.057],[x,y+dy,z,.066]],col,'bark',7,.085,j)
        }
        for(let i=1;i<4;i++){
          const t=i*.249
          b.stick([mix(a,x,t),mix(h,y,t)+.257,mix(v,z,t)],[mix(a,x,t+.064),mix(h,y,t)+.878,mix(v,z,t+.096)],.045,.053,col,'bark',7)
        }
      }
      last=p
    }
  }
}
export function ailao(zone:Zone){
  const {b,nav,grove}=zone
  const r=new Random(17435)
  uplandSurfaces(zone)
  zone.canopyAt=(_x,y,z)=>.819*(1-.842*ease(31,49,z))*(1-.84*ease(21,44,y))
  zone.land(rise,(x,z,y,s)=>{
    const f=noise(x*.289,z*.271)
    const moss=ease(.917,2.749,gap(x,z)+.376*f)
    const color=blend('#776047','#4a5730',moss*(.661+.251*f)+.107*noise(z*.21,y))
    return [color,.463*moss,.89-.273*moss,.392*s]
  })
  nav.within=(x,z)=>z<56.39&&z> -37.657&&(gap(x,z)<(z>35?10.977:z< -12?3.013:5.59))
  zone.via.set(0,[-10,-4,1,7.46,12.447,17.161,22,29,34].map(z=>[axis(z),z]))
  zone.via.set(1,[[0,45],[-.117,41.619],[.11,36.872]])
  zone.via.set(2,[[axis(21.716),21.716],[axis(17.671)-.126,17.671]])
  zone.via.set(3,[[axis(9.376),9.376],[axis(5.534),5.534]])
  zone.via.set(4,[[axis(-5.231),-5.231],[axis(-10.231),-10.231]])
  const line:XZ[]=Array.from({length:81},(_,i)=>[axis(41-i),41-i])
  crazyPaving(zone,line,1.379)
  gateway(zone);arcingBranch(zone);forestStone(zone);oldGrowth(zone);walkRail(zone)
  for(const [x,z,h,radius,angle] of [
    [2.374,24.383,17.41,.458,1.443],[-2.568,20.446,17.531,.721,4.663],[4.56,18.469,15.838,.397,.119],
    [1.42,15.641,19.51,.416,3.181],[6.313,6.41,16.369,.588,.089],[-3.996,5.29,19.73,.596,2.561],
    [2.513,1.12,13.79,.551,4.92],[.181,-5.164,19.425,.47,1.337],[-4.141,-9.375,16.17,.419,2.864],
    [1.669,-11.418,17.04,.427,-.632],[6.337,-20.639,17.672,.427,-.273],[-.761,-22.782,17.534,.528,2.93]
  ])forestTree(zone,x,z,h,{radius,rich:true,angle,slope:.091})
  for(let j=0;j<365;j++){
    const x=r.range(-39,38),z=r.range(-57,49),d=gap(x,z)
    if(d<2.66||d<9.366&&z< -9&&z> -35||z>35&&d<13||d<7&&Math.abs(z-12)<5||Math.hypot(x+5.1,z+4.8)<2)continue
    if(d<4.7&&!nav.open(x,z,.73))continue
    forestTree(zone,x,z,r.range(10.1,23.67),{far:d>9.07||j>156,slope:r.range(.054,.233),radius:r.range(.108,.362)})
  }
  // Bright moss on fallen wood and fern-covered banks between the path and the taller trees.
  for(let i=0;i<26;i++){
    const z=r.range(-39,27),x=axis(z)+(i%2?-1:1)*r.range(3.18,10.533)
    if(Math.abs(z-9)<7||Array.from({length:7},(_,i)=>gap(x,z+.762*i)).some(w=>w<1.98))continue
    const knots:[number,number,number,number][]=[]
    for(let j=0;j<7;j++){
      const u=x+.21*sin(j+4*i),v=z+j*.763
      knots.push([u,rise(u,v)+.204,v,.267-.019*j])
      if(j%3===1)fern(zone,u,rise(u,v)+.363,v,.614,6)
    }
    bough(b,knots,'#524723','mossyOak',8,.092,i)
  }
  for(let j=0;j<2149;j++){
    const z=r.range(-44,36.177),x=axis(z)+r.range(-17,17),d=gap(x,z),y=rise(x,z)
    const s=r.range(.128,1.067)
    if(d<.872||Math.hypot((x-5.423)*.786,z-11.965)<1.574)continue
    if((j%5===2||d>3.665&&j%4===0)&&d-s>1.043){
      boulder(b,x,y-.112,z,s,s*r.range(.432,.859),s*r.range(.645,1.331),r.pick(['#786f59','#898069','#766857']),'greenStone',.094,j,d<5?1:0)
      if(s>.517&&d<6)nav.disk(x,z,s*1.097+.146)
    }
    if(j%3===2&&d>2.118)grove.shrub(x,z,s*1.272,r.pick(['#475d30','#3c5728','#426235']))
    if(j%3===0&&d<9.3)fern(zone,x,y-.068,z,.921*s+.19,zone.low?5:7)
    else grove.tuft(x,z,s*.956,r.pick(['#798a43','#526627','#6e8a35']),'fern',y)
  }
  for(let j=0;j<839;j++){
    const z=r.range(-37,36),x=axis(z)+r.range(-2.713,2.716)
    const d=gap(x,z)
    if(d<.53&&r.unit()<.48)continue
    leafLitter(zone,x,nav.height(x,z)+.033,z,r.range(.057,.221),d>.771?3:1)
  }
  for(let j=0;j<31;j++){
    const z=r.range(-31,31),s=j%2?1:-1
    const [x,v]=polar(axis(z),z,3.127,s===1?0:pi)
    sprig(zone,x,rise(x,v)+1.313,v,j*2.412,1.171,'#647b39',.591)
  }
  for(let j=0;j<68;j++){
    const z=r.range(-37,-10.413),s=j%2?1:-1
    const x=axis(z)+s*r.range(3.62,13.691)
    if(z< -15&&z> -23&&Math.abs(x-3.231)<5.237)continue
    const y=rise(x,z),h=r.range(9.701,21.39),w=r.range(.127,.322)
    const dirX=s*(j%4?1:-1)*h*.078,dirZ=r.range(-1.341,.731)
    const knots:[number,number,number,number][]=[]
    for(let i=0;i<=7;i++){
      const t=i/7,xx=x+dirX*t+.242*sin(4*t+j),zz=z+dirZ*t+.421*sin(t*4)
      knots.push([xx,y+t*h-.31,zz,w*(1-.922*t)])
      if(i>2&&i<7){
        const a=.572*i+3.107*j
        const span=r.range(1.216,3.912)
        const ex=xx+cos(a)*span,ez=zz+sin(a)*span,ey=y+t*h+2.337
        bough(b,[[xx,y+t*h-.31,zz,w*.413],[mix(xx,ex,.487),ey-1.798,mix(zz,ez,.61),w*.273],[ex,ey,ez,.033]],'#503e2c','oak',6,.16,j)
        for(let q=0;q<4;q++)sprig(zone,ex,ey,ez,a+q*1.578,1.541,'#8ca851',.736)
      }
    }
    bough(b,knots,'#4c4233','oak',8,.117,j*.537)
  }
  groveBelt(zone,234,57,124,'mixed')
  for(let i=0;i<307;i++){
    const z=r.range(-16.41,31),x=axis(z)+(i%2?1:-1)*r.range(.816,2.648)
    if(Math.hypot(x-5.414,z-12)<.926)continue
    if(i%3===0)fern(zone,x,rise(x,z)-.057,z,r.range(.245,.929),6)
    else grove.tuft(x,z,r.range(.306,.733),i%2?'#728c35':'#96a545','fern',rise(x,z))
  }
  approach(zone)
  leafFall(zone,t=>[axis(28-t*61),28-t*61],55)
  const u=axis(16.465)+.897,z0=16.465
  visitor(zone,846,[u,nav.height(u,z0),z0],2.873,'shopper',true,{coat:'#ba6331',scale:.947,cap:true,style:1})
}

function approach(zone:Zone){
  const {b,grove}=zone
  const r=new Random(34042)
  const y=.718
  b.box(0,y-.169,62.514,41.39,.338,10.864,'#a39b82','gravel')
  b.box(0,y-.142,71.642,92,.289,7.619,'#726e67','gravel')
  for(let j=-17;j<=17;j++){
    b.box(j*3.99,y+.014,71.671,1.89,.012,.08,'#d2ac72')
    if(Math.abs(j)<9){
      b.box(j*2.731,y+.013,63.692,.081,.017,5.126,'#dad3bb')
      b.box(j*2.731+1.338,y+.013,66.192,2.738,.016,.085,'#dad3bb')
    }
  }
  for(let i=-7;i<7;i++){
    if([-6,-3,-1,0,3,5].includes(i))continue
    parkedCar(zone,2.731*i+1.337,63.831,pi+.072*sin(3.427*i),{y,block:false,detail:false,kind:i%3?'sedan':'suv',color:r.pick(['#9b9f9e','#28313c','#deddd4','#6a3531'])})
  }
  movingCar(zone,[[-56,69.849],[-16,69.849],[21,69.849],[56,69.849]],.13,{kind:'van',color:'#cec9ba',y,speed:6.527})
  for(let j=-6;j<=6;j++){
    const x=j*4.314
    grove.tree(x,76.826+r.range(-.648,.851),r.range(7.622,13.38),'broad',{base:.622,far:true,block:false,hue:'#4d6432'})
    grove.shrub(x,76.002,2.307,'#57733d',undefined,.627)
    if(Math.abs(j)>2){
      grove.tree(x,57.418,r.range(6.57,10.49),'broad',{base:.552,block:false})
      grove.shrub(x,56.973,.866,'#638541','#cc614b',.684)
    }
  }
  for(let j=-8;j<=8;j++){
    const x=j*2.422
    b.box(x,y+.074,67.351,2.39,.191,.259,'#aaa393','oxide')
    if(j%2===0&&j!==0){
      b.cyl(x,y,57.628,.101,.685,'#504e43','steel',8)
      b.cyl(x,y+.528,57.628,.104,.097,'#edd591','edgeLight',8)
    }
  }
  visitor(zone,558,[6.482,y,60.481],-1.43,'shopper',false)
  visitor(zone,751,[5.478,y,60.731],2.139,'chat',false)
}
