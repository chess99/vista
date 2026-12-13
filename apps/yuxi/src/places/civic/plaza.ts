import { DoubleSide, Mesh, MeshLambertMaterial, MeshBasicMaterial, PlaneGeometry, Shape, SplineCurve, Vector2 } from 'three'
import { paintTexture } from '../../render/assets'
import type { Zone } from '../../world/zone'
import { along, blend, clamp, cos, ease, hills, mix, noise, pi, polar, sin, tau, type Point, type XZ } from '../../world/math'
import { bench, groveBelt, sailFlock } from '../../world/outdoors'
import { pedestrian, visitor } from '../../world/people'
import { letters } from '../../world/lettering'
import { cityRim, curbLine, flatDeck, pavement, rim, stoneSteps } from './kit'

const diskZ=16
const platform=2.24
const stringsY=2.516
const spanEnd=-46.44
const rampZ=-48.833
const crestZ=-57.33
const crest=9.48
const clay='#c48072'
const band='#dfd4b4'
const pale='#e4ddcf'

const deckHeight=(x:number,z:number,r=Math.hypot(x,z-diskZ))=>
  platform-1.575*ease(21.15,28.26,r)*ease(9,-1,z)

/** The palms sit below the violin, on the low promenade just above the water. */
function platformSlab(zone:Zone){
  const b=zone.b
  const p=(a:number,r:number,lift=0):Point=>{
    const [x,z]=polar(0,diskZ,r,a)
    return [x,deckHeight(x,z,r)+lift,z]
  }
  const radii=[0,20.3,21.15,22.39,23.66,24.83,26.03,27.3,27.89,28.156,29.72,32.4,33.42,33.855,33.934]
  for(let j=0;j<144;j++){
    const a=j*tau/144,d=(j+1)*tau/144
    for(let i=1;i<radii.length;i++){
      const r=radii[i-1],q=radii[i]
      const points=[p(a,r),p(d,r),p(d,q),p(a,q)] as [Point,Point,Point,Point]
      const k=4.2,uv=points.flatMap(([x,,z])=>[x/k,z/k])
      if(i===1)b.batch('flagstone').surface(b.point(...points[0]),b.point(...points[2]),b.point(...points[3]),null,'#e9e1d3',[...uv.slice(0,2),...uv.slice(4)])
      else b.quad(...points,i===9?'#aeaba1':i===13?'#dfd3c1':'#e9e1d3','flagstone',uv)
    }
    const x=p(a,33.934),z=p(d,33.934)
    b.quad(x,z,[z[0],-.15,z[2]],[x[0],-.15,x[2]],'#a39984','brick')
    b.beam(p(a,33.923,-.05),p(d,33.923,-.05),.208,.187,'#c5bca7','slate')
  }
  zone.nav.decks.add(0,diskZ,33.94,33.94,(x,z)=>Math.hypot(x,z-diskZ)<33.93?deckHeight(x,z):-1e4)
  for(const side of [-1,1]){
    const point=(j:number):XZ=>[side*21.072*sin(.122+j*.09),diskZ-21.072*cos(.122+j*.09)]
    for(let j=0;j<9;j++)curbLine(zone,point(j),point(j+1),platform,platform,.807)
  }
}

/** The pole is the tailpiece of the violin, at the south end of its four strings. */
function flag(zone:Zone){
  const canvas=paintTexture(480,320,ctx=>{
    ctx.fillStyle='#df2425';ctx.fillRect(0,0,480,320);ctx.scale(16,16)
    ctx.fillStyle='#ffde39'
    for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
      const bearing=r===3?-pi/2:Math.atan2(5-y,5-x)
      ctx.beginPath()
      for(let i=0;i<10;i++){
        const a=bearing+i*pi/5,w=r*(i%2?.381966:1)
        ctx.lineTo(x+w*cos(a),y+w*sin(a))
      }
      ctx.closePath();ctx.fill()
    }
  })
  const m=new MeshLambertMaterial({map:canvas,side:DoubleSide})
  zone.textures.add(canvas);zone.privateMaterials.add(m)
  const g=new PlaneGeometry(1.95,1.3,18,6),mesh=new Mesh(g,m)
  mesh.position.set(-.037,stringsY+11.661,30.62);mesh.rotation.y=pi
  mesh.name='琴身南端 · 旗台'
  zone.group.add(mesh)
  const pos=g.getAttribute('position')
  zone.animate.push(t=>{
    for(let j=0;j<=6;j++)for(let i=0;i<=18;i++){
      const u=i/18,v=.5-j/6
      const a=u*8.57+.721*v-3.06*t,c=sin(a)*.118+.047*sin(a*1.743+t*.57)
      pos.setXYZ(j*19+i,u*(1.877+.036*sin(a*.5)),1.3*v+u*(.034*cos(a)-.116),u*c)
    }
    pos.needsUpdate=true;g.computeVertexNormals()
  })
}

/** The lower street wall and planted forecourt are visible inland from the bridge. */
function squareEdge(zone:Zone){
  const {b,grove:g,rng:r}=zone
  for(const side of [-1,1]){
    for(let j=0;j<34;j++){
      const a=.11+j*.074
      const x=side*(39.13+r.range(0,1.73))*sin(a),z=diskZ+39.16*cos(a)
      if(z<11)continue
      const y=zone.h(x,z)
      if(y<0)continue
      g.tree(x,z,r.range(3.31,5.56),j%3===0?'palm':'broad',{base:y,far:j%4!==2})
      g.shrub(x,z,1.76,'#527537',j%2?'#cc756f':undefined)
    }
    for(let i=0;i<3;i++){
      const x=side*(38.6+2.63*i),z=25+i*4
      g.tree(x,z,r.range(5.51,7.84),'broad',{far:true})
    }
    for(let j=0;j<32;j++){
      const x=side*(34.73+j*1.261),z=12.49+.29*sin(j*.487)
      if(j%2===0)g.tree(x,z,r.range(3.537,6.55),'broad',{far:true})
      if(j%3===1)g.shrub(x,z,2.348,'#577437')
    }
  }
  b.box(0,1.937,56.71,153,.733,11.46,'#898987','gravel')
  for(const z of [51.1,62.31])b.box(0,2.368,z,142,.129,.257,'#d5cdbd','plain')
  b.box(0,2.318,56.65,148,.018,.171,'#deb267')
  for(let j=0;j<34;j++)for(const side of [-1,1]){
    b.box((j-16)*4.61,2.311,56.71+2.748*side,2.35,.021,.101,'#efeadb')
  }
  for(let j=0;j<15;j++){
    const x=(j-6)*8.394,z=72+.59*sin(2.1*j)
    const high=r.range(7.41,11.53),w=7.641
    const col=r.pick(['#ded5bd','#d1d0c6','#c3c1b1','#e0cec5'])
    b.box(x,2+high*.5,z,w,high+.75,8,col,'facade')
    b.box(x,1.951+high,z,w+.288,.304,8.521,'#cdbca4')
    b.box(x,high+2.624,z-.67,w-.63,1.33,6.248,'#c5b39e','facade')
    for(const side of [-1,1]){
      const u=x+side*(w/2+.264)
      b.quad([x,high+3.69,z-4.41],[u,high+2.141,z-4.41],[u,high+2.141,z+4.41],[x,high+3.69,z+4.41],'#946961','metalRoof')
      b.box(x+side*3.147,high*.5+2.12,z-4.1,.627,high,.418,'#d6ccbe','plaster')
    }
    b.box(x,high*.581+2.08,z-4.3,1.421,high*.85,.721,'#91a6a6','glass')
    b.box(x,3.55,z-4.02,w-.81,2.67,.178,'#567076','glass')
    g.tree(x,63.58,r.range(3.53,6.49),'broad',{far:true})
  }
  const x=-31.7,z=78.437
  b.cyl(x,1.55,z,8,13.77,'#abc1c3','glass',34)
  for(let i=0;i<=6;i++)b.cyl(x,2.35+i*2.157,z,8.175,.767,'#c8beb0','plaster',36)
  b.cyl(x,14.66,z,6.754,1.534,'#c7c0b8','steel',36)
}

/** The red violin is paving in the public square. The neck continues across the lake. */
function instrument(zone:Zone){
  const {b,nav}=zone
  const side=new Shape()
  side.moveTo(0,-22.126)
  side.bezierCurveTo(7.15,-22.126,12.74,-20.39,12.4,-14.26)
  side.bezierCurveTo(12.31,-11.23,11.31,-10.65,11.65,-6.92)
  side.bezierCurveTo(9.02,-6.56,7.42,-6.3,7.42,-2.48)
  side.bezierCurveTo(7.4,2.81,7.02,4.47,11.43,5.32)
  side.bezierCurveTo(11.22,8.56,15.16,10.52,14.04,15.69)
  side.bezierCurveTo(12.81,20.19,7.07,21.83,0,21.83)
  const points=side.getPoints(15)
  const contour:XZ[]=[...points.map(p=>[p.x,p.y+diskZ] as XZ),
    ...points.slice(1,-1).reverse().map(p=>[-p.x,p.y+diskZ] as XZ)]
  pavement(b,contour,stringsY,clay,'flagstone',.285)
  const widths=Array.from({length:443},(_,i)=>{
    const v=i*.1-22.13
    const next=points.findIndex(p=>p.y>=v)
    if(next<1)return 0
    const a=points[next-1],c=points[next]
    return mix(a.x,c.x,(v-a.y)/(c.y-a.y))
  })
  nav.decks.add(0,diskZ,15,22.5,(x,z)=>{
    const j=Math.round((z-diskZ+22.13)*10)
    return Math.abs(x)<(widths[j]??0)?stringsY:-1e4
  })
  for(let j=0;j<contour.length;j++){
    const a=contour[j],c=contour[(j+1)%contour.length]
    if(Math.max(Math.abs(a[0]),Math.abs(c[0]))<2.72&&a[1]<0)continue
    b.beam([a[0],stringsY,a[1]],[c[0],stringsY,c[1]],.23,.046,'#8a6456','slate')
    b.beam([a[0],platform+.13,a[1]],[c[0],platform+.13,c[1]],.37,.25,'#af9885','slate')
  }
  // Two mirrored, curled sound holes inset in the stone.
  for(const dir of [-1,1]){
    const curve=new SplineCurve([[2.79,-1.32],[3.36,-2.12],[4.52,-1.7],[4.68,.12],
      [4.68,2.98],[4.77,5.14],[5.56,6.09],[6.65,5.93],[7.3,4.9]].map(([x,z])=>new Vector2(dir*x,z+diskZ)))
    const ribbon:XZ[]=[],other:XZ[]=[]
    for(let j=0;j<=44;j++){
      const t=j/44,p=curve.getPoint(t),a=curve.getTangent(t)
      const w=.401+.135*sin(t*pi)+.317*ease(.823,1,t)
      ribbon.push([p.x+w*a.y,p.y-w*a.x]);other.push([p.x-w*a.y,p.y+w*a.x])
    }
    pavement(b,[...ribbon,...other.reverse()],stringsY+.023,'#3c4148','slate')
    for(const [x,z,rad] of [[2.79,-1.32,.823],[7.3,4.9,1.013]]){
      b.cyl(x*dir,stringsY+.024,diskZ+z,rad,.009,'#373e48','slate',28)
    }
  }
  rim(b,0,diskZ,stringsY+.005,11.972,12.142,.01,'#b39384','slate')
  // Longitudinal inlay: four cream-coloured strings, no piano keyboard.
  for(const x of [-1.537,-.512,.512,1.537]){
    b.box(x,stringsY+.026,-8.556,.12,.029,75.769,band,'plaster')
  }
  b.box(0,stringsY+.08,30.62,3.744,.146,3.337,'#8b4b40','slate')
  b.box(0,stringsY+.243,30.62,3.285,.199,2.94,'#bb7861','slate')
  b.box(0,stringsY+.398,30.62,2.771,.126,2.57,'#95564d')
  b.cyl(0,stringsY+.46,30.62,.276,.517,'#656a6e','steel',16,.136)
  b.cyl(0,stringsY+.9,30.62,.093,11.6,'#b2b2ac','steel',13,.047)
  b.oval(0,stringsY+12.526,30.62,.082,.094,.082,'#e0b45f','steel')
  flag(zone)
  nav.wall(0,30.62,3.8,3.41)
  b.quad([-1.434,stringsY+.02,32.35],[1.434,stringsY+.02,32.35],[.593,stringsY+.02,37.54],[-.593,stringsY+.02,37.54],'#577538','meadow')
  for(let j=0;j<6;j++)zone.grove.shrub(0,32.43+j*.828,.871,'#5c813c',undefined,stringsY)
  nav.rail([0,32.42],[0,36.84],.84)
  // Recessed ring of planting beneath the road edge, broken by stone crossings.
  for(let j=0;j<12;j++){
    const a=.093+j*(pi-.186)/12,c=a+(pi-.186)/12-.066
    rim(b,0,diskZ,platform,30.61,33.62,.034,'#516853','plain',a,c,5)
    rim(b,0,diskZ,platform+.04,31,32.27,.217,'#5e8233','meadow',a,c,6)
    rim(b,0,diskZ,platform,30.49,30.69,.12,pale,'plaster',a,c,6)
    for(let i=0;i<4;i++){
      const [x,z]=polar(0,diskZ,31.63,mix(a,c,(i+.5)/4))
      zone.grove.shrub(x,z,.653,'#669335',j%3===1?'#d88c71':undefined,platform+.144)
    }
  }
  for(const dir of [-1,1]){
    for(let j=-2;j<3;j++){
      const a=pi*(dir<0?1:0)+j*.178-.079,c=a+.153
      rim(b,0,diskZ,platform+.004,23.68,25.63,.198,'#567744','meadow',a,c,4)
      for(let i=0;i<5;i++){
        const [x,z]=polar(0,diskZ,24.67,mix(a,c,(i+.5)/5))
        zone.grove.shrub(x,z,.697,'#63863f',undefined,platform+.129)
      }
    }
  }
}

function bridge(zone:Zone){
  const {b,nav}=zone
  const end=-5.11,length=end-spanEnd,center=(end+spanEnd)*.5,width=5.29
  b.box(0,stringsY-.259,center,width+.12,.48,length,'#c3bfb6','plaster')
  b.box(0,stringsY-.067,center,width,.108,length,clay,'flagstone')
  nav.platform(0,center,stringsY,width,length+.028)
  const wetEnd=-5.03,interval=(wetEnd-spanEnd)/8
  for(const dir of [-1,1]){
    const x=dir*(width/2-.069)
    b.box(x,stringsY-.229,center,.192,.185,length,'#fff4d7','plaster')
    b.box(x,stringsY-.411,center,.184,.035,length,'#ffb864','edgeLight')
    // The low arched beam springs from plain rectangular piers.
    for(let i=0;i<8;i++){
      const a=spanEnd+interval*i
      b.box(x*.92,.33,a,.471,1.866,.487,'#c2c0b5','plaster')
      const p=(j:number):Point=>[x,1.09+.742*sin(j*pi/13),a+interval*j/13]
      for(let j=0;j<13;j++){
        const q=p(j),v=p(j+1)
        b.quad(q,v,[x,2.064,v[2]],[x,2.064,q[2]],'#bab9ae','plaster')
        b.beam(q,v,.28,.097,'#ded8ce')
      }
    }
    // Two tuning pegs on either side of the neck form small viewing balconies.
    for(const z of [-40.73,-34.47]){
      const u=dir*3.836
      b.cyl(u,stringsY-.517,z,1.772,.496,'#ded6c8','flagstone',24)
      nav.decks.add(u,z,1.736,1.736,(a,c)=>Math.hypot(a-u,c-z)<1.69?stringsY:-1e4)
      b.cyl(u,-.06,z,.638,3.739,'#cbcbbe','plaster',24)
      b.cyl(u,3.671,z,.711,.108,'#d9d5c9','plain',24)
      b.cyl(u,3.792,z,.703,.032,'#eeb669','edgeLight',24)
      b.cyl(u,3.824,z,.689,.083,'#e7dece','plain',24)
      nav.disk(u,z,.881)
      for(let j=0;j<=9;j++){
        const a=(j/9-.5)*4.619
        const px=u+dir*1.646*cos(a),pz=z+1.646*sin(a)
        b.cyl(px,stringsY,pz,.044,.91,pale,'plaster',6)
        if(j){
          const c=((j-1)/9-.5)*4.619
          for(const h of [.19,.8])b.beam([px,stringsY+h,pz],[u+dir*1.646*cos(c),stringsY+h,z+1.646*sin(c)],.102,.097,pale)
        }
      }
    }
    for(const [a,c] of [[spanEnd,-42.11],[-39.37,-35.91],[-33.08,end]]){
      curbLine(zone,[x,a],[x,c],stringsY,stringsY,.874)
    }
    for(let j=0;j<9;j++){
      const z=-6.211-j*4.78
      if(z<-33&&z>-42.31)continue
      b.box(x-dir*.088,stringsY+.144,z,.047,.064,.234,'#eed296','edgeLight')
      b.light(x,stringsY+.304,z,.673)
    }
    // Low, square landing below the viewing balconies.
    for(const z of [-40.82,-34.61]){
      b.box(dir*5.46,.369,z,5.47,.27,2.488,'#d8cdbb','flagstone')
      b.box(dir*5.39,.483,z,5.62,.092,2.57,'#e0d4bf','slate')
    }
    b.box(dir*7.17,.408,-37.65,1.341,.271,5.78,'#e9dbc3','flagstone')
    curbLine(zone,[dir*8.117,-41.991],[dir*8.117,-33.457],.531,.531,.693)
    for(const z of [-41.991,-33.457])curbLine(zone,[dir*3.119,z],[dir*8.117,z],.531,.531,.693)
  }
  for(let i=0;i<8;i++){
    const z=spanEnd+interval*i
    b.box(0,1.383,z,width-.451,.283,.511,'#bfbcb2','plaster')
  }

  // A short amber wash follows the walker and changes note at each paving course.
  const mat=new MeshBasicMaterial({color:'#ffdf80',transparent:true,opacity:0,depthWrite:false})
  zone.privateMaterials.add(mat)
  const trace=new Mesh(new PlaneGeometry(4.48,1.07),mat)
  trace.position.y=stringsY+.058;trace.rotation.x=-pi/2;trace.renderOrder=6;trace.name='琴弦步道'
  trace.visible=false;zone.group.add(trace)
  let current=-1,litAt=-24
  zone.onWalk=(x,z)=>{
    const k=Math.floor((-8-z)/2.635)
    const note=Math.abs(x)<2.5&&k>=0&&k<14?k:-1
    if(note!==current&&note>=0){
      zone.note?.(note)
      litAt=zone.sky.shared.clock.value
      trace.position.z=-8-(note+.5)*2.635
    }
    current=note
  }
  zone.animate.push(t=>{
    const a=clamp((t-litAt)*1.57)
    mat.opacity=.246*(1-a)**2
    trace.visible=a<1
    trace.scale.y=1+1.4*a
  })
}

/** Static, faceless patinated-metal silhouette. */
function monument(zone:Zone){
  const b=zone.b
  const bronze='#425c55',dark='#374941'
  const z=crestZ
  b.at(0,crest,z,0,()=>{
    for(const [h,w,d,c] of [[0,3.79,.18,'#793329'],[.18,3.37,.188,'#883d32'],[.365,3.09,.846,'#a64a3b'],
      [1.211,3.21,.135,'#8f4037'],[1.351,2.881,2.179,'#9e473d'],[3.521,3.12,.167,'#662621'],[3.688,3.32,.193,'#ad574c']] as const){
      b.box(0,h+d*.5,0,w,d,w*.928,c,'slate')
    }
    for(const s of [-1,1])for(const e of [-1,1]){
      b.box(s*1.277,3.934,e*1.23,.317,.106,.23,'#47494a','steel')
      b.box(s*1.277,3.997,e*1.23,.219,.036,.171,'#ffdc88','edgeLight')
      b.light(s*1.24,1.46,e*1.61,.973)
    }
    b.at(0,3.795,.021,.146,()=>{
      for(const s of [-1,1]){
        const knee:Point=[.043+.213*s,1.012,s*.093]
        const boot:Point=[-.167+.279*s,.182,-.11*s]
        b.oval(boot[0],boot[1],boot[2]+.08,.151,.111,.267,dark,'verdigris',11,6)
        b.stick(boot,knee,.115,.141,bronze,'verdigris',11)
        b.stick(knee,[.267+.177*s,1.819,.068],.146,.187,bronze,'verdigris',10)
      }
      // Tapered coat with a rippled hem and pleats worked into the brass.
      const shell=[[1.22,.29,.617,.38],[1.65,.191,.512,.364],[2.091,.116,.362,.255],
        [2.347,.086,.321,.261],[2.69,.086,.477,.262],[2.829,.093,.458,.198],[2.979,.126,.191,.168]]
      const point=(i:number,j:number):Point=>{
        const [h,x,rx,rz]=shell[i],a=j*tau/24
        const k=(i===0?.138:.072)*sin(8*a)+(i===0?.078:0)*cos(4*a)
        return [x+rx*cos(a)*(1+k),h+(i===0?.097:0)*sin(3*a),rz*sin(a)*(1+k)]
      }
      for(let i=0;i<shell.length-1;i++)for(let j=0;j<24;j++){
        b.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),bronze,'verdigris')
      }
      b.oval(.131,3.136,.073,.229,.302,.241,bronze,'verdigris',15,11,.048,-.239)
      const arm=(a:Point,c:Point,d:Point)=>{
        b.stick(a,c,.176,.124,bronze,'verdigris',9)
        b.oval(...c,.131,.137,.125,bronze,'verdigris')
        b.stick(c,d,.13,.071,bronze,'verdigris',9)
        b.oval(...d,.083,.117,.089,bronze,'verdigris',10,6)
      }
      arm([.474,2.746,.05],[.934,2.716,.234],[.983,3.152,.456])
      arm([-.306,2.725,.054],[-.774,2.856,.512],[-.652,3.304,.53])
      b.oval(.273,2.983,.367,.262,.116,.159,dark,'verdigris')
      b.oval(.596,3.077,.42,.216,.09,.14,dark,'verdigris')
      b.stick([.353,3.054,.419],[1.302,3.244,.519],.061,.036,dark,'verdigris')
      b.oval(1.321,3.249,.52,.083,.061,.061,dark,'verdigris')
      b.stick([-.659,3.311,.528],[.773,3.018,.436],.017,.012,dark,'verdigris')
    },1.44)
  })
  zone.nav.wall(0,z,3.96,3.84)
  zone.label('聂 耳',[0,crest+2.394,z+1.356],.492,1.443,0,'#ddaf82','transparent')
}

function mountain(zone:Zone){
  const {b,grove:v,nav,rng:r}=zone
  const hill=(x:number,z:number)=>zone.h(x,z)
  stoneSteps(zone,[0,spanEnd+.05],[0,rampZ],6.64,stringsY,3.13,4,false)
  for(const s of [-1,1]){
    const a:XZ=[s*2.3,rampZ+.21],b1:XZ=[s*7.83,-52.18],b2:XZ=[s*7.79,-54.15],d:XZ=[s*5.535,-57.28]
    stoneSteps(zone,a,b1,2.14,3.078,6.56,20)
    stoneSteps(zone,b2,d,2.14,6.56,crest,17)
    // Mitred landings leave both flights clear, even at the tight inner corners.
    const p1=along(a,b1,.997,s*1.07),p2=along(a,b1,.997,-s*1.07)
    const q1=along(b2,d,-.003,s*1.07),q2=along(b2,d,-.003,-s*1.07)
    const landing:XZ[]=[p2,p1,[9.51*s,-52.12],[9.618*s,-53.74],q1,q2]
    pavement(b,landing,6.56,'#d9ccb2','flagstone',3.69)
    flatDeck(zone,landing,6.56)
    for(let i=1;i<4;i++)curbLine(zone,landing[i],landing[i+1],6.56,6.56,.844)
    const inner=along(b2,d,.996,-s*1.07),outer=along(b2,d,.996,s*1.07)
    const summit:XZ[]=[inner,outer,[5.77*s,-59.121],[2.896*s,-59.12],[2.896*s,-55.24],[4.6*s,-55.24]]
    pavement(b,summit,crest,'#d8d1c1','flagstone',3.83)
    flatDeck(zone,summit,crest)
    curbLine(zone,outer,summit[2],crest,crest,.844)
    for(let i=0;i<7;i++){
      const x=s*(1.51+i*.523),z=rampZ-1.211-i*.394
      v.shrub(x,z,.678,'#c9d446',undefined,Math.max(3.3,hill(x,z)))
    }
  }
  b.box(0,3.557,-49.671,4.073,1.059,.393,'#e4cfad','flagstone')
  b.box(0,4.081,-49.671,4.253,.137,.503,'#edddb7','slate')
  nav.wall(0,-49.671,4.06,.428)
  // The four freestanding scarlet characters follow the crest instead of a plaque.
  for(const [i,letter] of Array.from('聂耳广场').entries()){
    const x=(i-1.5)*3.341,z=-52.486-.069*Math.abs(x)
    const y=8.381-.069*Math.abs(x)
    const mesh=letters(zone,letter,[x,y,z],2.341,2.132,-x*.036,'#e62529',.16,true)
    mesh.name='聂耳广场 · '+letter
    b.box(x,y-1.143,z-.17,.124,1.087,.146,'#334738','steel')
    b.light(x,y-.561,z+.533,.859)
  }
  const field=[
    [-49.82,1.86,3.843],[-50.62,2.83,4.759],[-51.49,4.013,5.947],
    [-52.45,5.31,6.586],[-53.72,6.063,7.943],[-54.37,5.392,8.93],[-55.38,4.51,9.42]
  ]
  for(let i=1;i<field.length;i++){
    const [a,w1,l]=field[i-1],[c,w2,h]=field[i]
    b.quad([-w1,l,a],[w1,l,a],[w2,h,c],[-w2,h,c],i>3?'#4d7430':'#78a537','meadow')
    for(const s of [-1,1]){
      b.quad([s*w1,l,a],[s*w2,h,c],[s*w2,h-2.1,c],[s*w1,l-2.1,a],'#547231','meadow')
    }
    const n=Math.ceil(w2*3.19)
    for(let j=0;j<n;j++){
      const x=w2*(j+.5)/n*2-w2,z=c+r.range(-.126,.186)
      if(i<3&&Math.abs(x)<w2-.619)continue
      const tint=i<3?'#aac435':i===3?'#688e23':'#36592c'
      v.shrub(x,z,r.range(.674,1.161),tint,i>3&&j%4===1?'#b8453b':undefined,h-.272)
    }
  }
  b.cyl(0,crest-3.627,crestZ-2.96,6.46,3.612,pale,'flagstone',34)
  nav.decks.add(0,crestZ-2.96,6.47,6.47,(x,z)=>Math.hypot(x,z-crestZ+2.96)<6.46?crest-.014:-1e3)
  b.box(0,crest-.08,crestZ-1.58,10.32,.166,5.88,'#e4cec4','flagstone')
  nav.platform(0,crestZ-1.58,crest+.006,10.296,5.876)
  monument(zone)
  for(let j=0;j<97;j++){
    const x=r.range(-36.41,17.2),z=r.range(-79,-44.9)
    if(Math.abs(x)<10.21&&z>-67.2||hill(x,z)<.418)continue
    v.tree(x,z,r.range(3.32,7.5),r.pick(['broad','banyan','broad']),{far:j>18})
  }
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const x=s*(11.96+i*1.19),z=-52.35-1.02*i
    if(hill(x,z)>.34)v.tree(x,z,r.range(7.7,11.72),'broad',{far:i%3!==1})
  }
  for(let i=0;i<126;i++){
    const s=i%2?1:-1,x=s*r.range(8.77,22.58),z=r.range(-59.287,-44.5)
    if(hill(x,z)<.09)continue
    v.shrub(x,z,r.range(.8,2.1),'#486b38',i%3?'#df5478':'#e68cb2')
  }
}

function theatre(zone:Zone){
  const {b}=zone
  const cx=-64,cz=40,w=21.7
  b.at(cx,1.02,cz,pi*.624,()=>{
    b.box(0,2.93,0,43,8.46,19,'#57727c','glass')
    b.box(-4.8,5.66,-4,25,12.77,15.79,'#d7d1ca','metalRoof')
    for(let s=0;s<2;s++){
      const h=s?9.14:7.18
      b.cyl(11.5-s*19.7,h/2,-1,8.31,h*.56,'#d0c8be','plaster',36)
    }
    for(let j=0;j<=24;j++){
      const x=(j/24-.5)*2*w
      const d=10.71+.067*x-.0046*x*x
      b.box(x,3.78,d,.126,7,.18,'#afb4b4','steel')
      if(j%3===0)b.cyl(x,0,d+.91,.166,7.76,'#d7d1c6','plaster',12)
      if(j===24)continue
      const x2=x+w/12,u=10.71+.067*x2-.0046*x2*x2
      b.quad([x,0,d],[x2,0,u],[x2,7,u],[x,7,d],'#6e8994','glass')
      for(const y of [2.9,5.21,6.91,8.412]){
        b.beam([x,y,d+.08],[x2,y,u+.08],y>6?.837:.122,y>6?.597:.146,'#c4c5bd','steel')
      }
      b.beam([x,7.656,d],[x2,7.656,u],2.54,1.288,'#cfc9b9','metalRoof')
    }
    const p=b.point(-5.7,9.86,10)
    letters(zone,'聂耳大剧院',[p.x,p.y,p.z],10.14,1.638,pi*.624,'#c4423c',.121)
    const q=b.point(12,8.193,11.3)
    letters(zone,'玉溪市图书馆',[q.x,q.y,q.z],9.828,1.081,pi*.624,'#bc5348',.071)
  })
}

export function plaza(zone:Zone){
  const {b,grove:g,rng:r,nav}=zone
  const h=(x:number,z:number)=>{
    const rad=Math.hypot(x,z-diskZ)
    const disk=deckHeight(x,z,rad)-.103-ease(32.61,35.28,rad)*5.08
    const mainland=2.148-ease(17.1,6.24,z+.122*Math.abs(x))*5.526
    const peninsula=Math.hypot((x+5.73)*.746,z+61.21)
    const bank=ease(19.51,14.04,peninsula)
    const axis=ease(-48.9,-56.78,z)
    const hill=(2.61+axis*5.981+noise(x*.164,z*.18)*.42)*
      (1-ease(6.82,21.41,Math.abs(x)))
    let ground=Math.max(disk,mix(-3.14,hill,bank),mainland)
    if(Math.abs(x)<9.8&&z<-45.4&&z>-58.4){
      const green=ease(-48.88,-53.93,z)*ease(7.14,3.77,Math.abs(x))*1.18
      const maxY=clamp((rampZ-z)*.684+3.06,2.258,9.46)
      ground=Math.min(ground+green,maxY)
    }
    const outside=ease(77,94,Math.hypot(x,z)+5.71*sin(.057*x+.041*z))
    return mix(ground,3.6+6*ease(91,154,Math.hypot(x,z))+hills(x*.046,z*.043)*1.91,outside)
  }
  zone.land(h,(x,z,y)=>{
    const k=ease(.21,1.21,y)
    return [blend('#d8bf93','#77a549',k+.057*noise(x*.3,z*.27)),k,.05,0]
  },'lotus')
  nav.within=(x,z)=>Math.abs(x)<43&&z>-67.21&&z<53.61
  platformSlab(zone)
  instrument(zone);bridge(zone);mountain(zone);theatre(zone);squareEdge(zone)
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const a=.151+i*.104
      const x=side*32.683*sin(a),z=diskZ-32.683*cos(a)
      g.tree(x,z,r.range(2.771,3.741)*(side<0&&i>=3&&i<=6?.551:.931),'palm',{base:deckHeight(x,z),hue:'#578446'})
    }
    for(const z of [-5,27.68]){
      const x=side*(z>0?20.44:13.04)
      const ledge=platform+.528
      b.box(x,platform-.243,z,2.2,1.541,2.22,'#a39983','flagstone')
      b.box(x,ledge,z,2.296,.137,2.317,'#c2b49d','flagstone')
      b.box(x,ledge+.073,z,1.964,.044,1.941,'#67583c','earth')
      for(let j=0;j<4;j++)b.box(x,ledge-.317-j*.321,z,2.214,.02,2.233,'#7e7566','plain')
      g.shrub(x,z,1.337,'#547c37','#e86c89',platform+.49)
      nav.wall(x,z,2.21,2.26)
    }
    for(let i=0;i<4;i++)bench(zone,side*23.18,6.67+i*6.51,-side*pi/2,platform)
    for(let i=0;i<8;i++){
      const a=(i+.5)*.358
      const x=side*30.127*sin(a),z=diskZ-30.127*cos(a)
      b.light(x,platform+.424,z,.916)
    }
    const x=side*17.37,z=41.61
    b.cyl(x,platform,z,.149,13.73,'#cdcac3','steel',10,.087)
    b.box(x,platform+13.618,z,1.83,.196,.571,'#a7b0ac','steel')
    for(let j=-2;j<=2;j++)b.box(x+.33*j,platform+13.667,z-.286,.267,.453,.219,'#fdf8d8','edgeLight')
    nav.disk(x,z,.41)
    b.light(x,platform+.734,z,2.327)
  }
  // Azalea border on the western strand.
  for(let j=0;j<162;j++){
    const a=r.range(-2.84,-1.96)
    const [x,z]=polar(0,diskZ,r.range(30.39,32.96),a)
    g.shrub(x,z,r.range(.67,1.57),'#537938',r.pick(['#ec8cb2','#f38bc5','#c95181','#cc4171']),deckHeight(x,z)+.096)
    if(j%12===0&&z<-.3)g.shadow(x,deckHeight(x,z)+.026,z,3,2)
  }
  for(let i=0;i<54;i++){
    const [x,z]=polar(0,diskZ,34.26,pi+pi*i/54)
    if(Math.abs(x)>2.34)zone.rock(x,z,.814,.64,.642,.017,'#8b8572',false)
  }
  visitor(zone,421,[1.86,stringsY,-26.96],1.502,'photos')
  visitor(zone,254,[14.82,platform,16.51],.739,'chat')
  visitor(zone,378,[15.57,platform,17.21],-2.13,'chat')
  visitor(zone,187,[-23.18,platform,19.69],pi/2,'seated',false)
  visitor(zone,434,[-15.646,platform,21.91],1.126,'photos')
  pedestrian(zone,84,[[-1.121,-9.53],[-1.743,-10.716],[-1.783,-26],[-1.734,-41.571],[-1.131,-42.772],[-.772,-37.71],[-.833,-19.212]],.351,1.183)
  pedestrian(zone,907,[[-16.712,20.35],[-15.249,13.173],[-16.617,5.747],[-17.946,8.538],[-18.672,13.058],[-18.365,17.371]],.644,1.053)
  pedestrian(zone,571,[[17.312,28.41],[13.493,33.27],[8.81,36.29],[6.981,39.691],[15.97,36.74]],.73,.964)
  for(let j=0;j<86;j++){
    const a=pi*(1.13+.794*j/86),[x,z]=polar(0,0,91.71+4.014*sin(3.17*j),a)
    if(h(x,z)<.2)continue
    g.tree(x,z,r.range(3.55,6.99),'broad',{far:true})
    if(j%2)g.shrub(x,z,2.437,'#597335')
  }
  groveBelt(zone,244,88,122,'mixed')
  cityRim(zone,103,188,.88)
  sailFlock(zone,[16,-13],19.55,9.17,8)
}
