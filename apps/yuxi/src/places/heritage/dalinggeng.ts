import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { stairs, deck, signs } from './technique'
import { saggar, stackedLogs, ware } from './ware'

const cx=-4.068,lip=-16.468,floor=.493,pitch=.173,bay=2.09,count=12,front=lip-1.103
const timber='#66402b',brick='#ba6942',steel='#54463f',mortar='#896049'
const level=(s:number)=>floor+.342+Math.floor(s/2)*pitch*4
const fascia=(s:number)=>3.517+pitch*2*s
const baseAngle=Math.atan(2*pitch/bay)

/** 熏痕锚定每个窑门上缘，窑砖之间的砂浆暗缝在不同光线下仍可读。 */
function ash(zone:Zone){
  const material=zone.sky.lambert('plaster')
  material.customProgramCacheKey=()=> 'yuxi/oldKilnBrick'
  const compile=material.onBeforeCompile
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('vec3 toneY=outgoingLight;',`
      float tile=(${front.toFixed(4)}-cityPoint.z)/${bay.toFixed(3)};
      float jamb=fract(tile)-.5;
      float height=cityPoint.y-.835-floor(tile*.5)*.692-mod(floor(tile),2.)*.22;
      vec2 q=vec2(jamb*2.09,height);
      float sediment=texture2D(map,cityPoint.zy*1.36).g+.47*texture2D(map,q*3.631).r;
      float arch=length(vec2(q.x,(q.y-1.108)*1.217));
      float burns=(1.-smoothstep(.351,.771,arch+(.281-sediment)*.424))*smoothstep(.718,1.334,q.y);
      float hazeK=1.-smoothstep(.25,.79,length(vec2(q.x+.21,(q.y-1.447)*1.483))+.137*sediment);
      vec3 toneY=outgoingLight;
      toneY*=.794+sediment*.59;
      toneY=mix(toneY,toneY*vec3(.065,.077,.098)+vec3(.006,.005,.003),min(1.,burns*1.071+hazeK*.479));
    `)
  }
  zone.surface('oldKilnBrick',material)
}

function lantern(zone:Zone,x:number,y:number,z:number,square=false){
  const {b}=zone
  b.stick([x,y,z],[x,y-.169,z],.009,.008,timber)
  if(square){
    b.box(x,y-.363,z,.266,.392,.262,'#efd993','lantern')
    for(const s of signs){
      b.box(x,y-.363+s*.192,z,.293,.036,.293,'#87492b','timber')
      for(const k of signs)b.box(x+s*.126,y-.362,z+k*.129,.028,.388,.026,'#8b4724','timber')
    }
  }else{
    b.turn(x,y-.553,z,[[.041,0],[.119,.032],[.153,.082],[.153,.307],[.128,.374],[.094,.407],[0,.409]],'#cc3224','lantern',12)
    b.cyl(x,y-.563,z,.096,.039,'#794326','timber',10)
    b.cyl(x,y-.736,z,.024,.159,'#ac2819','plain',7,.033)
  }
  b.light(x,y-.392,z,square?.891:.531)
}

/** 用窑砖逐圈砌出真正的券口。膛内保留支钉、窑板和器坯，一部分窑口尚未拆封。 */
function chamber(zone:Zone,k:number,x:number,y:number,z:number,side:number){
  const {b,rng:r}=zone
  const floorY=k%2===0?.29:.51,archY=floorY+.688,radius=.377
  const top=archY+.616,frontZ=.139
  const blank=k>1&&(k%4===2||side===-1&&k%3===1)
  b.at(x,y,z,side*pi*.5,()=>{
    const hues=['#d6a174','#be8057','#b3724d','#cd9060','#a66d48']
    b.box(0,top*.5,-.456,bay-.004,top,.207,'#38251d','plaster')
    b.box(0,floorY*.5,-.118,bay,floorY,.472,mortar,'masonry')
    b.box(0,top-.087,-.108,bay,.174,.462,'#a46543','masonry')
    const brick=(a:number,c:number,q:number,h:number,dark=1)=>{
      const tint=r.pick(hues),w=c-a
      if(w<.042)return
      b.box((a+c)*.5,q+h*.5,frontZ-.095+r.range(-.011,.014),w-.006,h-.008,.201,shade(tint,dark*r.range(.883,1.234)),'oldKilnBrick',r.range(-.055,.055))
    }
    for(const s of signs){
      b.box(s*(bay*.25+radius*.5),top*.5,-.093,bay*.5-radius,top,.382,mortar,'masonry')
      b.box(s*(bay*.25+radius*.5),top*.5,-.281,bay*.5-radius,top,.275,'#82563c','masonry')
      for(let j=0;j<15;j++){
        const h=top/15,q=j*h
        const near=q<floorY-.002?0:q<archY?radius:q>archY+.55?0:Math.sqrt(Math.max(0,.554**2-(q-archY)**2))
        for(let a=near;a<bay*.5;){
          const c=Math.min(bay*.5,a+r.range(.218,.367))
          const burnt=1-.683*Math.exp(-(((a-.447)/.41)**2+((q-archY-.445)/.304)**2))
          brick(s>0?a:-c,s>0?c:-a,q,h,burnt)
          a=c
        }
      }
      if(k>2){
        b.box(s*(bay*.5-.048),top*.53,.213,.085,top*1.126,.121,steel,'steel')
        b.box(s*(bay*.5-.048),top*.53,.272,.121,top*1.126,.033,steel,'steel')
      }
    }
    // 砖块的楔形端面、券内侧与黝黑的烟渍。
    const wedge=(a:number,r:number,z:number):Point=>[r*cos(a),archY+r*sin(a),z]
    for(let i=0;i<12;i++){
      const a=pi*i/12+.007,c=pi*(i+1)/12-.006,q=.162+r.range(-.013,.013)
      const shadeFactor=r.range(.429,.898)
      b.quad(wedge(a,radius,q),wedge(c,radius,q),wedge(c,.557,q),wedge(a,.557,q),shade(r.pick(hues),shadeFactor),'oldKilnBrick')
      b.quad(wedge(a,radius,q),wedge(c,radius,q),wedge(c,radius,-.396),wedge(a,radius,-.396),shade(r.pick(hues),.297),'plaster')
      b.quad(wedge(a,radius,q),wedge(a,.557,q),wedge(a,.557,-.18),wedge(a,radius,-.18),'#643c2a','plaster')
    }
    b.box(0,floorY-.021,-.146,radius*2+.083,.034,.638,'#895a44','plaster')
    b.box(0,archY+.084,-.443,.341,.424,.051,'#301f19','plaster')
    if(blank){
      for(let j=0;j<9;j++){
        const width=j<6?.349:Math.sqrt(.344**2-((j-6)*.103)**2)
        const n=j%2?3:2
        for(let k=0;k<n;k++){
          b.box(width*((k+.5)*2/n-1),floorY+.05+j*.104,.063+r.range(-.026,.012),width*2/n-.017,.098,.233,r.pick(hues),'plaster',.024*sin(j+k))
        }
      }
    }else if(k===1||k===4||k===7){
      for(let j=0;j<3;j++){
        const y=floorY+.183+j*.244
        for(const s of signs){
          b.box(.293*s,y-.101,-.118,.038,.24,.121,'#5d5349','plaster')
          ware(b,.155*s,y+.011,-.142,.092,.172,j%2?'#dbb57e':'#cdba94','jar',true,15,true)
        }
        b.box(0,y,-.128,.62,.02,.361,'#676564','xiuStone')
        ware(b,0,y+.011,-.046,.062,.047,'#e5d4b2','bowl',true,13)
      }
      for(let j=0;j<4;j++)ware(b,(j-1.5)*.132,floorY+.003,.045,.061,.062,'#eee1c4','bowl',true,13)
    }else{
      b.box(0,floorY+.031,.003,.627,.062,.161,'#764532','plaster')
      for(let j=0;j<2;j++)b.box(-.16+j*.329,floorY+.117,.031,.28,.099,.199,r.pick(hues),'plaster',.162*sin(k+j))
    }
    if(k>2)b.box(0,top-.087,.235,bay,.084,.12,steel,'steel')
  })
}

/** 逐节抬高的土拱壳和两列砖券之间留出窑膛。 */
function dragon(zone:Zone){
  const {b,rng:r,nav}=zone
  const width=1.347
  b.box(cx,1.468,front+.161,width*2+.132,1.985,.303,'#c88c5b','masonry')
  for(let i=0;i<7;i++){
    const x=cx+(i-3)*.386
    b.box(x,2.397,front+.087,.379,.134,.501,shade('#bd804b',.837+.12*sin(i)),'plaster',.018*cos(i))
  }
  for(let i=0;i<3;i++){
    const x=cx+(i-1)*.783
    b.box(x,.748,front+.319,.364,.509,.104,'#35251c')
    for(const s of signs)b.box(x+s*.213,.748,front+.34,.068,.528,.132,'#b97548','masonry')
  }
  for(let k=0;k<count;k++){
    const z=front-(k+.5)*bay,y=level(k),off=(k%2)*.22
    for(const s of signs)chamber(zone,k,cx+width*s,y,z,s)
    b.box(cx,y+.343+off,z,1.606,2.091,bay+.011,'#573023','masonry')
    const dome=(u:number,t:number):Point=>[cx+width*1.121*cos(u*pi),y+1.634+off+.391*sin(u*pi)+.103*sin(pi*t)+.118*t,z+bay*(.5-t)]
    for(let j=0;j<14;j++)for(let t=0;t<6;t++){
      const a=j/14,c=(j+1)/14
      b.quad(dome(a,t/6),dome(c,t/6),dome(c,(t+1)/6),dome(a,(t+1)/6),shade('#9f6548',.88+.097*sin(k*.71)+r.range(-.037,.037)),'oldKilnBrick')
      if(j===0||j===13){
        const a=dome(j===0?0:1,t/6),b0=dome(j===0?0:1,(t+1)/6)
        const f=(p:Point):Point=>[p[0],y+1.504+off,p[2]]
        b.quad(a,b0,f(b0),f(a),'#9a6242','oldKilnBrick')
      }
      if(t===0){
        const p=dome(a,0),q=dome(c,0)
        b.quad(p,q,[q[0],y+.921,q[2]],[p[0],y+.921,p[2]],'#966047','oldKilnBrick')
      }
    }
  }
  nav.wall(cx,front-count*bay*.5,3.327,count*bay+.713)
}

function shed(zone:Zone){
  const {b,nav}=zone
  const half=4.34,far=front-bay*count
  const eave=(z:number)=>fascia(0)+.34+(lip-z)*Math.tan(baseAngle)
  // 两个坡面的檩条、椽子和排水瓦，沿窑身连续升坡。
  const roof=(x:number,z:number):Point=>[cx+x,eave(z)+1.537*(1-Math.abs(x)/half),z]
  for(const s of signs){
    const x=half*s
    b.quad(roof(0,lip+.295),roof(x,lip+.295),roof(x,far-.263),roof(0,far-.263),'#7a7167','tileRoof',[0,0,0,1.266,7.594,1.266,7.594,0])
    for(const row of [0,.277,.559,.833,1]){
      const a=roof(x*row,lip+.423),c=roof(x*row,far-.42)
      a[1]-=.127;c[1]-=.127
      b.beam(a,c,.149,.186,timber,'timber')
    }
    for(let j=0;j<=72;j++){
      const z=lip+.178-j*.373
      const a=roof(0,z),c=roof(x,z)
      a[1]-=.068;c[1]-=.068
      b.beam(a,c,.092,.096,'#4b3327','timber')
      const p=roof(x,z)
      b.stick(p,[p[0]+.108*s,p[1]-.057,z],.116,.116,'#766d63','plaster',10)
    }
  }
  for(let i=0;i<=6;i++){
    const z=lip-i*2*bay,top=eave(z)
    b.box(cx,top-.235,z,8.076,.199,.176,timber,'timber')
    b.box(cx,top+.408,z,.155,1.527,.161,timber,'timber')
    for(const s of signs){
      const x=cx+s*3.786,y=i?level(Math.min(i*2-1,count-1)):floor
      b.box(x,(y+top)*.5-.215,z,.446,top-y+.429,.462,brick,'masonry')
      b.box(x,top-.286,z,.574,.189,.557,'#ae623f','masonry')
      b.beam([x,top-.117,z],[cx,top+1.391,z],.191,.192,timber,'timber')
      b.beam([cx+s*2.493,top-.235,z],[cx+s*.569,top+1.057,z],.131,.146,timber,'timber')
      b.box(cx+s*1.869,top+.076,z,.141,.773,.141,timber,'timber')
      b.beam([x,top-.84,z],[x-s*.857,top-.269,z],.126,.139,timber,'timber')
      nav.wall(x,z,.481,.534)
      if(i<6)lantern(zone,x,top-.384,z-1.743)
    }
  }
  for(const s of signs){
    for(let i=0;i<6;i++){
      const x=cx+s*2.781,z=front-(i*2+1)*bay
      const y=level(i*2)
      deck(zone,x,z,2.614,2*bay+.004,y,1.004+i*.242,'#ba825e','terracotta')
      if(i)stairs(zone,cx+s*3.151,level((i-1)*2),z+bay+1.227,1.163,4,pitch,.313,false,'#bc7955')
    }
    stairs(zone,cx+s*2.871,floor,front+.737,1.817,2,.171,.377,false,'#c4875e')
    b.box(cx+s*2.812,level(11)+1.252,far-.118,2.713,2.681,.304,brick,'masonry')
  }
  // 牌匾悬在窑头旁的入口，另一侧敞开。柱上白色电线沿梁绕到灯箱。
  const x=-1.676,z=lip+.442
  b.at(x,0,z,0,()=>{
    for(const s of signs){
      const xx=s*1.366
      b.box(xx,2.047,0,.409,3.278,.453,brick,'masonry')
      b.box(xx,3.606,.04,.145,.179,.776,timber,'timber')
      b.stick([xx,3.709,.241],[xx,.563,.241],.014,.014,'#d7ceb8','plain',6)
      nav.wall(x+xx,z,.471,.489)
      lantern(zone,xx*.736,3.224,.177,true)
    }
    b.box(0,3.674,.316,3.648,.152,.238,timber,'timber')
    b.quad([-1.913,3.811,.617],[1.913,3.811,.617],[1.913,4.271,-.822],[-1.913,4.271,-.822],'#656564','tileRoof',[0,0,1.078,0,1.078,.432,0,.432])
    b.beam([-1.917,3.708,.576],[1.917,3.708,.576],.142,.168,'#6f3928','timber')
    for(let j=-7;j<=7;j++){
      const xx=j*.247
      b.stick([xx,4.269,-.811],[xx,3.821,.664],.071,.086,'#656665','plain',12)
      b.stick([xx,3.821,.658],[xx,3.82,.683],.082,.073,'#858678','plain',13)
      b.stick([xx,3.82,.683],[xx,3.82,.691],.052,.048,'#575e5c','plain',12)
      b.beam([xx,4.218,-.8],[xx,3.754,.532],.076,.089,timber,'timber')
    }
    b.box(0,3.36,.282,2.126,.559,.082,'#bd6729','timber')
    for(const s of signs)b.stick([s*.854,3.628,.267],[s*.854,3.735,.267],.021,.024,'#593322','timber',6)
    zone.label('大岭埂窑',[x,3.358,z+.33],2.013,.481,0,'#27201a','transparent')
    b.light(0,3.143,.462,1.08)
  })
}

export function kilnWalk(zone:Zone){
  const {b,rng:r,nav,grove:v}=zone
  ash(zone)
  dragon(zone)
  shed(zone)
  // 坡面与敞棚之间的老匣钵垒墙，夹着自生的藤和三角梅。
  for(let k=0;k<36;k++){
    const z=front-.416-.689*k,x=.468+.087*sin(k*2.462),y=zone.h(x,z)
    if(k%9===4)continue
    const n=1+k%3
    for(let j=0;j<n;j++)saggar(b,x+.044*sin(k+j),y+j*.193,z,.332,r.pick(['#804834','#83563e','#a46642','#685145']))
    if(k%2===0)v.shrub(x,z,r.range(.69,1.364),'#527339',k%3===0?'#c93f78':undefined,y+n*.179)
  }
  nav.wall(.452,front-count*bay*.5,.82,count*bay+.074)
  for(const s of signs){
    const x=cx+s*3.619
    b.box(x,.823,-14.783,1.052,.089,.473,'#998a72','xiuStone')
    for(const side of signs)b.box(x+side*.374,.654,-14.783,.088,.328,.403,'#938673','xiuStone')
    nav.wall(x,-14.783,1.086,.508)
  }
  stackedLogs(zone,cx-.284,floor,front+.962,8)
  nav.wall(cx-.284,front+.962,.896,.774)
  for(let i=0;i<5;i++)stackedLogs(zone,cx-2.112,level(i*2),front-(2*i+.831)*bay+i*.27,8)
  for(const s of signs){
    stackedLogs(zone,cx+s*2.036,level(9),front-9.492*bay,6)
    nav.wall(cx+s*2.036,front-9.492*bay,.817,.754)
  }
  for(let i=0;i<5;i++)nav.wall(cx-2.112,front-(2*i+.831)*bay+i*.27,.879,.831)
  for(let i=0;i<19;i++){
    const z=front-i*1.342
    const x=cx-4.961
    v.shrub(x,z,r.range(.867,1.741),'#5f8139',i%4?'#bd4059':undefined)
    if(i%4===0)v.tree(x-1.361,z,6.122,'broad',{far:true})
  }
}
