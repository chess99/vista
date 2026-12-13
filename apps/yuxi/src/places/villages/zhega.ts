import { blend, clamp, cos, ease, hills, mix, noise, pi, polar, shade, sin, tau, type Point, type XZ } from '../../world/math'
import { groveBelt, pathStone } from '../../world/outdoors'
import { visitor } from '../../world/people'
import type { Zone } from '../../world/zone'
import { sign } from '../../world/shopfront'
import { adobe, banana, fabric } from './craft'
import { cable, gate, newHome, oldHome } from './oldQuarter'
import { basket, loom, patternRack } from './weave'

const lakeEnd=20.713
const bank=1.083
const wellX=-24.362,wellZ=-19.417
const earth='#b38a62'

function waterfront(zone:Zone){
  const {b,nav,rng:r,grove:g}=zone
  const z=lakeEnd
  b.box(-6.673,bank-.628,z-1.816,80.277,1.256,3.596,'#988163','brick')
  b.box(-6.673,bank-.068,z-1.849,80.39,.164,3.701,'#b8a28a','flagstone')
  nav.platform(-6.676,z-1.832,bank+.017,80.32,3.692)
  for(let j=0;j<33;j++){
    const x=j*2.422-46.689
    for(let i=0;i<11;i++){
      const xx=x+i*.219,h=i?.886:1.146
      b.cyl(xx,bank,z-.159,i?.055:.089,h,'#e9ca86','plain',7)
      b.cyl(xx,bank+.714,z-.159,.062,.027,'#745331','plain',7)
    }
    for(const h of [.167,.711])b.beam([x,bank+h,z-.151],[x+2.423,bank+h,z-.151],.089,.079,'#dbb066')
    b.beam([x,bank+.077,z-.329],[x+2.42,bank+.077,z-.329],.058,.063,'#396b86')
  }
  nav.rail([-46.611,z-.154],[33.26,z-.154])
  for(let j=0;j<5;j++){
    const x=-32.717+15.627*j
    b.cyl(x,bank,z-.476,.064,5.017,'#548281','steel',7,.047)
    b.box(x,bank+4.973,z-.586,.406,.079,.851,'#42647d','steel')
    b.box(x,bank+4.824,z-.844,.313,.107,.268,'#ffe0aa','edgeLight')
    b.light(x,2.711,z-.686,.761)
    if(j<4)cable(zone,[x,bank+4.792,z-.512],[x+15.628,bank+4.792,z-.512],2)
    nav.disk(x,z-.471,.167)
  }
  pathStone(zone,[[50.2,17.76],[36.77,17.411],[35.98,47.37],[30.24,53.72],[5.11,54.58],[-16.311,50.935]],3.641,'#b7aa91','gravel')
  for(let j=0;j<114;j++){
    const x=r.range(-61.237,33.47),z0=50.763+.12*x+r.range(.381,2.414)
    if(zone.h(x,z0)<0)continue
    g.tuft(x,z0,r.range(.611,1.417),'#89a040','reed')
    if(j%6===0)zone.rock(x,z0,.781,.342,.681,.172,'#a28b6b',false)
  }
  for(let j=0;j<64;j++){
    const z0=r.range(21.421,49.71),x=r.range(33.624,34.393)
    g.tuft(x,z0,.976,'#758342','reed',.074)
    if(j%4===0)zone.rock(x,z0,.487,.341,.616,.108,'#9b866d',false)
  }
  for(const [x,z0] of [[-12.614,52.228],[7.974,52.637],[16.134,53.076],[33.161,47.118]]){
    if(zone.h(x,z0)>.111)banana(zone,x,z0,1.533,true)
  }
}

function stairs(zone:Zone,ax:number,az:number,cz:number,w:number,n:number){
  const {b,nav}=zone
  const start=nav.ground(ax,az)+.072,end=nav.ground(ax,cz)+.174,d=(az-cz)/n
  for(let j=0;j<n;j++){
    const z=az-(j+.5)*d,y=mix(start,end,(j+1)/n)
    const col=shade('#aba192',.967+.097*sin(j*3.113))
    b.box(ax,y-.206,z,w,.416,d+.019,col,'slate')
    b.box(ax,y-.027,z+d*.496,w+.009,.063,.041,'#b9ad9a','rock')
    nav.platform(ax,z,y,w,d+.02)
    for(let k=0;k<12;k++){
      const x=ax+((k+.5)/12-.5)*w
      b.oval(x,y,z-.013,.073,.012,.051,k%2?'#9c917e':'#978d7e','rock',6,4,.122)
    }
  }
}

function courtyard(zone:Zone){
  const {b,nav,grove:g}=zone
  const x=-3.091,z=-12.403,front=3.46,y=zone.h(x,z)
  b.at(x,y,z,0,()=>{
    for(const s of [-1,1]){
      b.box(5.82*s,.864,0,.317,4.17,6.942,earth,'adobe')
      b.box(3.442*s,.934,front,4.851,3.173,.438,'#b99b72','adobe')
      b.box(3.473*s,.287,front+.176,4.839,1.471,.254,'#998572','brick')
      b.box(1.02*s,.894,front+.073,.136,3.411,.376,'#8a6547','timber')
      b.box(3.604*s,1.538,front+.29,1.119,1.08,.133,'#433427','timber')
      for(let i=-2;i<=2;i++)b.box(3.604*s+i*.191,1.539,front+.378,.037,1.079,.046,'#785d42','timber')
      sign(zone,s===1?'岁岁平安':'年年如意',1.152*s,1.457,front+.357,.153,1.462,{ground:'#c84543',ink:'#ffe5ac',face:'brush',vertical:true})
    }
    b.box(0,3.859,0,12.056,2.688,7.11,'#b2956b','adobe')
    b.box(0,2.613,0,12.094,.168,7.163,'#6b5038','timber')
    for(const x of [-4.311,-1.311,1.311,4.311]){
      b.box(x,4.041,front+.171,.813,.978,.116,'#31251f')
      for(let j=0;j<4;j++)b.box(x+(j-1.5)*.173,4.064,front+.268,.166,.873,.077,'#875e43','timber')
    }
    for(const x of [-3.006,0,3.006]){
      b.stick([x,2.816,front+.124],[x,2.816,front+.317],.254,.251,'#ab7b4a','straw',26)
      b.stick([x,2.816,front+.32],[x,2.816,front+.331],.199,.199,'#dcb073','plain',21)
      for(let j=0;j<9;j++){
        const a=j*tau/9,p=(v:number,r:number):Point=>[x+r*cos(v),2.816+r*sin(v),front+.337]
        b.tri(p(a,.168),p(a-.282,.052),p(a+.282,.052),'#904032')
      }
    }
    sign(zone,'傣锦人家',0,2.398,front+.339,1.449,.342,{ground:'#815236',ink:'#f6dda1',face:'brush'})
    b.box(0,5.271,0,12.818,.198,7.898,'#806245','earth')
    for(let j=0;j<76;j++){
      const u=(j-37.5)*.166
      b.stick([u,5.167,front-.1],[u,5.156,front+.592],.059,.064,j%2?'#755137':'#926548','bark',6)
    }
    b.box(0,-.221,-3.383,11.53,5.327,.289,'#8e6e53','adobe')
    b.box(0,-.388,0,11.717,.579,6.963,'#b29975','earth')
    for(let j=0;j<5;j++)b.box(0,2.414,1.238*j-2.67,11.447,.183,.186,'#6a4a34','timber')
  })
  // The terrace carries the workshop around the corner from the old lane.
  const floor=zone.h(x,z-front)+.123
  b.box(x,floor-.431,z,11.71,.868,7.311,'#99846d','slate')
  nav.platform(x,z,floor,11.733,7.31)
  for(const s of [-1,1]){
    nav.wall(x+5.85*s,z,.318,6.9)
    nav.wall(x+3.442*s,z+front,4.851,.541)
  }
  nav.wall(x,z-front,11.782,.318)
  for(let k=0;k<8;k++){
    const u=z+5.436-k*.248,h=mix(zone.h(x,z+5.438)+.051,floor,(k+1)/8)
    b.box(x,h-.282,u,1.811,.567,.263,'#978673','slate')
    nav.platform(x,u,h,1.815,.278)
  }
  // Accessible waist loom and fabric rack at the shaded front of the house.
  loom(zone,x-.283,zone.h(x,-6.019)+.053,-6.019,.068)
  patternRack(zone,x-3.453,zone.h(x,-6.952)+.018,-6.952,0,true)
  for(let j=0;j<3;j++)basket(b,x+1.777+j*.493,zone.h(x,-5.273),-5.273,.911+.116*j)
  b.box(x-.191,zone.h(x,-5.171)+.038,-5.174,.827,.074,.341,'#774b31','timber')
  for(const s of [-1,1]){
    const u=x+3.614*s
    b.box(u,floor+.398,z,1.134,.818,3.651,'#6d4630','timber')
    nav.wall(u,z,1.174,3.674)
    for(let j=0;j<5;j++)basket(b,u,floor+.814,z+.692*(j-2),.871+.153*j)
  }
  b.box(x,floor+.478,z-2.691,4.618,.916,.972,'#80513b','timber')
  nav.wall(x,z-2.691,4.659,.989)
  for(let j=0;j<9;j++){
    const u=x+(j-4)*.461
    b.cyl(u,floor+1.004,z-2.683,.109,.318,j%3===0?'#734242':'#314b6b','dai-thread-'+(j%3),12)
    b.cyl(u,floor+.936,z-2.681,.028,.481,'#c59962','timber',8)
  }
  b.box(x,floor+2.389,z,2.611,.047,.117,'#fae6b9','ceilingLamp')
  b.light(x,floor+1.576,z,1.037)
  visitor(zone,481,[x-.183,zone.h(x,-6.019)+.053,-4.781],pi+.068,'seated',false,{
    feminine:true,cap:false,style:0,coat:'#213a55',pants:'#343843',sleeves:true,
    accessories:(body,_pose,hip,head)=>{
      body.cyl(0,head+.13,-.011,.132,.133,'#bc3445','plain',17,.15)
      for(let j=0;j<4;j++)body.cyl(0,head+.119+.041*j,-.011,.146,.009,j%2?'#d45d51':'#d6a058','plain',16)
      body.line([[-.112,hip+.465,.083],[0,hip+.268,.177],[.112,hip+.465,.083]],.012,'#af3f42','plain',7)
    }
  })
  b.light(x+.762,y+1.452,z+3.833,1.287)
  g.tree(x-7.127,-6.921,8.296,'broad')
}

function oldSpring(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const x=wellX,z=wellZ,y=zone.h(x,z)
  const blue='#228eb0',yellow='#eccb81'
  b.at(x,y,z,0,()=>{
    b.box(0,-.245,0,5.361,.237,5.586,'#51463d','slate')
    b.box(0,1.064,-2.713,5.386,2.874,.231,yellow,'plaster')
    b.box(0,1.18,-2.588,4.764,2.338,.126,'#e1e3e3','plaster')
    b.box(0,2.491,0,5.461,.14,5.575,'#e3dfcf','plaster')
    for(const s of [-1,1]){
      b.box(2.589*s,1.071,0,.218,2.879,5.641,yellow,'plaster')
      b.box(2.448*s,1.171,0,.081,2.461,5.268,'#dedfd9','plaster')
      b.box(1.901*s,1.13,2.699,1.587,2.784,.241,yellow,'plaster')
      b.box(1.171*s,1.132,2.728,.184,2.781,.243,blue,'plain')
      for(let j=0;j<11;j++){
        const a=1.051+j*.158
        b.oval(a*s,2.342,2.863,.081,.063,.017,'#d1dce3','plain',8,5)
        b.oval(a*s,2.353,2.881,.047,.041,.008,'#36487a','plain',7,4)
      }
    }
    b.box(0,2.323,2.703,2.697,.397,.313,blue)
    sign(zone,'千年古泉',0,2.292,2.871,1.58,.316,{ink:'#233a59',face:'brush',transparent:true})
    b.box(1.973,1.514,2.842,.788,1.101,.049,'#593d2c','timber')
    sign(zone,'安全卫生提示',1.973,1.813,2.878,.694,.198,{ink:'#ffe38c',ground:'#5d372f',weight:600})
    sign(zone,'请勿戏水',1.973,1.564,2.88,.611,.153,{ink:'#fff7de',ground:'#5d372f'})
    sign(zone,'保持泉水清洁',1.973,1.284,2.88,.634,.155,{ink:'#fff7de',ground:'#5d372f'})
    sign(zone,'山泉洗去来时尘',-1.737,1.534,2.856,.201,1.456,{vertical:true,transparent:true,face:'brush',ink:'#544131'})
    sign(zone,'树林自在即归处',-2.111,1.534,2.856,.201,1.456,{vertical:true,transparent:true,face:'brush',ink:'#544131'})
    for(let j=0;j<4;j++)b.at(0,.21,0,j*pi/2,()=>{
      b.quad([-3.079,2.572,3.089],[3.079,2.572,3.089],[.254,3.949,.255],[-.254,3.949,.255],'#ad8457','straw')
      b.box(0,2.569,2.934,6.146,.207,.232,'#8f6337','straw')
      for(let i=0;i<216;i++){
        const u=(i-107.5)*.0287
        const tip=2.278+.072*sin(i*3.114)+.038*cos(i*.73)
        const col=i%3?'#b58d58':'#a07948'
        b.stick([u*.891,2.721,2.737],[u,2.502,3.107],.034,.027,col,'straw',4,false)
        b.stick([u,2.503,3.106],[u+.022*cos(i*2.88),tip,3.134],.021,.004,col,'plain',5,false)
        if(i%2===0)b.stick([u*.11,3.924,.337],[u,2.555,3.078],.014,.026,col,'plain',4,false)
      }
    })
    b.cyl(0,3.861,0,.217,.388,'#582938','timber',12)
    b.oval(0,4.294,0,.146,.188,.146,'#6a3029','plain',14,6)
    b.cyl(0,4.441,0,.081,.317,'#4c2432','timber',9,.013)
    b.quad([-2.411,.026,-2.45],[-2.411,.026,2.591],[2.411,.026,2.591],[2.411,.026,-2.45],'#38645e','spring-water')
    b.box(0,.069,3.988,.49,.021,3.021,'#295858','spring-water')
    for(const s of [-1,1])b.box(s*.324,.117,3.983,.151,.246,3.18,'#91856c','rock')
    b.light(0,1.367,2.31,1.011)
  })
  nav.wall(x,z,5.511,5.712)
  nav.wall(x,z+3.873,.672,2.847)
  b.box(x,y+.031,z+5.472,1.107,.097,.578,'#7f7463','slate')
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const u=x+s*(3.378+.453*sin(j*1.456)),v=z+2.342+j*.337
    g.shrub(u,v,.724+.591*cos(j*.631)**2,'#578157',j%4===1?'#ebcd83':undefined)
  }
  for(let j=0;j<54;j++){
    const u=x+(j%2?-.442:.453),v=z+3.011+j*.0469
    b.oval(u,y+.141,v,.131,.068,.139,j%3?'#7a6b57':'#957f67','rock',7,4,.21)
  }
  b.cyl(x+3.914,y,z+5.825,.718,.733,'#875d46','bark',16,.864)
  b.cyl(x+3.914,y+.737,z+5.825,.851,.087,'#ae7154','timber',17)
  nav.disk(x+3.914,z+5.825,.962)
  for(let i=0;i<3;i++){
    const [u,v]=polar(x+3.914,z+5.825,1.371,i*2.271)
    b.cyl(u,y,v,.226,.47,'#774636','bark',12,.307)
    nav.disk(u,v,.362)
  }
  for(let i=0;i<24;i++){
    const [u,v]=polar(x,z,r.range(4.512,8.387),i*tau/24)
    if(v>z+.917&&Math.abs(x-u)<5.716)continue
    g.tree(u,v,r.range(5.417,9.665),'broad',{far:i%2===1})
  }
}
function treeCourt(zone:Zone){
  const {b,grove:g,nav}=zone
  const tx=3.672,tz=10.886,y=zone.h(tx,tz)
  g.tree(tx,tz,8.261,'broad',{base:y,hue:'#517743'})
  for(let i=0;i<6;i++){
    const p=polar(tx,tz,.273,i*tau/6)
    const q=polar(tx,tz,.547,i*tau/6+.47)
    b.stick([q[0],y+.113,q[1]],[p[0],y+1.341,p[1]],.179,.113,'#6f5942','bark',7)
    b.stick([p[0],y+1.30,p[1]],[tx-.31,y+3.13,tz],.122,.133,'#74573e','bark',7)
  }
  b.cyl(tx,y-.126,tz,.924,.374,'#988570','brick',23)
  b.cyl(tx,y+.226,tz,.929,.043,'#b7b29f','slate',26)
  nav.disk(tx,tz,1.038)
  const x=-12.814,z=-5.842,h=zone.h(x,z)
  for(const s of [-1,1]){
    g.tree(x+s*1.874,z+1.23,9.916,'broad',{base:h})
    nav.disk(x+s*1.874,z+1.23,1.411)
  }
  b.box(x,h+1.244,z-1.053,5.622,2.678,.461,'#b3a180','adobe')
  b.box(x,h+2.66,z-.883,6.382,.386,1.793,'#98743f','straw')
  b.box(x,h+.478,z-.411,4.463,.147,.572,'#d1c5b1','slate')
  b.box(x,h+1.565,z-.811,1.911,.818,.112,'#393936')
  for(let i=0;i<12;i++)b.box(x+(i-5.5)*.153,h+1.557,z-.737,.019,.754,.033,'#85725a','timber')
  for(let i=-1;i<=1;i++)b.box(x+i*1.811,h+.238,z-.419,.244,.482,.572,'#cfc6b2')
  nav.wall(x,z-.647,5.618,1.248)
  visitor(zone,177,[x-.463,h+.039,z-.37],.341,'seated',false)
  visitor(zone,338,[x+.339,h+.039,z-.351],-.318,'seated',false)
}

function village(zone:Zone){
  const {b,grove:g,nav,rng:r}=zone
  const near=[
    [-4.932,9.824,0,16.032,6.171],[13.107,9.751,0,13.631,6.135],
    [-.846,2.778,pi/2,7.846,7.68],[10.169,2.857,-pi/2,7.214,7.673],
    [10.248,-4.123,-pi/2,6.378,7.884],[11.466,-12.469,-pi/2,8.691,8.029],
    [-18.322,9.933,.047,9.17,5.423],[-16.544,3.071,.028,11.378,6.133],
    [24.647,9.714,-.119,8.652,6.986],[20.423,.913,.133,10.727,7.638],
    [-29.249,6.477,.07,9.616,6.94],[-24.876,.434,.153,6.511,5.216],
    [-14.147,-12.168,.012,8.189,7.477],[-4.639,-20.891,.007,11.077,6.141],
    [19.682,-6.817,.214,9.134,6.455],[-14.326,-21.747,.084,6.943,7.891]
  ]
  for(const [i,[x,z,a,w,d]] of near.entries())oldHome(zone,x,z,a,w,d,i,i===0||i===7||i===10,i<13)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*9.061
    if(i===7||i===6||i===1)continue
    if(i%3===2)newHome(zone,x,-30.43,.09,8.271,7.834+r.range(-1.12,1.63),i%2===1)
    else oldHome(zone,x,-30.38,r.range(-.092,.093),8.15,7.41,i+30,false,false)
  }
  for(const [i,[x,z,w,h]] of [[-37.794,10.981,6.838,7.876],[32.122,10.067,6.063,6.539],
    [26.828,-12.533,8.71,6.859],[30.007,-19.944,7.66,7.341],[33.866,-5.22,9.22,6.65],
    [-34.88,-6.886,7.86,8.32],[-33.13,-16.96,7.71,6.69],[-23.403,-32.34,7.008,6.261]].entries()){
    newHome(zone,x,z,.03,w,h,i%3!==0)
  }
  oldHome(zone,1.639,-2.157,.177,3.157,2.533,17,true,true)
  for(let j=0;j<13;j++){
    if(j===8||j===9)continue
    const x=(j-6.5)*8.116
    oldHome(zone,x,-38.131+r.range(-.212,.261),.04,7.56,6.133,40+j,false,false)
    if(j%3===0)g.tree(x+3.09,-32.151,6.358,'broad',{far:true})
  }
  treeCourt(zone);courtyard(zone);oldSpring(zone)
  for(const [x,z0] of [[11.43,14.413],[13.381,14.16],[16.214,14.461],[-18.774,14.233],[-31.66,12.223],
    [-25.014,12.277],[-36.339,-1.028],[-26.411,-7.514],[7.982,-25.041],[20.025,-27.13],[20.723,-28.511]]){
    banana(zone,x,z0,r.range(.921,1.786),true)
    g.shrub(x,z0,.97,'#577934','#e98973')
  }
  for(const [x,z0] of [[-15.417,12.47],[-10.456,3.41],[22.23,-18.187],[26.841,13.415],
    [35.774,-23.381],[-25.781,-6.753],[-32.215,-9.13],[12.121,-33.71],[21.936,-28.711]]){
    g.tree(x,z0,r.range(5.88,7.314),r.pick(['broad','banyan','broad']))
  }
  // Narrow eaves and utility lines cross the stepped lanes.
  for(const [x,z,h] of [[.466,13.301,6.979],[3.147,8.465,6.541],[3.091,.287,7.514]]){
    const y=zone.h(x,z)
    b.cyl(x,y,z,.061,h-y,'#8b7661','timber',7,.051)
    b.box(x,h-.267,z,.26,.078,.426,'#50483e','steel')
    nav.disk(x,z,.153)
  }
  cable(zone,[.466,6.659,13.302],[9.461,6.216,13.278])
  cable(zone,[3.091,6.141,8.634],[6.31,8.067,5.761])
  cable(zone,[6.46,7.206,5.68],[3.1,7.202,.297])
  cable(zone,[6.738,7.906,3.842],[6.471,8.483,-7.372],4)
  cable(zone,[2.766,7.948,-8.887],[-13.841,8.282,-8.453])
  b.box(0,1.043,15.829,78.962,.113,4.318,'#b49a79','flagstone')
  nav.platform(0,15.829,1.099,78.971,4.309)
  stairs(zone,4.888,10.23,4.476,2.524,8)
  stairs(zone,4.775,2.064,-3.521,2.116,10)
  stairs(zone,4.952,-5.488,-11.471,1.951,9)
  for(const [x,z] of [[4.226,5.012],[5.467,-3.441],[5.811,-9.377],[-24.791,-14.437],[-7.417,-4.767]]){
    b.light(x,zone.h(x,z)+.846,z,.776)
  }
  const path:XZ[]=[[5.043,15.822],[4.913,10.173],[4.719,3.267],[4.718,-3.62],[5.015,-12.24],
    [4.248,-17.64],[4.964,-20.893],[9.642,-24.061],[14.279,-28.663],[20.46,-36.61]]
  pathStone(zone,path,2.159,'#b6a38b','gravel')
  gate(zone,17.381,-32.481)
  pathStone(zone,[[4.611,-4.097],[-.182,-2.611],[-5.931,-2.954],[-12.237,-3.447],[-17.461,-4.982],[-20.436,-7.788],
    [wellX+.231,-11.547],[wellX-1.841,-12.946]],2.841,'#b29779','gravel')
  pathStone(zone,[[-35.17,-31.734],[-30.118,-24.314],[-28.31,-17.721],[-28.69,-12.347],[-34.91,-1.471],[-39.34,15.913]],2.93,'#a69981','gravel')
  for(let j=0;j<73;j++){
    const x=r.range(6.056,6.348),z=r.range(4.904,6.352)
    b.box(x-r.range(0,.32),zone.h(x,z)+.158+r.range(-.035,.276),z,.107,.078,.23,
      j%3?'#a45536':'#b76038','plain',r.angle())
  }
  nav.wall(6.101,5.367,.882,1.306)
  for(const [x,z] of [[3.313,-.074],[6.126,-6.509],[2.756,13.644],[-20.156,-9.826],[-10.044,-4.685]]){
    const y=zone.h(x,z)
    b.cyl(x,y,z,.086,.351,'#9a5138','plain',10,.177)
    g.shrub(x,z,.839,'#527535','#dc5242',y+.228)
    nav.disk(x,z,.257)
  }
}

export function zhega(zone:Zone){
  const {nav}=zone
  zone.land((x,z)=>{
    const shore=Math.min(z-lakeEnd,49.949+.126*x-z,33.772-x,x+81.226)
    const terra=bank-.061+.221*clamp(10.236-z,0,5.754)+.286*clamp(2.071-z,0,5.586)
      +.231*clamp(-5.484-z,0,5.994)*ease(.41,4.122,x)
    const outside=ease(40,99,Math.max(Math.abs(x),Math.abs(z)))
    const raised=ease(-23,-48,z)*10.882*ease(6.367,13.114,Math.abs(x-17.446))+outside*(4.62+hills(x*.047,z*.046)*4.41+ease(13,-73,z)*12.693)
    return mix(terra+raised,-3.3,ease(-.236,1.378,shore))
  },(x,z,y)=>{
    const lawn=ease(22.37,37,Math.max(Math.abs(x),-z))+ease(17.96,26,z)
    return [blend(y<.043?'#916c4a':'#b99d7b','#74963b',lawn+noise(x*.376,z*.327)*.116),clamp(lawn),.704-.363*lawn,.147]
  },'forest')
  // Keep walkers on the continuous bank, clear of the sloping revetment.
  nav.within=(x,z)=>x>-42.36&&x<42.08&&z>-39.411&&z<61.617&&
    (z<19.849||x>34.774||z>51.31+.126*x)
  adobe(zone,true);fabric(zone,'zhega')
  const water=zone.sky.lambert('spring-water')
  const start=water.onBeforeCompile.bind(water)
  water.onBeforeCompile=(shader,renderer)=>{
    start(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 well=cityPoint.xz-vec2(-24.362,-18.133);
      float wave=pow(.54+.46*cos(48.*length(well)-5.7*clock),8.)*exp(-1.9*length(well));
      outgoingLight+=vec3(.026,.055,.061)*(.63+.37*sin(cityPoint.z*8.+sin(cityPoint.x*5.+clock)))+wave*.118;
      #include <opaque_fragment>
    `)
  }
  zone.surface('spring-water',water)
  waterfront(zone);village(zone)
  groveBelt(zone,488,42.478,94.612,'dry',(x,z)=>x<30&&x>-83&&z>17&&z<58||Math.abs(x)<37&&z>-36&&z<14)
  visitor(zone,419,[19.764,1.118,15.481],2.146,'chat')
  visitor(zone,403,[20.472,1.118,14.904],-1.53,'chat')
}
