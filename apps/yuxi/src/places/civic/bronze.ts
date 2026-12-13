import { MeshPhongMaterial } from 'three'
import { finishTexture } from '../../render/craft'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { downlight, lamp, lid, placard } from './gallery'
import { rim } from './kit'

const alloy='#898064'
const brass='#bc9b60'
const oxide='#56675d'
const patina='verdigris'
const iron='#29292c'
const floor=3.811

/** Small lost-wax figures. The animals move clockwise around the outer edge of the drum. */
function animal(b:Builder,ox:boolean){
  const col=ox?oxide:alloy
  const l=(a:Point,c:Point,d:Point,w:number)=>{b.stick(a,c,w,w*.812,col,patina,7);b.stick(c,d,w*.856,w*.624,col,patina,7)}
  const h=ox?.032:.053
  b.oval(0,h,0,.021,ox?.0195:.016,.044,col,patina,14,8,.017)
  b.oval(-.001,h,-.029,.019,.018,.018,col,patina,12,6)
  for(const s of [-1,1]){
    const x=s*.0127
    const toe:Point=[x,ox?.004:.009+.004*s,.036+.017*s]
    const heel:Point=[x,.005,-.037+.014*s]
    l([x,h-.003,.022],[x,h*.551,.029+.016*s],toe,ox?.005:.0068)
    l([x,h,-.024],[x,h*.473,-.036+.006*s],heel,.007)
    b.oval(...toe,.0031,.0036,.0053,col,patina,7,4)
    b.oval(...heel,.0034,.0037,.0059,col,patina,7,4)
  }
  if(ox){
    b.stick([0,h,.022],[0,.016,.047],.012,.009,oxide,patina,10)
    b.oval(0,.014,.052,.01,.01,.014,oxide,patina,10,6)
    for(const s of [-1,1])b.stick([0,.02,.054],[.019*s,.024,.061],.0037,.001,brass,patina,7)
    b.line([[0,.032,-.04],[0,.021,-.05],[0,.007,-.056]],.0023,alloy,patina,6)
    return
  }
  b.stick([0,h,.027],[0,.082,.045],.016,.009,col,patina,11)
  b.oval(0,.082,.051,.01,.013,.013,col,patina,10,6)
  b.stick([0,.087,.052],[0,.077,.064],.009,.006,col,patina,9)
  for(const s of [-1,1]){
    b.stick([.006*s,.089,.048],[.009*s,.1,.042],.0037,.0006,col,patina,7)
    b.line([[s*.008,.079,.062],[s*.011,.072,.048],[s*.011,.081,.019]],.0014,brass,patina,5)
    b.oval(.007*s,.087,.056,.0028,.0021,.003,brass,patina,7,4)
  }
  for(let i=0;i<8;i++){
    const a=1.41+i*.376
    b.oval(0,.082+.012*sin(a),.044+.012*cos(a),.008,.0036,.0035,alloy,patina,7,4)
  }
  b.line([[0,.063,-.032],[0,.076,-.043],[0,.094,-.051],[0,.102,-.066],[0,.087,-.077],
    [0,.068,-.076],[0,.049,-.061],[0,.048,-.05]],.0044,alloy,patina,8)
  b.oval(0,.084,-.006,.012,.02,.012,alloy,patina,12,8,0,.08)
  b.oval(0,.11,-.002,.009,.011,.009,alloy,patina,12,8)
  b.oval(0,.119,-.003,.01,.004,.013,brass,patina,12,6)
  b.stick([0,.121,-.008],[0,.126,.003],.005,.0012,col,patina,8)
  b.stick([0,.094,-.006],[0,.071,-.012],.017,.021,alloy,patina,13)
  for(const s of [-1,1]){
    l([s*.012,.094,-.004],[s*.017,.081,.006],[s*.011,.082,.021],.0044)
    l([s*.008,.069,-.008],[s*.024,.056,.011],[s*.022,.038,.008],.0061)
    b.oval(.023*s,.037,.011,.004,.003,.006,alloy,patina,7,4)
    b.oval(.01*s,.106,-.001,.0018,.0032,.0034,brass,patina,6,4)
  }
}

/** Drum from Tomb 51, 39.7 cm across the face and 46.2 cm high including its figures. */
function riders(b:Builder){
  b.turn(0,0,0,[[.201,0],[.205,.007],[.17,.06],[.154,.094],[.147,.164],[.148,.216],[.156,.243],
    [.184,.263],[.197,.293],[.199,.317],[.192,.326],[.185,.335],[0,.335]],alloy,patina,68)
  for(const [y,r] of [[.011,.2],[.091,.156],[.096,.155],[.103,.152],[.188,.149],[.216,.15],[.238,.156],
    [.283,.194],[.291,.196],[.312,.199],[.318,.199],[.324,.197],[.333,.19]]){
    b.cyl(0,y,0,r+.001,.0026,brass,patina,52)
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12
    const p=(t:number,r:number):Point=>[cos(t)*r,.3376,sin(t)*r]
    b.tri(p(a,.078),p(a-.258,.021),p(a+.258,.021),'#d7b77a','plain')
    for(const t of [-.16,.16]){
      const d=a+t
      b.line([[cos(d)*.154,.098,sin(d)*.154],[cos(d)*.148,.18,sin(d)*.148],[cos(d)*.151,.218,sin(d)*.151]],.0013,brass,patina,4)
    }
    for(let i=0;i<8;i++){
      const t=a+i*tau/96
      b.stick([cos(t)*.198,.292,sin(t)*.198],[cos(t+.026)*.2,.311,sin(t+.026)*.2],.0016,.0016,brass,patina,4)
    }
  }
  for(const r of [.023,.079,.085,.094,.114,.124,.153,.164,.181])rim(b,0,0,.335,r,r+.0019,.0017,brass,patina,0,tau,54)
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const x=.043*u
      b.line([[s*.164,.254,x],[s*.193,.245,x],[s*.197,.211,x],[s*.172,.196,x],[s*.146,.203,x]],.005,alloy,patina,7)
    }
  }
  for(let j=0;j<4;j++){
    const a=.176+j*pi/2
    b.at(.134*cos(a),.336,.134*sin(a),-a,()=>{
      animal(b,j===3)
      if(j<3)b.cyl(0,.001,0,.0029,.039,'#b7bfaf','cabinet-glass',7)
    })
  }
}

function vessel(b:Builder,t:number){
  const dark=t%2?'#5a7468':'#806c4d'
  b.turn(0,0,0,[[.119,0],[.124,.017],[.092,.05],[.092,.067],[.135,.118],[.114,.172],
    [.068,.211],[.068,.267],[.081,.29],[.051,.292],[.031,.239]],dark,patina,24)
  for(const y of [.012,.264,.285])b.cyl(0,y,0,y<.02?.124:.076,.006,brass,patina,22)
  for(const s of [-1,1])b.line([[s*.066,.251,0],[s*.111,.261,0],[s*.125,.218,0],[s*.129,.143,0]],.007,alloy,patina,7)
}

function ornaments(b:Builder){
  for(const s of [-1,1]){
    const n=s<0?10:17,profile:[number,number][]=[]
    for(let i=0;i<n;i++){
      const r=.087+.005*sin(.42*i)
      profile.push([r,.018*i],[r+.002,.018*i+.014],[r-.004,.018*i+.018])
    }
    b.turn(s*.156,0,0,profile,alloy,patina,14)
    b.cyl(s*.156,.018*n,0,.087,.003,brass,patina,14)
  }
}

function display(zone:Zone,x:number,z:number,w:number,d:number,title:string,caption:string){
  const {b,nav}=zone
  const top=floor+1.048
  b.box(x,floor+.146,z,w+.127,.301,d+.138,'#212329','slate')
  b.box(x,floor+.294,z,w+.083,.042,d+.094,'#efd9af','displayCase')
  b.box(x,floor+.663,z,w-.116,.722,d-.106,'#ac9c87','plaster')
  b.box(x,top-.027,z,w-.118,.058,d-.101,'#ead9ba','displayCase')
  lid(zone,x,floor+.301,z,w,2.082,d,.012)
  b.box(x,floor+2.416,z,w+.037,.076,d+.038,'#252728','steel')
  for(const sx of [-1,1])for(const sz of [-1,1]){
    b.cyl(x+.341*w*sx,floor+2.356,z+.327*d*sz,.031,.032,'#fff1c3','ceilingLamp',8)
  }
  placard(zone,title,[x,floor+.872,z+d*.5-.019],Math.min(.588,w*.68),.154,0,caption,true)
  nav.wall(x,z,w+.117,d+.106)
  return top
}

function wallCabinets(zone:Zone,x:number,z:number,yaw:number,k:number){
  const b=zone.b
  const w=3.091
  b.at(x,floor,z,yaw,()=>{
    b.box(0,1.813,-.35,w,3.627,.124,'#23323c','slate')
    b.box(0,.403,.043,w,.812,.844,'#2c3a41','plain')
    b.box(0,2.961,.023,w,1.346,.8,'#222c32','slate')
    b.box(0,1.574,-.268,w-.27,1.528,.06,'#bbc8ba','displayCase')
    b.box(0,.852,.005,w-.16,.073,.717,'#d5cdb5','displayCase')
    b.box(0,2.327,.028,w-.157,.057,.647,'#f0ecd4','ceilingLamp')
    b.quad([-1.448,.823,.42],[1.448,.823,.42],[1.448,2.317,.42],[-1.448,2.317,.42],'#aecac9','cabinet-glass')
    for(const s of [-1,1])b.box(s*1.47,1.62,.067,.161,1.644,.831,'#293039','slate')
    for(let j=0;j<11;j++){
      b.beam([(j-5)*.274,2.426,.483],[(j-5)*.274,2.876,.739],.056,.063,'#30343b')
    }
    for(let j=0;j<4;j++){
      b.at((j-1.5)*.671,.891,.037,-.237*j,()=>{
        if((j+k)%3===0)ornaments(b)
        else vessel(b,j+k)
        b.box(0,.023,.228,.166,.057,.049,'#53605c')
      },.771+.159*((k+j)%4))
    }
    if(k%3===0){
      for(let j=0;j<5;j++){
        const z=-.211,h=1.776+.129*sin(j*2.216),x=(j-2)*.472
        b.at(x,h,z,0,()=>{
          b.box(0,0,0,.396,.496,.021,'#94aba7','displayCase')
          for(let t=0;t<15;t++){
            const a=t*tau/15,c=(t+1)*tau/15
            b.stick([.124*cos(a),.124*sin(a),.024],[.124*cos(c),.124*sin(c),.024],.017,.015,oxide,patina,6)
          }
          b.oval(0,.154,.026,.018,.058,.024,alloy,patina)
        })
      }
    }else{
      const side=k%2?1:-1
      b.box(side*.771,1.814,-.217,.851,.601,.034,'#446469','displayCase')
      const line=k%2?'青铜容器':'铜饰纹样'
      sign(zone,line,side*.771,1.847,-.188,.68,.18,{ground:'#446469',ink:'#f3e7c7',weight:500})
      for(let i=0;i<3;i++){
        const x=-side*(.158+.409*i)
        b.box(x,1.746,-.221,.359,.483,.028,'#bba987','displayCase')
        b.oval(x,1.803,-.186,.119,.133,.013,alloy,patina,11,6)
        for(let j=0;j<8;j++){
          const p=(a:number,r:number):Point=>[x+r*cos(a),1.803+r*sin(a),-.169]
          const a=j*pi/4
          b.tri(p(a,.099),p(a-.362,.043),p(a+.362,.043),brass)
        }
      }
    }
  })
  zone.nav.wall(x,z,w,.974,yaw)
}

export function antiquities(zone:Zone){
  const {b,nav}=zone
  b.box(0,floor-.197,-6.928,17.882,.393,18.543,'#3f3a39')
  nav.platform(0,-6.928,floor,17.814,18.61)
  const wood=new MeshPhongMaterial({map:finishTexture('timber'),vertexColors:true,specular:'#6a5a4a',shininess:19,emissive:'#22160f'})
  // Soft pools of light where the glazed plinths meet dark, polished floorboards.
  wood.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 floorUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      floorUV=(modelMatrix*vec4(transformed,1.)).xz;
      #include <project_vertex>
    `)
    shader.fragmentShader='varying vec2 floorUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=floorUV;
      vec2 leftCase=vec2(p.x+2.473,min(abs(p.y+4.311),abs(p.y+10.312)));
      vec2 rightCase=vec2(p.x-2.844,min(abs(p.y+8.161),abs(p.y+2.358)));
      float reach=min(dot(leftCase,leftCase),dot(rightCase,rightCase));
      float wash=exp(-.811*reach)*.176;
      float edgeLight=exp(-.63*pow(abs(7.-abs(p.x)),2.))*.064+smoothstep(10.,14.6,-p.y)*.098;
      outgoingLight+=vec3(1.,.614,.282)*wash+vec3(.361,.717,1.)*edgeLight;
      #include <opaque_fragment>
    `)
  }
  zone.surface('oak',wood)
  for(let j=-46;j<=46;j++){
    const x=.183*j
    b.box(x,floor-.019,-6.766,.181,.062,18.172,j%3===0?'#855e42':'#785d46','oak')
    for(let k=0;k<10;k++)b.box(x,floor+.013,-15.419+k*1.818+.641*sin(j*3.718),.179,.002,.007,'#634b38')
  }
  b.box(0,floor+3.669,-6.772,17.221,.141,18.461,'#121820')
  for(let j=-45;j<=45;j++){
    b.box(j*.184,floor+3.612,-6.831,.013,.161,18.209,'#333a42')
    b.box(0,floor+3.613,j*.196-6.91,16.857,.151,.014,'#333a42')
  }
  for(const s of [-1,1]){
    b.box(s*8.34,floor+1.823,-6.918,.519,3.736,18.447,'#252e35','slate')
    nav.wall(s*8.332,-6.918,.588,18.425)
    b.box(s*5.079,floor+1.76,2.103,6.72,3.76,.421,'#364048','slate')
    nav.wall(s*5.079,2.103,6.724,.428)
    for(let j=0;j<5;j++)wallCabinets(zone,s*7.64,-.182-j*3.207,-s*pi/2,j)
    for(let j=0;j<5;j++)downlight(zone,s*3.621,floor+3.556,-1-j*2.997,s*pi/2,.474)
  }
  b.box(0,floor+1.693,-15.692,16.817,3.981,.687,'#21343f')
  nav.wall(0,-15.692,16.869,.695)
  for(let j=-2;j<=2;j++)wallCabinets(zone,j*3.159,-14.98,0,j+3)
  // The line of waist-height window cases separates two narrow galleries.
  const divider=.663
  b.box(divider,floor+1.867,-6.982,.643,3.747,8.947,'#465056','slate')
  nav.wall(divider,-6.982,1.39,9.177)
  for(const s of [-1,1]){
    for(let k=0;k<5;k++){
      const z=-3.62-k*1.638
      b.at(divider+s*.341,floor,z,s*pi/2,()=>{
        b.box(0,1.532,0,1.433,.923,.162,'#171c25')
        b.box(0,1.524,.097,1.322,.787,.122,'#526578','displayCase')
        b.box(0,1.149,.224,1.363,.056,.163,'#bfc4bd','displayCase')
        b.box(0,1.891,.263,1.329,.031,.133,'#d5e3e6','displayCase')
        for(let j=-1;j<=1;j++)b.at(.421*j,1.186,.205,.216*j,()=>{
          if((k+j)%3)ornaments(b)
          else vessel(b,k)
        },.631+.038*j)
        b.quad([-.679,1.149,.372],[.679,1.149,.372],[.679,1.918,.372],[-.679,1.918,.372],'#f3f4f6','cabinet-glass')
      })
    }
  }
  const top=display(zone,-2.473,-4.311,1.044,.934,'三骑士铜鼓','李家山 51 号墓')
  b.at(-2.473,top,-4.311,.013,()=>riders(b))
  display(zone,2.844,-8.161,1.343,1.023,'牛虎铜案','造型复原 · 原件藏于云南省博物馆')
  // Set the model to the published length of 76 cm. The source GLB spans 4.3343 local units.
  zone.prop('oxTable',[2.858,top+.0034,-8.161],.082,.76/4.3343)
  for(const [x,z,i] of [[-2.473,-10.312,1],[2.844,-2.358,2]]){
    display(zone,x,z,1.014,.968,i===1?'青铜容器':'铜饰','古滇青铜文化')
    b.at(x,top,z,0,()=>{if(i===1)vessel(b,1);else ornaments(b)})
  }
  for(const [x,z] of [[-2.473,-4.311],[2.844,-8.161],[-2.473,-10.312],[2.844,-2.358]]){
    lamp(zone,[x-.157,top+1.161,z+.277],'#ffdfa9',5.431,4.847)
    b.light(x,floor+.453,z,.321)
  }
  b.at(-4.583,floor+2.022,1.787,pi,()=>{
    sign(zone,'古滇青铜文化',0,0,0,3.911,.736,{ground:iron,ink:'#e8c78c'})
  })
  lamp(zone,[-3.721,floor+2.361,-12.671],'#accbdc',14.813,7.416)
  lamp(zone,[-5.497,floor+2.588,-4.613],'#fae6d1',8.461,6.852)
  visitor(zone,262,[5.473,floor,-12.224],1.34,'shopper')
}
