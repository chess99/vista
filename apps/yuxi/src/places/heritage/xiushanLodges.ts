import { lantern } from '../../world/architecture'
import { cos, pi, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { balustrade, blue, bracket, cypress, deck, frieze, gridDoor, opening, pillar, plaque, scrollRail, signs, stone, xieshan } from './technique'
import { lower, riseSteps, summit } from './yongjin'

const red='#a34333',rock='#958c79',wood='#71332a',offWhite='#e4dfce'
const qx=-13.8
const jadeX=17.5

/** 清凉台临湖一面开敞，院内一面以格窗和两侧门洞围合。 */
export function breezeHall(zone:Zone){
  const {b,nav,grove:v}=zone
  const lip=-29.79
  deck(zone,qx,-23.226,15.582,13.367,lower,4.082,'#ae9f86')
  deck(zone,qx,lip-.991,15.94,1.981,lower-1.217,4.481,'#ab9882')
  b.at(qx,lower,lip,pi,()=>{
    const soft='#ccbe9c'
    b.box(0,3.207,-2.694,12.84,.19,6.293,'#d2c5aa','plaster')
    for(let j=0;j<=17;j++)b.box((j-8.5)*.736,3.071,-2.671,.081,.126,6.274,wood,'timber')
    for(let j=0;j<9;j++)b.box(0,3.089,-j*.74+.254,12.791,.136,.071,wood,'timber')
    for(let j=0;j<17;j++)for(let k=0;k<5;k++){
      b.box((j-8)*.736,3.101,-k*.74-.114,.289,.027,.282,(j+k)%2?'#785c4c':'#516364','timber',pi*.25)
    }
    for(const s of signs){
      b.box(s*6.293,1.862,-2.569,.536,3.724,6.007,'#b4a798','masonry')
      pillar(b,s*2.145,0,-.162,3.646,.145,'#a83627')
      pillar(b,s*5.981,0,-.149,3.596,.137,'#963d31')
      b.box(s*2.156,1.834,-.012,.278,2.133,.081,'#dfb253','timber')
      for(let k=0;k<4;k++)gridDoor(b,s*(4.114+.467*k),.052,-3.989,.459,2.918,true,'#864e33')
      for(let k=0;k<2;k++)gridDoor(b,s*(1.947+k*.406),.05,-3.989,.397,2.916,true,'#7d4934')
      b.box(s*4.934,1.662,-5.356,2.192,3.331,.24,'#e2dbc8','plaster')
      b.box(s*4.965,1.87,-5.533,1.83,1.447,.127,wood,'timber')
      for(let k=0;k<12;k++)b.box(s*(4.128+k*.149),1.877,-5.617,.046,1.37,.067,'#b6804e','timber')
      b.box(s*4.067,1.476,-5.37,.941,2.962,.199,wood,'timber')
      b.box(s*4.189,1.403,-5.483,.761,2.763,.066,cypress,'timber')
      b.box(s*4.922,.408,-5.366,2.231,.818,.427,'#8f8e82','masonry')
      b.box(s*3.991,2.971,-.013,3.5,.618,.123,offWhite,'timber')
    }
    // 内侧两道门与正面格心错开，侧门之间可横穿廊下。
    for(let i=0;i<7;i++)gridDoor(b,(i-3)*.459,.065,-5.38,.452,2.848,true,'#75442f')
    for(let i=0;i<6;i++)gridDoor(b,(i-2.5)*.574,.019,-3.985,.574,3.012,true,wood)
    b.box(0,3.002,-4.117,11.987,.253,.318,cypress,'timber')
    b.box(0,3.016,-5.348,12.076,.319,.337,cypress,'timber')
    frieze(zone,0,3.479,-.168,12.714,.284,.384)
    plaque(zone,'臺涼清',0,2.923,.038,3.738,.702,'#9b3328','#ecc388')
    plaque(zone,'兩相山湖',4.127,2.964,.064,3.517,.565,'#e6dabe','#29241f','#634836')
    frieze(zone,-4.127,2.964,.064,3.517,.565,.041,'#bdb19a')
    for(let i=-8;i<=8;i++)bracket(b,i*.734,3.661,-.109,2,.68,false,i%2===0)
    scrollRail(b,0,.006,.107,12.437,'#78412f',28)
    b.box(0,.937,.111,12.481,.104,.19,cypress,'timber')
    b.box(0,.116,.142,12.497,.111,.181,'#5d3327','timber')
    b.box(0,3.133,-2.479,12.316,.092,5.914,soft,'timber')
    b.at(0,0,-2.73,0,()=>xieshan(b,13.731,7.782,4.137,2.032,{tile:'#66665a',flare:.653}))
    for(const s of signs)b.light(s*2.11,2.184,-1.414,1.159)
  })
  nav.wall(qx,lip,13.28,.376)
  nav.wall(qx,lip+3.987,4.932,.242)
  nav.wall(qx,lip+5.38,3.289,.246)
  for(const s of signs){
    nav.wall(qx+s*6.291,lip+2.569,.54,6.003)
    nav.disk(qx+s*2.142,lip+.165,.394)
    nav.wall(qx+s*4.936,lip+3.987,2.063,.263)
    nav.wall(qx+s*4.849,lip+5.38,2.638,.31)
    const x=qx+6.88*s
    b.at(x,lower,-20.501,-s*pi*.5,()=>{
      // 过厅走地八角门的下边落到铺地，门洞中央无凸起的窗槛。
      const inner=(s:number,z:number):Point[]=>[[.918*s,0,z],[1.288*s,.432,z],[1.288*s,2.19,z],[.607*s,2.872,z]]
      for(const side of signs){
        for(const face of signs){
          const z=face*.116,p=inner(side,z)
          for(let j=1;j<p.length;j++){
            const a=p[j-1],c=p[j]
            b.quad(a,c,[side*3.866,c[1],z],[side*3.866,a[1],z],offWhite,'plaster')
            b.beam(a,c,.081,.077,cypress,'timber')
            if(face===1)b.quad(a,c,[c[0],c[1],-z],[a[0],a[1],-z],cypress,'timber')
          }
        }
      }
      b.box(0,2.975,0,7.734,.212,.231,offWhite,'plaster')
      b.box(0,2.866,0,1.246,.079,.309,cypress,'timber')
      b.box(0,3.071,0,8.137,.242,.419,cypress,'timber')
      xieshan(b,8.471,4.648,3.41,1.29,{plain:true,flat:true})
    })
    for(const k of signs)nav.wall(x,-20.501+k*2.62,.35,2.911)
    const minHeight=s<0?12.677:9.735
    v.tree(qx+s*6.35,lip-1.12,minHeight,'broad',{base:lower-1.273,hue:'#557138'})
    v.tree(qx+s*4.056,-21.086,11.832,'pine',{base:lower,hue:'#355942'})
    for(let i=0;i<7;i++)v.shrub(qx+s*(3+i*.371),-21.726,.993,'#557438',i%2?'#da4d5f':undefined,lower)
  }
  b.at(qx,lower,-14.473,pi,()=>{
    b.box(0,1.916,0,12.974,3.832,4.133,'#a34b39','plaster')
    for(let i=-3;i<=3;i++)pillar(b,i*1.964,0,2.729,3.627,.162,wood)
    for(let i=-5;i<=5;i++)gridDoor(b,i*1.067,.133,2.106,1.051,2.671,true,cypress)
    frieze(zone,0,3.446,2.692,12.413,.443,.319)
    plaque(zone,'藏寶',0,3.028,2.94,2.291,.728,'#a58248','#321e19')
    xieshan(b,14.744,7.518,3.901,2.128,{plain:true})
  })
  nav.wall(qx,-15.281,13.422,4.022)
  deck(zone,-4.82,-20.421,4.026,3.998,lower,2.317,'#bbaa8e')
}

/** 玉皇阁山门前的白石坊。下层三路石阶，上层中央高墙将登阶引到两翼。 */
function stoneArch(zone:Zone,y:number){
  const {b,nav}=zone
  const portal=-11.157
  b.at(jadeX,y,portal,pi,()=>{
    const gray='#bdb7a6'
    for(const s of signs)for(const edge of [false,true]){
      const x=s*(edge?3.741:1.458),h=edge?3.803:4.658
      b.box(x,.347,0,.626,.694,1.383,'#aba28f','flagstone')
      b.box(x,.728,0,.724,.128,1.576,gray,'xiuStone')
      b.box(x,h*.5+.224,0,.324,h+.416,.372,stone,'xiuStone')
      b.box(x,h+.382,0,.413,.227,.488,gray,'xiuStone')
      for(const k of signs){
        b.beam([x,.731,k*.578],[x,1.589,k*.129],.302,.163,gray,'xiuStone')
        b.oval(x,1.066,k*.457,.153,.231,.181,gray,'xiuStone',9,5)
      }
      nav.wall(jadeX+x,portal,.697,1.572)
    }
    for(let i=-1;i<=1;i++){
      const x=i*2.602,w=i===0?2.735:2.185,h=i===0?4.125:3.472
      b.box(x,h,0,w,.672,.306,stone,'xiuStone')
      for(const s of signs){
        b.box(x,h+.362,0,w+.52,.196,.719,gray,'xiuStone')
        b.box(x,h-.377,0,w+.166,.142,.451,'#c9bfa8','xiuStone')
        b.box(x+s*.428,h+.611,0,.172,.474,.265,stone,'xiuStone')
        for(let j=0;j<4;j++){
          const a=x+s*(w*.5-.249-.186*j)
          b.oval(a,h-.477-.053*cos(j),0,.142,.109+.054*sin(j),.177,'#b7ab95','xiuStone',9,5)
        }
      }
      for(const s of signs){
        const k=w*.448,z=.245*s
        b.quad([x-k,h-.643,z],[x+k,h-.643,z],[x+k,h-.366,z],[x-k,h-.366,z],'#dfdac8','xiuRelief',[0,0,1,0,1,1,0,1])
        if(i!==0)b.quad([x-k,h-.235,z-.076*s],[x+k,h-.235,z-.076*s],[x+k,h+.235,z-.076*s],[x-k,h+.235,z-.076*s],'#e9dfcc','xiuRelief',[0,0,1,0,1,1,0,1])
      }
      // 三座石冠，檐石与瓦饰之间透空。
      b.at(x,h,0,0,()=>xieshan(b,i===0?1.946:1.472,.791,.913,.117,{plain:true,flat:true,flare:.199,tile:'#c5bdab',edge:'#c7bfac',soffit:'#b3a890'}))
      b.cyl(x,h+1.047,0,.107,.133,gray,'xiuStone',9,.087)
      b.oval(x,h+1.203,0,.082,.126,.082,gray,'xiuStone',8,5)
    }
    plaque(zone,'上天真玄',0,4.122,.149,2.338,.611,'#d5cdbb','#282c2b','#dfd9c7')
    b.at(0,0,-.151,pi,()=>plaque(zone,'一第淨清',0,4.122,0,2.331,.611,'#d5cdbb','#272724','#e1d8c3'))
    b.light(0,2.672,.726,1.175)
  })
}

function jadeGate(zone:Zone,level:number){
  const {b,nav}=zone
  b.at(jadeX,level,-3.525,pi,()=>{
    for(const s of signs){
      opening(b,s*3.349,2.114,1.215,.772,4.012,4.263,red,'#e1d2ad',{grid:true,depth:.387})
      b.box(s*5.231,2.05,-.399,.252,4.102,3.996,red,'plaster')
      b.box(s*3.918,1.751,-2.137,2.782,3.522,.337,'#918b80','masonry')
      pillar(b,s*1.409,0,1.389,3.924,.161,'#973929')
      pillar(b,s*5.234,0,1.389,3.881,.166,'#91352b')
      b.box(s*1.403,1.612,1.562,.218,2.073,.087,blue,'timber')
      b.box(s*.984,1.378,.136,.121,2.734,1.947,wood,'timber')
      lantern(b,s*1.736,3.591,1.951,.173)
      nav.wall(jadeX+s*3.232,-3.26,4.629,4.439)
    }
    frieze(zone,0,3.789,1.392,10.936,.319,.426)
    b.box(0,3.106,.773,3.111,1.216,1.398,wood,'timber')
    plaque(zone,'閣皇玉',0,3.26,1.621,2.116,.721,'#9c2522')
    b.box(0,3.945,0,10.695,.338,4.486,wood,'timber')
    xieshan(b,12.694,6.266,4.226,1.45,{flare:.513})
    opening(b,0,1.632,-2.106,1.304,5.352,3.311,offWhite,'#3d3936',{n:42,depth:.294})
    b.box(0,.334,-2.105,2.512,.712,.294,'#b3a594','xiuStone')
    plaque(zone,'宮穹顥',0,3.141,-1.899,2.134,.513,'#8f3426')
    b.light(0,2.972,1.423,1.416)
  })
  nav.wall(jadeX,-1.432,5.692,.479)
  // 透过月洞门可见下一重石阶与檐口。
  riseSteps(zone,jadeX,.366,level,3.683,11)
  deck(zone,jadeX,5.341,9.992,3.392,level+1.98,3.963)
  b.at(jadeX,level+1.98,5.831,pi,()=>{
    b.box(0,2.003,0,9.676,4.006,3.341,red,'plaster')
    for(let j=-4;j<=4;j++)gridDoor(b,j*1.037,0,1.764,1.019,3.26,true,wood)
    frieze(zone,0,3.582,1.971,10.063,.432,.481)
    xieshan(b,11.713,6.532,4.334,1.747,{plain:true})
  })
}

export function jadeLodge(zone:Zone){
  const {b,nav,grove:v}=zone
  const base=lower+1.08,mid=base+1.44,upper=mid+2.88
  deck(zone,jadeX,-19.621,16.022,6.523,lower,1.317,'#c2b49d')
  riseSteps(zone,jadeX,-16.371,lower,4.117,6,.311)
  deck(zone,jadeX,-14.016,11.818,1.027,base,1.482,'#b5a891')
  for(const x of [-2.611,0,2.611])riseSteps(zone,jadeX+x,-13.508,base,x===0?2.514:1.965,8,.268,.18,false)
  for(const s of signs){
    for(const off of [1.454,3.751]){
      b.box(jadeX+s*off,base+.716,-12.528,.548,1.433,2.164,'#908270','flagstone')
      b.box(jadeX+s*off,mid+.632,-12.098,.442,1.264,1.658,stone,'xiuStone')
      b.box(jadeX+s*off,mid+1.214,-12.07,.558,.147,1.916,'#c3b69f','xiuStone')
      nav.wall(jadeX+s*off,-12.195,.546,2.36)
    }
    b.box(jadeX+s*6.154,base+1.899,-11.246,4.902,3.797,.53,red,'plaster')
    b.box(jadeX+s*6.154,base+.91,-11.246,4.955,1.82,.671,rock,'flagstone')
    b.at(jadeX+s*6.154,base,-11.246,0,()=>xieshan(b,4.98,1.223,3.865,.297,{flat:true,plain:true}))
    nav.wall(jadeX+s*6.154,-11.246,4.951,.734)
    riseSteps(zone,jadeX+s*4.711,-9.339,mid,2.148,16,.261)
    deck(zone,jadeX+s*4.637,-10.266,2.413,2.151,mid,3.081)
    v.tree(jadeX+s*6.411,-12.681,14.733,'broad',{base:base-.271,hue:'#4a6e3a'})
    v.tree(jadeX+s*7.873,-8.727,10.598,'broad',{base:mid,hue:'#31593a',far:true})
    v.shrub(jadeX+s*5.842,-13.096,1.569,'#4b7438','#ef6374',base)
  }
  deck(zone,jadeX,-10.247,7.752,2.25,mid,3.281,'#b09e82')
  deck(zone,jadeX,-6.098,7.331,4.321,upper,5.537,'#94816b')
  deck(zone,jadeX,-2.482,11.997,5.403,upper,5.769)
  balustrade(zone,[jadeX-3.637,-8.193],[jadeX+3.637,-8.193],upper,1.202,'#c9c1a8')
  stoneArch(zone,mid)
  jadeGate(zone,upper)
  // 都雷府在石坊侧面，进深与玉皇阁错开。
  b.at(jadeX+7.419,mid,-14.334,-pi*.5,()=>{
    b.box(0,-.681,0,5.66,1.362,4.37,rock,'flagstone')
    for(const s of signs)for(const t of signs)pillar(b,2.327*s,0,1.69*t,3.342,.147,red)
    b.box(0,1.703,-1.671,4.669,3.406,.233,offWhite,'plaster')
    scrollRail(b,0,.061,1.692,4.67,red,12)
    frieze(zone,0,3.303,1.693,5.011,.332,.383)
    plaque(zone,'府雷都',0,2.983,1.943,1.831,.64,'#263445')
    xieshan(b,7.124,5.721,3.774,1.742,{flare:.643})
  })
  nav.wall(jadeX+7.419,-14.334,4.46,5.728)
}

export function pathToSummit(zone:Zone){
  const {b,nav,grove:v}=zone
  deck(zone,5.901,-20.172,21.994,5.706,lower,1.23,'#b8a991')
  riseSteps(zone,.136,-17.341,lower,3.362,30,.351)
  for(const s of signs){
    for(let j=0;j<6;j++){
      const z=-16.482+j*1.755,y=lower+j*.90
      const x=.136+s*2.024
      b.box(x,y+1.424,z,.504,3.745,1.796,s===1?'#928470':red,s===1?'flagstone':'plaster')
      b.box(x,y+3.331,z,.639,.156,1.798,'#77776b','tileRoof')
      if(s<0){
        b.at(x+.271,y+1.867,z,pi*.5,()=>{
          b.stick([0,0,-.032],[0,0,0],.387,.387,stone,'xiuStone',23)
          const p=b.point(0,0,.014)
          zone.label('南無阿彌陀佛'[j],[p.x,p.y,p.z],.653,.642,pi*.5,'#312621','transparent')
        })
      }
      nav.wall(x,z,.496,1.761)
      v.tree(.136+s*(5.546+.461*cos(j)),z,7.434+1.34*sin(j),'pine',{base:y-.744,far:true})
    }
  }
  b.at(0,summit,-4.257,pi,()=>{
    b.box(0,1.629,0,3.741,3.258,.477,red,'plaster')
    b.stick([0,1.729,.231],[0,1.729,.279],.75,.75,'#31251f','timber',28)
    b.stick([0,1.729,.276],[0,1.729,.294],.654,.654,offWhite,'xiuStone',28)
    const p=b.point(0,1.719,.302)
    zone.label('佛',[p.x,p.y,p.z],1.317,1.317,pi,'#222427','transparent')
    xieshan(b,4.067,1.073,3.338,.312,{plain:true,flat:true,flare:.113})
  })
  nav.wall(0,-4.257,3.745,.52)
  for(const s of signs){
    b.box(s*1.834,summit+1.625,-4.527,.148,3.242,.227,'#60372a','timber')
    b.box(s*1.837,summit+1.627,-4.258,.128,3.246,.536,'#623329','timber')
  }
  b.box(0,summit+.432,-4.025,3.693,.871,.145,'#aa8e72','flagstone')
  b.at(0,summit,-3.954,0,()=>frieze(zone,0,2.845,0,3.694,.297,.074))
  for(let i=0;i<13;i++){
    const x=i*.912+2.554,z=-16.893+.284*sin(i*2.159)
    v.shrub(x,z,1.369+.47*sin(i*.419),'#446c34',i%3===0?'#ed6a79':undefined,lower-.241)
  }
  const curve=(j:number):Point=>[-5.721+j*1.341,lower+.214,-22.461-.174*cos(j*.527)]
  for(let i=0;i<11;i++){
    const p=curve(i)
    v.shrub(p[0],p[2],1.172+.211*sin(i*2.396),'#4c733b',i%2?'#dd5265':undefined,p[1]-.26)
  }
}
