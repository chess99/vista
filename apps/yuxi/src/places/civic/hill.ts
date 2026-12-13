import { MeshStandardMaterial } from 'three'
import type { Zone } from '../../world/zone'
import { finishTexture } from '../../render/craft'
import { pedestrian, visitor } from '../../world/people'
import { letters } from '../../world/lettering'
import { blend, clamp, cos, ease, hills, mix, noise, pi, polar, shade, sin, type Paint, type Point, type XZ } from '../../world/math'
import { bench, groveBelt, pathStone } from '../../world/outdoors'
import { cityRim, curbLine, gardenLamp, hedge, pavement, stoneSteps } from './kit'

const brickRed='#d75d4c'
const summit=15.24
const baseZ=-24.5
const corner=pi/8

/** Solid masonry almost to the point. Only the western faces of the three upper stages have niches. */
function pagoda(zone:Zone,foot:number){
  const b=zone.b
  const red=zone.sky.lambert('red-stone',finishTexture('masonry'))
  // The brick courses sit under a coat of red limewash.
  const prepare=red.onBeforeCompile.bind(red)
  red.onBeforeCompile=(shader,renderer)=>{
    prepare(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 brick=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(.687,.631,.66),brick,.394);
    `)
  }
  red.emissiveMap=red.map
  zone.animate.push(()=>{
    const wash=.176*zone.sky.shared.night.value+.053*zone.sky.shared.dusk.value
    red.emissive.setRGB(wash,wash*.112,wash*.031)
  })
  zone.surface('masonry',red)
  const step=pi/4
  const radius=[3.692,3.158,2.716,2.238,1.847,1.438,1.087]
  const heights=[5.7,3.887,3.354,2.915,2.397,1.976,1.819]
  const edge=(r:number,i:number,y:number):Point=>[sin((i-.5)*step)*r,y,cos((i-.5)*step)*r+baseZ]
  const band=(low:number,high:number,ra:number,rb:number,col:Paint,key='masonry')=>{
    for(let i=0;i<8;i++){
      b.quad(edge(ra,i,low),edge(ra,i+1,low),edge(rb,i+1,high),edge(rb,i,high),col,key)
    }
  }
  let y=foot
  for(const [v,a,c] of [[.131,3.946,3.946],[.155,3.906,3.876],[.133,3.831,3.732]]){
    band(y,y+v,a,c,'#943a2c')
    band(y+v,y+v+.015,c,c-.162,'#ab392d')
    y+=v
  }
  for(let n=0;n<7;n++){
    const r=radius[n],h=heights[n],body=h-.437
    for(let i=0;i<8;i++){
      const col=shade(brickRed,1+.02*sin(i*4+n))
      if(i!==7||n<4){
        b.quad(edge(r,i,y),edge(r,i+1,y),edge(r,i+1,y+body),edge(r,i,y+body),col,'masonry')
        continue
      }
      const f=r*cos(corner),u=r*sin(corner)
      const w=n===4?.226:.176
      const lower=.16,neck=body-.365
      b.at(0,y,baseZ,i*step,()=>{
        const fill=(a:number,x:number,c:number,v:number)=>{
          b.quad([a,c,f],[x,c,f],[x,v,f],[a,v,f],col,'masonry',[a/3.84,c/3.84,x/3.84,c/3.84,x/3.84,v/3.84,a/3.84,v/3.84])
        }
        fill(-u,-w,0,body);fill(w,u,0,body);fill(-w,w,0,lower)
        b.box(0,(neck+lower)*.5,f-.215,w*2,neck-lower,.017,'#351e1b')
        b.box(0,lower-.012,f-.093,w*2,.026,.211,'#602d22')
        b.box(0,neck+.089,f-.049,w*2,.181,.048,'#9c382a')
        for(const side of [-1,1])b.box(side*w,(neck+lower)*.5,f-.097,.013,neck-lower,.231,'#9f4032','masonry')
        for(let j=0;j<13;j++){
          const a=j*pi/13,d=(j+1)*pi/13
          const xx=w*cos(a),x2=w*cos(d),yy=neck+w*sin(a),y2=neck+w*sin(d)
          b.quad([xx,yy,f],[x2,y2,f],[x2,body,f],[xx,body,f],col,'masonry')
          b.quad([xx,yy,f],[x2,y2,f],[x2,y2,f-.12],[xx,yy,f-.12],'#752d24')
        }
        const brass='#c48a38'
        b.oval(0,lower+.04,f-.124,.115,.047,.065,brass,'steel')
        b.oval(0,lower+.156,f-.125,.074,.113,.053,brass,'steel')
        b.oval(0,lower+.288,f-.124,.047,.059,.041,'#d5a145','steel')
      })
    }
    y+=body
    const courses=[
      [0,.051,r,r+.047,.91],[.051,.099,r+.047,r+.047,.74],
      [.099,.159,r+.047,r+.147,.72],[.159,.238,r+.147,r+.163,1.19],
      [.238,.278,r+.163,r+.228,.76],[.278,.348,r+.228,r+.228,1.07],
      [.348,.374,r+.228,r+.17,.88],[.374,.399,r+.17,r+.048,.96],
      [.399,.437,r+.048,n<6?radius[n+1]:.866,.97]
    ]
    for(const [bottom,top,a,c,k] of courses)band(y+bottom,y+top,a,c,shade(brickRed,k),'plain')
    y+=.437
  }
  band(y,y+.142,.871,.754,'#bd3e2c')
  band(y+.142,y+1.019,.754,.219,'#ae4134')
  band(y+1.019,y+1.112,.219,.068,'#89382b')
  b.cyl(0,y+1.107,baseZ,.023,.675,'#454340','steel',8,.013)
  zone.nav.disk(0,baseZ,3.973)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4,[x,z]=polar(0,baseZ,4.5,a)
    b.box(x,foot+.089,z,.28,.161,.22,'#443937','steel',-a)
    b.box(x,foot+.17,z,.21,.022,.154,'#ff9f5b','edgeLight',-a)
    b.light(x,foot+.807,z,.849)
  }
}

function terrace(zone:Zone,rad:number,low:number,top:number,width:number){
  const b=zone.b,p=(i:number,r=rad):XZ=>[sin((i-.5)*pi/4)*r,baseZ+cos((i-.5)*pi/4)*r]
  const stone='#decfb7'
  const pts=(r:number)=>Array.from({length:8},(_,i)=>p(i,r))
  pavement(b,pts(rad),top-.19,'#b5ad98','flagstone',top-low+.28)
  pavement(b,pts(rad+.108),top-.063,'#ebe4d2','flagstone',.137)
  pavement(b,pts(rad+.05),top,stone,'flagstone',.064)
  const half=rad*cos(corner)
  zone.nav.decks.add(0,baseZ,rad,rad,(x,z)=>Math.max(Math.abs(x),Math.abs(z-baseZ),(Math.abs(x)+Math.abs(z-baseZ))*.7071)<half+.056?top:-1e3)
  // Two opposite openings connect each level to the approach stair.
  for(let j=0;j<8;j++){
    const a=p(j,rad-.17),c=p(j+1,rad-.17)
    if(j%4===0){
      curbLine(zone,a,[Math.sign(a[0])*width/2,a[1]],top,top,.895)
      curbLine(zone,[Math.sign(c[0])*width/2,c[1]],c,top,top,.895)
      const k=j===0?1:-1
      const start=baseZ+k*(half+1.9),end=baseZ+k*(half-.111)
      stoneSteps(zone,[0,start],[0,end],width,low,top,6,false)
      for(const s of [-1,1]){
        const x=s*width*.488
        curbLine(zone,[x,start],[x,end],low+.081,top,.898)
      }
    }else curbLine(zone,a,c,top,top,.893)
  }
}

function goldPillars(zone:Zone){
  const b=zone.b
  const metal=zone.surface('engraved-gold',new MeshStandardMaterial({color:'#ebbb54',metalness:.49,roughness:.284,emissive:'#37240d'}))
  b.at(-2.77,0,64.63,.51,()=>{
    const top=1.19
    b.box(0,.645,0,15.6,.75,4.14,'#683d37','slate')
    b.box(0,1.02,0,15.77,.346,4.34,'#783c33','slate')
    b.quad([-8.8,.408,3.56],[8.8,.408,3.56],[7.885,top,2.17],[-7.885,top,2.17],'#7a3f37','slate')
    for(let i=0;i<8;i++){
      const x=(i-3.5)*2.013,z=(i%2-.5)*1.795,h=9.17+.479*i+.86*(i%2)
      b.cyl(x,top,z,.533,h,'#cda642',metal,32)
      b.cyl(x,top+h-.092,z,.551,.087,'#c38a3b','steel',32)
      b.cyl(x,top+h-.103,z,.554,.014,'#5e3e1b','steel',32)
      b.cyl(x,top,z,.632,.217,'#a37332','steel',24,.58)
      for(let j=0;j<5;j++){
        for(let side=0;side<4;side++){
          const t=side*pi/2,pos=(k:number,up:number):Point=>[x+.535*cos(t+k),top+1.26+h*j/5+up,z+.535*sin(t+k)]
          for(const dir of [-1,1]){
            const line:Point[]=[]
            for(let k=0;k<7;k++)line.push(pos((k-3)*.203,dir*(.422-.133*Math.abs(k-3))))
            b.line(line,.008,'#9a652a','steel',4)
          }
        }
      }
      const q=b.point(x,top,z)
      b.light(x,top+1.16,z,.763)
      zone.nav.disk(q.x,q.z,.62)
    }
    for(let j=0;j<31;j++){
      const x=(j-15)*.476
      b.beam([x-.097,.712,3.039],[x+.113,.925,2.667],.046,.043,'#b19861','steel')
    }
  })
  zone.nav.wall(-2.77,64.63,16.52,6.25,.51)
}

function factory(zone:Zone){
  const b=zone.b
  const y=zone.h(9,99)
  b.at(6,y,105,-.79,()=>{
    b.box(0,7,0,9.72,18.8,8.86,'#beccd5','facade')
    b.cyl(0,-1.7,0,5.327,21.93,'#417285','glass',38)
    for(let i=0;i<13;i++){
      b.cyl(0,i*1.632+.15,0,5.44,.17,'#ccd6d0','steel',40)
    }
    b.cyl(0,20.17,0,5.51,.459,'#afbfc8','plain',45)
    b.cyl(0,20.628,0,.219,3.4,'#838f94')
    for(let j=0;j<7;j++){
      const a=.74+j*.233
      const [x,z]=polar(0,0,10.41,a)
      b.box(x,4.61,z,2.996,12.8,5.84,'#d9c9b4','facade',pi/2-a)
    }
  })
  for(let j=0;j<5;j++){
    const x=33+j*11.78,z=95+j*2.1
    b.box(x,y+1.6,z,11.39,8,29,'#c3b29d','walls')
    for(const side of [-1,1]){
      b.quad([x,y+7,z-14.6],[x+side*5.9,y+5.59,z-14.6],[x+side*5.9,y+5.59,z+14.6],[x,y+7,z+14.6],'#9baeb0','metalRoof')
      b.tri([x,y+7,z-14.6],[x+side*5.9,y+5.55,z-14.6],[x,y+5.55,z-14.6],'#a7b3b5')
    }
    for(let k=-2;k<=2;k++)b.box(x+k*1.95,y+3.98,z-14.566,1.67,1.22,.177,'#628390','glass')
  }
}

export function hill(zone:Zone){
  const {b,grove:g,rng:r,nav}=zone
  const plateau=(z:number)=>summit-clamp(z+6.23,0,44.23)*.164
  const h=(x:number,z:number)=>{
    const u=plateau(z)-clamp(z-38,0,19.59)*.391
    const distance=Math.max(Math.abs(x),-z-7)
    const hill=ease(14,61,distance)
    const vale=.4+ease(77,122,Math.max(-z,Math.abs(x)))*(13+8*hills(x*.023,z*.034))
    const land=mix(u,vale,hill)
    return land+.123*hill+hills(x*.074,z*.065)*ease(12,34,Math.abs(x))*2.98*ease(63,46,z)
  }
  zone.land(h,(x,z)=>{
    const stripes=.07*cos(z*1.83)+.085*noise(x*.171,z*.151)
    const green=blend('#87af46','#4c802f',ease(8,19,Math.abs(x))+.24)
    return [shade(green,1+stripes),1,0,0]
  })
  nav.within=(x,z)=>Math.abs(x)<39&&z>-50.38&&z<79
  terrace(zone,15.365,summit,summit+.863,7.82)
  terrace(zone,10.785,summit+.863,summit+1.803,5.06)
  pagoda(zone,summit+1.803)
  b.box(-5.161,summit+.287,-9.844,1.671,.642,.737,'#afa89b','brick')
  b.box(-5.161,summit+.931,-9.824,1.331,.923,.146,'#212629','plain')
  letters(zone,'玉溪红塔',[-5.161,summit+.937,-9.731],1.087,.228,0,'#e7c987',.014,true)
  zone.label('云南省第七批重点文物保护单位',[-5.161,summit+1.243,-9.728],1.177,.108,0,'#eee0b8','transparent')
  zone.label('云南省人民政府公布',[-5.161,summit+.622,-9.727],.981,.104,0,'#eee0b8','transparent')
  nav.wall(-5.161,-9.84,1.71,.771)
  pathStone(zone,[[0,-8.492],[0,-5.92]],7.56,'#d1c5a6','flagstone')
  const lo=.524,hi=plateau(38)+.165
  for(let i=0;i<5;i++){
    const a=57.75-i*3.95,c=a-3.01
    const low=mix(lo,hi,i/5),top=mix(lo,hi,(i+1)/5)
    stoneSteps(zone,[0,a],[0,c],13.78,low,top,9,false)
    b.box(0,top-.39,c-.47,13.8,.78,.957,'#cdc5b7','flagstone')
    nav.platform(0,c-.47,top,13.82,.958)
    for(const s of [-1,1]){
      const x=7.16*s
      b.turn(x,top,c,[[.526,0],[.502,.166],[.375,.212],[.318,1.45],[.483,1.54],[.561,1.765],[.482,1.824],[.033,1.83]],'#ead9aa','plaster',12)
      g.shrub(x,c,.971,'#7e9637',i%2?'#da5847':'#fbd25b',top+1.58)
      nav.disk(x,c,.672)
    }
  }
  b.box(0,.291,66.49,62,.421,18.16,'#c6bba7','flagstone')
  nav.platform(0,66.49,.522,62,18.19)
  goldPillars(zone)
  for(const s of [-1,1]){
    const x=s*7.394
    b.box(x,summit+1.487,-6.121,.095,2.981,.095,'#60675f','steel')
    b.box(x,summit+2.957,-6.121,.255,.446,.144,'#5a6965','steel',-.981*s)
    b.box(x,summit+2.941,-6.03,.181,.289,.1,'#ffdfb3','edgeLight',-.981*s)
    nav.disk(x,-6.121,.221)
    b.light(x,summit+1.8,-6.12,1.081)
    for(let j=0;j<4;j++){
      const z=41.129+j*4.073
      b.light(s*7.523,h(s*7.523,z)+.414,z,1.132)
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const z=38.61+j*3.02,x=8.67*s
      g.shrub(x,z,1.37,'#5e812f',j%2?'#dd7532':'#fce864')
    }
    for(let j=0;j<13;j++){
      const z=-3.71+j*3.278,x=(11.93+.38*sin(j))*s
      g.tree(x,z,r.range(5.767,8.74),j%3===1?'blossom':'pine',{hue:r.pick(['#456538','#537349','#4e653d'])})
      if(j%3===1)gardenLamp(zone,s*10.921,z,h(s*10.921,z),.778)
    }
    for(let j=0;j<48;j++){
      const z=-4.071+j*.867,x=10.156*s
      g.shrub(x,z,.83,'#638231',j%4?'#df5658':'#f78f89')
    }
    for(let j=0;j<21;j++){
      const z=39.1+j*.832
      g.shrub(s*8.92,z,1.241,'#6d8639','#e7ac50')
    }
    for(let j=0;j<37;j++){
      const z=r.range(-54,54),x=r.range(16,34)*s
      if(z<-12&&Math.abs(x)<18.2)continue
      g.tree(x,z,r.range(4.94,10.56),r.pick(['pine','broad','blossom']),{far:j>7})
    }
    for(let j=0;j<16;j++){
      const a=j*pi/15
      const [x,z]=polar(0,baseZ,16.4,-pi*.5+a*.931*s)
      if(Math.abs(x)<4.4)continue
      g.shrub(x,z,.89,'#67822f',j%3?'#e88145':'#de6760')
    }
    bench(zone,s*15.7,-6.476,-pi/2*s)
    hedge(zone,[s*8.67,60.6],[s*19.34,60.6],.811,.838,.511,'#79933a')
    for(const z of [75,59])gardenLamp(zone,14.29*s,z,.558,1.33)
  }
  for(let i=0;i<14;i++){
    const x=(i-6.5)*3.478,z=-45.4+.31*sin(i)
    if(Math.abs(x)>4.41)g.tree(x,z,r.range(6.04,10.521),i%3===2?'blossom':'broad',{far:true})
  }
  for(const side of [-1,1]){
    pathStone(zone,[[13.93*side,37],[14.07*side,-4.273],[10.4*side,-8.41]],2.43,'#d1cabc','flagstone')
    for(let j=0;j<10;j++){
      const z=-2.855+j*4.316,x=13.25*side
      b.box(x,h(x,z)+.041,z,.48,.061,.084,'#c9bda8')
    }
  }
  for(let i=0;i<142;i++){
    const x=r.range(-18,18),z=r.range(-11.18,42.14)
    if(Math.abs(x)<9)continue
    g.tuft(x,z,r.range(.148,.32),'#82a94c')
  }
  visitor(zone,617,[15.699,h(15.699,-6.476),-6.476],-pi/2,'seated',false)
  visitor(zone,445,[7.143,summit+.863,-14.541],-2.634,'photos')
  visitor(zone,824,[-8.738,.522,62.69],1.381,'chat')
  visitor(zone,218,[-7.764,.522,62.717],-1.771,'chat')
  for(const side of [-1,1]){
    pedestrian(zone,side<0?438:659,[[14.081*side,-2.467],[14.516*side,.89],[14.538*side,19.934],
      [14.568*side,34.39],[13.921*side,36.138],[13.59*side,32.12],[13.702*side,17.62],[13.523*side,1.34]],
      side<0?.128:.719,side<0?.956:1.04)
  }
  b.box(0,.26,78.62,197,.319,7.121,'#626563','gravel')
  b.box(0,.438,78.62,197,.039,.133,'#d0a84c')
  groveBelt(zone,306,38,105,'mixed',(x,z)=>Math.abs(x)<22.8&&z>19||z>59)
  cityRim(zone,94,127,.84)
  factory(zone)
}
