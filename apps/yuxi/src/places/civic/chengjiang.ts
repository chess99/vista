import { CatmullRomCurve3, MeshStandardMaterial, Vector3 } from 'three'
import { blend, cos, ease, hills, mix, noise, pi, shade, sin, tau, type Point, type XZ } from '../../world/math'
import { groveBelt } from '../../world/outdoors'
import { pedestrian, visitor } from '../../world/people'
import { letters } from '../../world/lettering'
import type { Zone } from '../../world/zone'
import { flatDeck, pavement, rim, stoneSteps } from './kit'
import { collectionMaterials, downlight, lamp, placard } from './gallery'
import { archive } from './archive'

const deck=.361
const floor=.967
const parapet=13.817
const salmon='#dfb7a4'
const rose='#c79e8c'
const seam='#a57e6d'
const granite='#474c52'

/** Perimeter and inner parapets share knots so that each panel, reveal and cap lines up. */
function facade(zone:Zone){
  const {b,nav}=zone
  const knots:Point[]=[
    [-9.6,0,18.284],[0,0,17.683],[9.6,0,18.284],[25,.137,21.351],[33,.268,20.37],
    [38.704,.504,15.84],[39.841,.657,9.34],[36.424,.714,2.06],[29.601,.793,-4.293],
    [25.127,1.14,-13.481],[19.442,1.81,-24.447],[12.31,2.13,-29.025],[2.183,2.172,-30.421],
    [-10.82,2.341,-25.72],[-24.117,2.938,-17.341],[-34.437,3.807,-7.631],
    [-39.706,4.315,4.723],[-39.33,3.552,12.685],[-35.117,2.061,18.934],
    [-27.218,.613,21.842],[-18.61,.132,20.381]
  ]
  const insets:Point[]=[
    [-9.31,0,17.008],[0,0,16.33],[9.46,0,17.008],[23.97,0,19.84],[31.87,0,18.859],
    [37.312,0,14.94],[38.031,0,9.63],[34.37,0,3.33],[26.933,0,-2.389],
    [19.19,0,-9.55],[12.743,0,-14.877],[6.872,0,-16.913],[.227,0,-17.643],
    [-9.597,0,-14.697],[-19.323,0,-9.698],[-25.236,0,-3.564],[-29.096,0,5.883],
    [-29.32,0,11.788],[-28.762,0,16.163],[-25.971,0,19.831],[-17.972,0,18.66]
  ]
  const curve=(list:Point[])=>new CatmullRomCurve3(list.map(p=>new Vector3(...p)),true)
  const path=curve(knots),inner=curve(insets)
  const outline:XZ[]=[],inside:XZ[]=[]
  const ranges=[9,9,13,7,6,6,7,8,8,11,8,9,11,13,12,12,8,7,7,8,8]
  const strata=[.078,.172,.293,.431,.563,.693,.836,1]
  const point=(t:number)=>{
    const pos=path.getPoint(t),v=path.getTangent(t),q=inner.getPoint(t)
    const h=parapet+pos.y,lintel=5.556+.128*pos.y
    const p=(up:number,d=0):Point=>[pos.x-v.z*d,up,pos.z+v.x*d]
    const roof=(lift=0):Point=>[q.x,parapet+lift,q.z]
    return {pos,lintel,h,p,roof}
  }
  let index=0
  for(let i=0;i<knots.length;i++){
    const n=ranges[i]
    for(let j=0;j<n;j++,index++){
      const a=point((i+j/n)/knots.length),c=point((i+(j+1)/n)/knots.length)
      const face=(lo:number,hi:number,d:number,color:string,key='plain')=>{
        b.quad(a.p(lo,d),c.p(lo,d),c.p(hi,d),a.p(hi,d),color,key)
      }
      outline.push([a.pos.x,a.pos.z])
      const roof=a.roof()
      inside.push([roof[0],roof[2]])
      if(i>=2){
        const finish=index%4===3?'#dbb09e':'#dfb8a6'
        const rows=6
        for(let k=0;k<rows;k++){
          const lo=mix(.298,a.lintel,k/rows),hi=mix(.298,a.lintel,(k+1)/rows)
          const l2=mix(.298,c.lintel,k/rows),h2=mix(.298,c.lintel,(k+1)/rows)
          b.quad(a.p(lo),c.p(l2),c.p(h2),a.p(hi),finish,'plain')
          b.beam(a.p(hi),c.p(h2),.021,.012,seam)
        }
        b.beam(a.p(.317),a.p(a.lintel),.021,.013,seam)
        b.quad(a.p(.283),c.p(.283),c.p(.628),a.p(.628),rose,'slate')
        nav.rail([a.pos.x,a.pos.z],[c.pos.x,c.pos.z],.339)
      }
      let t=0
      for(let k=0;k<strata.length;k++){
        const top=strata[k],a0=mix(a.lintel,a.h,t),a1=mix(a.lintel,a.h,top)
        const c0=mix(c.lintel,c.h,t),c1=mix(c.lintel,c.h,top)
        const dz=.159+.011*cos(k)
        const window=k%2===1&&k<7&&i>=2&&((index*3+17*k)%67<19)
        const raised=k%2===0
        const wall=window?'#567c8b':raised?salmon:rose
        const offset=k%2===0?dz:-.039
        b.quad(a.p(a0,offset),c.p(c0,offset),c.p(c1,offset),a.p(a1,offset),wall,window?'glass':'plain')
        b.beam(a.p(a0,.062),c.p(c0,.062),.275,.077,k%2===0?'#bc9788':'#926d5d')
        b.beam(a.p(a0,offset),a.p(a1,offset),window?.033:.019,window?.047:.009,window?'#a6aca9':seam)
        if(window){
          for(const f of [.33,.667]){
            b.box(mix(a.pos.x,c.pos.x,f),(a0+a1+c0+c1)*.25,mix(a.pos.z,c.pos.z,f),.046,a1-a0,.049,'#a1acac','steel')
          }
        }
        t=top
      }
      b.quad(a.p(a.h,.183),c.p(c.h,.183),c.roof(.167),a.roof(.167),'#c6bbb0','flagstone')
      b.beam(a.p(a.h+.09,.132),c.p(c.h+.09,.132),.224,.202,'#d9ae9d','plaster')
      b.beam(a.roof(.181),c.roof(.181),.127,.257,'#dbc2b3','plaster')
      if(i<2){
        b.quad(a.p(a.lintel,.217),c.p(c.lintel,.217),c.p(c.lintel,-2.441),a.p(a.lintel,-2.441),granite,'steel')
        if(Math.abs((a.pos.x+c.pos.x)/2)>1.641){
          face(.793,5.564,-1.417,'#4d747d','glass')
          b.beam(a.p(floor,-1.361),a.p(5.542,-1.361),.139,.097,'#afb7b0','steel')
          b.beam(a.p(3.841,-1.331),c.p(3.841,-1.331),.123,.083,'#adb5b3','steel')
          const p=a.p(floor,-1.392),q=c.p(floor,-1.392)
          nav.rail([p[0],p[2]],[q[0],q[2]],.193)
        }else face(3.883,5.564,-1.417,'#416576','glass')
      }
    }
  }
  pavement(b,outline,floor,'#d2cbc1','flagstone',.861)
  // Limit the raised floor to the inside of the curved footprint.
  flatDeck(zone,outline,floor)
  pavement(b,inside,parapet+.111,'#c6b2a1','flagstone')
  for(const side of [-1,1]){
    for(let j=0;j<4;j++)b.light(side*(1.114+j*2.781),9.833,18.531,.473)
  }
  const z=16.437
  b.box(0,3.839,z,4.492,.249,.75,'#918b76','steel')
  for(const s of [-1,1]){
    b.box(s*2.097,2.409,z,.213,2.921,.736,'#958e78','steel')
    nav.wall(s*2.097,z,.232,.751)
    b.box(s*9.581,3.128,17.497,.108,4.894,1.714,'#c7ae9e','steel')
    nav.wall(s*9.581,17.497,.161,1.71)
    b.box(s*2.821,2.417,z+.196,1.344,2.784,.055,'#adc6c7','glazing')
    b.box(s*2.467,2.288,z+.236,.046,.713,.064,'#c8bda4','steel')
    b.box(s*8.94,.77,19.07,1.122,.764,2.948,'#ad3932','slate')
    zone.grove.shrub(s*8.911,18.842,.922,'#486237','#cb473e',1.038)
    nav.wall(s*8.94,19.07,1.18,2.97)
  }
  b.box(0,.661,17.469,19.207,.612,2.134,granite,'slate')
  nav.platform(0,17.469,floor,19.289,2.136)
  stoneSteps(zone,[0,20.528],[0,18.316],17.96,deck,floor,5,false)
  for(const [h,text] of [[10.147,'澄江化石地世界自然遗产博物馆'],[8.186,'云 南 省 自 然 博 物 馆']] as const){
    for(let j=0;j<7;j++)b.box((j-3)*2.906,h,18.34,.078,.091,.732,'#706d68','steel')
    b.box(0,h,18.637,19.813,.093,.087,'#73716c','steel')
    const m=letters(zone,text,[0,h,18.789],20.047,1.457,0,'#616a6c',.184).material
    if(m instanceof MeshStandardMaterial)zone.animate.push(()=>{
      const light=.017+.165*zone.sky.shared.dusk.value+.578*zone.sky.shared.night.value
      m.emissive.setRGB(light,light*.901,light*.727)
    })
  }
}
/** The elevated wing wraps around a glazed courtyard and descends towards the entrance. */
function upperGallery(zone:Zone){
  const b=zone.b,y=parapet+.141
  const outer=[[-30.04,15.488,1.23],[-23,18.22,-11],[-10,21.583,-20.67],[5.11,26.06,-27.12],
    [16.85,25.87,-22.18],[22.512,22.95,-13.795],[21.741,20.188,-4.747],[14.768,18.429,3.358],
    [1.142,16.097,6.332],[-8.337,14.303,4.791]]
  const inner=[[-29.84,15.267,1.514],[-19.765,16.372,-4.513],[-8.653,18.525,-10.64],[4.621,23.644,-17.713],
    [10.042,25.74,-13.433],[11.21,23.722,-6.92],[9.859,20.439,-1.669],[3.74,18.623,1.729],
    [-3.801,16.119,3.946],[-8.392,14.269,4.713]]
  const curve=(nodes:number[][])=>new CatmullRomCurve3(nodes.map(([x,h,z])=>new Vector3(x,h,z)))
  const front=curve(outer),rear=curve(inner)
  function p(t:number,inside:boolean,k=1,d=0):Point{
    const cr=inside?rear:front,v=cr.getPoint(t),n=cr.getTangent(t)
    return [v.x-n.z*d,mix(y-.157,v.y,k),v.z+n.x*d]
  }
  for(let i=0;i<123;i++){
    const a=i/123,c=(i+1)/123
    b.quad(p(a,false),p(c,false),p(c,true),p(a,true),'#d5cec0','flagstone')
    b.quad(p(a,true,0),p(c,true,0),p(c,true),p(a,true),'#467c92','glass')
    b.beam(p(a,true,0),p(a,true),.091,.077,'#adb9b4','steel')
    for(const side of [true,false])b.beam(p(a,side),p(c,side),.221,.304,'#e2b3a2','plaster')
    for(let j=0;j<8;j++){
      const lo=j/8,hi=(j+1)/8,wide=j%2===1
      const glass=!wide&&(i*2+23*j)%49<12&&i<106
      const d=wide?-.087:.032
      b.quad(p(a,false,lo,d),p(c,false,lo,d),p(c,false,hi,d),p(a,false,hi,d),
        glass?'#56809b':wide?salmon:rose,glass?'glass':'plain')
      b.beam(p(a,false,lo,-.027),p(c,false,lo,-.027),.166,.068,wide?'#cfa398':'#9d7967')
    }
  }
  // Roof garden, circular glazing and the blue and ochre painted walk.
  for(let i=0;i<117;i++){
    const spot=(j:number,r:number,delta=0):Point=>{
      const a=-.277+j*3.827/117+.49*r
      const q=9.712+r*(14.713+12.143*ease(2.027,.233,a))
      return [-3.41+q*cos(a)*1.013,y+delta,-2.249+q*sin(a)*.701]
    }
    for(let j=0;j<4;j++){
      const r=j/4,s=(j+1)/4
      b.quad(spot(i,r),spot(i+1,r),spot(i+1,s),spot(i,s),['#3482a0','#e4ae59','#487dbe','#81aac3'][j])
      b.beam(spot(i,r,.032),spot(i+1,r,.032),.111,.038,'#f6edd5')
    }
  }
  b.cyl(-3.422,y,-2.267,8.211,.387,'#5e8a9b','glass',56)
  rim(b,-3.422,-2.267,y,8.105,8.521,.553,'#dbdcd4','steel')
  for(let j=0;j<18;j++){
    const a=j*tau/18
    b.beam([-3.422,y+.392,-2.267],[-3.422+8.22*cos(a),y+.392,-2.267+8.22*sin(a)],.053,.021,'#6d96a5','steel')
  }
  for(const [x,z,h] of [[-34.45,5.112,17.256],[-18.771,-10.371,18.876],[18.71,-12.815,24.107],[10.681,-20.618,25.362]]){
    b.box(x,h-1.481,z,1.76,4.236,1.133,'#c3c8c4','metalRoof')
    b.box(x,h+.74,z,1.838,.139,1.353,'#548aa0','steel')
  }
}

function plaza(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const apron:XZ[]=[[-41,18.924],[41,18.924],[41,39.62],[32,58.93],[11.17,62.212],[-17.45,62.218],[-36.22,51.92]]
  pavement(b,apron,deck-.022,'#daddd8','flagstone',.26)
  flatDeck(zone,apron,deck-.022)
  b.box(0,.157,22.596,76.45,.408,8.333,'#565a5d','gravel')
  nav.platform(0,22.596,deck,76.45,8.333)
  for(const s of [-1,1]){
    for(let j=0;j<38;j++){
      const p=(i:number,x:number):Point=>{
        const a=i*pi*1.067/38
        return [s*(29.94+(12.517+x)*cos(a)),deck-.032,6.019+(17.38+x*.797)*sin(a)]
      }
      b.quad(p(j,-1.2),p(j+1,-1.2),p(j+1,5.2),p(j,5.2),'#535857','gravel')
      b.beam(p(j,4.92),p(j+1,4.92),.101,.036,'#fbf3d2')
      b.quad(p(j,5.26),p(j+1,5.26),p(j+1,7.131),p(j,7.131),'#c34c44','plain')
    }
    for(let j=0;j<6;j++){
      const x=s*(11.719+j*3.932),z=19.693+2.537*sin(j*.398)
      const a=.039*sin(j)
      b.box(x,.541,z,3.984,.251,1.375,'#8f9b48','meadow',a)
      g.shrub(x,z,.928,'#61904a',j%2?'#df5351':'#e89967',.491)
      if(j!==3)g.tree(x,z+.582,r.range(3.01,4.521),'broad',{base:.507})
      nav.wall(x,z,3.93,1.148,a)
    }
    for(let i=0;i<4;i++){
      const x=s*(10.278+6.674*i),z=18.641+2.753*sin(i*.594)
      b.box(x,.487,z+.234,.533,.317,.227,'#737778','steel')
      b.box(x,.651,z+.234,.416,.033,.172,'#ffcd91','edgeLight')
      b.light(x,4.717,z,.951)
    }
    for(const x of [12.617,31.12]){
      b.cyl(x*s,.33,23.802,.059,5.013,'#bdc4d1','steel',9)
      b.box(x*s,5.42,23.782,.692,.179,.31,'#e8d498','edgeLight')
      b.light(x*s,2.71,23.794,1.368)
      nav.disk(x*s,23.788,.181)
    }
    // The beds form a fan of discontinuous wedges radiating out from the pool.
    for(let i=0;i<5;i++){
      const a=.14+i*.227,c=a+.201
      const p=(t:number,d:number):XZ=>[s*d*sin(t),32.937+d*cos(t)]
      for(let j=0;j<2;j++){
        const inner=13.271+j*6.238
        const outer=inner+(j===1?5.743:5.6)
        const shape=[p(a,inner),p(c,inner+1.67*cos(i*.91)),p(c,outer+.84),p(a,outer)]
        const green=j%2===i%3
        const col=green?'#749c4b':i%2?'#a8655c':'#92a04b'
        pavement(b,shape,deck+.271,col,'meadow',.347)
        for(let k=0;k<4;k++){
          const [x,z]=shape[k],[u,v]=shape[(k+1)%4]
          b.beam([x,deck+.117,z],[u,deck+.117,v],.176,.362,'#dbd8c7','plaster')
          nav.rail([x,z],[u,v],.154)
        }
        for(let k=0;k<26;k++){
          const [x,z]=p(r.range(a+.014,c-.014),r.range(inner+1.141,outer-.236))
          g.tuft(x,z,r.range(.206,.357),col,k%3===1?'spike':'blade',deck+.202)
        }
      }
    }
  }
  const px=1.87,pz=35.22
  b.cyl(px,.331,pz,6.555,.183,'#63833d','meadow',42)
  b.cyl(px,.529,pz,5.721,.244,'#4a5967','slate',48)
  b.cyl(px,.772,pz,5.63,.066,'#3382a3','glass',48)
  nav.disk(px,pz,6.77)
  const pos=(i:number,h:number):Point=>{
    const a=i*.088+1.246,d=5.55-i*.058
    return [px+d*cos(a),h,pz+d*sin(a)]
  }
  for(let i=0;i<78;i++){
    b.beam(pos(i,1.016),pos(i+1,1.016),.412,.379,'#e0e1de','plaster')
    b.beam(pos(i,1.191),pos(i+1,1.191),.432,.071,'#a8c3cd','steel')
  }
  for(const [x,z,r] of [[-3.87,.848,.953],[-2.787,1.007,.562],[-4.583,.69,.551]]){
    b.oval(px+x,.913,pz+z,r,r*.886,r,'#eaeee1','plaster',15,7)
  }
  b.light(px,1.463,pz,1.631)
  for(let j=0;j<19;j++){
    const a=j*tau/19,x=px+6.132*cos(a),z=pz+6.132*sin(a)
    g.shrub(x,z,.697,'#659535',j%3?'#db6978':undefined,.443)
  }
  for(let j=0;j<212;j++){
    const x=r.range(-31,31),z=r.range(27.617,59.779)
    if(Math.hypot(x-px,z-pz)<6.773)continue
    b.box(x,deck-.018,z,.213,.018,.741,'#a7aeae')
  }
  visitor(zone,615,[9.74,.345,28.381],-2.61,'photos')
  visitor(zone,219,[-4.71,.958,17.981],.376,'chat')
  visitor(zone,172,[-4.17,.961,18.936],-2.74,'shopper')
  pedestrian(zone,378,[[-11.13,29.017],[.744,28.136],[12.683,29.482],[8.42,25.674],[-8.227,24.918]],.268,1.075)
}

function rockScreen(zone:Zone){
  const {b,nav,rng:r}=zone
  const width=8.717
  const face=(x:number)=>-2.684+.01212*x*x
  const point=(i:number,j:number):Point=>{
    const x=width*(i/51-1)+.053*sin(i*42+j*38)
    const y=floor+.037+j*.139+.084*sin(i*2.61+j*.918)
    const z=face(x)+.179*noise(x*1.378,y*2.58)+.061*sin(i*29+j*37)
    return [x,y,z]
  }
  for(let i=0;i<102;i++)for(let j=0;j<46;j++){
    const pts=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)] as [Point,Point,Point,Point]
    const [x,y,z]=pts[0]
    b.quad(...pts,shade('#9d7952',r.range(.812,1.19)),'rock',pts.flatMap(([u,h])=>[u*.414,h*.59]))
    if((j*11+i)%5===1){
      const w=r.range(.073,.287)
      const top:Point=[x+.98*w,y+.312*w,z+.143]
      const a:Point=[x,y-.093,z],c:Point=[x+1.727*w,y+.101*w,z-.034]
      b.tri(a,c,top,'#936e4f','rock')
      b.tri([x+.172,y+.172,z],a,top,'#b38654','rock')
    }
  }
  for(const s of [-1,1])b.box(width*s,4.132,face(width)-.43,.161,6.473,.957,'#85644a','rock')
  for(let i=0;i<14;i++){
    const x=width*(i/7-1),u=x+width/7
    const p=(v:number,y:number,d=.713):Point=>[v,y,face(v)+d]
    b.quad(p(x,floor,-.731),p(x,7.443,-.731),p(u,7.443,-.731),p(u,floor,-.731),'#765335','rock')
    b.quad(p(x,7.419,-.741),p(u,7.419,-.741),p(u,7.419,.067),p(x,7.419,.067),'#765335','rock')
    b.beam(p(x,1.018,.156),p(u,1.018,.156),1.073,.124,'#352927','slate')
    b.beam(p(x,1.086,.467),p(u,1.086,.467),.042,.067,'#ffb15d','edgeLight')
    b.quad(p(x,1.016),p(u,1.016),p(u,2.017),p(x,2.017),'#faffee','cabinet-glass')
    b.beam(p(x,2.023),p(u,2.023),.048,.042,'#8f8271','steel')
    b.beam(p(x,1.029),p(x,2.013),.044,.041,'#927c61','steel')
    b.stick(p(x+.324,1.132,.431),p(x+.324,1.284,.334),.093,.114,'#b6b0a2','steel',9)
    nav.wall((x+u)*.5,face((x+u)*.5),1.311,1.64)
  }
  for(const x of [-7.64,-2.416,5.72])placard(zone,'澄江化石地',[x,1.734,face(x)+.749],.881,.316,-.024*x,'寒武纪地层')
  for(const x of [-6.014,.217,6.714])lamp(zone,[x,2.143,face(x)+1.533],'#ffbd68',38.4,7.8)
  visitor(zone,726,[-5.889,floor,.153],-2.803,'photos')
  visitor(zone,147,[5.023,floor,.646],-2.663,'chat')
  visitor(zone,663,[4.187,floor,.812],2.476,'shopper')
}

function atrium(zone:Zone){
  const {b,nav}=zone
  const r=13.713
  const levels=[6.927,10.023]
  const pos=(j:number,d:number,y:number):Point=>[d*cos(j*tau/108),y,1+d*sin(j*tau/108)]
  for(let i=0;i<108;i++){
    const [x,,z]=pos(i+.5,r,0)
    const full=(l:number,h:number,d:number,col:string,key:string)=>{
      b.quad(pos(i,d,l),pos(i+1,d,l),pos(i+1,d,h),pos(i,d,h),col,key)
    }
    const portal=z>10.613&&Math.abs(x)<7.961||x>6&&z>1.08&&z<11.87||z< -8.17&&Math.abs(x)<9.86
    if(!portal){
      full(floor,6.954,r,'#d6c4af','gallery-white')
      const a=pos(i,r,0),c=pos(i+1,r,0)
      nav.rail([a[0],a[2]],[c[0],c[2]],.181)
      full(.994,1.166,r-.137,granite,'slate')
      full(4.793,4.938,r-.134,'#ffeece','ceilingLamp')
    }
    if(i%7===2&&!portal){
      const [px,,pz]=pos(i+.527,r-.151,0)
      b.cyl(px,.946,pz,.326,6.23,'#e8e1d3','gallery-white',16)
      nav.disk(px,pz,.441)
    }
    full(6.948,13.693,15.978,'#ddcebc','gallery-white')
    for(const y of levels){
      full(y+1.062,y+1.799,r-.531,'#e4e3db','cabinet-glass')
      b.beam(pos(i,r-.531,y+1.816),pos(i+1,r-.531,y+1.816),.07,.072,'#b2b8af','steel')
      if(i%2===0)b.beam(pos(i,r-.53,y+.73),pos(i,r-.53,y+1.811),.051,.041,'#aaa497','steel')
      if(i%3===1){
        const [u,h,v]=pos(i,12.81,y-.113)
        downlight(zone,u,h,v,0,.61)
      }
    }
  }
  for(const y of levels){
    rim(b,0,1,y,r-.553,16.142,1.175,'#e3dfd8','gallery-white')
    rim(b,0,1,y+.327,r-.611,r-.528,.151,'#ffffff','ceilingLamp')
    for(let i=0;i<12;i++){
      const [x,,z]=pos(i*9+2,r+.311,0)
      b.cyl(x,y+1.177,z,.419,2.418,'#e2dfdb','gallery-white',19)
    }
  }
  b.cyl(0,13.567,1,15.642,.22,'#cfc6b7','gallery-white',72)
  rim(b,0,1,12.198,r-.612,r+.572,1.304,'#f6fdff','ceilingLamp')
  for(let j=0;j<24;j++){
    const a=j*tau/24
    b.beam([5.428*cos(a),13.547,1+5.428*sin(a)],[12.72*cos(a),13.547,1+12.72*sin(a)],.061,.059,'#beb5a3')
  }
  // Blue concentric suspended bands and the slender green fibre curtain.
  for(const [h,d] of [[8.688,2.627],[10.323,3.509],[12.174,4.434],[13.335,6.798],[13.344,9.17]]){
    rim(b,0,-2.324,h,d-.317,d+.263,.219,'#859ca7','steel')
    for(let k=-2;k<=2;k++){
      const rr=d+k*.094
      rim(b,0,-2.324,h-.041,rr-.052,rr+.01,.053,k%2?'#94bddc':'#66c0e9','ceilingLamp')
    }
  }
  for(let i=0;i<115;i++){
    const a=i*tau/115
    const p=(d:number,h:number):Point=>[d*cos(a),h,-2.324+d*sin(a)]
    b.line([p(2.843,13.548),p(2.096,11.044),p(1.742,8.629),p(1.648,8.194),p(1.349,8.013),p(.789,8.008)],.031,
      i%4?'#63dabd':'#83e5b7','ceilingLamp',5)
  }
  rockScreen(zone)
}

export function museum(zone:Zone){
  const {grove:g,rng:r,nav,b}=zone
  zone.land((x,z)=>{
    const d=Math.hypot(x*.991,z*.87)
    const slope=ease(52,91,d)
    return .226+slope*(3.05+hills(x*.027,z*.043)*6.711+ease(17,-67,z)*12.063)
  },(x,z)=>[blend('#8eaa49','#49744a',.38+noise(x*.17,z*.21)*.426),.899,.094,0])
  nav.within=(x,z)=>Math.abs(x)<48.653&&z>-36&&z<72.7
  collectionMaterials(zone)
  facade(zone);upperGallery(zone);plaza(zone);atrium(zone);archive(zone)
  // Elliptical white pavilion beyond the eastern end of the main gallery.
  b.oval(56.83,5.628,-4.022,9.891,8.021,14.841,'#edece3','plaster',33,18,0,.074)
  b.cyl(56.881,.155,-4.347,9.141,5.81,'#647d86','glass',38)
  b.box(55.76,.214,-2,19.921,.251,41.31,'#398175','plain')
  for(const s of [-1,1])for(let j=0;j<36;j++){
    const x=s*r.range(33.229,58.36),z=r.range(30.934,70.114)
    if(Math.abs(x)<37.62&&z<50.63)continue
    g.tree(x,z,r.range(4.751,8.51),j%4===1?'pine':'broad',{far:j>8})
    g.shrub(x,z,r.range(.732,1.876),'#709238')
  }
  groveBelt(zone,484,38.6,96.713,'mixed',(x,z)=>z> -4.31&&Math.abs(x)<45.17&&z<73.672||Math.abs(x)<39.642&&z> -35)
}
