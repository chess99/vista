import { Group } from 'three'
import { blend, clamp, cos, ease, hills, mix, noise, pi, Random, shade, sin, tau, type Point } from '../../world/math'
import { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { bench, sailFlock } from '../../world/outdoors'
import { letters } from '../../world/lettering'
import { visitor, pedestrian } from '../../world/people'
import { basket, cruise, dinghy, handrail, kayak, solarPost, stoneSteps } from './craft'

export const springCaves:Destination={
  id:'mingxing',name:'明星鱼洞',district:'江川区',area:'抚仙湖西岸',theme:'湖泊',
  coord:[102.8614,24.503],bearing:95,elevation:1722,
  summary:'明星村临抚仙湖西岸，山脚下的榕根盘进岩缝，泉水从树荫下沿着渔沟流向沙湾。走到南边的石堤上，可以看见水下的沙砾和岸边停泊的帆船。',
  taste:['铜锅鱼','铜锅里加清水煮鱼，只放一点姜、葱。先喝一碗原汤，再尝蘸水里的鱼肉。'],
  spots:[
    {title:'白沙浅湾',pos:[12.937,4.916],look:[-26.14,4.061,-1.217],portrait:[-19,3.77,4.962],note:'白沙滩在北端拐进一道山岬。顺着草棚和躺椅往前走，岸边一列彩色小艇的另一头，沙地渐渐换成了山石。'},
    {title:'车水渔沟',pos:[-4.124,21.552],look:[-3.37,.897,25.73],portrait:[-3.09,.739,25.181],note:'长木槽里排着一片片刮板。过去渔民用它车水，让鱼循着水流往上游，钻进安放在窄沟里的竹编须笼。'},
    {title:'鱼洞清泉',pos:[-6.617,25.416],look:[-3.647,2.636,31.811],portrait:[-3.19,3.019,32.66],note:'山崖的缝隙里藏着泉眼，当地人把这样的地方叫作鱼洞。老榕树的根抓着石壁向下长，一直伸到沟沿。'},
    {title:'湖上白帆',pos:[37.662,-30.511],look:[16.61,4.14,-29.42],portrait:[23.62,4.42,-27.512],note:'蓝色浮码头从石堤边伸向湖心。浅水的白沙在脚下转为青绿，越过帆船停靠的水域，湖水很快深下去。'}
  ]
}

// The sandy inlet is bounded by a wooded promontory to the north (−X)
// and a concrete landing with a floating T pontoon to the south (+X).
function shore(x:number){
  const d=clamp(x,-62,33)
  return 2.46-.279*d+1.632*sin(d*.132)
    -58.23*ease(-18.9,-55.62,d)-7.094*ease(22,32,d)
    +ease(-70,-124,x)*18.13+ease(46,123,x)*5.74
}
const springX=-3.33
const level=1.339

function ground(x:number,z:number){
  const d=z-shore(x)
  const grain=noise(x*.314,z*.277)
  let y=d<0?Math.max(-10.36,d*(.33+ease(-4,-11,d)*.381))+.109*grain
    :level*ease(-1.21,7.29,d)+.04*grain
  if(z>13&&x>-15&&x<12&&z<37){
    const u=Math.abs(x-springX)
    const cut=ease(1.481,.848,u)*ease(14.43,16.53,z)*ease(36.84,34.99,z)
    y-=2.22*cut
  }
  if(z>29.3&&x>-37&&x<32){
    const cliff=ease(32.17,40.64,z+.637*grain)*ease(-37,-26,x)*ease(32,22,x)
    y+=cliff*(8.42+hills(x*.123,z*.139)*1.965)
  }
  if(x<-22){
    y+=ease(-24,-75,x)*ease(23,62,d)*(16+5.818*hills(x*.053,z*.043))
  }
  if(x>41)y+=ease(42,107,x)*ease(9,17,d)*(11.4+2.37*hills(x*.096,z*.137))
  if(z>39)y+=ease(39.2,104,z)*(16.84+9.73*hills(x*.04,z*.039))
  return y
}

function woodFront(zone:Zone,x:number,z:number,w:number,yaw:number,two=false){
  const {b,nav}=zone
  const y=level+.058,roof=two?6.72:3.81,depth=8.224
  b.at(x,y,z,yaw,()=>{
    b.box(0,-.673,0,w+.244,1.377,depth+.26,'#837c70','brick')
    b.box(0,roof*.5,0,w,roof,depth,two?'#d8d6be':'#6e4731','plaster')
    const n=Math.ceil(w/3.151),span=w/n
    for(let i=0;i<n;i++){
      const px=span*(i+.5)-w/2
      b.box(px,1.593,4.136,span-.176,3.033,.138,'#513e32','timber')
      b.box(px,1.566,4.219,span-.266,2.879,.075,'#2b444e','glass')
      b.box(px,1.566,4.279,.069,2.886,.076,'#b19676','timber')
      b.box(px,2.714,4.26,span-.266,.057,.067,'#9f876c','timber')
      b.box(px,3.387,4.188,span,.691,.147,'#875534','timber')
      if(two){
        b.box(px,5.148,4.227,span,2.731,.411,'#a36d40','timber')
        b.box(px,5.267,4.468,span*.737,2.07,.088,'#422f27','timber')
        b.box(px,5.261,4.527,span*.701,1.961,.049,'#688b9d','glass')
        b.box(px,5.272,4.592,.064,1.963,.056,'#5a4737')
      }
      if(i%3===0)b.light(px,2.746,4.815,.835)
    }
    for(let i=0;i<=n;i++){
      const px=span*i-w*.5
      b.box(px,1.764,5.978,.151,3.624,.167,'#564134','timber')
      b.box(px,1.787,4.279,.171,3.67,.132,'#543b2d','timber')
    }
    b.box(0,3.536,5.313,w+.72,.134,2.72,'#773d32','metalRoof')
    b.box(0,3.397,6.646,w+.748,.217,.137,'#a33b2a','timber')
    b.box(0,-.004,5.317,w+.222,.167,2.43,'#c7c1ac','flagstone')
    for(let j=0;j<3;j++)b.box(0,.014-.112*j,6.581+j*.343,w,.157,.386,'#aaa492','flagstone')
    b.box(0,roof+.06,0,w+.729,.226,9.294,'#8c4631','metalRoof')
    b.box(0,roof-.095,4.604,w+.683,.174,.146,'#5d3e28','timber')
    if(!two)return
    for(const s of [-1,1]){
      b.box(s*(w*.5+.016),4.93,0,.13,3.231,8.269,'#a57a4f','timber')
      b.box(s*(w*.5+.12),5.263,.177,.079,1.868,4.668,'#4c6267','glass')
      for(let j=-2;j<=2;j++)b.box(s*(w*.5+.163),5.274,.177+1.109*j,.092,1.931,.087,'#5b4d3e','timber')
    }
  })
  nav.wall(x,z,w+.42,depth+.244,yaw)
  for(let i=0;i<=Math.ceil(w/3.151);i++){
    const u=(i/Math.ceil(w/3.151)-.5)*w
    nav.disk(x+u*cos(yaw)+5.978*sin(yaw),z-u*sin(yaw)+5.978*cos(yaw),.222)
  }
}

function shelter(zone:Zone,x:number,z:number,yaw:number,variant:number){
  const {b,nav,grove}=zone
  const y=ground(x,z)
  const rng=new Random(544+variant)
  b.at(x,y,z,yaw,()=>{
    const edge=1.745,eave=2.423
    b.cyl(0,-.215,0,.107,2.886,'#b69a66','straw',13)
    for(let i=0;i<28;i++)b.cyl(0,.104+i*.084,0,.113,.018,'#8f7454','straw',9)
    b.box(0,2.546,0,3.281,.106,.112,'#5d412d','timber')
    b.box(0,2.595,0,.112,.104,3.219,'#6b4c32','timber')
    for(let j=0;j<4;j++){
      b.at(0,0,0,j*pi/2,()=>{
        b.beam([0,2.633,0],[edge,eave,edge],.113,.097,'#59442e','timber')
        b.beam([-edge,eave,edge],[edge,eave,edge],.088,.104,'#523b28','timber')
        b.tri([-edge,eave,edge],[edge,eave,edge],[0,2.846,0],'#7e6b51','straw')
        b.quad([-edge,eave+.045,edge],[edge,eave+.045,edge],[edge+.084,eave-.124,edge+.084],[-edge-.084,eave-.124,edge+.084],'#a48554','straw')
        // Stagger the tips of the reed thatch so the eave is visibly fibrous.
        const n=zone.low?39:69
        for(let k=0;k<n;k++){
          const u=-1+2*k/n
          const w=2.224/n
          const sy=rng.range(-.104,.079)
          const shade=rng.pick(['#746451','#746348','#a48659','#88775e','#524635'])
          const uv=(u:number,t:number):Point=>[u*edge*t,2.871-.427*t+sy*t-.107*Math.max(0,(t-.921)/.135)**2,edge*t]
          const end=rng.range(1.014,1.142)
          b.quad(uv(u,.095),uv(u+w,.095),uv(u+w,.938),uv(u,.938),shade,'straw')
          b.quad(uv(u,.936),uv(u+w,.936),uv(u+w*.613,end-.018),uv(u,end),shade,'straw')
          if(!zone.low&&k%2===0)b.stick(uv(u,.791),uv(u,end+.01),.009,.004,'#c6ad71','straw',4,false)
        }
      })
    }
    b.cyl(0,2.816,0,.19,.15,'#735337','straw',8,.1)
    for(const s of [-1,1]){
      b.at(s*.777,0,-.171,s*.123,()=>{
        const seat=variant%2?'#785137':'#735845'
        for(const side of [-1,1]){
          const x=side*.323
          const loop:Point[]=[[x,-.091,-.629],[x,.328,-.474],[x,.348,.388],[x,-.092,.641]]
          b.line(loop,.031,'#372d23','steel',7)
          b.line([[x,.345,.181],[x,.588,.199],[x,.614,.731],[x,.349,.8]],.027,'#382c23','steel',7)
          b.beam([x,.347,-.982],[x,.347,.586],.059,.049,'#483325','steel')
          b.beam([x,.341,.561],[x,1.04,1.037],.047,.049,'#4d3b28','steel')
        }
        for(let i=0;i<12;i++)b.box(0,.373,-.938+i*.129,.586,.041,.12,seat,'timber')
        b.quad([-.31,.393,.551],[.31,.393,.551],[.31,1.09,1.035],[-.31,1.09,1.035],seat,'straw')
        for(let i=0;i<8;i++)b.box(0,.417+i*.09,.555+i*.061,.615,.027,.042,'#5e4230','timber')
      })
    }
  })
  nav.wall(x,z,2.387,2.106,yaw)
  grove.shadow(x,y,z,3.948,3.636)
}

function palms(zone:Zone,x:number,z:number,h:number){
  const {b,nav}=zone
  const y=ground(x,z)
  for(let i=0;i<3;i++){
    const top=h*(.863+.159*sin(2.517*i+x)),a=tau*i/3+.53
    const tipX=x+h*.146*cos(a),tipZ=z+h*.156*sin(a)
    for(let k=0;k<10;k++){
      const pt=(t:number):Point=>[mix(x,tipX,t**1.191),y+top*t,mix(z,tipZ,t**1.113)]
      b.stick(pt(k/10),pt((k+1)/10),.143-k*.005,.143-k*.006,k%2?'#836344':'#77583d','bark',8,false)
      b.stick(pt(k/10),pt((k+.079)/10),.147-k*.005,.147-k*.005,'#655437','bark',8,false)
    }
    b.oval(tipX,y+top-.194,tipZ,.222,.413,.226,'#8b6735','straw',9,5,.18)
    for(let j=0;j<61;j++){
      const a=j*2.4,t=j/61,span=h*(.226-.102*t**4),up=-1.23+2.84*t
      const col=t<.134?'#ba8b49':t<.301?'#769337':j%3?'#538031':'#729c33'
      const point=(t:number,w:number):Point=>[
        tipX+cos(a)*span*t-w*sin(a),y+top+t*up+.251*sin(t*pi),tipZ+sin(a)*span*t+w*cos(a)
      ]
      b.quad(point(0,-.039),point(.437,-.073),point(.437,.073),point(0,.039),col)
      b.tri(point(.437,-.073),point(1,0),point(.437,.073),col)
    }
  }
  nav.disk(x,z,.607)
  zone.grove.shadow(x,y,z,1.36,1.44)
}

function cliffSpring(zone:Zone){
  const {b,nav,rng,grove:g}=zone
  const stone=['#926a56','#947761','#886f62','#8c6555','#7c6053','#967863']
  const lo=-27,count=37,rows=8
  const face:Point[][]=[]
  for(let i=0;i<=count;i++){
    face.push([])
    const x=lo+i*1.373
    const hollow=ease(4.216,.091,Math.abs(x-springX))
    for(let k=0;k<=rows;k++){
      const t=k/rows
      const xx=x+rng.range(-.311,.311)
      const z=31.37+.716*cos(x*.629)+.44*sin(x*.223)+3.117*hollow*(1-t)**3+6.33*t**2.167+rng.range(-.652,.413)
      const y0=hollow>.666?-.26:level-.413
      const y=y0+(7.32+1.64*noise(.162*x,3))*t+rng.range(-.389,.346)
      face[i].push([xx,y,z])
    }
  }
  for(let i=0;i<count;i++){
    for(let j=0;j<rows;j++){
      const a=face[i][j],c=face[i+1][j],p=face[i+1][j+1],d=face[i][j+1]
      const v=shade(rng.pick(stone),j<2?.713:.996)
      const u:Point=[(a[0]+p[0])*.5,(a[1]+p[1])*.5,(a[2]+p[2])*.5-rng.range(.081,.417)]
      b.tri(a,d,u,v,'rock');b.tri(d,p,u,shade(v,1.074),'rock')
      b.tri(p,c,u,shade(v,.863),'rock');b.tri(c,a,u,shade(v,.749),'rock')
      if(j===0)nav.rail([a[0],a[2]],[c[0],c[2]],.851)
      if((j===rows-1||rng.unit()<.364)&&Math.abs(u[0]-springX)>1.466){
        g.shrub(u[0],u[2],rng.range(.42,1.316),rng.pick(['#547638','#628344','#536134']),undefined,u[1])
      }
      if(j===rows-1) {
        const h:Point=[d[0],ground(d[0],41.75)-1.41,41.75]
        const q:Point=[p[0],ground(p[0],41.75)-1.41,41.75]
        b.quad(d,p,q,h,'#576137','rock')
      }
    }
  }
  // Ficus branches reach out from the wall and stake themselves in the forest floor.
  for(const [i,x] of [-20.83,-12.29,-9.16,-6.71,1.323,5.614,13.27,20.67].entries()){
    const z=31.43+.73*cos(x*.71)
    const h=5.492+1.37*cos(i*.71)
    const bark=i%2?'#756051':'#80694f'
    const sign=i%2?-1:1
    const crown:Point=[x+sign*1.71,h+1.827,z-1.042]
    g.tree(crown[0],crown[2],8.717,'banyan',{base:crown[1]-.62,hue:'#406237',block:false})
    b.stick([x,h-.371,z],crown,.483,.613,bark,'bark',10)
    for(let j=0;j<12;j++){
      const slope=sign*rng.range(.39,1.534),stretch=j%4===0?3.811:rng.range(.71,2.418)
      const p=(t:number):Point=>[
        x+slope*t+.247*sin(t*5+j*2.33)-slope*.363,
        mix(h,1.104,t),z-stretch*t+.277*sin(t*4+i*.47)
      ]
      const size=j%4===0?.227:.063
      for(let k=0;k<7;k++)b.stick(p(k/7),p((k+1)/7),size*(1.34-k*.116),size*(1.34-(k+1)*.116),bark,'bark',7,false)
      if(j%4===0){
        const [xx,,zz]=p(.81)
        nav.disk(xx,zz,.511)
        g.tuft(xx,zz,1.042,'#597343','fern')
      }
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<8;i++){
      const a=i*.153
      const x=springX+side*1.285*cos(a),y=1.401+1.293*sin(a)
      const z=31.61+.31*sin(i*2)
      const radius=.221+.083*sin(i*4.371+side)
      b.oval(x,y,z,radius*1.529,radius*1.264,radius*1.39,'#625345','rock',8,4,.186,.379*i)
      if(i%3===1)g.tuft(x,z,radius*1.716,'#5c702f','fern',y-.12)
    }
  }
  b.oval(springX,.845,32.71,1.121,1.348,.993,'#372d22','rock',12,8,.24)
  for(let j=0;j<79;j++){
    const x=zone.rng.range(-11.65,4.88)
    const z=29.949+.643*cos(x*.629)
    const n=9+j%13
    const high=6.014+zone.rng.range(-.592,.71)
    const p=(i:number):Point=>[
      x+.127*cos(i*.459+j),high-i*.147,z+.178*sin(j*.74+i*.282)+1.674*ease(6,0,i)
    ]
    for(let i=0;i<n;i++){
      const [xx,yy,zz]=p(i)
      b.stick(p(i),p(i+1),.014,.013,'#75653b','bark',5,false)
      for(const s of [-1,1]){
        const col=zone.rng.pick(['#426c39','#608037','#426034','#526837','#608541'])
        const span=zone.rng.range(.08,.289)
        const tip:Point=[xx+s*span,yy-.048,zz-.087]
        b.tri([xx,yy,zz],[xx+s*span*.516,yy+.063,zz-.1],tip,col)
        b.tri([xx,yy,zz],[xx+s*span*.628,yy-.114,zz-.055],tip,shade(col,.764))
      }
    }
    if(j%3===0)g.shrub(x,z+.761,.972,'#527632',undefined,high-.294)
  }
  for(let i=0;i<332;i++){
    const x=rng.range(-19.36,22.72),z=rng.range(16.39,30.93)
    if(Math.abs(x-springX)<.91)continue
    const y=ground(x,z)
    const w=rng.range(.041,.121)
    b.oval(x,y+.034,z,w,.008,w*.41,rng.pick(['#a37a37','#89673b','#b19a4a','#998053']),'plain',5,3,.127,.071*sin(i))
  }
  for(let j=0;j<122;j++){
    const x=rng.range(-26,22),z=rng.range(26.91,32.14)
    if(Math.abs(x-springX)<2.472||x<-4&&x>-10&&z<29.17)continue
    g.tuft(x,z,rng.range(.413,1.362),rng.pick(['#547b37','#739443','#477539']),'fern')
  }
}

function channel(zone:Zone){
  const {b,nav,grove:g}=zone
  const x=springX,wood='#8f663e'
  for(const s of [-1,1]){
    for(let j=0;j<17;j++){
      const z=15.63+j+.45,xx=x+s*.887
      b.box(xx,.217,z,.747,2.224,1.028,'#807369','brick')
      b.box(xx,1.303+.017*sin(j),z,.811,.152,.987,'#827f6f','rock')
      if(j%3===0)g.tuft(xx+s*.318,z,.295,'#7a883b','blade',1.404)
    }
    // The soil sampler is coarser on phones. Extend a stone apron under
    // the rim and bridge feet so both banks meet the path at the same grade.
    b.box(x+s*1.667,1.219,23.541,.927,.241,16.318,'#817968','gravel')
    nav.platform(x+s*1.667,23.541,1.34,.927,16.318)
    nav.rail([x+s*.857,15.494],[x+s*.857,17.221],.392)
    nav.rail([x+s*.857,19.404],[x+s*.857,21.039],.327)
    nav.rail([x+s*.857,22.514],[x+s*.857,32.3],.327)
    if(s===1)for(let j=0;j<3;j++){
      const z=17.73+j*.586
      b.box(x,1.408,z,3.092,.124,.576,'#b6996d','timber')
    }
  }
  // The path bridges the channel on the beach side. Reserve an uninterrupted route across it.
  nav.platform(x,18.312,1.476,3.524,1.761)
  const long=3.616,mid=24.183
  for(const s of [-1,1]){
    b.box(x+s*.228,.318,mid,.088,.372,long,wood,'timber')
    b.box(x+s*.226,.529,mid,.094,.064,long,'#cba070','timber')
    b.box(x+s*.313,.201,mid,.086,.107,long,'#62462e','timber')
  }
  b.box(x,.138,mid,.407,.096,long,'#664324','timber')
  for(const end of [-1,1]){
    const z=mid+end*(long*.5-.133)
    b.stick([x-.49,.429,z],[x+.48,.429,z],.048,.048,'#625440','steel',8)
    b.box(x,.21,z,1.128,.214,.094,'#795435','timber')
  }
  const blades=new Group(),paddles=new Builder()
  const width=(long-.14)/13
  for(let j=0;j<13;j++){
    const z=(j-6)*width
    paddles.box(0,.043,z,.367,.283,.036,j===3||j===8?'#b24833':'#d5a666','timber')
    paddles.box(0,.178,z,.372,.033,.048,'#986743','timber')
  }
  paddles.finish(blades,zone.sky.get)
  blades.position.set(x,.359,mid);zone.group.add(blades)
  zone.animate.push(t=>{blades.position.z=mid-(t*.519%width)+width*.5})
  basket(b,x,.177,26.927,.936,true)
  basket(b,x,.184,28.633,.924,true)
  basket(b,x-1.532,level+.391,23.443,.924,true)
  b.box(x,1.373,26.429,1.763,.096,.282,'#a98862','timber')
  for(let j=-1;j<=1;j++)b.box(x,1.362,21.776+j*.293,3.271,.103,.297,'#927857','timber')
  nav.platform(x,21.776,1.418,3.116,.875)
  nav.platform(x,26.43,1.422,1.75,.298)
  nav.wall(x-1.541,24.111,.647,1.438)
  for(const z of [20.249,28.373]){
    handrail(zone,[[x-2.521,level,z],[x-1.112,level,z]],'#8f9f97',.467)
    handrail(zone,[[x+1.122,level,z],[x+2.513,level,z]],'#8f9f97',.467)
  }
}

function landing(zone:Zone){
  const {b,nav}=zone
  const quay=1.407,z0=-18.667,z1=5.112
  b.box(33.973,quay-2.186,(z0+z1)*.5,11.694,4.371,z1-z0,'#948774','brick')
  b.box(33.973,quay-.059,(z0+z1)*.5,11.827,.144,z1-z0+.122,'#c8bcaa','flagstone')
  nav.platform(33.973,(z0+z1)*.5,quay+.014,11.827,z1-z0+.121)
  handrail(zone,[[28.231,quay,-5.246],[28.231,quay,-18.405],[32.034,quay,-18.405]],'#647277',1.049)
  handrail(zone,[[36.629,quay,-18.405],[39.693,quay,-18.405],[39.693,quay,-14.724]],'#647277',1.049)
  const rampX=34.229
  stoneSteps(zone,[rampX,quay,-18.43],[rampX,.467,-21.733],3.419,'#a5a8a4')
  for(const s of [-1,1])handrail(zone,[[rampX+s*1.666,quay,-18.43],[rampX+s*1.666,.492,-21.733]],'#8b9293',.977)
  const float=(x:number,z:number,n:number,m:number)=>{
    const grid=.594
    nav.platform(x,z,.453,n*grid+.076,m*grid+.076)
    b.box(x,.164,z,n*grid+.082,.53,m*grid+.082,'#106db1','glaze')
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+(i-(n-1)*.5)*grid,v=z+(j-(m-1)*.5)*grid
      b.box(u,.352,v,.58,.196,.58,i%7===0?'#2882c5':'#2381ca')
      b.cyl(u+.267,.449,v+.267,.038,.021,'#173f59','glaze',7)
    }
  }
  float(rampX,-25.687,5,14)
  float(42.778,-22.009,67,4)
  float(rampX,-30.818,17,4)
  for(let i=0;i<4;i++)float(24.21+i*2.213,-19.021,1,6)
  for(const [x,z,yaw,size,col] of [
    [23.874,-26.467,.174,1.195,'#327eaf'],[12.031,-32.96,-.311,1.122,'#ce6836'],
    [48.071,-30.174,.184,1.07,'#348bc2'],[56.472,-29.357,.312,.956,'#a7402e'],
    [-27.468,-51.41,-.774,1.111,'#496f87'],[-51.25,-84.17,.77,1.029,'#4c7db6'],
    [-6.231,-102.47,.46,1.288,'#4786a7'],[41.848,-102.97,-.813,1.231,'#5a8279']
  ] as const)dinghy(zone,x,z,yaw,size,col)
  cruise(zone,3,[34.229,-58.84],37.64,24.259,pi*.5,0,'#218ea9')
}

function sand(zone:Zone){
  const {b,grove:g,rng:r,nav}=zone
  const sandColor=['#bf9f76','#cfb990','#b8a584','#92836d','#b4a389']
  const seatLine=[-22.61,-14.21,-5.87,2.562,10.75,19.23]
  for(const [j,x] of seatLine.entries()){
    const z=shore(x)+7.946
    shelter(zone,x,z,.129*sin(j),j)
    if(j===1||j===4)palms(zone,x+3.96,z-.794,4.728)
  }
  palms(zone,23.737,7.414,5.14)
  // The gravel changes colour in a narrow strip before it drops away under the water.
  for(let j=0;j<173;j++){
    const x=j*.432-37.611,u=x+.432
    const p=(x:number,d:number):Point=>[x,ground(x,shore(x)+d)+.081,shore(x)+d]
    b.quad(p(x,.343),p(u,.343),p(u,1.327),p(x,1.327),r.pick(['#c3b6a3','#c7b899','#bfac91']),'gravel')
    for(let i=0;i<10;i++){
      const a=x+r.range(-.179,.227),z=shore(a)+r.range(-.492,1.64)
      const w=r.range(.026,.11)
      b.oval(a,ground(a,z)+.062,z,w,w*.536,w*.746,r.pick(sandColor),'rock',6,3,.129)
    }
  }
  const colors=['#ef7341','#178fc5','#ffbf20','#ec4a2d','#e75027','#ffac12']
  for(let j=0;j<23;j++){
    const x=-22.441+j*1.01,z=shore(x)+2.493
    const a=Math.atan2(shore(x+.5)-shore(x-.5),1)
    // Beach craft sit on the sloping sand with the bow aimed lakeward.
    kayak(b,x,ground(x,z)+.051,z,-a,colors[j%6],.201)
    nav.wall(x,z,.736,3.436,-a)
  }
  for(let j=0;j<5;j++){
    const x=-30.74+j*1.623,z=shore(x)+4.532
    kayak(b,x,ground(x,z)+.076,z,-1.14,colors[j%6])
  }
  for(const [i,[x,d]] of [[-11.518,6.17],[1.172,5.891],[-18.511,9.64],[28.19,8.18]].entries()){
    const z=shore(x)+d,y=ground(x,z)
    visitor(zone,79+i,[x,y,z],i===1?-2.829:1.41+i*1.302,i===1?'photos':'chat')
  }
  pedestrian(zone,62,[[18.621,.767],[23.628,-1.244],[25.836,-1.601],[24.843,.284],[21.86,.941],[19.737,1.867]],.376,1.068)
  pedestrian(zone,66,[[25.985,5.314],[29.716,-.671],[35.89,-4.788],[36.178,-1.01],[29.627,4.719]],.84,.937)
  pedestrian(zone,107,[[-8.13,13.913],[-9.075,14.856],[-13.871,15.39],[-17.278,15.946],[-17.197,15.269],[-12.629,14.307]],.712,1.138)
  for(const [x,z,h] of [[-40.11,-25.538,8.939],[-43.73,-28.241,9.483],[-37.511,7.311,8.417],[-40.271,-9.417,8.683]]){
    g.tree(x,z,h,'banyan',{block:false,far:true})
  }
  woodFront(zone,-42.954,-.86,15.66,1.858,true)
  woodFront(zone,-46.179,-16.823,14.61,1.674,true)
  woodFront(zone,-23.47,25.87,15.11,pi)
  woodFront(zone,15.441,20.612,12.788,pi)
  woodFront(zone,29.46,19.691,14.93,pi)
  letters(zone,'明星鱼洞',[15.446,4.766,16.239],3.923,.657,pi,'#fcf0d6',.066)
  for(const [i,[x,z]] of [[-32.78,11.41],[-29.63,13.81],[-20.64,18.41],[-14.94,23.63],[-10.86,20.21],[.638,19.216],[7.738,16.32],[10.46,12.762],[17.476,11.462],[23.46,10.843],[36.775,6.313],[42.13,3.37],[47.3,.26]].entries()){
    g.tree(x,z,8.417+2.646*cos(i),'banyan',{hue:i%2===0?'#466835':'#537835'})
    if(x>6&&x<14)nav.disk(x,z,2.357)
  }
  for(const [x,z] of [[9.463,13.23],[23.576,12.452],[-18.136,18.414],[-8.619,18.334]])solarPost(zone,x,z,pi*.5)
  bench(zone,5.358,19.441,pi)
  bench(zone,-10.612,24.571,pi)
}

function headland(zone:Zone){
  const {grove:g,rng:r}=zone
  for(let i=0;i<726;i++){
    const x=r.range(-123.37,98.43),z=shore(x)+r.range(5.87,79.04),y=ground(x,z)
    if(x>-30&&x<41&&z<33||x<-33&&x>-52&&z>-23&&z<14)continue
    g.tree(x,z,r.range(3.266,9.981),i%6===0?'pine':'broad',{base:y-.38,far:true,block:false})
  }
  for(let i=0;i<248;i++){
    const x=r.range(-82.44,-32.37),z=shore(x)+r.range(.372,5.546)
    if(x>-40||x>-47&&z>-22.63)continue
    const size=r.range(.36,1.411)
    zone.rock(x,z,size,size*.763,size*1.17,ground(x,z)-.26,r.pick(['#907660','#92775f','#998869']),false)
    if(i%3===0)g.shrub(x,z+1.312,size*2.251,r.pick(['#557236','#3c5838','#6d8a45']))
  }
  for(let i=0;i<121;i++){
    const x=r.range(-89.77,-47),z=shore(x)+r.range(3.466,15.947)
    g.shrub(x,z,r.range(1.243,4.447),r.pick(['#496434','#5d8036','#506f38']))
  }
  sailFlock(zone,[7.141,-23.31],23.36,5.863,6)
}

export function mingxing(zone:Zone){
  zone.land(ground,(x,z,y,slope)=>{
    const n=noise(x*.283,z*.29),d=z-shore(x)
    const meadow=clamp(ease(7.362,13.991,d)*(ease(-25,-56,x)+ease(39,59,x))+ease(24,33,z))
    const stone=Math.max(ease(.261,.617,slope),ease(18,23,z)*.413)
    const sand=blend('#fbefce','#b29575',.058+n*.151+ease(2,-.4,d)*.527)
    sand.lerp(blend('#415d32','#8c9944',n+.42),meadow).lerp(blend('#705740','#a27b58',.5+n*.386),stone)
    return [sand,meadow,ease(13.38,18,z)*.786,Math.max(stone,ease(.33,-1,y))]
  },'clear')
  zone.nav.within=(x,z)=>x>-54.82&&x<55.693&&z<Math.min(34.17,30.061+.841*cos(x*.423))&&z>-32.3
  cliffSpring(zone)
  channel(zone)
  sand(zone)
  headland(zone)
  landing(zone)
}
