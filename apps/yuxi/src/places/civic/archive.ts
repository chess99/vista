import { DoubleSide, MeshLambertMaterial } from 'three'
import { cos, pi, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { letters } from '../../world/lettering'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { downlight, lamp, lid, placard } from './gallery'
import { pavement, rim } from './kit'

const cx=1.74,cz=-17.91,radius=6.966
const floor=.968
const charcoal='#1d303e'
const turquoise='#5cb7b7'
const chalk='#e0dfd5'

/** Irregular flakes fixed to the upright panels, with exposed, chipped edges. */
function flake(zone:Zone,w:number,h:number,d:number,kind:number){
  const {b,rng:r}=zone
  const stone=r.pick(['#d29c69','#daa466','#dbb790','#bc8952','#a46638','#c79e75','#ebc49b'])
  const pts=Array.from({length:8},(_,i)=>{
    const a=(i+.421)*tau/8
    return [w*cos(a)*r.range(.763,1.189),h*sin(a)*r.range(.727,1.094),d] as Point
  })
  for(let i=0;i<8;i++){
    const a=pts[i],c=pts[(i+1)%8]
    const p:Point=[a[0]*.997,a[1]*.957,.01],q:Point=[c[0]*.99,c[1]*.951,.01]
    b.quad(a,c,q,p,shade(stone,.62),'rock')
    b.tri([0,0,d+.001],a,c,shade(stone,r.range(.913,1.076)),'rock')
    b.tri([0,-h*.29,.003],[a[0]*1.038,a[1]-h*.296,.003],[c[0]*1.032,c[1]-h*.296,.003],charcoal,'cabinet-shadow')
  }
  if(kind%5===0){
    b.oval(0,0,d+.005,w*.493,h*.493,.008,'#976744','plain',8,4,0,.177)
    b.line([[-w*.457,-h*.098,d+.008],[.003,0,d+.019],[w*.433,h*.161,d+.012]],.009,'#68422c','plain',4)
  }
}

function fossilDrawer(zone:Zone){
  const {b,nav}=zone
  b.cyl(cx,floor,cz,1.481,.979,'#152430','slate',48,1.726)
  b.cyl(cx,1.036,cz,1.524,.04,'#94dbdb','displayCase',54)
  b.cyl(cx,1.932,cz,1.811,.111,'#142130','steel',48)
  b.cyl(cx,2.032,cz,1.792,.035,'#1c3542','cabinet-top',48)
  nav.disk(cx,cz,1.967)
  b.at(cx,2.071,cz,0,()=>{
    for(let i=0;i<5;i++){
      const a=i*tau/5
      b.at(1.033*sin(a),0,1.033*cos(a),a,()=>{
        b.cyl(0,0,0,.441,.004,i===0?'#45b2ce':'#3e575e','displayCase',28)
        // Stacked outline of a thin shale slab with a shallow impression.
        const corners:XZ[]=[[-.351,-.076],[-.282,-.128],[-.117,-.142],[.26,-.151],[.312,-.092],
          [.358,-.019],[.333,.094],[.278,.148],[.131,.139],[-.216,.139],[-.298,.108]]
        pavement(b,corners,.081,i===0?'#c9935c':'#b48e68','rock',.059)
        for(let j=0;j<corners.length;j++){
          const [x,z]=corners[j],[u,v]=corners[(j+1)%corners.length]
          b.quad([x,.081,z],[u,.081,v],[u*.946,.092,v*.828],[x*.946,.092,z*.828],'#af7643','rock')
        }
        pavement(b,corners.map(([x,z])=>[x*.948,z*.832]),.092,'#c59462','rock')
        if(i===0){
          const p=(j:number,s:number):Point=>{
            const t=j/24,x=.219-.473*t
            const w=.067*Math.pow(Math.max(0,sin(t*pi)),.69)*(1.181-.576*t)
            return [x,.095,.027*sin(4.4*t-.64)+s*w]
          }
          for(let j=0;j<24;j++){
            b.quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),'#794426')
            if(j>3&&j<22){
              const a=p(j,-1),c=p(j,1),m=p(j-1,0)
              b.line([[a[0],.098,a[2]],[m[0],.099,m[2]],[c[0],.098,c[2]]],.0013,'#b1754a','plain',4)
            }
          }
          b.oval(.156,.101,.031,.005,.002,.004,'#623a1d','plain',8,4)
        }else{
          b.oval(0,.094,0,.159,.005,.083,'#87623c','plain',11,4)
          for(let k=0;k<9;k++)b.box(.021*k-.086,.101,0,.009,.005,.087,'#684326')
        }
        lid(zone,0,.013,0,.762,.207,.478,.004)
        if(i===0){
          b.box(0,-.01,.311,.493,.057,.201,'#263744')
          const m=zone.label('昆明鱼',[cx,2.095,cz+1.343],.403,.116,0,'#efefe0','transparent',-pi/2)
          m.name='昆明鱼标本模型'
        }
      })
    }
    b.cyl(0,.004,0,.168,.919,charcoal,'plain',17)
    for(let j=0;j<3;j++){
      const a=tau*j/3
      b.at(0,0,0,a,()=>{
        b.box(0,.522,.236,.787,.839,.043,'#132b3a','slate')
        sign(zone,'纳罗虫',0,.771,.261,.601,.184,{ground:'#142f42',ink:'#e7f9f9',weight:500})
        b.oval(0,.478,.263,.149,.114,.023,'#b0946b','displayCase',28,9)
        b.oval(0,.275,.263,.154,.167,.021,'#a18157','displayCase',28,9)
        for(let k=0;k<14;k++){
          const y=.162+.0271*k,w=.083-.022*cos(k*.473)
          b.oval(0,y,.292,.023,.012,.009,'#5b4631','plain',10,4)
          for(const s of [-1,1]){
            b.line([[0,y,.298],[s*w*.45,y-.004,.299],[s*w,y+.013,.299]],.0027,'#775337','plain',4)
          }
        }
      })
    }
  })
  placard(zone,'昆明鱼',[cx,1.783,cz+1.746],.719,.228,0,'形态复原')
  lamp(zone,[cx,3.328,cz+1.462],'#ffdda6',6.823,3.47)
}

function circularRoom(zone:Zone){
  const {b,nav}=zone
  const ink='#243949'
  zone.surface('azure-reveal',new MeshLambertMaterial({vertexColors:true,side:DoubleSide,emissive:'#123455'}))
  b.cyl(cx,.911,cz,radius+.311,.086,'#293444','archive-polish',72)
  b.cyl(cx,5.974,cz,radius+.37,.221,'#293849','plain',72)
  b.cyl(cx,5.92,cz,1.461,.084,'#d9f2ff','ceilingLamp',60)
  rim(b,cx,cz,5.888,5.98,6.153,.134,'#0c2331')
  const at=(a:number,y:number,r=radius):Point=>[cx+r*sin(a),y,cz+r*cos(a)]
  const n=82,start=.486
  for(let j=0;j<n;j++){
    const a=start+j*(tau-start*2)/n,u=start+(j+1)*(tau-start*2)/n
    const wall=(lo:number,hi:number,r:number,c:string,m='plain')=>b.quad(at(a,lo,r),at(a,hi,r),at(u,hi,r),at(u,lo,r),c,m)
    wall(floor,1.461,radius-.356,'#8795a0','steel')
    wall(1.451,4.628,radius,turquoise,'displayCase')
    wall(1.439,4.628,radius-.363,'#b4d6d7','cabinet-glass')
    wall(4.614,4.84,radius-.392,ink)
    wall(4.844,5.581,radius-.424,'#60838c','displayCase')
    wall(5.577,6.053,radius-.456,ink)
    b.beam(at(a,1.429,radius-.216),at(u,1.429,radius-.216),.459,.128,chalk)
    b.beam(at(a,4.63,radius-.228),at(u,4.63,radius-.228),.512,.081,'#ccfaff','ceilingLamp')
    const p=at(a,0,radius-.378),q=at(u,0,radius-.378)
    nav.rail([p[0],p[2]],[q[0],q[2]],.223)
    if(j%4===0)b.beam(at(a,1.426,radius-.371),at(a,4.633,radius-.371),.024,.023,'#91b6b9','steel')
    const m=(a+u)*.5
    b.at(...at(m,0),m+pi,()=>{
      for(let i=0;i<6;i++){
        const y=1.764+.451*i
        b.at(0,y,.008,0,()=>flake(zone,.178,.126,.083,i+j))
        b.box(0,y-.154,.01,.099,.022,.018,'#e8e3cb')
      }
      b.oval(0,5.195,.449,.164,.092,.014,'#f9f9f7','ceilingLamp',8,4,.177,j*1.37)
      b.oval(.121,5.348,.449,.033,.089,.009,'#d6e5d5','ceilingLamp',7,4,.13,j)
    })
    if(j%7===0)downlight(zone,...at(a,5.881,4.93),m,.612)
  }
  for(const s of [-1,1]){
    b.box(cx+s*3.49,3.36,-11.734,1.331,5.063,1.421,'#19465a','azure-reveal')
    nav.wall(cx+s*3.49,-11.734,1.333,1.421)
    b.box(cx+s*6.302,3.506,-10.441,6.652,5.091,1.122,'#163e58','azure-reveal')
    nav.wall(cx+s*6.302,-10.441,6.637,1.23)
    b.cyl(cx+s*3.588,floor,-10.611,.896,5.041,'#155270','azure-reveal',28)
    for(let i=0;i<3;i++)b.cyl(cx+s*3.59,2.073+i*.993,-10.611,.92,.162,'#1c4a65','azure-reveal',22)
    nav.disk(cx+s*3.593,-10.611,1.02)
    b.box(cx+s*7.561,3.609,-17.243,.192,5.301,14.317,'#1d3441')
    nav.wall(cx+s*7.553,-17.243,.193,14.38)
  }
  // An arched reveal over the circular gallery, edged by a concealed strip of blue light.
  const edge=(i:number,lift:number,z:number):Point=>{
    const t=i/38*2-1
    return [cx+3.211*t,4.833-.732*Math.abs(t)**3.23+lift,z]
  }
  for(let j=0;j<38;j++){
    const a=edge(j,0,-9.406),c=edge(j+1,0,-9.406)
    b.quad(a,c,[c[0],5.851,c[2]],[a[0],5.851,a[2]],'#326383','azure-reveal')
    b.quad(a,c,edge(j+1,0,-10.991),edge(j,0,-10.991),'#537999','azure-reveal')
    b.beam(edge(j,.109,-9.39),edge(j+1,.109,-9.39),.037,.043,'#77cdf0','displayCase')
    b.beam(edge(j,-.047,-9.517),edge(j+1,-.047,-9.517),.079,.031,'#8fceef','ceilingLamp')
  }
  for(const s of [-1,1]){
    b.cyl(cx+s*3.58,1.065,-10.611,.937,.073,'#b6deee','displayCase',26)
    b.box(cx+s*2.916,2.647,-10.057,.041,3.223,.053,'#559bc5','displayCase')
  }
  b.box(cx,5.826,-10.211,6.721,.341,1.721,'#305575','azure-reveal')
  b.box(cx,6.011,-7.903,18.881,.186,4.914,'#405b77','azure-reveal')
  letters(zone,'澄江化石库',[cx,5.367,-9.311],3.125,.539,0,'#f1ffff',.071,true)
  lamp(zone,[cx+.086,3.912,-8.116],'#9bcbea',25.614,8.514)
  fossilDrawer(zone)
  visitor(zone,129,[-2.01,1,-19.386],-1.994,'shopper')
  visitor(zone,913,[5.138,1,-21.638],2.712,'photos')
}
function lateralGallery(zone:Zone){
  const {b,nav,rng:r}=zone
  const lx=22.81,lz=5.89
  b.box(lx,6.717,lz,20.846,.306,15.971,'#182532')
  b.box(lx,.942,lz,20.728,.113,15.882,'#1f3844','slate')
  for(const z of [-1.803,13.661]){
    b.box(lx,3.828,z,20.733,5.811,.223,'#124058','plain')
    nav.wall(lx,z,20.728,.243)
    for(const x of [14.94,18.94,22.94,26.94,30.94]){
      downlight(zone,x,6.382,z<0?-.33:12.68,z<0?pi:0,.942)
    }
  }
  b.box(33.017,3.821,lz,.277,5.812,15.628,'#154354','plain')
  nav.wall(33.017,lz,.293,15.636)
  for(const [z,d] of [[.468,4.37],[11.853,3.643]]){
    b.box(12.592,3.835,z,.277,5.861,d,'#254653')
    nav.wall(12.592,z,.311,d)
  }
  b.box(12.592,5.894,6.38,.326,1.824,7.69,'#254653')
  for(let j=0;j<14;j++){
    const x=12.828+j*1.481
    b.box(x,6.526,lz,.041,.104,15.293,'#586568','steel')
    if(j%3===1)b.box(x,6.45,lz,.132,.054,12.772,'#a4e2ef','displayCase')
  }
  for(let i=0;i<8;i++){
    const x=14.171+2.485*i
    b.box(x,3.932,-1.668,2.471,4.127,.126,i<4?'#2b768b':'#2f8e85','displayCase')
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      const y=2.346+k*.913
      b.at(x+(j-1)*.749+r.range(-.069,.069),y+r.range(-.119,.083),-1.514,0,()=>{
        flake(zone,r.range(.163,.361),r.range(.125,.356),.114,i+k+j)
        b.box(0,-.317,.023,.138,.038,.037,'#d9ece5')
      })
    }
    b.box(x,5.683,-1.049,2.501,.064,.197,'#b1e6ed','ceilingLamp')
    b.box(x,1.427,-1.3,2.5,1.149,.887,'#233643','slate')
    b.quad([x-1.238,1.96,-.963],[x+1.238,1.96,-.963],[x+1.238,5.628,-.963],[x-1.238,5.628,-.963],'#d9eeeb','cabinet-glass')
    b.box(x+1.234,3.822,-.966,.032,3.796,.028,'#799ca1','steel')
  }
  nav.wall(lx,-1.234,20,.946)
  for(const h of [1.874,4.583,5.972]){
    b.box(32.827,h,lz,.113,.078,15.041,'#82bdd5','displayCase')
    b.box(lx,h,13.519,20.498,.053,.164,'#82bdd5','displayCase')
  }
  for(let j=0;j<79;j++){
    const x=r.range(13.714,32.132),y=r.range(2.18,4.987),w=r.range(.167,.54)
    b.oval(x,y,13.503,w,.306*w,.027,'#659791','displayCase',9,4,0,.082)
  }
  const beast=zone.prop('anomalocaris',[lx,4.033,lz],.635,.94)
  beast.name='奇虾 · 放大复原模型'
  for(const t of [-1.342,1.517]){
    const x=lx+cos(.635)*t,z=lz-sin(.635)*t
    b.cyl(x,t<0?4.218:4.441,z,.009,2.361,'#768288','steel',5)
    b.box(x,6.544,z,.211,.106,.236,'#172126')
  }
  b.box(lx,1.302,lz,7.921,.637,4.197,'#1d323c','slate',.452)
  b.box(lx,1.644,lz,8.026,.107,4.256,'#163a4d','cabinet-top',.452)
  b.at(lx,1.601,lz,.452,()=>{
    for(let i=0;i<61;i++){
      const x=r.range(-3.718,3.718),z=r.range(-1.811,1.781)
      b.oval(x,.124,z,r.range(.149,.436),r.range(.082,.233),r.range(.143,.381),r.pick(['#b39070','#8b745c','#7f6951']),'rock',8,5,.193)
    }
  })
  nav.wall(lx,lz,8.213,4.449,.452)
  placard(zone,'奇虾',[lx+.513,1.392,lz+2.212],1.256,.374,.452,'寒武纪动物 · 放大复原模型')
  lamp(zone,[21.096,4.921,9.014],'#ffd5ac',49.726,9.77)
  lamp(zone,[25.739,5.448,3.022],'#8bcdea',37.496,10.72)
  visitor(zone,116,[28.615,1,1.367],-2.734,'chat')
}

export function archive(zone:Zone){
  circularRoom(zone)
  lateralGallery(zone)
}
