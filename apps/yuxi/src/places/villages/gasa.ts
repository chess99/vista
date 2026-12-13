import { blend, cos, ease, hills, mix, noise, pi, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { ceramic, groveBelt, pathStone } from '../../world/outdoors'
import { pedestrian, visitor } from '../../world/people'
import { adobe, banana, casement, fabric } from './craft'
import { basket, broth, fieldCostume, patternRack } from './weave'

const width=11.439
const cream='#d0cbbc'
const grey='#8e918d'

// House centres, frontage and orientation sampled on the plan of the paddy courtyard.
const units=[
  [-32.15,-20.62,0,10.31],[-19.18,-20.76,0,10.57],[-6.264,-20.73,0,10.391],
  [7.41,-20.67,0,12.61],[22.16,-20.57,0,12.67],[37.091,-20.73,-.012,12.73],
  [50.69,-7.94,-1.63,7.43],[50.472,2.211,-1.624,7.32],[49.715,12.291,-1.608,7.467],
  [32.14,18.37,-2.712,12.867],[17.91,21.331,-3.109,10.391],[4.994,21.948,pi,10.21],
  [-9.29,19.339,2.661,12.617],[-23.576,11.352,2.471,12.833],[-37.002,1.718,2.489,12.377],
  [-42.929,-8.497,2.539,6.611],[-53.953,-20.058,.732,8.21]
]

function cornice(zone:Zone,w:number,d:number){
  const b=zone.b,h=6.147
  b.box(0,h,0,w+.793,.183,d+.814,cream,'plaster')
  b.box(0,h+.107,0,w-.284,.129,d-.193,'#ccc0a7','flagstone')
  for(let edge=0;edge<4;edge++){
    const len=edge%2?d:w,z0=(edge%2?w:d)/2
    b.at(0,h,0,edge*pi/2,()=>{
      const x=len*.5
      b.quad([-x-.5,.097,z0+.461],[x+.5,.097,z0+.461],[x-.13,.421,z0-.115],[-x+.13,.421,z0-.115],
        '#9a9c9b','tileRoof',[0,0,len/2.7,0,len/2.7,.23,0,.23])
      b.box(0,.216,z0-.121,len,.431,.239,'#8d8d87','masonry')
      b.box(0,.783,z0-.116,len+.063,.126,.267,'#919490','masonry')
      b.box(0,.864,z0-.111,len+.094,.046,.321,'#afb1a9')
      b.box(0,.102,z0+.438,len+.979,.071,.067,'#6f746f')
      const count=Math.floor((len-.289)/.448)
      for(let i=0;i<=count;i++){
        const u=(i/count-.5)*(len-.369)
        b.box(u,.564,z0-.112,.184,.341,.214,grey,'masonry')
        b.box(u,.681,z0-.106,.336,.093,.237,'#a7a6a0','masonry')
        b.box(u,.441,z0-.109,.278,.057,.224,'#9da09e','plain')
      }
      if(edge===0)for(let j=0;j<=count*3;j++){
        const u=(j/(count*3)-.5)*(len+.871)
        b.stick([u,.107,z0+.479],[u,.401,z0-.042],.032,.039,'#b7b8b0','plain',5,false)
      }
    })
  }
}

function house(zone:Zone,id:number){
  const {b,nav,grove:g}=zone
  const [x,z,yaw,w=width]=units[id]
  const d=w<9?11.72:8.922,front=d/2,y=zone.h(x,z)+.09
  const active=id===1||id===11,porch=active?3.741:Math.max(1.63,w*(id%3===0?.353:.283))
  const clay=['#97784d','#a9865c','#997950','#ab875c'][id%4]
  b.at(x,y,z,yaw,()=>{
    const block=(u:number,v:number,w:number,d:number)=>{
      const p=b.point(u,0,v);nav.wall(p.x,p.z,w,d,yaw)
    }
    b.box(0,-.307,0,w+.097,.586,d+.11,'#95734d','brick')
    b.box(0,.028,0,w+.079,.083,d+.11,'#bba787','flagstone')
    nav.platform(x,z,y+.069,w+.076,d+.103,yaw)
    b.box(0,1.546,-front+.193,w,3.1,.391,clay,'adobe')
    for(const s of [-1,1]){
      b.box(s*(w/2-.191),1.526,-.02,.394,3.118,d-.073,clay,'adobe')
      b.box(s*(w/2-.191),4.58,-.02,.394,2.984,d-.073,clay,'adobe')
      const side=w/2-porch
      b.box(s*(w*.5-side*.5),1.536,front-.116,side,3.08,.263,clay,'adobe')
      b.box(s*w*.369,4.593,front-.833,w*.263,2.93,1.698,clay,'adobe')
      if(!active)casement(b,s*(w*.5-side*.5),1.551,front+.015,Math.min(1.13,.73*side),1.561)
      casement(b,s*w*.379,4.574,front+.017,1.048,1.658,id)
      b.at(s*(w*.5+.003),0,-1.187,s*pi*.5,()=>{
        casement(b,0,4.537,0,1.234,1.557,1)
        casement(b,0,1.476,0,1.186,1.391,id)
      })
      b.box(s*(porch-.073),1.521,front-.144,.176,3.114,.19,'#adbac2','plaster')
      b.box(s*(porch-.073),.271,front-.144,.247,.368,.264,'#a69d87','slate')
      block(s*(w*.5-side*.5),front-.116,side,.371)
      block(s*(w*.5-.187),-.021,.39,d-.041)
    }
    if(!active&&id%3===0){
      for(const s of [-1,1]){
        b.box(s*1.491,1.537,front-.146,.157,3.117,.196,'#b7c0c0','plaster')
        block(s*1.491,front-.146,.159,.192)
      }
    }
    if(active)block(0,-front+.171,w,.421)
    else block(0,-.964,w,d-1.943)
    b.box(0,3.121,0,w+.036,.241,d+.061,cream,'plaster')
    b.box(0,4.601,-.931,w-.24,2.962,d-1.703,clay,'adobe')
    b.box(0,4.64,front-1.634,w*.341,2.371,.088,'#354443','glass')
    b.box(0,4.624,front-1.577,.074,2.369,.046,'#764a37','timber')
    b.box(0,5.431,front-1.574,w*.342,.049,.045,'#764a37','timber')
    b.box(0,4.713,front-.248,.163,2.98,.182,grey,'plaster')
    const fence=w*.243
    for(const h of [3.33,4.196])b.box(0,h,front-.084,fence*2,.059,.083,'#bf9c64','timber')
    const count=Math.ceil(fence*2/.149)
    for(let j=0;j<=count;j++){
      b.box(fence*(2*j/count-1),3.769,front-.084,.041,.866,.049,'#d4b483','timber')
    }
    if(!active){
      b.box(0,1.558,front-2.141,w,3.091,.32,clay,'adobe')
      b.box(0,1.336,front-1.919,1.292,2.561,.131,'#663c27','timber')
      b.box(0,1.592,front-1.837,.907,1.632,.051,'#415758','glass')
      b.box(0,2.796,front-1.63,.614,.062,.312,'#ffd87a','edgeLight')
      b.light(0,2.177,front-.831,.937)
      for(const s of [-1,1])block(s*(porch-.067),front-.153,.168,.176)
    }else{
      for(const s of [-1,1]){
        const px=s*3.174
        b.box(px,1.567,-.534,.16,3.178,.151,'#9f7d5b','timber')
        b.box(px,2.967,1.963,1.781,.082,.323,'#fff0cf','ceilingLamp')
        block(px,-.534,.21,.189)
      }
      for(let i=0;i<6;i++)b.box(0,2.91,i*1.46-3.636,w-.283,.183,.152,'#7e5442','timber')
      b.light(0,1.677,1.271,1.486)
    }
    cornice(zone,w,d)
    b.at(0,0,-front,pi,()=>{
      b.box(0,3.118,.019,w,.203,.102,'#bfaf8f','plaster')
      for(const k of [1,2])for(const s of [-1,1])casement(b,w*.311*s,.002+(k===1?1.482:4.611),.028,1.146,1.557)
    })
    for(const s of [-1,1]){
      const p=b.point(w*.379*s,0,front+.977)
      g.shrub(p.x,p.z,1.048,'#708936',id%3===1?'#d65779':undefined)
      g.shrub(p.x-.93,p.z,.641,'#7f943d')
    }
  })
}

function lamp(zone:Zone,x:number,z:number,angle:number){
  const {b,nav}=zone
  const y=nav.height(x,z)
  b.at(x,y,z,angle,()=>{
    b.cyl(0,-.116,0,.084,3.792,'#946a49','timber',8,.059)
    b.stick([0,3.34,0],[1.128,3.347,0],.044,.041,'#9a7251','timber',8)
    b.stick([0,2.913,0],[.504,3.344,0],.042,.037,'#6d5339','timber',7)
    b.cyl(1,3.138,0,.022,.221,'#6b5741','steel',7)
    b.cyl(1,3.006,0,.23,.143,'#65412c','timber',16,.037)
    b.oval(1,2.977,0,.146,.053,.146,'#f5dda5','edgeLight',12,5)
    b.light(.844,2.066,0,1.023)
  })
  nav.disk(x,z,.169)
}

const bund=(i:number,z:number)=>-10.371+6.195*i+z*.348+.916*sin(.391*z+i*1.194)
const basin=(x:number,z:number)=>Math.pow(Math.abs((x-12.283)/23.288),3.97)+Math.pow(Math.abs((z-.116)/10.359),2.327)

function paddy(zone:Zone){
  const {b,grove:g,rng:r}=zone
  for(let i=0;i<8;i++){
    for(let j=0;j<45;j++){
      const z=-10.263+j*.466
      const x=bund(i,z),u=bund(i,z+.469)
      if(basin(x,z)>1.048)continue
      const w=i===3?.528:.379
      const p=(x:number,z:number,k:number):Point=>[x+w*k,zone.h(x+w*k,z)+.069,z]
      b.quad(p(x,z,-1),p(x,z,1),p(u,z+.47,1),p(u,z+.47,-1),i===3?'#ccb47d':'#b9ad62','earth')
      if(i>=4&&j%4!==0){
        const y=zone.h(x-w,z)
        b.oval(x-w-.04,y+.039,z,.162,.107,.267,j%3?'#9e937e':'#998464','rock',8,4,.199)
      }
      if(j%5===3)g.tuft(x-w-.137,z,.31,'#889536','blade')
    }
  }
  const pitch=zone.low?.49:.339
  for(let z=-10;z<10.31;z+=pitch){
    for(let x=-11;x<35.83;x+=pitch){
      const u=x+r.range(-.137,.132),v=z+r.range(-.127,.127)
      if(basin(u,v)>=.993)continue
      const strip=Math.round((u+10.371-v*.348)/6.195)
      if(Math.abs(u-bund(strip,v))<(strip===3?.708:.621))continue
      const blade=blend('#689d37','#b8cd59',.274+.316*noise(u*.307,v*.412)+r.range(-.12,.22))
      g.tuft(u,v,r.range(.673,.906),blade,'blade')
      if((u*17+v*23)%1>.188)g.tuft(u+.093,v-.04,r.range(.731,.949),blade,'reed')
    }
  }
  for(let j=0;j<226;j++){
    const a=tau*j/226
    const x=12.283+23.353*Math.sign(cos(a))*Math.abs(cos(a))**.5038,z=.116+10.392*Math.sign(sin(a))*Math.abs(sin(a))**.8595
    const y=zone.h(x,z)
    if(j%5===1)g.tuft(x,z,.531,'#609031','fern')
    if(j%13===0)continue
    zone.rock(x,z,.493,r.range(.172,.296),.342,y,'#938973',false)
  }
}
function studio(zone:Zone){
  const {b,nav}=zone
  const [x,z]=units[1],y=nav.height(x,z)
  patternRack(zone,x-.336,y,z-3.748,0)
  b.box(x-3.873,y+.411,z-.367,1.114,.816,5.492,'#986e4b','timber')
  nav.wall(x-3.873,z-.367,1.117,5.536)
  for(let j=0;j<5;j++)ceramic(b,x-3.851,y+.819,z+1.693-j*1.017,.251,.33+j*.029,'#aa6143',j%2?'jar':'cup')
  b.box(x+3.832,y+.469,z+1.011,1.103,.986,4.874,'#805c37','timber')
  nav.wall(x+3.832,z+1.011,1.116,4.873)
  for(let j=0;j<5;j++)basket(b,x+3.882,y+.952,z+2.818-j*.913,.798+j*.134)
  for(let i=0;i<3;i++){
    b.box(x+1.839,y+2.882,z-2.118*i+1.166,.127,.167,.132,'#5b4f47')
    b.oval(x+1.838,y+2.781,z-2.118*i+1.163,.114,.049,.112,'#f4ce87','ceilingLamp')
  }
  b.box(x+.189,y+.671,z-1.019,2.702,.104,.923,'#926142','timber')
  for(const s of [-1,1])for(const d of [-1,1])b.box(x+.189+s*1.172,y+.336,z-1.019+.326*d,.089,.672,.091,'#754a2f','timber')
  nav.wall(x+.189,z-1.019,2.716,.943)
  for(let j=0;j<4;j++){
    const k=.731+.051*j
    b.box(x+.116+.027*sin(j*4.223),y+k,z-1.047,.74,.047,.358,'#fff6eb','dai-thread-'+(j%3),.067*j)
  }
  b.quad([x-.241,y+.938,z-.851],[x+.464,y+.938,z-.851],[x+.464,y+.761,z-.521],[x-.241,y+.761,z-.521],
    '#fffaf3','dai-thread-2',[0,0,1,0,1,.597,0,.597])
  b.quad([x-.241,y+.761,z-.521],[x+.464,y+.761,z-.521],[x+.464,y+.189,z-.496],[x-.241,y+.189,z-.496],
    '#fffaf3','dai-thread-2',[0,.597,1,.597,1,1.286,0,1.286])
  basket(b,x+1.069,y+.723,z-.902,1.473)
  ceramic(b,x-.744,y+.716,z-.914,.212,.316,'#b4663f','jar')
  for(let k=0;k<4;k++)b.stick([x-.743,y+.973,z-.913],[x-.841+.062*k,y+1.271+.082*cos(k),z-.961+.192*sin(k)],.009,.006,'#d3b57f','timber',6)
  fieldCostume(zone,x+1.679,y,z-1.837,-.858,3,false)
  const [u,v]=units[11]
  const h=nav.height(u,v)
  broth(zone,u,h,v)
  visitor(zone,224,[u+1.413*cos(.477),h,v+1.413*sin(.477)],-pi/2-.477,'seated',false)
  for(const s of [-1,1]){
    b.box(u+s*4.688,h+1.229,v,1.058,2.442,4.639,'#754326','timber')
    b.box(u+s*4.209,h+1.374,v,.251,1.966,4.584,'#512e1c','timber')
    for(let j=0;j<3;j++){
      const py=h+.547+j*.603
      b.box(u+s*4.076,py,v,.779,.071,4.571,'#a07645','timber')
      for(let i=0;i<6;i++){
        const z=v+(.5-i/5)*3.911
        ceramic(b,u+s*3.939,py+.027,z,.167,.213+.147*sin((j+i)*.783)**2,i%2?'#b96541':'#a66941',j===1?'jar':'bowl')
      }
    }
    nav.wall(u+s*4.335,v,1.416,4.656)
    b.box(u+s*3.837,h+2.435,v,.113,.061,4.679,'#ffdb9c','ceilingLamp')
  }
  for(let i=-2;i<=2;i++){
    const px=u+i*1.067
    b.stick([px,h+1.791,v+4.217],[px,h+1.791,v+4.055],.376,.372,'#ba8051','straw',22)
    b.stick([px,h+1.791,v+4.049],[px,h+1.791,v+4.02],.284,.298,'#b47541','plain',22)
    for(let j=0;j<10;j++){
      const p=(a:number,r:number):Point=>[px+cos(a)*r,h+1.791+sin(a)*r,v+4.004]
      const a=j*tau/10
      b.tri(p(a,.271),p(a-.272,.096),p(a+.272,.096),i%2?'#d6a051':'#874e36')
    }
  }
  b.box(u,h+.38,v+3.261,6.53,.731,.854,'#845738','timber')
  nav.wall(u,v+3.261,6.481,.861)
  for(let i=0;i<8;i++)ceramic(b,u+(i-3.5)*.812,h+.746,v+3.236,.166,.209+i*.025,'#a56348',i%2?'cup':'jar')
  for(const s of [-1,1]){
    b.cyl(u+s*1.082,h+2.312,v-.124,.021,.747,'#76513b','timber',7)
    b.turn(u+s*1.082,h+2.124,v-.129,[[.27,0],[.271,.043],[.114,.247],[.034,.269]],'#c39a57','straw',21)
    b.oval(u+s*1.082,h+2.14,v-.124,.151,.072,.151,'#ffdd97','ceilingLamp')
  }
}

export function fields(zone:Zone){
  const {b,nav,rng:r,grove:g}=zone
  const terrain=(x:number,z:number)=>{
    const radius=Math.hypot(x,z)
    const outside=ease(62,119,radius)
    const p=x+.196*z
    let y=.498+1.287*ease(-26,35,p)
    const k=1-ease(.622,1.138,basin(x,z))
    if(k>0){
      const u=(x+10.37-z*.348)/6.195,d=Math.floor(u)
      const lev=d+ease(.04,.321,u-d)
      y=mix(y,.676+.191*lev,k)
    }
    return y+outside*(8.512+8.35*hills(x*.041,z*.043))
  }
  zone.land(terrain,(x,z)=>{
    const crop=ease(1.24,.887,basin(x,z)),n=noise(x*.176,z*.174)
    const edges=blend('#74a03e','#547736',.381+.419*n)
    if(z>34.52||x>61.38||z< -40.113||x< -62.819){
      const t=.246*z+.822*sin(x*.136)+.716*cos(x*.064+z*.042)
      const cultivated=blend('#7a9635','#b9bb48',.41+.092*sin(4.58*t)+.227*cos(Math.floor(t)*1.642))
      edges.lerp(cultivated,.8)
      edges.multiplyScalar(1-.371*ease(.068,0,t-Math.floor(t)))
    }
    const rice=blend('#78a529','#9cc13d',.515+n*.284)
    return [edges.lerp(rice,crop),1,.049,0]
  })
  nav.within=(x,z)=>x>-58.823&&x<58.613&&z>-31.017&&z<32.126
  adobe(zone);fabric(zone,'gasa')
  const walk:XZ[]=[[-44.842,-12.37],[-21.378,-12.614],[6.428,-12.279],[26.111,-12.634],
    [32.829,-11.788],[36.038,-8.36],[38.493,-2.651],[38.224,2.311],[36.61,6.27],[30.322,10.97],
    [19.599,13.17],[5.461,13.851],[-5.533,12.493],[-13.619,9.947],[-22.092,5.384],[-32.77,-2.693],[-44.842,-12.37]]
  pathStone(zone,walk,2.663,'#c4b49b','flagstone')
  pathStone(zone,[[-52.924,-9.827],[-44.217,-12.385],[-33.966,-12.494]],3.436,'#bda887','flagstone')
  for(let i=0;i<units.length;i++){
    const [x,z,a]=units[i]
    house(zone,i)
    const p=(d:number):XZ=>[x+sin(a)*d,z+cos(a)*d]
    pathStone(zone,[p(4.276),p(i>5&&i<9?11.362:8.38)],1.965,'#c4bba8','flagstone')
  }
  b.box(-20.724,terrain(-20.724,-.723)-.153,-.723,14.745,.576,8.733,'#a9a395','flagstone',-.231)
  nav.platform(-20.724,-.723,terrain(-20.724,-.723)+.136,14.732,8.736,-.231)
  paddy(zone);studio(zone)
  const stop=-2.546,carrier=bund(3,stop)
  fieldCostume(zone,carrier,terrain(carrier,stop)+.081,stop,-.306,1)
  pedestrian(zone,893,[[-5.728,-12.231],[-1.122,-12.937],[9.461,-12.732],[11.215,-11.813],[5.314,-11.675],[-3.338,-11.773]],.322,.932)
  visitor(zone,516,[12.944,terrain(12.944,13.328)+.043,13.328],2.062,'photos')
  for(const [x,z,a] of [[-10.36,-13.969,.48],[6.073,15.211,-2.813],[28.29,-13.83,.477],[37.396,9.564,-1.87],
    [-12.998,5.844,-.814],[-34.662,-8.918,1.563],[-24.338,-11.39,.107]])lamp(zone,x,z,a)
  for(const [x,z,s] of [[-29.16,-9.77,1.41],[-28.171,-10.069,1.094],[14.614,-15.13,.817],
    [44.016,-12.19,1.246],[39.746,12.651,1.371],[-15.516,9.71,1.432],[-23.176,3.873,1.038],[11.93,16.174,1.188]]){
    banana(zone,x,z,s)
    g.shrub(x,z,1.121,'#70883b','#d87566')
  }
  for(const [x,z] of [[-12.71,-2.42],[-34.429,-7.471],[38.689,5.013],[15.677,15.828],[30.117,-14.49],
    [-10.327,-14.071],[-28.707,-15.977],[-1.111,16.761],[9.76,-15.13],[-14.671,10.97]]){
    g.tree(x,z,r.range(6.743,9.656),'broad')
    nav.disk(x,z,1.223)
    g.shrub(x,z,1.439,'#607829',r.pick(['#cc5336','#e16571']))
  }
  for(let i=0;i<78;i++){
    const x=r.range(-34.483,40.734),z=(i%2?14.682:-14.789)+r.range(-.451,.37)
    if(i%2&&x<0||Math.abs(x-5)<2.437||Math.abs(x+19)<2.1)continue
    g.shrub(x,z,r.range(.521,1.028),'#638136',i%3===0?'#e17386':undefined)
  }
  visitor(zone,382,[-24.319,nav.height(-24.319,-2.69),-2.69],1.143,'photos')
  visitor(zone,561,[29.637,terrain(29.637,10.761),10.761],-1.997,'shopper')
  for(let j=-13;j<=12;j++){
    const x=j*4.214,z=-30.784+.282*sin(j*2.697)
    g.tree(x,z,r.range(6.231,9.811),'broad',{far:true})
  }
  pathStone(zone,[[-69.22,-36.163],[1.441,-35.72],[63.418,-34.618]],5.237,'#959181','gravel')
  pathStone(zone,[[-61.816,-21.743],[-54.3,-3.678],[-43.212,9.231],[-29.687,18.713],
    [-15.47,27.184],[2.75,30.86],[26.337,29.754],[44.124,24.338],[56.863,23.24],[61.44,17.12],[61.748,-14.903],[55.271,-35.616]],3.116,'#b6ac93','flagstone')
  for(let j=0;j<57;j++){
    const x=-45.32+j*1.981,z=30.331-12.639*ease(9.819,54.76,Math.abs(x))
    if(x>-28.22&&x<20.031)g.shrub(x,z,1.471,'#5d752d')
    if(j%2)g.tree(x,z+3.291,r.range(3.178,5.937),'broad',{far:true})
  }
  for(const z of [-6.874,-2.991,.966,4.117]){
    const x=bund(3,z)-.911,y=terrain(x,z)
    b.cyl(x,y,z,.047,.551,'#745131','timber',7)
    b.cyl(x,y+.537,z,.079,.087,'#ffc469','edgeLight',9)
    b.cyl(x,y+.616,z,.085,.037,'#4b453d','steel',9)
    b.light(x,y+.842,z,.737)
  }
  for(let i=0;i<23;i++){
    const x=r.range(54.7,67.1),z=r.range(-19.8,22.1)
    g.tree(x,z,r.range(8.16,14.817),'broad',{far:true})
  }
  groveBelt(zone,443,32.512,105.46,'mixed',(x,z)=>Math.abs(x)<63.934&&Math.abs(z)<39.138)
}
