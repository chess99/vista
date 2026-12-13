import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Builder } from '../../world/mesh'
import { sign } from '../../world/shopfront'

const timber='#624732'
const raw='#9d7951'

function roofItems(b:Builder,w:number,h:number,style:number){
  if(style%3===0){
    const cx=w*.19
    b.at(cx,h,-.31,-.17,()=>{
      for(const s of [-1,1]){
        b.beam([.691*s,0,-.681],[.691*s,1.079,-.681],.032,.047,'#9d5442','steel')
        b.beam([.691*s,.093,.971],[.691*s,1.109,-.681],.061,.039,'#9d5442','steel')
        b.stick([.696*s,1.137,-.661],[.835*s,1.137,-.661],.209,.209,'#b54347','steel',12)
      }
      b.stick([-.718,1.137,-.652],[.718,1.137,-.652],.221,.221,'#c5c4ac','steel',18)
      b.beam([0,.161,.971],[0,1.106,-.613],1.314,.083,'#3c5a6e','glass')
      for(let j=-5;j<=5;j++){
        const x=j*.118
        b.stick([x,.207,.947],[x,1.128,-.538],.025,.025,'#304457','steel',7)
      }
    })
  }else if(style%3===1){
    const x=-w*.19
    for(const s of [-1,1])for(const t of [-1,1])b.cyl(x+s*.238,h,-.789+t*.247,.036,.473,'#8e8c84','steel',7)
    b.cyl(x,h+.467,-.789,.414,.866,'#b1aa95','steel',17)
    for(const y of [.496,.689,.903,1.109,1.306])b.cyl(x,h+y,-.789,.43,.032,'#626862','steel',16)
    b.cyl(x,h+1.339,-.789,.41,.104,'#abaeb2','steel',18,.084)
  }else{
    b.cyl(w*.21,h,.284,.041,.782,'#64635e','steel',6)
    b.oval(w*.21,h+.619,.281,.336,.337,.084,'#c7c3b6','steel',16,7)
    b.stick([w*.21,h+.273,.29],[w*.21,h+.481,.768],.019,.021,'#838382','steel',6)
  }
}

function oldWindow(b:Builder,x:number,y:number,z:number,w:number,h:number,style:number){
  b.at(x,y,z,0,()=>{
    b.box(0,0,0,w,h,.103,'#261f19')
    b.box(0,.047,.054,w*.943,h*.831,.028,'#171e22')
    for(const s of [-1,1])b.box(s*w*.474,0,.099,.055,h,.12,'#664735','timber')
    b.box(0,-h*.489,.079,w+.144,.079,.259,'#594436','timber')
    b.box(0,h*.517,.089,w+.269,.089,.207,'#6e5943','timber',.02)
    if(style%3===1){
      for(let i=0;i<5;i++)b.box(w*(i-2)*.172,-.021,.108,w*.168,h*.898,.049,
        i%2===1?'#85694e':'#745339','timber')
      b.beam([-w*.416,-h*.373,.137],[w*.422,h*.384,.137],.038,.055,'#594433','timber')
    }else{
      for(let i=-2;i<=2;i++)b.box(i*w*.174,0,.109,.019,h*.951,.023,'#715343','timber')
      b.box(0,-h*.22,.099,w*.908,.043,.043,'#76543c','timber')
    }
  })
}

function entrance(b:Builder,zone:Zone,x:number,z:number,kind:number){
  b.at(x,0,z,0,()=>{
    b.box(0,1.082,-.019,1.349,2.159,.252,'#392c24','timber')
    for(let j=0;j<7;j++){
      const u=(j-3)*.163
      b.box(u,1.031,.121+.011*cos(j),.158,2.044,.059,shade(timber,.82+.33*sin(j*1.31+kind)),'timber')
    }
    for(const s of [-1,1]){
      b.box(.641*s,1.037,.153,.113,2.097,.091,'#594534','timber')
      b.box(.394*s,1.964,.162,.122,.068,.094,'#9a8260','timber')
    }
    b.box(0,2.117,.142,1.671,.097,.151,'#5f4636','timber')
    b.box(0,.033,.187,1.676,.138,.392,'#8e7f6b','slate')
    b.box(.346,1.046,.163,.204,.053,.07,'#42352b','steel')
    if(kind%3===0){
      for(const s of [-1,1])sign(zone,s===1?'福临门第':'春到人家',s*.771,1.326,.179,.161,1.484,
        {ground:'#b02a26',ink:'#efbc56',face:'brush',vertical:true})
      sign(zone,'福',.177,1.292,.184,.311,.337,{ground:'#bd3427',ink:'#efc561',face:'brush'})
    }
  })
}

/** Shallow rafters, two small shuttered storeys and cobbles supporting irregular earth bricks. */
export function oldHome(zone:Zone,x:number,z:number,yaw:number,w:number,d:number,id:number,short=false,detail=true){
  const {b,nav,rng:r}=zone
  const height=short?2.856+r.range(-.239,.219):5.35+r.range(-.507,.471)
  const f=d/2
  const base=zone.h(x+sin(yaw)*f,z+cos(yaw)*f)-.046
  const wall=r.pick(['#be996a','#b89063','#c29e77','#b38f67','#b69974','#c5a579','#a78255'])
  b.at(x,base,z,yaw,()=>{
    b.box(0,(height-2.517)/2,0,w,height+2.517,d,wall,'adobe')
    b.box(0,-.446,0,w+.045,1.766,d+.043,'#947f65','brick')
    if(id===0||id===1){
      const face=id===0?1:-1
      b.at(w*.5*face,0,0,face*pi/2,()=>{
        for(let j=0;j<3;j++){
          const n=16
          for(let i=0;i<n;i++){
            const u=(i/n-.5)*d+.136
            b.oval(u,.091+j*.17,.072,.266,.148,.13,i%2?'#766652':'#9f8362','rock',8,4,.192)
          }
        }
        for(let j=0;j<15;j++)for(let i=0;i<16;i++){
          const u=(i/16-.5)*d+.084+(j%2)*.145
          const h=.609+j*.243
          if(h>height-.2||Math.abs(u+d*.221)<.598&&h>1.021&&h<2.13||Math.abs(u-d*.28)<.521&&h>3.324)continue
          const depth=.027+.013*sin(21*j+.568*i)
          b.box(u+.013*sin(j*11+i),h+.011*cos(i*2.146),.01,.368-.012*sin(j+i),.233,depth,
            shade(wall,.788+.156*cos(i*3.24+j*.615)),'earth')
          if((i*3+j)%8===0){
            b.line([[u-.152,h+.124,depth],[u-.014,h+.072,depth],[u-.026,h+.034,depth],[u+.073,h-.058,depth]],.0036,'#73513a','plain',4)
          }
        }
      })
    }
    if(detail){
      for(let i=0;i<2;i++){
        const n=Math.ceil(w/.389)
        for(let j=0;j<n;j++){
          const u=w*((j+.5+.17*i)/n-.5)
          b.oval(u,.119+i*.217,f+.031,.222,.159,.129,
            r.pick(['#82715f','#b19b7c','#846e56','#998873']),'rock',7,4,.16,r.range(-.27,.254))
        }
      }
      // A few courses protrude from the irregular mud joint, below the window sills.
      for(let j=0;j<54;j++){
        const u=(r.range(0,w/.392)|0)*.392-w*.5+.194
        if(Math.abs(u)>w*.474)continue
        const h=.596+Math.floor(r.range(0,2))*.203
        b.box(u,h,f+.014,.364,.192,r.range(.018,.047),shade(wall,r.range(.645,.978)),'earth')
      }
      for(const side of [-1,1]){
        b.at(side*w*.5,0,0,side*pi*.5,()=>{
          for(let i=0;i<2;i++){
            const n=Math.ceil(d/.391)
            for(let j=0;j<n;j++){
              const u=d*((j+.5)/n-.5)
              b.oval(u,.128+i*.211,.045,.214,.143,.139,'#9a8469','rock',6,4,.118)
            }
          }
          oldWindow(b,-d*.221,1.551,0,.669,.912,id)
          if(!short)oldWindow(b,d*.28,3.617,0,.791,1.158,id+1)
        })
      }
      entrance(b,zone,id%2?w*.167:0,f+.064,id)
    }
    for(const s of [-1,1]){
      if(w>5.28)oldWindow(b,s*w*.346,1.543,f+.014,.763,.842,id)
      if(!short){
        oldWindow(b,s*w*.298,height-1.318,f+.017,.782,.967,id+s)
        if(w>8.36)oldWindow(b,s*w*.102,height-1.32,f+.013,.683,.914,id+1)
      }
      if(!short)b.at(s*w*.232,height-1.241,-f-.028,pi,()=>oldWindow(b,0,0,0,.713,.823,id+1))
    }
    for(const j of [-1,0,1])b.box(.251*j,height-.318,f+.016,.141,.104,.02,'#493827')
    b.box(0,height+.116,0,w+.829,.212,d+.967,'#856241','earth')
    b.box(0,height+.255,0,w+.773,.112,d+.892,'#a38d6f',id%4===2?'slate':'earth')
    for(const side of [-1,1]){
      const n=Math.floor(w/(detail?.144:.414))
      if(detail){
        for(let i=0;i<=n;i++){
          const q=(i/n-.5)*w
          b.stick([q,height,f*side],[q,height+.017,(f+r.range(.339,.547))*side],.052,.046,
            i%3?'#8d6b48':'#61452d','timber',5,true)
        }
      }
      b.box(0,height+.047,side*(f+.359),w+.81,.077,.132,'#705436','timber')
      const m=Math.floor(w/1.312)
      for(let j=0;j<=m;j++){
        const u=(j/m-.5)*(w-.58)
        b.stick([u,height-.109,f*side],[u,height-.089,(f+.538)*side],.079,.089,timber,'bark',7)
      }
      b.box(side*(w*.5+.296),height-.049,0,.167,.144,d+.766,'#70553f','timber')
    }
    if((id%4!==1||id===1)&&w>5.8)roofItems(b,w,height+.317,id)
    if(detail&&id%3===0&&id!==3){
      const u=w*.288
      for(const s of [-1,1])b.beam([u+s*.216,.217,f+1.427],[u+s*.216,height+.783,f+.522],.058,.069,'#8f6643','timber')
      for(let j=0;j<16;j++){
        const t=j/16
        b.box(u,.371+(height+.341)*t,f+1.431-.892*t,.491,.046,.071,'#7a553e','timber')
      }
      const p=b.point(u,0,f+1.044)
      nav.wall(p.x,p.z,.56,1.046,yaw)
    }
    if(id%3===1){
      b.cyl(w*.417,-.196,f+.082,.039,height-.074,'#b19b82','steel',7)
      b.beam([w*.418,height-.362,f+.069],[w*.418,height-.115,f+.512],.061,.061,'#96836e','steel')
    }
    if(detail){
      b.box(-w*.217,2.291,f+.108,.273,.081,.199,'#615347')
      b.box(-w*.217,2.278,f+.183,.191,.069,.081,'#ffcd84','edgeLight')
      b.light(-w*.213,2.273,f+.718,.713)
    }
  })
  nav.wall(x,z,w+.211,d+.314,yaw)
}

export function newHome(zone:Zone,x:number,z:number,yaw:number,w:number,h:number,blue=false){
  const {b,nav,rng:r}=zone
  const y=zone.h(x,z)
  b.at(x,y,z,yaw,()=>{
    b.box(0,h*.5-1.01,0,w,h+2.02,6.813,r.pick(['#c4b3a2','#bca28c','#d1c4aa','#c18c6e']),'plaster')
    for(let j=0;j<3;j++){
      b.box(0,h*j/3+.097,3.379,w,.177,.237,'#dfd3bb')
      for(const side of [-1,1]){
        b.box(w*.267*side,h*(j+.529)/3,3.468,1.513,h/5.73,.142,'#50738a','glass')
        b.box(w*.267*side,h*(j+.529)/3,3.544,.043,h/5.63,.037,'#b8bdb6')
      }
    }
    b.box(0,h+.127,0,w+.358,.234,7.102,'#a6a09a')
    if(blue){
      for(const s of [-1,1]){
        b.quad([-w*.54,h+.678,0],[w*.54,h+.678,0],[w*.54,h+.262,s*3.551],[-w*.54,h+.262,s*3.551],'#3e8eb0','metalRoof')
      }
    }else roofItems(b,w,h+.26,1)
  })
  nav.wall(x,z,w+.127,6.931,yaw)
}

export function cable(zone:Zone,a:Point,c:Point,count=3){
  const {b}=zone
  for(let j=0;j<count;j++){
    const line:Point[]=[]
    for(let i=0;i<=21;i++){
      const t=i/21
      line.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+.129*j-(.517+j*.048)*sin(pi*t),
        a[2]+(c[2]-a[2])*t+.109*cos(j*1.41)])
    }
    b.line(line,.012,'#4e4c46','plain',4)
  }
}

export function gate(zone:Zone,cx:number,cz:number){
  const {b,nav}=zone
  const y=zone.h(cx,cz)
  b.at(cx,y,cz,pi,()=>{
    for(const s of [-1,1]){
      for(const [x,h,r] of [[2.129,6.436,.246],[4.969,4.488,.173]]){
        b.cyl(x*s,-.274,0,r,h+.274,'#afb3b6','plaster',16)
        b.cyl(x*s,-.144,0,r+.127,.471,'#a9a797','plaster',12,r+.064)
        b.cyl(x*s,.302,0,r+.079,.096,'#c6bfb1','plain',12)
        const p=b.point(x*s,0,0)
        nav.disk(p.x,p.z,r+.23)
      }
    }
    for(const i of [-1,0,1]){
      const w=i?3.278:4.095,h=i?4.136:5.051
      b.at(i*3.588,0,0,0,()=>{
        for(const d of [-1,1]){
          b.quad([-w*.5,h+.874,0],[w*.5,h+.874,0],[w*.5,h+.211,d*.941],[-w*.5,h+.211,d*.941],raw,'tileRoof')
          b.beam([-w*.5,h+.201,d*.929],[w*.5,h+.201,d*.929],.121,.186,'#ad6d46','plain')
          b.beam([-w*.5,h+.833,0],[w*.5,h+.833,0],.071,.095,'#744830','timber')
          b.box(0,h+.122,.331*d,w,.251,.937,'#dfc798','plaster')
        }
        for(const level of [h-.183,h-1.041]){
          b.box(0,level,0,w,.253,.219,'#ae6248','plain')
          for(let k=0;k<8;k++){
            const x=((k+.5)/8-.5)*w
            for(const s of [-1,1]){
              b.oval(x,level,.131*s,.111,.091,.011,'#af4833','plain',9,4)
              const points:Point[]=[]
              for(let t=-4;t<=4;t++)points.push([x+w*t/64,level+.093*cos(t*pi/4),.131*s])
              b.line(points,.018,'#3d6685','plain',4)
              b.box(x+.25*w/4,level,.124*s,.047,.204,.024,'#ddca9e')
            }
          }
        }
        for(const side of i?[0]:[-1,1]){
          const x=w*.271*side
          b.box(x,h-.636,0,.183,1.402,.221,'#eddbc8','plain')
          for(let j=0;j<7;j++){
            const y=h-.261-.159*j
            b.tri([x-.079,y,.134],[x,y+.073,.134],[x+.079,y,.134],'#375576')
            b.tri([x-.079,y,.134],[x,y-.073,.134],[x+.079,y,.134],'#b65f48')
          }
        }
      })
    }
    b.box(0,4.429,0,.689,.628,.141,'#ae7151','timber')
    sign(zone,'者嘎',0,4.426,.078,.641,.514,{face:'brush',ground:'#637b85',ink:'#f6ce7f',border:'#ebcf9e'})
    b.at(0,4.426,-.078,pi,()=>sign(zone,'者嘎',0,0,0,.641,.514,{face:'brush',ground:'#637b85',ink:'#efcb8a'}))
    b.light(0,2.84,-.079,1.386)
  })
}
