import { lantern } from '../../world/architecture'
import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { balustrade, blue, bracket, cypress, deck, frieze, gridDoor, ochre, opening, pillar, plaque, signs, stairs, stone, vermilion, xieshan } from './technique'

const granite='#c7bba6',red='#b6261f',bronze='#9d8c71', goldTile='#ffc466'
const platform=.56

/** 伏坐的石狮。足下石座和柱础分开，鬃毛围住颈部与额头。 */
function guardian(b:Builder,x:number,y:number,z:number,dir:number,size=1){
  b.at(x,y,z,dir,()=>{
    const cream='#e9deca'
    b.box(0,.083,0,.758,.166,.83,cream,'xiuStone')
    b.oval(0,.52,-.124,.31,.442,.358,cream,'xiuStone',11,7,.04)
    for(const s of signs){
      b.oval(.205*s,.39,-.145,.199,.264,.267,stone,'xiuStone',9,6)
      b.stick([.171*s,.691,.1],[.204*s,.242,.239],.13,.087,cream,'xiuStone',8)
      b.oval(.201*s,.222,.251,.151,.115,.145,stone,'xiuStone',9,6)
    }
    b.oval(0,.873,.062,.347,.316,.302,cream,'xiuStone',11,7)
    for(let i=0;i<13;i++){
      const a=tau*i/13
      b.oval(cos(a)*.311,.864+sin(a)*.298,.089,.094,.087,.131,granite,'xiuStone',7,4)
    }
    for(const s of signs){
      b.oval(.121*s,.932,.318,.064,.058,.051,granite,'xiuStone',7,5)
      b.beam([.058*s,1,.37],[.241*s,1.042,.31],.072,.077,cream,'xiuStone')
      b.oval(.102*s,.812,.361,.119,.103,.096,cream,'xiuStone',8,4)
    }
    b.oval(0,.728,.335,.175,.062,.078,bronze,'xiuStone',8,5)
    b.oval(0,.856,.403,.085,.056,.057,granite,'xiuStone',8,5)
    b.oval(0,.681,.322,.156,.071,.115,cream,'xiuStone',8,4)
  },size)
}

function studs(b:Builder,x:number,y:number,z:number,w:number,h:number,rows:number){
  b.box(x,y+h/2,z,w,h,.132,'#932622','timber')
  for(const s of signs){
    b.box(x+w*s*.476,y+h/2,z+.076,.083,h,.061,red,'timber')
    b.box(x,y+h*.5+s*(h*.5-.082),z+.075,w,.111,.066,red,'timber')
  }
  const cols=Math.max(4,Math.round(rows*w/h))
  for(let i=1;i<=cols;i++)for(let k=1;k<=rows;k++){
    const px=x+w*(i/(cols+1)-.5),py=y+h*k/(rows+1)
    b.stick([px,py,z+.064],[px,py,z+.112],.037,.021,ochre,'plain',6)
  }
}

/** 文明坊三间上覆金黄琉璃，东西侧坊灰瓦，侧间设圆窗。 */
function honorGate(zone:Zone,originX:number,originZ:number,ground:number,angle:number,title?:string){
  const {b,nav}=zone
  const main=!title
  const tile=main?goldTile:'#626769',edge=main?'#d89549':'#676c6c'
  const scale=main?1:.836
  b.at(originX,ground,originZ,angle,()=>{
    const barrier=(x:number,z:number,w:number,d:number)=>{
      const p=b.point(x,0,z)
      nav.wall(p.x,p.z,w*scale,d*scale,angle)
    }
    for(const s of signs){
      const x=s*2.17,wall=7.19*s
      // 夹柱石、鼓座、前后石狮。
      b.box(x,1.014,0,1.026,2.028,3.561,stone,'flagstone')
      b.box(x,1.976,0,.958,.472,3.411,stone,'xiuStone')
      for(const k of signs){
        b.box(x,2.342,1.316*k,.822,.476,.939,stone,'xiuStone')
        b.box(x,2.56,1.316*k,.983,.113,1.083,stone,'xiuStone')
        guardian(b,x,2.611,1.327*k,k>0?0:pi)
      }
      b.cyl(x,2.003,0,.237,4.791,red,'timber',15)
      for(let i=0;i<4;i++)b.cyl(x,3.65+i*.8,0,.242,.047,ochre,'plain',15)
      barrier(x,0,1.041,3.56)
      b.box(wall,.86,0,1.282,1.721,3.781,stone,'flagstone')
      b.box(wall,1.983,0,1.138,.671,3.47,stone,'xiuStone')
      b.box(wall,2.273,0,1.306,.138,3.622,stone,'xiuStone')
      b.box(wall,3.831,0,1.124,3.042,3.439,'#b3a999','masonry')
      for(let l=0;l<4;l++)b.box(wall,5.29+.074*l,0,1.22+l*.13,.096,3.497+l*.179,shade(granite,.91-l*.08),'xiuStone')
      b.at(wall,0,0,0,()=>xieshan(b,1.902,4.19,5.671,.21,{plain:true,flat:true,flare:.219,tile,edge}))
      barrier(wall,0,1.28,3.78)
      b.cyl(6.423*s,0,0,.156,5.791,red,'timber',13)
      if(!main){
        b.box(4.405*s,.931,0,4.01,1.862,.541,'#918e82','masonry')
        opening(b,4.405*s,2.81,0,.909,4,1.965,cypress,'#795239',{grid:true,mat:'timber',depth:.276})
        barrier(4.362*s,0,4.219,.467)
      }
    }
    for(const i of [-1,0,1]){
      const mid=i===0,x=i*4.472,w=mid?4.382:4.421
      const bottom=mid?4.815:3.751
      const eave=mid?8.518:7.161
      b.box(x,bottom+.927,0,w,1.747,.598,blue,'timber')
      frieze(zone,x,bottom+.177,0,w,.367,.642)
      frieze(zone,x,bottom+1.478,0,w,.39,.703)
      frieze(zone,x,bottom+.829,0,w,.917,.672)
      for(const side of signs){
        b.at(x,0,0,side<0?pi:0,()=>{
          const text=mid?(title??'明文'):main?(side===1?(i===1?'路義':'門禮'):(i===1?'關賢':'域聖')):''
          if(text)plaque(zone,text,0,bottom+.838,.398,mid?(title?4.03:2.294):2.048,mid?.992:.879,mid?'#a92321':'#a52721')
          for(const s of signs){
            if(main||!mid){
              b.box(s*1.576,bottom+.837,.374,.535,.948,.083,cypress)
              const a=s*1.576-.208,c=a+.416,v=bottom+.434
              b.quad([a,v,.428],[c,v,.428],[c,v+.817,.428],[a,v+.817,.428],'#ffffff','inkOrchid',[0,0,1,0,1,1,0,1])
            }
            b.beam([s*(w*.5-.208),bottom-.253,.261],[s*(w*.5-.983),bottom,.275],.122,.176,ochre,'timber')
            b.oval(s*(w*.5-.382),bottom-.038,.357,.194,.133,.061,ochre,'timber',7,4)
          }
        })
      }
      // 六至七跳的出檐，额枋上方保留各攒的暗缝。
      const n=mid?7:6,step=mid?6:5
      const y=bottom+1.722,ratio=(eave-y-.086)/(step*.32)
      b.box(x,y-.026,0,w+.311,.139,.911,'#a14b26','timber')
      for(const s of signs){
        b.at(x,y,s*.33,s<0?pi:0,()=>{
          for(let k=0;k<n;k++){
            const dx=(w-.428)*(k/(n-1)-.5)
            bracket(b,dx,.103,0,step,ratio,false,main)
          }
          for(let l=0;l<step;l++){
            b.box(0,l*.32*ratio+.08,l*.304*ratio,w+.38+l*.113,.087,.121,l%2?blue:'#499180','timber')
          }
          b.box(0,eave-y-.12,(step-.32)*.305*ratio,w+.624,.112,.151,cypress,'timber')
        })
      }
      b.at(x,0,0,0,()=>xieshan(b,mid?8.57:6.214,mid?5.198:4.336,eave,mid?1.593:1.019,{tile,edge,flare:mid?.983:.821,plain:!main,soffit:'#643025'}))
    }
    if(title)for(const s of signs){
      lantern(b,s*2.031,4.847,1.47,.414)
      // 合拢一扇门，另一扇退至侧边。
      if(s===1){
        studs(b,1.02,0,-.179,2.13,3.899,8)
        barrier(1.02,-.179,2.13,.191)
      }else{
        b.at(-1.93,0,-1.131,-pi*.5,()=>studs(b,0,0,0,2.177,3.9,8))
        barrier(-1.93,-1.131,.21,2.177)
      }
    }
    b.light(0,5.28,.98,1.68)
  },scale)
}

function censer(zone:Zone,x:number,z:number,y:number){
  const {nav,b}=zone
  b.at(x,y,z,0,()=>{
    b.box(0,.08,0,1.043,.16,.83,granite,'xiuStone')
    b.box(0,.223,0,.974,.156,.762,stone,'xiuStone')
    for(const s of signs)for(const t of signs)b.cyl(s*.318,.28,t*.228,.079,.69,stone,'xiuStone',9,.139)
    b.box(0,1.06,0,.93,.511,.738,granite,'xiuStone')
    b.box(0,1.318,0,1.03,.107,.823,stone,'xiuStone')
    b.box(0,1.38,0,.901,.024,.677,'#79614e','sand')
    for(const s of signs){
      b.box(.409*s,1.447,0,.09,.284,.271,stone,'xiuStone')
      const z=s*.374
      b.quad([-.434,.847,z],[.434,.847,z],[.434,1.259,z],[-.434,1.259,z],'#fff8ec','xiuRelief',[0,0,1,0,1,1,0,1])
    }
  })
  nav.wall(x,z,1.091,.824)
}

function pineRibbons(zone:Zone,x:number,y:number,z:number,height:number){
  const {b,rng:r,grove:v}=zone
  if(!zone.surfaces.has('ribbon'))zone.surface('ribbon',zone.sky.lambert('ribbon',undefined,.085))
  v.tree(x,z,height,'pine',{base:y,hue:'#3b613e'})
  for(let i=0;i<10;i++){
    const a=i*tau/10+.362
    const dx=cos(a),dz=sin(a),len=r.range(1.38,2.34)
    const t=r.range(2.12,3.316)
    const sx=x+len*dx,sz=z+len*dz
    b.stick([x,y+1.819,z],[sx,y+t,sz],.091,.029,'#564434','bark',8)
    v.shrub(sx,sz,r.range(.836,1.729),r.pick(['#436237','#375c41','#345a36']),undefined,y+t-.147)
    for(let j=0;j<14;j++){
      const d=r.range(.283,1.021)
      const top=y+1.819+(t-1.819)*d,h=r.range(.447,1.773)
      const baseX=x+dx*d*len,baseZ=z+dz*d*len
      const ang=r.angle(),w=r.range(.019,.046),tilt=r.range(-.241,.24)
      const color=r.pick(['#f21122','#d90120','#dd241c','#a71822','#fa4d2b'])
      const point=(q:number,s:number):Point=>[baseX+q*tilt+s*w*cos(ang+q),top-q*h,baseZ+s*w*sin(ang+q)+q*.084*sin(q*6+a)]
      for(let k=0;k<4;k++){
        const p=k*.25,q=p+.25
        b.quad(point(p,-1),point(p,1),point(q,1),point(q,-1),color,'ribbon',[0,p,1,p,1,q,0,q])
      }
    }
  }
}

/** 顺着三扇门往里看，先见横额，再见帐幔和供案后的坐像。 */
function shrine(zone:Zone){
  const {b}=zone
  const gold='#b48a47',dark='#533020'
  plaque(zone,'載幬齊德',0,3.779,2.711,2.089,.531,'#2b2926','#cfa66b','#a0783d')
  plaque(zone,'表師世萬',0,3.51,.818,1.783,.471,'#6c3126','#cca067','#865933')
  for(const s of signs){
    pillar(b,2.121*s,0,.142,4.961,.201,dark)
    b.box(s*1.274,1.927,-1.645,.16,3.787,.163,dark,'timber')
    b.box(s*3.93,1.316,-2.706,1.947,2.632,.561,dark,'timber')
    b.box(s*3.93,1.405,-2.388,1.593,1.793,.126,'#251e19','timber')
    for(let i=0;i<5;i++){
      const x=s*(1+i*.07)
      b.stick([x,2.997,-1.739],[x-s*.354,2.616,-1.746],.153,.109,'#8d612e','timber',9)
      b.stick([x,2.242,-1.719],[x-s*.354,2.616,-1.746],.091,.121,'#a57634','timber',9)
    }
  }
  b.box(0,.689,-2.016,3.098,.84,2.116,dark,'timber')
  b.box(0,1.076,-2.016,3.31,.084,2.189,stone,'xiuStone')
  b.box(0,.791,-.865,5.923,.129,.663,cypress,'timber')
  b.box(0,.137,-1.934,5.965,.31,2.173,dark,'timber')
  for(let i=-8;i<=8;i++)b.box(i*.324,.398,-.865,.086,.796,.097,dark,'timber')
  b.box(0,1.165,-1.176,2.76,.057,.035,cypress,'timber')
  for(let i=-11;i<=11;i++)b.box(i*.121,1.111,-1.173,.027,.201,.036,cypress,'timber')
  b.box(0,3.153,-1.933,2.918,.184,1.351,dark,'timber')
  frieze(zone,0,3.169,-1.223,2.971,.124,.067,'#b2a28d')
  for(let i=0;i<21;i++)b.cyl((i-10)*.123,2.778,-1.637,.076,.288,shade('#ac7736',1+.133*sin(i*1.629)),'timber',8)
  b.at(0,1.119,-2.156,0,()=>{
    b.turn(0,0,0,[[.49,0],[.509,.13],[.435,.212],[.424,.497],[.321,.861],[.366,1.203],[.317,1.256],[.116,1.33]],gold,'steel',21)
    for(const s of signs){
      b.stick([s*.264,1.117,.029],[s*.341,.652,.151],.157,.166,gold,'steel',12)
      b.stick([s*.341,.694,.154],[s*.041,1.021,.385],.165,.09,gold,'steel',12)
      b.oval(s*.047,1.038,.392,.065,.089,.074,ochre,'steel',9,6)
      for(let k=0;k<3;k++)b.line([[s*(.279+.026*k),1.116,.19],[s*(.222+.072*k),.631,.341],[s*.024,.978+k*.043,.471]],.011,'#e8bb62','steel')
    }
    b.oval(0,1.416,0,.142,.204,.139,gold,'steel',14,9)
    b.stick([0,1.346,.109],[0,1.12,.217],.097,.027,'#805533','steel',11)
    b.cyl(0,1.53,0,.156,.167,dark,'steel',11)
    b.box(0,1.705,0,.456,.037,.347,dark,'timber')
  })
}

/** 大成门前沿、两庑及大成殿都在渐高的台地上。 */
export function academy(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  const level=platform+13*.17,base=level+5*.17,gate=base+12*.17,terrace=gate+5*.17,hall=terrace+5*.17
  const step=(x:number,z:number,w:number,k:number,ground:number,tread=.37)=>stairs(zone,x,ground,z,w,k,.17,tread)
  step(0,12,4.46,13,platform)
  deck(zone,0,4.48,27,5.421,level,2.521,'#b5a582')
  step(0,4.16,3.917,5,level)
  deck(zone,0,-6.693,15.928,18.006,base,1.074,'#b9af9f')
  honorGate(zone,0,0,base,0)
  for(const s of signs){
    balustrade(zone,[s*2.26,7.011],[s*13.417,7.011],level)
    deck(zone,s*11.476,-6.85,7.046,17.243,base,1.017)
    step(s*9.52,3.635,2.776,5,level)
    // 文明坊前方石华表，柱头为小型石兽。
    const x=8.627*s
    b.box(x,level+.289,4.783,1.19,.578,1.224,granite,'xiuStone')
    b.box(x,level+.643,4.783,1.285,.136,1.284,stone,'xiuStone')
    b.cyl(x,level+.711,4.783,.249,4.544,granite,'xiuStone',8,.193)
    b.cyl(x,level+5.175,4.783,.323,.113,stone,'xiuStone',8)
    guardian(b,x,level+5.279,4.78,0,.584)
    nav.disk(x,4.783,.851)
    for(let i=0;i<19;i++){
      const xx=(2.92+i*.518)*s
      v.tuft(xx,4.438,r.range(.536,.86),'#768446','fern',level)
      v.shrub(xx,7.698,r.range(1.295,2.219),'#538448',i%3?'#e5d5bd':undefined,platform)
    }
    v.tree(13.27*s,4.74,s>0?9.3:12.182,'pine',{base:level,hue:'#34563e'})
  }
  // 大成门前的高阶，参观动线从御路两侧通过。
  const z=-11.176
  step(0,z,5.172,12,base)
  censer(zone,0,-9.642,base)
  b.beam([0,base+.846,-12.768],[0,gate+.029,-15.653],1.304,.179,granite,'xiuStone')
  for(const s of signs){
    const x=.699*s
    b.beam([x,base+.793,-12.696],[x,gate+.146,-15.653],.127,.213,stone,'xiuStone')
    b.box(x,base+1.154,-12.737,.142,.867,.15,stone,'xiuStone')
    b.box(x,gate+.194,-15.545,.145,.71,.153,stone,'xiuStone')
  }
  nav.wall(0,-14.19,1.493,2.978)
  deck(zone,0,-26.321,30.014,21.439,gate,2.268,'#cabc9e')
  for(const s of signs){
    deck(zone,8.573*s,-14.014,11.792,3.246,base+.973,1.127,'#b1a18d','flagstone')
    for(let i=0;i<8;i++){
      const xx=(3.641+1.482*i)*s
      const size=1.411-.073*i
      v.shrub(xx,-14.134,size,'#42713b',undefined,base+1.008)
      b.oval(xx,base+1.555,-14.16,size*.386,size*.413,size*.387,'#456f36','meadow',8,6,.078)
    }
    balustrade(zone,[s*2.593,-15.807],[s*12.919,-15.807],gate)
    for(let i=0;i<14;i++){
      const x=(3.23+.667*i)*s,z=-12.04
      b.turn(x,base,z,[[.111,0],[.171,.251],[.182,.262],[.185,.301],[.15,.304]],'#ab683a','xiuStone',10)
      v.tuft(x,z,.552,'#9aa441','fern',base+.26)
      v.tuft(x,z,.42,'#a0a93f','blade',base+.263)
    }
  }
  b.at(0,gate,-19.442,0,()=>{
    xieshan(b,24.557,8.564,5.174,2.391,{flare:1.161})
    for(const f of signs){
      const face=f*2.848
      b.box(0,4.418,face,22.759,.971,.412,blue,'timber')
      frieze(zone,0,4.031,face,23.057,.429,.541)
      frieze(zone,0,4.623,face,23.57,.287,.602)
      for(const x of [-10.786,-6.51,-2.379,2.379,6.51,10.786]){
        pillar(b,x,0,face,4.465,.18,'#8a3529')
        const p=b.point(x,0,face)
        nav.disk(p.x,p.z,.474)
      }
      b.at(0,4.678,face,f===1?0:pi,()=>{
        for(let j=-10;j<=10;j++)bracket(b,j*1.055,0,0,2,.844,false,j%2===0)
      })
    }
    b.box(0,4.884,0,22.339,.349,5.683,'#563229','timber')
    for(const s of signs){
      b.box(0,4.856,s*2.984,23.342,.187,.308,'#613329','timber')
      b.box(0,5.024,s*3.346,23.372,.131,.243,blue,'timber')
      for(const x of [-10.786,-6.51,-2.379,2.379,6.51,10.786]){
        for(const k of signs){
          b.beam([x,3.654,2.984*s],[x+.833*k,3.966,2.984*s],.189,.203,blue,'timber')
          b.beam([x,3.707,2.984*s],[x+.739*k,3.913,2.984*s],.208,.063,ochre,'timber')
        }
      }
    }
    for(const s of signs){
      const x=s*8.789
      opening(b,x,2.035,2.719,.934,4.482,4.082,red,'#52342a',{n:8,grid:true,depth:.371})
      b.box(x,2.057,-1.123,4.484,4.114,3.717,red,'plaster')
      b.box(s*10.872,2.061,1.046,.271,4.122,3.889,red,'plaster')
      b.box(s*4.311,1.93,0,4.382,3.854,.41,cypress,'timber')
      for(const k of signs)studs(b,s*4.311+k*.9,.063,.265,1.793,3.266,7)
      b.at(s*1.999,0,-1.392,-s*pi*.5,()=>studs(b,0,0,0,2.911,3.631,8))
      b.box(s*1.998,1.815,-1.392,.145,3.53,2.911,red,'timber')
      nav.wall(s*6.526,-19.442,9.232,6.029)
      b.box(s*2.369,2.098,3.046,.356,3.436,.107,blue,'timber')
      for(const k of signs)b.box(s*2.369+k*.149,2.098,3.108,.019,3.409,.015,ochre,'timber')
    }
    frieze(zone,0,3.694,0,11.827,.543,.738)
    plaque(zone,'大成門',0,3.367,.484,.948,1.596,'#242a2c')
    b.light(0,2.16,0,1.492)
  })
  // 两侧回廊与柏树庭院。
  for(const s of signs){
    for(const [center,l,level] of [[-5.315,15.859,base],[-30.479,15.247,gate]]){
      const x=12.824*s
      b.at(x,level,center,-s*pi*.5,()=>{
        b.box(0,1.967,-.924,l,3.934,3.347,'#9b4531','plaster')
        b.box(0,1.942,.864,l-.25,2.859,.117,'#56382d','timber')
        for(let j=0;j<6;j++){
          const xx=l*(j/6-.5)
          pillar(b,xx,0,1.913,3.647,.133,cypress)
          for(let k=0;k<8;k++)b.box(xx+l*(k+.5)/48,2.014,.975,.047,2.323,.079,'#aa6743','timber')
        }
        pillar(b,l*.5,0,1.913,3.647,.133,cypress)
        frieze(zone,0,3.568,1.906,l+.158,.356,.308)
        xieshan(b,l+.693,6.23,3.939,1.687,{plain:true,flat:true,flare:.335})
      })
      nav.wall(x,center,5.083,l)
    }
    for(const [xx,zz,h] of [[6.97,-27.002,11.253],[6.571,-33.11,13.418],[4.52,-39.12,10.726]]){
      pineRibbons(zone,s*xx,zz<-37.03?terrace:gate,zz,h)
    }
  }
  step(0,-35.214,5.779,5,gate)
  deck(zone,0,-39.917,30.021,5.741,terrace,1.011)
  censer(zone,0,-33.139,gate)
  for(const s of signs){
    const x=3.374*s
    balustrade(zone,[s*2.919,-37.224],[s*13.749,-37.224],terrace)
    b.box(x,gate+.433,-35.392,.684,.866,.684,granite,'xiuStone')
    guardian(b,x,gate+.864,-35.392,0,.799)
    nav.wall(x,-35.392,.752,.752)
  }
  step(0,-40.985,8.27,5,terrace)
  deck(zone,0,-49.116,24.153,12.613,hall,1.438)
  b.beam([0,terrace+.13,-40.968],[0,hall+.09,-42.93],1.114,.212,stone,'xiuStone')
  nav.wall(0,-41.845,1.147,1.96)
  // 大成殿为单檐黄瓦，朱棕格扇、莲瓣白石础与蓝底抱柱联。
  b.at(0,hall,-48.631,0,()=>{
    b.box(0,2.54,-4.392,19.31,5.08,.312,'#45322c','timber')
    b.box(0,5.076,-.453,19.36,.41,8.43,'#4f2b21','timber')
    for(const s of signs){
      b.box(s*9.56,2.54,-.58,.225,5.08,7.963,'#754535','timber')
      b.box(s*6.009,2.069,3.421,7.18,4.223,.225,'#39241f','timber')
    }
    shrine(zone)
    for(const x of [-2.403,2.403,-.781,.781]){
      b.box(x,1.994,3.554,.085,3.993,.44,'#944632','timber')
      for(const s of signs)b.box(x+s*.071,1.994,3.781,.033,3.964,.068,'#bd6c4f','timber')
    }
    b.box(0,.112,3.672,5.236,.223,.416,stone,'xiuStone')
    const posts=[-9.46,-6.137,-2.563,2.563,6.137,9.46]
    for(let i=0;i<posts.length;i++){
      const x=posts[i],depth=4.02
      pillar(b,x,0,depth,5.398,.231,'#7e301e')
      b.oval(x,.376,depth,.442,.389,.439,stone,'xiuStone',14,8)
      for(let j=0;j<14;j++){
        const a=tau*j/14
        b.oval(x+cos(a)*.388,.377,depth+sin(a)*.388,.074,.294,.074,stone,'xiuStone',6,5)
      }
      if(i===0)continue
      const width=posts[i]-posts[i-1]
      if(i!==3)for(let j=0;j<5;j++)gridDoor(b,x-width*(j+.5)/5,.086,3.589,width/5,3.853,true,'#ad6749')
    }
    b.box(0,4.784,4.061,19.191,1.642,.341,cypress,'timber')
    frieze(zone,0,4.223,4.036,19.161,.441,.429)
    frieze(zone,0,4.717,4.036,19.426,.358,.462,'#ffe0a5')
    for(let i=-12;i<=12;i++){
      bracket(b,i*.779,4.966,4.161,3,.988)
    }
    plaque(zone,'大成殿',0,5.046,5.201,.915,1.683,'#23262d')
    for(const s of signs){
      plaque(zone,s<0?'正心誠意':'履道含仁',s*2.563,2.218,4.283,.359,2.81,'#185578','#dfbd76')
      for(const p of signs)for(let n=0;n<5;n++){
        const y=2.218+p*(.679+.136*n)
        b.box(s*2.563,y,4.327,.17-.023*n,.012,.013,ochre)
      }
      for(let j=0;j<8;j++)zone.grove.tuft((5+j*.711)*s,-42.379,.733,'#618035','fern',terrace)
    }
    xieshan(b,22.79,11.421,5.971,4.133,{tile:goldTile,edge:'#d99842',flare:.989})
    b.light(0,3.949,4.62,1.931)
  })
  nav.wall(0,-48.641,19.592,9.186)
  // 沿中轴逐级退入秀山林缘的是崇圣祠与尊经阁。
  for(const [z,w,y] of [[-63.34,21.053,hall+2.416],[-79.78,11.142,hall+9.721]]){
    b.at(0,y,z,0,()=>{
      b.box(0,-1.75,0,w+1.294,3.5,9.692,granite,'flagstone')
      b.box(0,2.29,0,w-1.841,4.578,6.782,vermilion,'plaster')
      for(let i=-3;i<=3;i++)pillar(b,i*(w-1.762)/6,0,3.924,4.352,.158)
      xieshan(b,w+1.399,9.82,4.441,2.342,{plain:true})
    })
  }
}

export function sideGates(zone:Zone){
  for(const s of signs)honorGate(zone,-4.167+29.331*s,18.15,platform,-s*pi*.5,s===1?'地天配德':'今古冠道')
}
