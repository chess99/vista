import { lantern } from '../../world/architecture'
import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { blue, bracket, cypress, deck, frieze, opening, pillar, plaque, scrollRail, signs, stone, vermilion, xieshan } from './technique'

export const summit=18.416,lower=summit-5.4
const porch=6.68,gate=summit+1.328,court=gate+1.08,cypressBase=court+6.66,upper=cypressBase+2.633
const flag='#948e7c',tint='#dfcba4',pine='#673526',darkTile='#595f5a'

/** 层层收分的半月形石阶采用同一半径计算踏面、踢面与行走高度。 */
function crescent(zone:Zone){
  const {b,nav,grove:v}=zone
  const n=8,slices=54,radius=3.971,tread=.321,rise=.166
  const treadAt=(x:number,z:number)=>{
    const r=Math.hypot(x,z-porch)
    if(z>porch||r>radius)return -1e3
    return summit+rise*Math.min(n,1+Math.floor((radius-r)/tread))
  }
  nav.decks.add(0,porch-radius*.5,radius+.32,radius*.5+.45,treadAt)
  const p=(i:number,r:number,h:number):Point=>[r*cos(i*pi/slices),h,porch-r*sin(i*pi/slices)]
  for(let j=0;j<n;j++){
    const r=radius-j*tread,y=summit+j*rise
    const inside=j===n-1?0:r-tread
    for(let i=0;i<slices;i++){
      const paint=shade(flag,.92+.066*sin(j*1.321+Math.floor(i/4)))
      const a=p(i,r,y+rise),c=p(i+1,r,y+rise),d=p(i+1,inside,y+rise),e=p(i,inside,y+rise)
      b.quad(p(i,r,y),p(i+1,r,y),c,a,shade(paint,.714),'xiuStone')
      if(inside===0)b.tri(a,c,d,paint,'xiuStone')
      else b.quad(a,c,d,e,paint,'xiuStone')
      b.beam(a,c,.022,.023,'#a8a38f','xiuStone')
      if(i%5===j%3&&inside>0)b.beam(a,e,.013,.01,'#554f42')
    }
  }
  // 倾斜的古清香木在山门东北侧，前景另有一株细干。
  const roots:[Point,Point,number,number][]=[
    [[5.192,summit-.09,2.91],[3.817,summit+2.071,3.02],.464,.372],
    [[3.817,summit+2.071,3.02],[2.819,summit+4.244,2.644],.374,.218],
    [[2.819,summit+4.244,2.644],[1.301,summit+6.997,3.327],.238,.14],
    [[2.819,summit+4.244,2.644],[4.913,summit+6.216,2.064],.193,.086],
    [[1.301,summit+6.997,3.327],[-1.232,summit+8.479,3.103],.137,.062],
    [[1.301,summit+6.997,3.327],[1.119,summit+9.761,4.387],.138,.049]
  ]
  for(const [a,c,d,e] of roots){
    b.stick(a,c,d,e,'#605443','bark',12)
    if(e>.1){
      for(let j=0;j<21;j++){
        const t=zone.rng.unit(),k=zone.rng.range(.044,.177)
        const x=a[0]+(c[0]-a[0])*t,z=a[2]+(c[2]-a[2])*t
        b.oval(x-.147,a[1]+(c[1]-a[1])*t,z-.087,k,k*.811,k,'#707143','meadow',7,4,.076)
      }
    }
  }
  for(let i=0;i<17;i++){
    const x=3.926+2.336*cos(i*2.362),z=2.948+1.593*sin(i*2.362)
    const y=summit+10.316+1.172*sin(i*1.168)
    const p=i%2?[1.301,summit+6.997,3.327] as Point:[2.819,summit+4.244,2.644] as Point
    b.stick(p,[x,y,z],.087,.019,'#544736','bark',6,false)
    v.shrub(x,z,2.042,i%2?'#4d773e':'#698c39',undefined,y-.983)
  }
  nav.disk(5.192,2.91,.863)
  b.stick([1.711,summit-.146,2.653],[2.004,summit+4.621,2.869],.164,.109,'#b0a584','bark',9)
  b.stick([2.004,summit+4.621,2.869],[1.69,summit+8.57,3.133],.112,.056,'#9b8865','bark',9)
  b.stick([1.69,summit+8.57,3.133],[2.741,summit+9.481,3.847],.056,.023,'#8d7454','bark',8)
  b.stick([4.913,summit+6.216,2.064],[5.539,summit+9.189,2.722],.086,.03,'#5d4935','bark',9)
  b.stick([-1.232,summit+8.479,3.103],[-2.832,summit+9.114,2.659],.067,.036,'#5d4935','bark',8)
  v.shrub(-2.832,2.659,2.851,'#577743',undefined,summit+8.28)
  for(const [x,z] of [[5.192,2.91],[1.711,2.653]]){
    for(let i=0;i<7;i++){
      const a=i*pi*.28
      b.stick([x,summit+.348,z],[x+.482*cos(a),summit-.043,z+.471*sin(a)],.109,.047,x>3?'#715a42':'#a99573','bark',6)
      v.tuft(x+.381*cos(a),z+.362*sin(a),.161,'#6b8036','blade',summit)
    }
  }
  nav.disk(1.711,2.653,.359)
}

export function riseSteps(zone:Zone,x:number,z:number,y:number,w:number,n:number,d=.3,h=.18,side=true){
  const {b,nav}=zone
  for(let i=0;i<n;i++){
    const a=z+d*(i+.5),height=h*(i+1)
    b.box(x,y+height*.5,a,w,height,d+.005,shade('#ada48c',.91+.085*cos(i*.674)),'xiuStone')
    b.box(x,y+height-.021,a-d*.5,w,.042,.02,'#c0b497','xiuStone')
    if(i%3===2)b.box(x+w*.126*sin(i),y+height-.007,a,.014,.016,d,'#564f45')
    nav.platform(x,a,y+height,w,d+.002)
  }
  if(side)for(const s of signs){
    const a=x+s*w*.5
    b.beam([a,y+.112,z],[a,y+n*h+.106,z+d*n],.173,.292,'#a69e88','xiuStone')
    nav.wall(a,z+n*d*.5,.146,n*d)
  }
}

function lattice(b:Builder,x:number,y:number,z:number,w:number,h:number,wood:string,n:number){
  b.box(x,y,z-.066,w,h,.101,'#312721','timber')
  for(const s of signs){
    b.box(x+s*w*.5,y,z,.073,h,.088,wood,'timber')
    b.box(x,y+s*h*.5,z,w,.079,.097,wood,'timber')
  }
  const step=w/n
  for(let i=1;i<n;i++){
    const px=x+w*(i/n-.5)
    b.box(px,y,z,.042,h,.059,wood,'timber')
    for(let j=-1;j<=1;j++)b.box(px+step*.5,y+(j*.282+(i%2?.102:-.102))*h,z,step,.044,.066,wood,'timber')
  }
}

/** 山门三间。擎檐柱与内侧门柱分开，次间压低，明间只做一层挑高飞檐。 */
function entrance(zone:Zone){
  const {b,nav}=zone
  deck(zone,0,8.437,17.242,3.538,gate,1.578,'#bba98e')
  b.at(0,gate,porch,pi,()=>{
    const w=5.687
    for(const s of signs){
      // 两侧格窗、灰砖墩墙和石鼓础。
      b.box(s*3.83,.362,-.319,3.635,.724,.582,'#918873','masonry')
      b.box(s*3.83,.894,-.313,3.595,.396,.422,'#eee4d7','plaster')
      for(let i=0;i<3;i++)lattice(b,s*(2.636+i*1.135),1.913,-.124,1.109,1.651,'#694134',6)
      lattice(b,s*3.788,3.068,-.113,3.546,.56,'#68412f',20)
      b.box(s*w,1.992,-1.628,.558,4.002,3.694,'#a99c8b','masonry')
      b.box(s*3.85,1.874,-3.352,3.934,3.749,.321,'#c68b63','plaster')
      b.box(s*3.977,3.669,-1.632,3.824,.509,3.621,cypress,'timber')
      // 明间门扇，门洞后可一直望见古柏阁圆窗。
      const x=s*1.514
      b.box(x,1.369,-.219,1.134,2.738,.261,'#70412e','timber')
      for(let j=-1;j<=1;j++)for(const mid of [.608,2.012]){
        const px=x+.301*j
        for(const k of signs){
          b.box(px,mid+.539*k,-.064,.275,.022,.024,tint)
          b.box(px+.133*k,mid,-.065,.019,1.097,.021,tint)
        }
      }
      plaque(zone,s<0?'法界寬':'禪林靜',s*1.011,1.735,.066,.222,1.786,'#5d2d20','#e0b869','#633120')
      b.box(s*.943,1.362,-1.116,.111,2.737,2.31,'#542929','timber')
      b.box(s*1.617,2.179,-3.352,1.034,4.359,.344,'#6c3929','timber')
      pillar(b,s*2.107,0,0,4.164,.126,vermilion)
      b.cyl(s*3.004,.227,.348,.143,4.929,vermilion,'timber',14,.127)
      b.turn(s*3.004,0,.348,[[.225,0],[.293,.043],[.328,.275],[.281,.534],[.202,.624],[.081,.636]],'#b9ad99','xiuStone',16)
      b.cyl(s*5.293,0,.103,.103,3.789,vermilion,'timber',12)
      b.box(s*2.107,1.668,.145,.277,1.791,.064,'#214c89','timber')
      b.box(s*3.004,1.863,.487,.239,1.621,.063,'#c2894c','timber')
      for(const k of signs){
        b.box(s*2.107+k*.116,1.668,.183,.009,1.752,.011,tint)
        b.box(s*3.004+k*.097,1.863,.524,.011,1.59,.013,'#7e4a27')
      }
      frieze(zone,s*4.357,3.515,.017,2.703,.273,.387)
      for(let j=0;j<5;j++)bracket(b,s*(3.204+j*.548),3.641,.035,2,.661,false)
      b.at(s*4.358,0,-1.528,0,()=>xieshan(b,3.462,4.978,4.031,.72,{plain:true,flat:true,flare:.293,tile:darkTile,soffit:'#31564a'}))
      lantern(b,s*2.369,5.046,1.264,.323)
      b.light(s*1.543,2.881,-1.694,.893)
    }
    b.box(0,3.388,-.264,4.239,1.394,.529,cypress,'timber')
    frieze(zone,0,2.848,.043,4.272,.212,.187)
    frieze(zone,0,3.889,.049,4.297,.181,.207)
    plaque(zone,'寺金湧',0,3.371,.076,2.203,.836,'#a4221d','#ffe595')
    for(const s of signs){
      const x=s*1.61
      b.box(x,3.387,.051,.812,.863,.147,'#385941','timber')
      b.quad([x-.329,3.021,.133],[x+.329,3.021,.133],[x+.329,3.751,.133],[x-.329,3.751,.133],'#ffffff','inkOrchid',[0,0,1,0,1,1,0,1])
    }
    for(let i=-4;i<=4;i++)bracket(b,i*.573,4.013,.077,5,.879)
    for(let i=-3;i<=3;i++)b.beam([i*.783,4.007,-.581],[i*.783,5.37,1.46],.158,.162,'#264d65','timber')
    for(let i=0;i<5;i++)b.box(0,4.131+.26*i,.219+.261*i,4.933+.273*i,.071,.133,i%2?blue:'#407765','timber')
    b.box(0,4.23,-1.72,4.251,.353,3.596,cypress,'timber')
    b.box(0,3.442,-3.224,3.367,1.198,.305,cypress,'timber')
    b.at(0,0,-3.445,pi,()=>plaque(zone,'空皆相萬',0,3.298,0,2.373,.552,'#302b29'))
    for(const s of signs)b.beam([s*2.108,3.916,-.362],[s*2.108,4.811,-3.49],.237,.267,pine,'timber')
    b.at(0,0,-1.239,0,()=>xieshan(b,7.312,5.709,5.427,1.372,{tile:darkTile,edge:'#737669',flare:1.071,soffit:'#2b5547'}))
    b.light(0,3.731,1.139,1.431)
  })
  for(const s of signs){
    nav.wall(3.326*s,8.231,4.927,3.996)
    nav.wall(s*7.218,6.816,3.04,.831)
    b.box(s*7.216,gate+1.304,6.816,3.071,2.864,.437,'#aa412d','plaster')
    b.at(s*7.216,gate,6.816,0,()=>xieshan(b,3.084,.954,2.902,.221,{plain:true,flat:true,flare:.058}))
  }
}

function oldPavilion(zone:Zone){
  const {b,nav,grove:v}=zone
  deck(zone,0,31.706,20.338,18.672,cypressBase,7.523,'#c1b199')
  const facade=25.136,base=cypressBase+.881
  deck(zone,0,28.383,12.561,7.076,base,.946,'#e6dece')
  deck(zone,0,28.479,12.03,6.776,upper,.237,'#77503e','timber')
  nav.wall(0,24.921,12.427,.342)
  b.at(0,base,facade,pi,()=>{
    const posts=[-5.831,-4.694,-1.746,1.746,4.694,5.831]
    for(const x of posts){
      b.box(x,.307,.121,.313,.615,.343,'#7d6956','xiuStone')
      b.cyl(x,.324,.135,.156,5.648,'#c0956c','timber',15)
      for(const dz of [-.726,-2.243,-4.093,-5.93]){
        b.cyl(x*.947,.044,dz,.206,1.063,pine,'timber',12)
        b.cyl(x*.947,0,dz,.249,.091,flag,'xiuStone',10)
        for(const side of signs)for(let i=0;i<3;i++){
          b.box(x*.947,1.036+i*.194,dz,.511+.233*i,.184,.211,pine,'timber')
          b.beam([x*.947,1.093+i*.139,dz],[x*.947,1.261+i*.182,dz+side*(.368+.18*i)],.177,.152,pine,'timber')
        }
      }
    }
    for(let i=-12;i<=12;i++)b.box(i*.476,1.539,-3.21,.137,.183,6.68,pine,'timber')
    b.box(0,.864,-2.926,11.722,1.724,.327,'#756c61','masonry')
    b.box(0,1.739,-.101,11.936,.288,.314,pine,'timber')
    b.box(0,5.726,-.139,12.002,.772,.458,pine,'timber')
    // 明间为通透大圆窗；两侧次间与梢间宽度不同。
    opening(b,0,3.33,-.097,1.132,3.489,2.973,'#522f25','#73432c',{n:56,mat:'plain',depth:.169})
    const arc=(a:number,r:number,z:number):Point=>[r*cos(a),3.33+r*sin(a),z]
    // 圆窗内外两面用压条与菱格收口。
    for(const side of signs){
      const z=-.097+side*.129
      for(let j=0;j<72;j++){
        const a=j*pi/36
        b.beam(arc(a,1.17,z),arc(a+pi/36,1.17,z),.057,.047,side>0?'#d6a05c':'#74462c','timber')
        b.beam(arc(a,1.207,z),arc(a+pi/36,1.207,z),.039,.028,side>0?'#31636a':'#36251c','timber')
      }
      for(const sx of signs)for(const sy of signs)for(let i=0;i<8;i++)for(let k=0;k<8;k++){
        const x=.181*i,y=.18*k
        if(Math.hypot(x,y)<1.214)continue
        b.beam([x*sx,3.33+sy*y,z],[(x+.181)*sx,3.33+sy*(y+.18),z],.031,.029,'#93714d','timber')
        b.beam([x*sx,3.33+sy*(y+.18),z],[(x+.181)*sx,3.33+sy*y,z],.031,.029,'#93714d','timber')
      }
      for(const k of signs){
        b.box(k*1.519,3.33,z,.097,2.98,.121,'#774431','timber')
        b.box(0,3.33+1.451*k,z,3.329,.061,.14,'#78422d','timber')
      }
    }
    for(let j=0;j<6;j++)b.box(0,5.87,-j*1.13,11.794,.227,.213,'#5d352a','timber')
    for(const s of signs){
      plaque(zone,s<0?'香柏鼓風古柏香':'秀山輕雨青山秀',s*1.411,3.318,.119,.221,1.978,'#e4d7bd','#35271f','#9e805e')
      b.box(3.813*s,2.322,-.13,4.226,1.108,.309,'#bdb5a5','flagstone')
      for(let i=0;i<5;i++)lattice(b,s*(2.089+i*.572),4.11,-.104,.549,2.321,'#784330',3)
      lattice(b,s*5.268,4.11,-.104,.994,2.317,'#784330',5)
      b.box(s*5.821,3.84,-1.507,.238,4.239,2.821,'#ae5135','plaster')
      b.box(s*5.821,3.84,-5.781,.238,4.239,1.597,'#ae5135','plaster')
      b.box(s*5.832,5.526,-3.947,.256,1.051,2.106,pine,'timber')
      b.cyl(s*1.75,1.734,-4.592,.17,4.137,pine,'timber',13)
      b.box(s*3.148,3.651,-6.422,5.682,3.96,.246,'#88543a','timber')
      for(let j=0;j<4;j++)lattice(b,s*(.748+j*1.326),4.095,-6.17,1.261,2.671,cypress,6)
    }
    b.box(0,3.688,-6.433,1.082,3.957,.306,'#784634','timber')
    plaque(zone,'閣柏古',0,5.131,.134,2.529,.567,'#603321','#c7995f','#975b36')
    frieze(zone,0,5.778,.077,12.212,.298,.306,'#d0b997')
    b.box(0,6.074,-3.237,12.214,.225,6.911,cypress,'timber')
    for(let i=-7;i<=7;i++)bracket(b,i*.764,5.99,.071,2,.831,true)
    b.at(0,0,-3.144,0,()=>xieshan(b,13.611,8.775,6.477,1.952,{flare:.723,tile:'#5d6257'}))
    b.light(0,4.028,-1.89,.966)
  })
  nav.wall(0,31.581,12.026,.436)
  for(const s of signs){
    nav.wall(s*5.818,26.515,.247,3.111)
    nav.wall(s*5.818,30.911,.234,1.598)
    nav.disk(s*1.751,29.689,.36)
    riseSteps(zone,s*7.513,23.411,cypressBase,2.261,15,.313,(upper-cypressBase)/15)
    deck(zone,s*7.497,29.961,3.042,3.741,upper,3.071)
    nav.rail([s*9.004,28.107],[s*9.004,31.83])
    nav.wall(s*7.563,31.812,3.232,.181)
    b.at(s*7.557,upper,31.867,pi,()=>{
      opening(b,0,1.372,0,.637,3.119,2.699,'#a44b37',cypress,{grid:true,n:8})
      xieshan(b,3.212,1.024,2.822,.29,{plain:true,flat:true,flare:.084})
    })
    v.shrub(s*8.631,31.253,1.882,'#3f6639','#ed6f65',upper)
    const xx=s*5.311
    b.stick([xx,cypressBase-.067,24.094],[xx+s*.173,cypressBase+10.237,23.247],.254,.112,'#72563c','bark',13)
    nav.disk(xx,24.094,.49)
    for(let i=0;i<7;i++){
      const a=2.47*i,x=xx+2.311*cos(a),z=22.11+1.51*sin(a),h=cypressBase+7.284+1.711*cos(i)
      b.stick([xx+s*.122,cypressBase+6.428,23.32],[x,h+1.33,z],.094,.027,'#664d35','bark',7)
      v.shrub(x,z,3.164,'#365835',undefined,h-.391)
    }
    b.beam([s*8.59,cypressBase+.946,23.41],[s*8.59,upper+.946,28.106],.126,.091,cypress,'timber')
    for(let j=0;j<=8;j++){
      const z=23.411+j*.587,h=cypressBase+j*(upper-cypressBase)/8
      b.box(s*8.59,h+.443,z,.086,1.01,.086,cypress,'timber')
    }
    b.at(s*8.937,upper,29.971,pi*.5,()=>scrollRail(b,0,0,0,3.635,cypress,9))
    v.shrub(s*5.323,24.209,1.558,'#537533','#d5626c',cypressBase)
  }
}

/** 山门之后的小院分两路绕过植圃，到古柏阁前合流。 */
export function yongjin(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  deck(zone,0,-.127,17.211,13.643,summit,2.094,'#cabcaa')
  crescent(zone)
  entrance(zone)
  riseSteps(zone,0,10.188,gate,4.694,6,.274,.18,false)
  deck(zone,0,12.156,13.79,.685,court,1.626,'#bbb39f')
  for(const s of signs){
    riseSteps(zone,2.727*s,12.473,court,1.958,37,.268,.18)
    nav.wall(5.298*s,16.81,2.859,11.152)
    b.box(s*5.34,court+1.536,17.756,2.943,3.769,9.148,'#917b61','flagstone')
    for(let i=0;i<7;i++){
      const z=12.416+i*1.44
      const y=court+i*.768
      b.box(s*4.632,y+1.103,z,1.779,2.423,1.722,i%2?'#9d896e':'#a99479','flagstone')
      v.shrub(s*5.673,z,1.072,'#3b653c',i%2?'#d94856':undefined,y+2.214)
    }
    v.tree(s*7.386,17.426,11.329,'broad',{base:court+5.489,hue:'#38553b',far:true})
    v.tree(s*8.763,10.861,10.136,'broad',{base:gate,hue:'#447244',far:true})
    v.shrub(s*6.881,5.616,1.892,'#466a2e','#de5164',summit)
    nav.wall(5.62*s,11.308,4.291,2.499)
  }
  nav.wall(0,17.573,3.206,9.723)
  for(let j=0;j<4;j++){
    const z=13.841+j*2.42,h=court+1.231+j*1.62
    b.box(0,(h+court)*.5,z,3.522,h-court,2.429,shade('#9f8f75',1.036-j*.029),'flagstone')
    b.box(0,h,z,3.691,.147,2.581,stone,'xiuStone')
    for(let i=0;i<4;i++)v.shrub((i-1.5)*.85,z-.371,r.range(.97,1.534),'#558443',j%2?'#dc6362':undefined,h)
  }
  oldPavilion(zone)
}
