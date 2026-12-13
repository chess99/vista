import { letters } from '../../world/lettering'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { arch, sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { brick, flame, green, grey, iron, pavement, plant, sash, seat, sides, star, white, wood } from './materials'

const x=-21.57,z=-9.083
const yellow='#ffce50',blue='#7dc6dc',wagon='#408760',axle='#4c4b40',patina='lvOxide'

function undercarriage(b:Builder,half:number){
  b.box(0,.386,0,.89,.203,half*2,axle,patina)
  for(const s of sides){
    b.box(s*.466,.341,0,.07,.242,half*2,axle,patina)
    const u=s*half*.664
    b.stick([-.453,.268,u],[.453,.268,u],.081,.081,iron,'steel',10)
    for(const q of sides){
      b.stick([.286*q,.271,u],[.411*q,.271,u],.17,.17,iron,'steel',15)
      b.stick([.285*q,.271,u],[.313*q,.271,u],.19,.19,'#362924','steel',15)
      b.stick([.411*q,.271,u],[.443*q,.271,u],.096,.096,'#78563a','steel',12)
    }
    b.box(0,.341,s*(half+.064),.12,.079,.343,axle,'steel')
  }
}

/** 现场短轨上的三类展车，电机车、敞边人车与侧翻矿斗。 */
function train(zone:Zone){
  const {b,nav,rng:r}=zone
  b.at(x,pavement,z,0,()=>{
    b.box(-.91,.017,6.194,3.795,.036,15.143,'#539db0','gravel')
    for(const s of sides)b.box(.356*s,.067,6.263,.044,.087,15.031,'#78624c','steel')
    for(let i=0;i<26;i++)b.box(0,.039,i*.559-.556,.963,.032,.128,'#796848','timber')
    for(let j=0;j<3;j++)b.at(0,0,j*1.788+.288,0,()=>{
      undercarriage(b,.76)
      b.box(0,.539,0,.881,.212,1.459,wagon,patina)
      for(const s of sides){
        b.beam([s*.398,.541,0],[s*.587,1.103,0],1.482,.08,wagon,patina)
        b.box(0,.813,s*.728,.991,.581,.061,wagon,patina)
        b.box(s*.596,1.129,0,.097,.067,1.598,green,'steel')
        b.box(0,1.138,s*.764,1.217,.075,.079,green,'steel')
        b.stick([-.381*s,.568,.823],[-.583*s,1.159,.823],.036,.036,iron,'steel',6)
      }
      b.box(0,1.073,0,1.121,.172,1.493,'#86502e','rock')
      for(let i=0;i<36;i++){
        const u=r.range(-.442,.453),v=r.range(-.65,.649),h=1.248-.29*Math.abs(u)-.085*Math.abs(v)
        b.oval(u,h,v,r.range(.128,.231),r.range(.084,.173),r.range(.103,.19),r.pick(['#a55830','#844528','#88543a','#b96532','#572d1b']),'rock',7,4,.219)
      }
    })
    b.at(0,0,7.023,0,()=>{
      undercarriage(b,2.074)
      b.box(0,.421,0,1.258,.092,4.258,blue,patina)
      for(let j=0;j<3;j++){
        b.box(0,.556,(j-1)*1.282,1.025,.076,.357,'#846042','timber')
        b.box(0,.777,(j-1)*1.282-.17,1.033,.411,.052,'#756249','timber')
      }
      for(const s of sides){
        b.box(0,.703,s*2.08,1.241,.642,.082,blue,patina)
        b.box(0,1.024,s*2.124,1.251,.071,.108,blue,patina)
        b.box(.581*s,.931,0,.051,.052,4.179,axle,'steel')
        b.box(.581*s,1.379,0,.067,.067,4.179,blue,patina)
        for(let j=0;j<5;j++){
          const p=(j-2)*1.038
          b.box(s*.577,.961,p,.097,1.147,.113,blue,patina)
          if(j===4)continue
          b.box(s*.582,.681,p+.521,.041,.057,.999,blue,patina)
          for(let i=0;i<11;i++){
            const q=p+i*.09+.057
            b.box(s*.586,1.041,q,.011,.681,.011,axle,'steel')
            if(i%3===0&&i<9)for(const t of sides)b.stick([s*.596,.702,q+(t<0?.224:0)],[s*.596,1.361,q+(t>0?.224:0)],.011,.011,axle,'steel',4,false)
          }
        }
        for(let j=0;j<5;j++)b.box(0,.713+j*.055,s*2.124,.967,.011,.012,axle,'steel')
      }
      arch(b,0,1.413,2.147,.611,.177,.039,4.294,blue,patina,14)
    })
    b.at(0,0,11.48,0,()=>{
      undercarriage(b,2.007)
      b.box(0,.516,0,1.341,.514,4.084,yellow,patina)
      b.box(0,.839,.077,1.279,.275,2.273,yellow,patina)
      b.box(0,.997,.077,1.332,.061,2.309,'#e5b548',patina)
      b.box(0,.918,-1.858,1.289,.604,.359,yellow,patina)
      b.box(0,1.101,-1.342,.894,.069,.336,'#8e6429','timber')
      b.box(0,1.565,-1.543,1.298,.193,.921,yellow,patina)
      for(const s of sides){
        b.box(s*.575,1.162,-1.732,.101,.773,.107,yellow,patina)
        b.box(s*.591,1.149,-1.128,.114,.779,.139,yellow,patina)
        b.box(s*.638,.72,.522,.068,.464,3.108,yellow,patina)
        b.box(s*.638,.459,1.436,.067,.282,.751,'#433b30','steel')
        b.box(.519*s,.514,2.114,.287,.448,.113,yellow,patina)
        for(const i of [-1,0,1]){
          const u=i*1.136-.189
          b.box(s*.686,.554,u,.028,.214,.263,'#5c4232','steel')
          b.box(s*.711,.534,u,.042,.144,.169,'#d4a040',patina)
        }
        b.at(.69*s,.749,1.639,s*pi/2,()=>sign(zone,'严禁攀爬',0,0,0,.652,.218,{ink:white,ground:'#332f29',border:'#b6aa92',inset:.18}))
        for(let j=0;j<21;j++){
          const p=r.range(-1.991,1.903)
          b.stick([s*.66,.331,p],[s*.701,.331,p],.021,.02,axle,'steel',6,false)
        }
        for(let j=0;j<7;j++){
          b.box(s*.572,1.041,.983-j*.301,.036,.036,.159,iron,'steel')
          b.box(.48*s,.471+j*.023,2.191,.06,.012,.046,'#b18838',patina)
        }
        b.line([[s*.566,1.007,.279],[s*.567,1.537,.178],[s*.518,1.654,.109],[s*.309,1.637,.082]],.024,yellow,'steel')
        b.stick([s*.496,.572,2.168],[s*.496,.572,2.238],.068,.049,'#be8c35','steel',13)
      }
      b.box(0,.564,2.103,1.265,.543,.161,yellow,patina)
      b.box(0,.879,1.624,1.193,.239,.794,'#714a27',patina)
      for(let j=0;j<3;j++){
        b.box(0,.399+j*.14,2.193,.392,.061,.044,'#34241b')
        b.box(0,.452+j*.14,2.203,.429,.031,.062,'#d7a44a',patina)
      }
      b.box(0,1.653,.043,.769,.123,.173,yellow,patina)
      b.line([[-.546,1.629,.024],[-.272,1.488,-.176],[.357,1.481,-.131],[.591,1.622,.041]],.012,iron,'steel',5)
      b.light(0,1.506,1.296,.594)
    })
  })
  nav.wall(x,z+6.741,1.62,14.28)
}

function tunnel(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  b.at(x,pavement,z,0,()=>{
    b.box(0,1.368,-.969,2.436,2.734,.146,'#161b1c')
    arch(b,0,1.969,.069,.976,.861,.122,1.045,'#575756','rock')
    b.box(0,3.442,-.084,2.444,1.237,.279,'#e8eae6','plaster')
    b.tri([-1.251,4.015,.057],[1.251,4.015,.057],[0,5.467,.057],white,'plaster')
    for(let j=0;j<20;j++){
      const a=j*pi/20,d=a+pi/20
      const p=(t:number,h:boolean):Point=>[.972*cos(t),h?2.936:1.966+.858*sin(t),.087]
      b.quad(p(a,false),p(a,true),p(d,true),p(d,false),white,'plaster')
      b.tri([0,1.961,-.891],[.971*cos(a),1.965+.853*sin(a),-.889],[.971*cos(d),1.965+.853*sin(d),-.889],'#171917')
    }
    for(const s of sides){
      b.beam([0,5.427,.115],[s*1.23,4.053,.115],.206,.135,'#d8e5e4','plaster')
      b.box(s*.967,.996,-.394,.114,2.046,1.061,'#9babb2','plaster')
      b.box(s*1.173,2.128,.044,.392,4.256,.369,'#80beda','plaster')
      b.box(s*1.173,4.304,.038,.475,.101,.458,white,'plaster')
      b.cyl(s*1.173,4.351,.037,.326,.209,'#ebece4','plaster',4,.104)
      sign(zone,s<0?'深掘不懈创伟业':'一条长廊引山宝',s*1.173,2.093,.241,.28,3.428,{vertical:true,face:'song',ink:'#958e81',ground:'#dfe1d5'})
      b.box(s*2.073,1.829,-.446,1.518,3.688,1.198,'#958e81','rock')
      b.tri([s*2.87,3.623,.026],[s*1.123,3.244,.034],[0,5.981,.025],'#9b9484','rock')
      for(let j=0;j<14;j++)for(let i=0;i<5;i++){
        const v=j*.272+r.range(-.056,.047),u=1.532+i*.364+r.range(-.091,.096)
        if(u>3.47-v*.193)continue
        b.oval(s*u,v,.105,.263,.16,.152,r.pick(['#867769','#a49b88','#aaa393','#726958','#b7ad9c']),'rock',7,4,.194)
      }
    }
    star(b,0,4.641,.113,.226)
    sign(zone,'滇铜矿口',0,3.677,.103,1.51,.365,{face:'song',ink:'#766e67',ground:'#e3e1d7',border:'#958d80'})
    b.light(0,3.176,.548,.837)
    b.box(4.879,1.018,-.702,6.333,2.034,.396,brick,'lvBrick')
    for(let j=0;j<8;j++)for(let i=0;i<18;i++){
      if(j>6&&i>6&&i<14)continue
      b.box(2.324+i*.324+.16*(j%2),2.114+j*.161,-.726,.205,.16,.351,'#c97857','lvBrick')
    }
  })
  nav.wall(x,z-.536,6.225,1.943)
  nav.wall(x+5.513,z-.665,5.587,.483)
  b.box(-23.609,pavement+4.417,-15.691,18.876,8.856,9.387,brick,'lvBrick')
  b.box(-23.609,pavement+8.837,-15.691,19.231,.225,10.051,'#686760','tileRoof')
  for(let j=0;j<6;j++)sash(b,-31.311+j*3.121,pavement+6.941,-10.974,1.409,2.013,wood,3,3,j===4)
  nav.wall(-23.609,-15.691,18.876,9.387)
  const tx=-16.475,tz=-4.986
  b.cyl(tx,pavement,tz,2.075,.42,'#a19378','masonry',29)
  b.cyl(tx,pavement+.418,tz,1.916,.017,'#62411d','earth',29)
  nav.disk(tx,tz,2.274)
  flame(zone,tx,tz,1.138,pavement+.435)
  for(let i=0;i<11;i++){
    const a=i*tau/11
    v.tuft(tx+1.462*cos(a),tz+1.462*sin(a),.783,'#69803b','fern',pavement+.427)
  }
}

function ochreBlock(zone:Zone){
  const {b,nav}=zone
  const wall=-25.62
  b.at(wall,pavement,-2.344,pi*.5,()=>{
    b.box(0,5.289,-4.614,14.836,10.578,9.228,'#dcb377','plaster')
    b.box(0,10.576,-4.536,15.439,.271,10.409,'#4b5047','tileRoof')
    b.box(0,.471,.025,14.977,.941,.275,'#b99d7d','flagstone')
    b.box(0,1.026,.141,14.969,.157,.404,white,'plaster')
    for(let i=0;i<5;i++){
      const p=(i-2)*2.913
      for(let j=0;j<2;j++)sash(b,p,5.221+j*3.297,.039,1.591,1.976,wood,3,4,i===2&&j>0)
      b.box(p+1.429,7.105,.075,.168,6.717,.123,'#9c8668','plaster')
      b.box(p,2.314,.062,2.879,2.226,.106,'#41392e','timber')
      for(const s of sides)for(let j=0;j<12;j++){
        const off=j*.326-1.79
        const l=Math.max(-.995,-1.412-off),u=Math.min(.995,1.412-off)
        b.beam([p+off+l,2.302+s*l,.155],[p+off+u,2.302+s*u,.155],.045,.053,'#8f684b','timber')
      }
      sash(b,p,2.115,.209,1.454,1.929,'#4fa5be',3,4,i===1)
      b.box(p,3.221,.283,1.681,.464,.251,'#c6af90','plaster')
    }
    for(let i=0;i<3;i++)b.box(0,3.694+i*.112,.334,14.808,.019,.026,iron,'steel')
    for(let i=0;i<6;i++){
      b.box(-7.021+i*2.802,3.781,.194,.121,.479,.362,grey,'steel')
      for(let j=0;j<3;j++)b.cyl(-7.021+i*2.802,3.686+j*.12,.366,.074,.06,white,'glaze',8)
    }
  })
  nav.wall(-30.234,-2.344,9.568,14.836)
  for(let i=0;i<6;i++)plant(zone,-24.55,-7.77+i*.717,1.088)
  seat(zone,-24.438,1.501,pi*.5,2.02,'#61a796')
  // 展品旁的小手推车。
  b.at(-24.396,pavement,-1.697,.209,()=>{
    b.box(0,.556,0,.849,.175,1.225,green,'steel')
    for(const s of sides){
      b.stick([s*.399,.312,.289],[s*.563,.312,.289],.291,.291,iron,'steel',15)
      b.stick([s*.541,.312,.289],[s*.576,.312,.289],.213,.213,green,'steel',15)
      b.beam([s*.433,.506,-.656],[s*.454,.732,-1.22],.061,.058,iron,'steel')
      b.box(s*.399,.252,-.451,.046,.511,.054,iron,'steel')
      b.box(s*.447,.726,0,.046,.312,1.247,green,'steel')
    }
    for(let i=0;i<27;i++)b.oval(.273*(i%3-1),i>14?.872:.721,.216*(i%5-2),.174,.133,.137,'#d59c3f','rock',7,4,.3)
  })
  nav.wall(-24.396,-1.877,1.185,2.213,.209)
}

function museum(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  const cx=-35.228,cz=14.436
  b.at(cx,pavement,cz,0,()=>{
    b.box(0,3.616,-4.022,18.715,7.23,8.044,white,'plaster')
    b.box(0,3.436,1.031,13.455,.286,2.395,white,'plaster')
    b.box(0,4.037,2.011,13.677,.919,.225,'#9faaa6','masonry')
    b.box(0,4.531,2.031,13.704,.111,.337,white,'plaster')
    for(let i=0;i<3;i++)for(const s of sides)b.box(s*(1.526+i*2.681),3.473,2.106,.336,6.971,.374,white,'plaster')
    for(const s of sides){
      const u=s*8.219
      b.box(u,3.647,1.456,3.815,7.261,3.967,white,'plaster')
      b.box(u,7.348,-2.086,4.374,.372,12.564,'#5b594a','tileRoof')
      for(let j=0;j<2;j++){
        sash(b,u,1.946+j*3.29,3.466,2.166,1.872,wood,4,3,j===0)
        sash(b,s*3.957,1.946+j*3.29,.038,1.368,1.966,wood,4,3,j===0)
      }
      b.box(s*.683,1.163,.076,1.138,2.301,.132,'#216447','timber')
      sash(b,s*.683,1.874,.157,.941,.557,green,5,1)
      b.box(s*.681,5.397,.123,1.248,2.864,.208,'#514338','timber')
    }
    b.box(0,7.163,-3.241,20.672,.319,11.641,'#555145','tileRoof')
    for(const s of sides)b.beam([0,8.774,-3.251],[0,7.218,-3.25+5.863*s],20.682,.219,'#6a685d','tileRoof')
    b.box(0,4.028,2.168,2.921,.876,.162,'#aa7350','lvOxide')
    b.light(0,3.091,1.919,.916)
  })
  letters(zone,'滇铜文化展示馆',[cx,pavement+4.017,cz+2.27],2.751,.429,0,white,.047)
  for(let i=0;i<36;i++)v.shrub(cx+r.range(-8.51,8.556),cz+r.range(2.266,2.912),r.range(.586,1.55),'#577233',i%3?'#ca528c':undefined,pavement+6.442-r.unit()*.516)
  for(const s of sides)plant(zone,cx+1.972*s,cz+2.874,1.772)
  nav.wall(cx,cz-2.813,20.33,10.457)
  for(const s of sides)nav.wall(cx+8.217*s,cz+2.841,3.811,1.288)
}

export function exhibit(zone:Zone){
  tunnel(zone)
  train(zone)
  ochreBlock(zone)
  museum(zone)
}
