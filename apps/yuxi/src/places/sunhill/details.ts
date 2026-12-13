import { cos, pi, shade, sin, tau, type Paint, type Point, type XZ } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { visitor } from '../../world/people'

const iron='#252b31'
const white='#f2e7d4'
const rose='#ad3448'
const terracotta='#9d5732'

export function petals(zone:Zone,x:number,y:number,z:number,h:number,tint:string){
  const p=zone.b.point(x,y,z)
  zone.grove.shrub(p.x,p.z,h,'#417441',tint,p.y)
}

/** Timber flower boxes recur at the edge of the shop terraces and in the window recesses. */
export function planter(zone:Zone,x:number,y:number,z:number,w:number,angle:number,tint:string,small=false){
  const b=zone.b,h=small?.228:.427,d=small?.262:.472
  b.at(x,y,z,angle,()=>{
    b.box(0,h*.471,0,w,h*.94,d,'#9a633d','timber')
    for(const u of [-1,1]){
      b.box(u*(w*.5-.053),h*.51,0,.063,h,.027+d,iron,'steel')
      b.box(0,h*.967,d*.49*u,w+.025,.048,.048,'#c5804f','timber')
    }
    for(let i=1;i<3;i++)b.box(0,i*h/3,.006,w+.014,.019,d+.016,'#704327')
    b.box(0,h-.036,0,w-.071,.077,d-.059,'#563729','earth')
    const n=Math.ceil(w/(small?.252:.39))
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*(w-.076)
      petals(zone,u,h-.106,.043*cos(i*1.96),(small?.316:.521)+.068*cos(i*1.17),i%3?tint:'#f0ceb5')
    }
    const p=b.point(0,0,0)
    if(!small)zone.nav.disk(p.x,p.z,.441*w+.113)
  })
}

function bulb(b:Builder,x:number,y:number,z:number,s:number){
  b.at(x,y,z,pi/4,()=>{
    b.cyl(0,-.061,0,.079,.093,iron,'plain',8,.114)
    b.cyl(0,0,0,.183,.067,iron,'plain',4,.197)
    b.cyl(0,.066,0,.182,.311,'#ffe0a2','festoon',4,.236)
    b.cyl(0,.36,0,.241,.049,iron,'plain',4,.273)
    b.cyl(0,.404,0,.319,.131,'#313438','plain',4,.043)
    b.oval(0,.566,0,.033,.071,.033,iron,'plain',7,5)
    for(let j=0;j<4;j++){
      const a=j*pi/2
      b.stick([.179*cos(a),.044,.179*sin(a)],[.241*cos(a),.376,.241*sin(a)],.014,.014,iron,'plain',5)
    }
  },s)
}

function basket(zone:Zone,x:number,y:number,z:number,c:string){
  const b=zone.b
  b.at(x,y,z,0,()=>{
    b.turn(0,0,0,[[0,0],[.071,.021],[.161,.073],[.227,.163],[.247,.239],[.225,.257],[.009,.248]],
      '#a56938','straw',13)
    for(let j=0;j<8;j++){
      const a=j*tau/8
      b.line([[0,-.012,0],[.158*cos(a),.05,.158*sin(a)],[.243*cos(a),.196,.243*sin(a)],
        [.247*cos(a),.256,.247*sin(a)]],.008,iron,'plain',4)
    }
    for(let j=0;j<3;j++){
      const a=j*tau/3
      b.stick([.238*cos(a),.261,.238*sin(a)],[0,.919,0],.006,.006,iron,'plain',4,false)
    }
    b.cyl(0,.235,0,.254,.024,iron,'plain',12)
    petals(zone,0,.161,0,.465,c)
  })
}

export function streetLight(zone:Zone,x:number,y:number,z:number,inward:number,hang=true){
  const {b,nav}=zone
  b.at(x,y,z,inward,()=>{
    b.turn(0,0,0,[[.154,0],[.154,.118],[.112,.173],[.102,.748],[.072,.823],[.052,3.688],[.086,3.796],[.044,3.938]],iron,'plain',10)
    for(const h of [.196,.733,2.707,3.162,3.596])b.cyl(0,h,0,.093,.057,'#393f3f','steel',9)
    bulb(b,0,3.961,0,1.163)
    for(const s of [-1,1]){
      const p:Point[]=[]
      for(let i=0;i<=13;i++){
        const t=i/13
        p.push([s*(.082+.587*t),3.582-.192*sin(t*pi)+.063*t,.008])
      }
      b.line(p,.031,iron,'plain',6)
      const curl:Point[]=[]
      for(let i=0;i<=16;i++){
        const a=i*.271,r=.113*(1-i/22)
        curl.push([s*(.273+r*cos(a)),3.392+r*sin(a),0])
      }
      b.line(curl,.017,iron,'plain',4)
      bulb(b,.669*s,3.648,0,.851)
      if(hang){
        b.line([[0,2.926,0],[.271*s,3.034,0],[.774*s,3.061,0],[.831*s,3.119,0],[.783*s,3.158,0]],.014,iron,'plain',5)
        b.line([[0,2.848,0],[.194*s,2.786,0],[.526*s,3.031,0]],.013,iron,'plain',5)
        basket(zone,s*.746,2.137,0,s===1?'#f1a5b8':'#e4837b')
      }
    }
    b.light(0,2.274,0,1.421)
  })
  nav.disk(x,z,.236)
}

function armchair(b:Builder,x:number,y:number,z:number,d:number){
  b.at(x,y,z,d,()=>{
    for(const s of [-1,1]){
      b.beam([.239*s,.015,.269],[.241*s,.681,.191],.027,.032,white)
      b.beam([.238*s,.014,-.248],[.236*s,.911,-.297],.027,.026,white)
      b.box(.238*s,.667,0,.032,.039,.516,white)
      b.box(0,.407,.217*s,.52,.043,.025,white)
    }
    for(let i=-3;i<=3;i++){
      b.box(i*.062,.449,0,.058,.034,.451,'#b99164','timber')
      b.beam([i*.062,.518,-.213],[i*.062,.883,-.281],.056,.023,'#bb9369','timber')
    }
    b.box(0,.906,-.276,.521,.041,.045,white)
  })
}

export function cafe(zone:Zone,x:number,y:number,z:number,angle:number,col:string,occupied=false){
  const {b,nav}=zone
  b.at(x,y,z,angle,()=>{
    b.box(0,.774,0,.888,.063,.844,white,'plaster')
    for(const i of [-1,1]){
      for(const j of [-1,1])b.beam([.39*i,0,.386*j],[.327*i,.741,.326*j],.047,.041,white)
      armchair(b,i*.771,0,0,-pi*.5*i)
      b.cyl(.237*i,.812,.091,.124,.014,white,'plain',13)
      b.cyl(.237*i,.829,.091,.059,.101,'#eadcc8','plain',12,.072)
      b.cyl(.237*i,.934,.091,.063,.005,'#68432f','plain',12)
    }
    const r=1.527,h=2.84
    b.box(0,.033,-1.377,.567,.059,.526,iron,'steel')
    b.beam([0,0,-1.368],[0,h-.13,-1.716],.068,.067,'#8a5739','timber')
    b.beam([0,h-.132,-1.716],[0,h+.114,.016],.062,.063,'#945934','timber')
    b.stick([0,h+.084,0],[0,h-.166,0],.048,.054,iron,'plain',8)
    const p=(j:number,u:number,drop=0):Point=>{
      const a=tau*j/40,scallop=.062*u*sin(a*5)**2
      return [u*r*cos(a),h-.539*u**1.28-scallop-drop,u*r*sin(a)]
    }
    for(let j=0;j<40;j++){
      const fall=(k:number)=>.082+.092*sin(pi*k/4)**2
      b.tri(p(j,0),p(j,1),p(j+1,1),col)
      b.quad(p(j,1),p(j+1,1),p(j+1,1,fall(j+1)),p(j,1,fall(j)),shade(col,.967))
      if(j%4===0)b.stick(p(j,0,.03),p(j,1,.034),.019,.018,'#aa835b','timber',5,false)
    }
  })
  if(occupied)visitor(zone,Math.floor(Math.abs(z*71)),[x-.771*cos(angle),y,z+.771*sin(angle)],angle+pi/2,'seated',false)
  nav.wall(x,z,2.116,.912,angle)
  nav.disk(x-1.381*sin(angle),z-1.381*cos(angle),.338)
}
// The free-standing marquees survive in photos at the upper plaza and shop corner.
const strokes:Record<string,XZ[][]>={
  A:[[[0,0],[.32,1],[.64,0]],[[.132,.402],[.515,.402]]],
  F:[[[0,0],[0,1],[.6,1]],[[0,.51],[.49,.51]]],
  H:[[[0,0],[0,1]],[[.626,0],[.626,1]],[[0,.517],[.626,.517]]],
  I:[[[.065,0],[.55,0]],[[.065,1],[.55,1]],[[.309,0],[.309,1]]],
  L:[[[0,1],[0,.016],[.616,.016]]],
  M:[[[0,0],[0,1],[.313,.491],[.627,1],[.627,0]]],
  N:[[[0,0],[0,1],[.622,0],[.622,1]]],
  O:[Array.from({length:21},(_,k)=>[.309+.317*cos(tau*k/20),.5+.49*sin(tau*k/20)])],
  R:[[[0,0],[0,1],[.457,1],[.607,.861],[.607,.628],[.438,.514],[0,.514]],[[.309,.513],[.633,0]]],
  S:[[[.571,.887],[.446,1],[.144,1],[0,.869],[0,.661],[.138,.548],[.508,.459],[.623,.338],[.623,.135],[.487,.012],[.136,.012],[0,.122]]],
  T:[[[0,1],[.64,1]],[[.32,1],[.32,0]]],
  U:[[[0,1],[0,.251],[.079,.085],[.229,0],[.393,0],[.544,.085],[.622,.25],[.622,1]]]
}
export function marquee(b:Builder,text:string,x:number,y:number,z:number,h:number,lit:boolean){
  b.at(x,y,z,0,()=>{
    for(let i=0;i<text.length;i++)for(const stroke of strokes[text[i]]??[]){
      const at=([a,c]:XZ,d=0):Point=>[i*.863+.098+a,c+.067,d]
      for(let j=1;j<stroke.length;j++){
        const p=stroke[j-1],q=stroke[j]
        b.beam(at(p),at(q),.112,.129,'#694438','steel')
        const n=Math.max(1,Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/.134))
        if(lit)for(let k=0;k<n;k++){
          const t=k/n
          b.oval(...at([p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t],.069),.035,.035,.022,
            '#ffe1a7','edgeLight',7,4)
        }
      }
    }
  },h)
}

export function phone(zone:Zone,x:number,y:number,z:number,a:number){
  const {b,nav}=zone
  b.at(x,y,z,a,()=>{
    const red='#b0262e'
    b.box(0,.084,0,1.121,.176,1.082,'#6b2a26','steel')
    for(let i=0;i<4;i++){
      b.at(0,0,0,i*pi/2,()=>{
        b.box(0,1.245,.484,.967,1.941,.043,'#436472','glass')
        for(let j=-1;j<=1;j++)b.box(.246*j,1.196,.524,.034,1.946,.052,red)
        for(let j=0;j<=7;j++)b.box(0,.263+j*.263,.526,.973,.042,.047,red)
        b.box(.471,1.281,.505,.117,2.446,.109,red,'steel')
        b.box(0,2.348,.527,1.019,.293,.107,red)
      })
    }
    b.box(0,2.504,0,1.167,.107,1.169,'#922635')
    b.oval(0,2.503,0,.568,.188,.575,red,'plain',17,7)
    sign(zone,'TELEPHONE',0,2.352,.59,.88,.183,{ground:'#f4e4c4',ink:'#5c372e',weight:600})
    b.cyl(.884,0,.661,.169,1.029,'#ae3340','plain',20)
    b.cyl(.884,1.019,.661,.207,.071,'#b4444a','steel',19)
    b.box(.884,.856,.829,.194,.051,.021,iron)
    b.box(.884,.606,.836,.148,.176,.025,white)
  })
  nav.wall(x,z,1.161,1.174,a)
  nav.disk(x+.884*cos(a)+.661*sin(a),z+.661*cos(a)-.884*sin(a),.311)
}

export function flowerVan(zone:Zone,x:number,y:number,z:number){
  const {b,nav}=zone
  const red='#c8443b'
  b.at(x,y,z,pi/2,()=>{
    b.box(0,.699,0,4.766,.853,1.764,red,'steel')
    b.box(0,.357,0,4.812,.141,1.803,white)
    b.box(0,2.093,0,4.691,.142,1.853,white,'steel')
    for(const s of [-1,1]){
      b.box(-1.783,1.603,.831*s,1.126,.973,.069,white)
      b.box(-1.764,1.632,.876*s,.984,.684,.064,'#466576','glass')
      b.box(-1.803,1.627,.911*s,.044,.696,.029,white)
      b.box(2.339,1.564,s*.848,.111,.979,.088,white)
      b.box(-2.383,1.549,s*.393,.073,.978,.782,white)
      b.box(-2.411,1.611,s*.379,.077,.68,.645,'#476471','glass')
      b.oval(-2.39,.752,s*.632,.048,.11,.106,'#e7c694','plain',10,6)
      for(const e of [-1,1]){
        const u=e*1.663
        b.stick([u,.316,.711*s],[u,.316,.94*s],.32,.32,'#333637','plain',20)
        b.stick([u,.316,.942*s],[u,.316,.962*s],.224,.219,'#b5af9e','steel',17)
        b.oval(u,.317,.961*s,.12,.12,.037,white,'steel')
      }
    }
    b.tri([-2.426,1.131,-.846],[-2.426,1.131,.846],[-2.426,.631,0],white)
    b.stick([-2.447,.956,0],[-2.468,.956,0],.124,.124,'#d1cbb8','steel',18)
    b.stick([-2.432,1.129,-.874],[-2.432,.632,0],.018,.018,'#a9a698','steel',6)
    b.stick([-2.432,1.129,.874],[-2.432,.632,0],.018,.018,'#a9a698','steel',6)
    b.box(.537,1.601,-.832,3.557,1.033,.079,'#5d3032')
    b.box(.534,1.131,.667,3.623,.066,.852,white)
    b.beam([.534,2.058,.881],[.534,1.932,1.709],3.695,.077,white)
    for(let j=0;j<7;j++){
      const u=(j-3)*.482+.534
      b.cyl(u,1.159,.684,.119,.231,terracotta,'plain',12,.173)
      petals(zone,u,1.29,.684,.361,j%2?'#d53f63':'#f1da81')
    }
    for(let k=0;k<3;k++){
      const u=(k-1)*.229
      b.cyl(-1.432+u,.057,1.216,.107,.187,'#c88c52','timber',9,.137)
      petals(zone,-1.431+u,.196,1.232,.416,'#eb7994')
      petals(zone,.416+u*4.937,1.718,.828,.368,'#d3ad86')
    }
    b.box(.517,1.993,.976,3.467,.037,.032,'#ffdaa1','edgeLight')
    b.light(.541,1.577,.676,.794)
  })
  nav.wall(x+.132,z,4.913,2.293,pi/2)
}

export function awning(b:Builder,x:number,y:number,z:number,w:number,tint:Paint=rose){
  b.at(x,y,z,0,()=>{
    b.quad([-w*.5,0,0],[w*.5,0,0],[w*.5,-.36,.771],[-w*.5,-.36,.771],tint)
    for(const s of [-1,1]){
      b.tri([s*w*.5,0,0],[s*w*.5,-.37,.772],[s*w*.5,-.37,0],tint)
      b.beam([s*w*.5,0,0],[s*w*.5,-.366,.776],.024,.027,'#e8d5ad')
    }
    b.box(0,-.421,.768,w,.131,.043,tint)
    const n=Math.round(w/.23)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      b.oval(u,-.493,.767,w/n*.51,.059,.024,tint,'plain',8,4)
    }
    b.box(0,-.371,.802,w,.019,.019,'#eed7ae')
    b.box(0,-.399,.688,w-.197,.023,.036,'#f9d48c','edgeLight')
  })
}
