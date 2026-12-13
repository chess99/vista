import { letters } from '../../world/lettering'
import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { deck, signs, stairs } from '../heritage/technique'
import { blue, cornice, cream, tile, front, gateSlot, gray, ink, middle, plaza, pot, red, ring, roof, screen, stone } from './craft'

const darkWood='#703320',angle=.401,center=.696,stain='longxiAshlar',wallZ=-12.352

function star(b:Builder,x:number,y:number,z:number,r:number){
  for(let i=0;i<8;i++){
    const a=i*pi*.25
    const point=(a:number,q:number):Point=>[x+cos(a)*q,y+sin(a)*q,z]
    b.tri(point(a-.325,r*.559),point(a,r),point(a+.325,r*.559),'#e6e1ce')
  }
  b.stick([x,y,z-.006],[x,y,z+.006],r*.451,r*.451,'#e3dbc3','xiuStone',16)
  ring(b,x,y,z+.007,r*.45,r*.039,'#bcb19b')
}

function lion(b:Builder,x:number,y:number,z:number,s:number){
  b.at(x,y,z,-s*.492,()=>{
    const gray='#665f57'
    b.box(0,.078,0,.392,.156,.39,gray,stain)
    b.oval(0,.291,-.044,.131,.201,.183,gray,stain,11,6)
    b.oval(0,.449,.065,.139,.127,.175,gray,stain,12,7)
    b.oval(0,.411,.219,.094,.078,.071,'#918673',stain,9,5)
    for(const s of signs){
      b.oval(s*.088,.537,.127,.053,.067,.051,gray,stain,7,4)
      b.oval(s*.063,.467,.231,.023,.023,.021,'#342f29')
      b.stick([s*.071,.361,.062],[s*.092,.174,.129],.061,.043,gray,stain,9)
      b.oval(s*.098,.179,.143,.067,.044,.081,gray,stain,7,5)
    }
  })
}

/** 门面下部为两根鼓形柱础、竖槽石柱，拱券的蓝色花砖向中间逐块转向。 */
function lintel(zone:Zone){
  const {b}=zone
  const crown=(t:number,d:number,off:number):Point=>[1.314*t,2.477+.35*(1-t*t)+off,d]
  for(let i=0;i<22;i++){
    const a=2*i/22-1,v=a+2/22
    b.quad(crown(a,.849,0),crown(v,.849,0),crown(v,.849,.322),crown(a,.849,.322),stone,stain)
    b.quad(crown(a,.856,0),crown(v,.856,0),crown(v,-.407,0),crown(a,-.407,0),shade(stone,i%2?.941:1),stain)
    b.quad(crown(a,.831,.313),crown(v,.831,.313),crown(v,.291,.316),crown(a,.291,.316),gray,stain)
    b.beam(crown(a,.841,.341),crown(v,.841,.341),.087,.048,gray,stain)
    b.beam(crown(a,.849,.018),crown(v,.849,.018),.029,.031,'#dbcbaf',stain)
  }
  for(let i=-4;i<=4;i++){
    const t=i*.214,p=crown(t,.861,.169)
    const axis=Math.atan(-.528*t)
    const q=(u:number,h:number,d:number):Point=>[p[0]+u*cos(axis)-h*sin(axis),p[1]+u*sin(axis)+h*cos(axis),p[2]+d]
    b.quad(q(-.123,-.126,0),q(.123,-.126,0),q(.122,.126,0),q(-.122,.126,0),'#184d86','plaster',[0,0,1,0,1,1,0,1])
    for(let k=0;k<6;k++){
      const a=k*pi/3
      const pt=q(.062*cos(a),.062*sin(a),.018)
      b.oval(...pt,.037,.056,.026,'#ac965f',stain,7,4,0,a+axis)
    }
    b.oval(...q(0,0,.035),.039,.039,.022,'#d2baa0',stain,7,4)
  }
  // 文字顺序按门额照片从左至右排列。
  const p=b.point(0,3.691,.627)
  b.box(0,3.702,.458,2.194,.58,.261,'#cb8175','plaster')
  letters(zone,'族世西隴',[p.x,p.y,p.z],1.924,.397,angle,'#534336',.032)
  for(const s of signs){
    b.box(0,3.703+.344*s,.511,2.347,.099,.218,stone,stain)
    b.box(1.122*s,3.697,.517,.085,.654,.199,stone,stain)
  }
  b.box(0,3.262,.439,2.42,.159,.22,gray,stain)
  b.box(0,3.711,.116,2.824,1.273,.573,'#8b8376',stain)
  cornice(b,0,4.182,.191,3.117,1.041,'#827b71')
}

function pediment(b:Builder){
  const y=4.314
  for(const d of [-.381,.573]){
    b.tri([-1.164,y,d],[1.164,y,d],[0,y+1.621,d],'#e5decb',stain)
  }
  for(const s of signs){
    const end=1.239*s
    b.quad([end,y,.587],[0,y+1.708,.587],[0,y+1.708,-.458],[end,y,-.458],gray,stain)
    b.beam([end,y,.637],[0,y+1.708,.637],.179,.127,'#827d6f',stain)
    b.beam([s*1.067,y,.62],[0,y+1.548,.62],.047,.027,'#b6a791',stain)
    b.box(s*1.327,y+.122,.199,.376,.271,.717,ink,stain)
    cornice(b,s*1.327,y+.243,.22,.343,.514,'#867d6e')
    lion(b,s*1.327,y+.444,.212,s)
    // 三角山花上的成对蓝色菱饰。
    const x=.162*s,h=y+.828,z=.608
    b.quad([x-.155,h,z],[x,h-.254,z],[x+.155,h,z],[x,h+.254,z],'#162d81','glaze')
    star(b,x,h,z+.021,.116)
    b.beam([s*.542,y+.033,.597],[-s*.303,y+1.081,.597],.017,.016,'#7b6f59',stain)
  }
  ring(b,0,y+.371,.603,.113,.012,'#78644d')
  b.box(0,y+.212,.601,.093,.117,.021,'#746549',stain)
}

function flank(b:Builder,s:number){
  const x=s*2.391
  b.box(x,1.929,0,1.823,3.917,.686,stone,stain)
  for(const [tint,dy,dx,w,h,d] of [
    ['#9a8e7d',.136,.158,1.757,.291,.818],
    ['#b5a184',.604,.193,1.837,.641,.806],
    ['#ac8c63',1.408,.257,1.331,1.796,.426],
    ['#796549',1.789,.352,1.208,1.571,.353],
    ['#223b95',1.814,.513,1.041,1.408,.086],
    ['#d9d1bf',3.283,.253,1.322,.683,.392]
  ] as const)b.box(x,dy,dx,w,h,d,tint,tint==='#223b95'?'plaster':stain)
  screen(b,x,.632,.607,1.211,.304,'longxiScroll','#a2bce7')
  for(const k of signs){
    b.box(x+k*.547,1.808,.544,.051,1.521,.042,'#bfa581',stain)
    b.box(x,1.808+k*.734,.544,1.146,.052,.057,stone,stain)
    b.box(x+k*.521,3.286,.476,.036,.524,.053,gray,stain)
    b.box(x,3.286+k*.266,.476,1.087,.036,.053,gray,stain)
  }
  cornice(b,x,.798,.143,1.722,.899)
  cornice(b,x,2.681,.131,1.62,.797)
  cornice(b,x,3.653,.092,1.661,.767)
  b.box(s*3.119,2.237,.293,.298,3.273,.611,'#aca28e',stain)
  for(const y of [.888,2.611,3.717])cornice(b,s*3.119,y,.294,.299,.592)
  const trim=s*2.134
  b.stick([trim,3.972,-.339],[trim,3.972,.524],.441,.441,'#ada58f',stain,22)
  ring(b,trim,3.972,.571,.386,.047,'#837a6e',stain)
  b.stick([trim,3.972,.557],[trim,3.972,.594],.239,.239,'#283d87','glaze',24)
  star(b,trim,3.972,.605,.196)
  b.turn(s*3.124,3.863,.124,[[.159,0],[.186,.073],[.118,.104],[.151,.201],[.133,.26],[.062,.359],[0,.486]],'#706a5e',stain,11)
  const dx=s*1.376
  b.box(dx,2.089,.146,.521,4.171,1.004,'#a99b84',stain)
  b.box(dx,.431,.358,.609,.843,1.044,'#a4977f',stain)
  for(const y of [.017,.749,2.417,2.759])cornice(b,dx,y,.403,.564,.971)
  screen(b,dx,.461,.888,.47,.321)
  b.turn(dx,.936,.684,[[.23,0],[.21,.059],[.153,.111],[.218,.211],[.206,.335],[.156,.403],[.148,1.386],[.181,1.43],[.219,1.506]],'#dbc7a8',stain,16)
  for(let j=0;j<10;j++){
    const t=j*pi/9
    b.cyl(dx+.138*cos(t),1.316,.684+.141*sin(t),.014,1.037,'#c5b298',stain,7)
  }
  for(let j=-3;j<=3;j++)b.box(dx+j*.057,3.722,.698,.036,.89,.117,'#938b7d',stain)
  b.box(s*1.002,1.318,.496,.184,2.631,.149,gray,stain)
  for(const y of [.354,1.271,2.257])b.box(s*1.002,y,.578,.146,.149,.048,blue,'glaze')
}

export function manorEntrance(zone:Zone){
  const {b,nav}=zone
  zone.surface('manorSilk',zone.sky.lambert('manorSilk',undefined,.043))
  // 门楼轴线斜出，沿轴铺七级条石。门外广场与前院高差由踏步实际连接。
  b.at(center,front,0,angle,()=>{
    const slab=(x:number,z:number,y:number,w:number,d:number,h:number,color:string)=>{
      b.box(x,y-h*.5,z,w,h,d,color,'flagstone')
      const p=b.point(x,y,z)
      nav.platform(p.x,p.z,p.y,w,d,angle)
    }
    slab(0,-.706,0,6.663,3.741,1.427,'#afa48e')
    for(let j=0;j<7;j++)slab(0,1.16+(j+.5)*.326,-j*.161,6.733,.329,1.404-j*.161,shadeStep(j))
    for(const s of signs){
      const x=3.373*s
      b.beam([x,.071,1.17],[x,-1.047,3.432],.168,.279,gray,stain)
      const edge=b.point(x,0,2.277)
      nav.wall(edge.x,edge.z,.169,2.26,angle)
      flank(b,s)
      const p=b.point(s*2.044,0,.151)
      nav.wall(p.x,p.z,2.439,1.462,angle)
      b.box(s*.783,1.184,-.303,.089,2.353,1.421,'#943d30','timber')
      b.box(s*.832,1.148,.239,.149,2.277,.28,red,'timber')
      b.light(s*1.368,2.49,1.238,1.033)
    }
    gateSlot(b,0,0,.013,.856,2.211,.238,.817,3.398,stone)
    b.box(0,.092,.22,1.528,.184,.228,'#977759',stain)
    const p=b.point(0,.184,.22)
    nav.platform(p.x,p.z,p.y,1.553,.226,angle)
    lintel(zone);pediment(b)
    for(const s of signs){
      b.box(s*1.543,1.742,-.417,1.239,3.482,.212,'#c2b69f','flagstone')
      b.box(s*.822,1.116,-.763,.064,2.176,.693,darkWood,'timber')
      for(let j=0;j<3;j++)b.box(s*.763,.212+.814*j,-.813,.047,.066,.674,'#49261c','timber')
      b.box(s*2.133,2.891,-.368,1.545,.061,.072,gray,'xiuStone')
    }
    b.light(0,3.421,1.043,.998)
    b.light(0,2.461,-.818,.745)
    b.at(0,0,-.491,pi,()=>roof(b,3.542,.982,3.151,.337,tile,true,.088))
  })
  deck(zone,-6.274,-.269,8.746,2.983,front,1.141,'#c1b59e')
  deck(zone,6.76,-1.474,7.837,.578,front,1.191,'#b9b09e')
  for(const s of signs){
    const edge=center+s*3.138*cos(angle),z=-s*3.138*sin(angle)
    const w=10.788-Math.abs(edge),x=s*10.788-s*w*.5
    b.box(x,front+1.547,z,w,3.628,.509,cream,'plaster')
    b.box(x,front-.577,z,w+.018,1.306,.557,'#84725a','flagstone')
    b.at(x,front,z,0,()=>roof(b,w+.148,1.083,3.429,.348,'#67625c',true,.133))
    nav.wall(x,z,w,.514)
    for(let i=0;i<6;i++){
      const dx=center+s*3.682*cos(angle)+(1.46+i*.339)*sin(angle)
      const dz=-s*3.682*sin(angle)+(1.46+i*.339)*cos(angle)
      pot(zone,dx,plaza,dz,.148+.025*cos(i),true)
    }
    const xx=center+s*3.839*cos(angle)+1.621*sin(angle),zz=-s*3.839*sin(angle)+1.621*cos(angle)
    pot(zone,xx,plaza,zz,.39)
    b.stick([xx,plaza+.491,zz],[xx+s*.076,plaza+1.747,zz],.063,.026,'#553a24','bark',8)
    for(let j=0;j<4;j++){
      const a=xx+.294*sin(j*4.112),c=zz+.184*cos(j*3.184)
      b.oval(a,plaza+1.036+j*.249,c,.38,.17,.319,'#345033','meadow',11,5,.14)
      zone.grove.shrub(a,c,.524,'#4e6f36',undefined,plaza+.977+j*.249)
    }
    const tx=xx-.317*s,tz=zz+.309
    b.stick([xx,plaza+1.73,zz],[tx,plaza+1.716,tz],.027,.018,'#654034','bark',6)
    for(let j=0;j<8;j++){
      const u=j/8
      const v=(j+1)/8
      const point=(t:number,s:number):Point=>[tx+.014*s,plaza+1.722-.867*t,tz+t*.043]
      b.quad(point(u,-1),point(u,1),point(v,1),point(v,-1),'#b93322','manorSilk',[0,u,1,u,1,v,0,v])
      b.oval(tx,plaza+1.68-.841*u,tz+.044*u,.051,.039,.052,'#be3323','lantern',8,5)
      b.cyl(tx,plaza+1.621-.841*u,tz+.043*u,.016,.023,'#b47932','timber',7)
    }
    nav.disk(xx,zz,.581)
  }
}
function shadeStep(i:number){return ['#a9a394','#b0a995','#9a9889','#ada596'][i%4]}

export function blessingWall(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  const k=middle-front
  const paint='#fbf6e8'
  const black='#33312e'
  b.at(0,middle,wallZ,0,()=>{
    b.box(0,1.483-k*.5,0,8.814,2.966+k,.407,paint,'plaster')
    b.box(0,3.101,0,5.996,.363,.41,paint,'plaster')
    b.box(0,3.469,0,4.664,.447,.418,paint,'plaster')
    roof(b,4.998,1.048,3.762,.251,tile,true,.297)
    b.box(0,-.071,.227,8.83,.257,.076,gray,'flagstone')
    const key=[[0,3.566],[2.16,3.566],[2.16,3.132],[2.799,3.132],[2.799,2.769],[4.252,2.769],[4.252,.104],[3.927,.104],[3.927,.364],[4.193,.364]] as const
    for(const s of signs){
      for(let j=1;j<key.length;j++){
        const a=key[j-1],c=key[j]
        b.beam([s*a[0],a[1],.231],[s*c[0],c[1],.231],.018,.038,black)
      }
      b.box(s*1.984,.135,.235,3.969,.052,.019,black)
      b.box(s*6.531,1.473,.003,1.583,2.943,.411,paint,'plaster')
      gateSlot(b,s*5.093,0,0,.694,2.121,.168,.442,2.959)
      for(const end of signs)b.box(s*5.093+end*.602,1.047,-.283,.072,2.071,.873,'#7a3025','timber')
      b.at(s*5.126,0,0,0,()=>roof(b,4.292,.963,2.994,.217,tile,true,.117))
      nav.wall(s*6.536,wallZ,1.618,.487)
      b.light(s*4.326,1.914,1.441,.871)
    }
    // 菱形回纹边框，在白粉墙上平绘。
    screen(b,0,1.957,.242,2.494,2.494,'longxiFrame')
    const p=b.point(0,1.968,.253)
    zone.label('福',[p.x,p.y,p.z],2.124,2.029,0,'#22211f','transparent')
    b.light(0,1.668,1.12,1.321)
  })
  nav.wall(0,wallZ,8.82,.532)
  b.box(0,front+.147,wallZ+.978,8.716,.294,1.362,'#8e7b58','flagstone')
  b.box(0,front+.316,wallZ+.975,8.636,.056,1.265,'#67472e','earth')
  nav.wall(0,wallZ+.986,8.775,1.333)
  for(let i=0;i<26;i++){
    const x=(i-12.5)*.329
    v.shrub(x,wallZ+.632,r.range(.917,1.39),'#4b6835',undefined,front+.344)
    v.shrub(x,wallZ+1.356,r.range(.375,.773),'#598344',i%3?'#d94e53':'#f58d74',front+.35)
  }
  for(const s of signs){
    stairs(zone,s*5.093,front,wallZ+2.959,1.511,8,.173,.331,true,'#aaa595')
    deck(zone,s*5.093,wallZ+.15,1.661,.479,middle,1.523,'#cbbc9d')
  }
}
