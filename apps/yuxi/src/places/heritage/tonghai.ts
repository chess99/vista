import { ease, hills, mix, pi, shade, type XZ, type Point } from '../../world/math'
import { lantern } from '../../world/architecture'
import { copperPot } from '../../world/market'
import { pedestrian, visitor } from '../../world/people'
import type { Destination } from '../../world/types'
import type { Zone } from '../../world/zone'
import { academy, sideGates } from './academy'
import { laneEnds, patio } from './wenxing'
import { balustrade, cypress, deck, gridDoor, pillar, plaque, signs, stone, stonework, xieshan } from './technique'

export const oldTown:Destination={
  id:'tonghai',name:'通海古城',district:'通海县',area:'文庙与文星街',theme:'古镇',
  coord:[102.757,24.1115],bearing:179,elevation:1814,
  summary:'城南的通海文庙坐南朝北，顺着秀山的坡势一进比一进高。站在文星街上，先看见一面红墙，墙头露出文明坊的金色屋脊。',
  taste:['通海铜炊锅','中间的烟囱向外传热，锅底铺进蔬菜和豆腐，上面码好酥肉、蛋卷与火腿，围着一圈慢慢煨。'],
  spots:[
    {title:'文明坊',pos:[-.46,15.73],look:[0,7.173,.621],portraitPos:[-.269,19.982],portrait:[0,6.392,.183],note:'沿石阶上去，中间一匾从右往左读作“文明”，两旁是“礼门”和“义路”。穿过牌坊回头看，边上两块匾又换成了“圣域”和“贤关”。'},
    {title:'大成门',pos:[-.988,-2.653],look:[.066,8.347,-18.21],portraitPos:[1.53,-2.327],portrait:[0,8.86,-17.643],note:'灰瓦下的两扇八角窗，隔着长长的朱墙遥相呼应。石阶中段有一条斜铺的御路，沿两边拾级而上，正门里藏着一院古柏。'},
    {title:'大成殿',pos:[1.131,-33.42],look:[-.264,10.063,-45.071],portraitPos:[-.37,-31.324],portrait:[0,10.393,-45.606],note:'柏枝上的红带垂到身边。抬眼是金黄的单檐屋顶，低头看，木柱下的白石柱础刻成了一圈莲瓣。'},
    {title:'泮池',pos:[17.076,22.804],look:[-5.621,2.657,40.714],portraitPos:[16.805,23.18],portrait:[-8.553,2.856,43.199],note:'沿池边走，白石栏杆在红墙前拢成半轮月。池的直边朝着广场，东西两侧各有一座灰瓦牌坊。'},
    {title:'文星街',pos:[-3.346,80.471],look:[-3.31,5.008,46.273],portrait:[-3.26,4.767,46.271],note:'从文星街朝山脚走，两边屋檐把视线引向照壁。抬头越过“礼乐名邦”四个字，正好看见文明坊和秀山的树。'}
  ]
}

const cx=-4.167,sz=24.673,rx=23.216,rz=18.049,outer=29.331,plinth=.56,wallZ=45.33
const pond=(x:number,z:number)=>Math.hypot((x-cx)/rx,(z-sz)/rz)

function panPond(zone:Zone){
  const {b,nav}=zone
  // 浅色条石沿弧线内收，水体只露出完整的半月。池内的反光与青绿水色分开处理。
  const point=(u:number):XZ=>[cx+rx*Math.cos(u*pi),sz+rz*Math.sin(u*pi)]
  const count=42

  const flat=(x:number,z:number):Point=>[x,plinth,z]
  const paving=(a:XZ,c:XZ,d:XZ,e:XZ)=>{
    b.quad(flat(...a),flat(...c),flat(...d),flat(...e),'#c4b59e','flagstone',[a,c,d,e].flatMap(([x,z])=>[x/4.8,z/4.8]))
  }
  const wall=(a:XZ,c:XZ,terminal=true)=>{
    const length=Math.hypot(c[0]-a[0],c[1]-a[1])
    b.box((a[0]+c[0])*.5,-.473,(a[1]+c[1])*.5,length+.073,2.062,.29,'#b7aa95','flagstone',Math.atan2(a[1]-c[1],c[0]-a[0]))
    balustrade(zone,a,c,plinth,1.674,stone,terminal)
  }
  for(let i=0;i<count;i++){
    const a=point(i/count),c=point((i+1)/count)
    wall(a,c,false)
    paving(a,c,[c[0],wallZ],[a[0],wallZ])
  }
  wall(point(1),point(0))
  for(const s of signs){
    const x=cx+s*(rx+outer)*.5
    const w=outer-rx
    paving([x-w/2,sz],[x+w/2,sz],[x+w/2,wallZ],[x-w/2,wallZ])
  }
  nav.wall(cx,wallZ,outer*2+.03,1.876)
  let painted=false
  zone.animate.push(()=>{
    if(painted||!zone.lake)return
    const {lightWater,deepWater,reflectance,opacity}=zone.lake.mesh.material.uniforms
    lightWater.value.set('#9d9b41');deepWater.value.set('#656634');reflectance.value=.177;opacity.value=.865
    painted=true
  })
}

function screenWall(zone:Zone){
  const {b}=zone
  b.at(cx,plinth,wallZ,0,()=>{
    b.box(0,.517,0,2*outer,1.035,1.907,'#ad8d69','flagstone')
    b.box(0,3.213,0,2*outer,4.528,1.821,'#b7392a','plaster')
    b.box(0,5.508,0,2*outer+.213,.219,2.036,'#8c472c','timber')
    for(let i=0;i<5;i++){
      b.at((i-2)*outer*.4,0,0,0,()=>xieshan(b,outer*.4,2.963,5.621,.571,{flat:true,plain:true,flare:0,tile:'#535857'}))
    }
    for(const s of signs){
      b.box(s*(outer-.111),3.207,0,.229,4.819,2.05,cypress,'timber')
      b.box(0,5.332,1.031*s,2*outer,.152,.188,'#baa178','timber')
      b.at(0,0,0,s<0?pi:0,()=>{
        const text=s<0?'牆宮仞萬':'邦名樂禮'
        for(const [index,ch] of [...text].entries()){
          const x=(index-1.5)*(s<0?10.746:1.986)
          b.box(x,3.214,.927,1.536,1.532,.152,'#edcc9c','plaster')
          b.box(x,3.214,1.022,1.392,1.399,.078,'#ab583f','plaster')
          plaque(zone,ch,x,3.214,1.086,1.251,1.251,'#e5cfb3','#332e29','#f1d3ac')
        }
        for(let i=-3;i<=3;i++){
          b.stick([i*6.39,4.86,.894],[i*6.39,4.86,.984],.267,.265,stone,'xiuStone',18)
          b.stick([i*6.39,4.86,.966],[i*6.39,4.86,.994],.188,.188,'#412f2c','plain',16)
        }
      })
    }
  })
}

function exterior(zone:Zone){
  const {b,rng:r,grove:v,nav}=zone
  deck(zone,cx,(sz+7.193)*.5,outer*2,sz-7.181,plinth,.321,'#c8b598')
  deck(zone,cx,65.509,2*outer+15,40.359,plinth,.382,'#baa58d')
  for(const s of signs){
    deck(zone,cx+s*(outer+3.154),30.224,6.338,30.612,plinth,.332,'#baac98')
    // 侧门与宫墙之间的通道接回街巷。
    const x=cx+s*outer
    b.box(x,2.617,35.132,.58,4.236,20.628,'#b93825','plaster')
    b.box(x,1.067,35.132,.644,1.028,20.628,'#968269','flagstone')
    b.at(x,0,35.132,pi*.5,()=>xieshan(b,20.789,1.562,4.799,.466,{flat:true,plain:true,flare:.135}))
    b.box(x,4.733,35.132,.839,.23,20.773,'#535455','tileRoof')
    nav.wall(x,35.132,.646,20.628)
    const w=x-s*13.111
    b.box((x-s*.023+s*13.111)*.5,2.913,7.093,Math.abs(w),5.213,.651,'#b5382c','plaster')
    b.box((x+s*13.111)*.5,5.588,7.093,Math.abs(w),.25,1.176,'#5c5d59','tileRoof')
    nav.wall((x+s*13.111)*.5,7.093,Math.abs(w),.683)
    b.at(x,plinth,9.744,-s*pi*.5,()=>{
      b.box(0,2.889,-2,4.601,5.777,4.521,'#a9261e','plaster')
      b.box(0,1.656,.358,3.752,2.984,.201,cypress,'timber')
      for(let i=0;i<6;i++)b.box(.55*(i-2.5),1.49,.474,.499,2.817,.105,'#932d1d','timber')
      xieshan(b,5.647,6.473,5.852,1.681,{plain:true,flat:true})
    })
    nav.wall(x,9.748,1.073,4.609)
    // 沿广场地面石带偏转到文明坊的中轴线上。
    b.box(s*2.313,.574,15.76,.128,.021,7.371,stone,'xiuStone')
    for(const point of [[14.738,10.647],[16.06,5.392],[19.909,4.528]]){
      v.tree(s*point[0],point[1],r.range(8.62,12.133),'broad',{base:point[1]>7?.56:2.52,hue:'#58773b'})
    }
    for(let j=0;j<6;j++){
      const z=54.224+j*6.323,w=6.249,x=cx+(7.438+(j===1?.199:j===3?.546:j===4?-.168:0))*s,dir=-s*pi*.5
      const top=(s===1&&j===0)||(s<0&&j===4)||j===3?3.691:6.551
      const facade=s===1&&j===1?'#86604b':r.pick(['#e0d6bf','#dccbad','#d4c7b2'])
      b.at(x,plinth,z,dir,()=>{
        b.box(0,top*.5,-.453,w,top,6.143,facade,'plaster')
        b.box(0,.371,2.73,w,.743,.328,'#787673','masonry')
        for(const post of [-2.963,-1.831,1.831,2.963])pillar(b,post,0,3.194,3.433,.108,cypress)
        b.box(0,3.271,3.193,w,.309,.222,cypress,'timber')
        b.box(0,1.465,2.707,5.577,2.777,.187,'#402825','timber')
        for(let k=0;k<7;k++){
          if(k===3)continue
          gridDoor(b,(k-3)*.792,0,2.888,.781,2.684,true,'#7a4830')
        }
        if(j!==0){
          b.box(0,.114,3.282,w,.218,.961,'#ae9f8c','flagstone')
          for(const s of signs){
            b.beam([s*2.941,2.521,3.211],[s*2.941,3.215,4.028],.114,.161,cypress,'timber')
            b.box(s*2.964,1.469,3.084,.302,2.947,.477,'#918e82','masonry')
          }
        }
        if(top>4){
          b.box(0,4.958,2.827,w-.281,2.218,.197,'#382a22','timber')
          for(const k of [-2,-1,0,1,2])b.box(k*1.127,5.103,3.121,.149,2.797,.118,cypress,'timber')
          for(let i=0;i<20;i++)b.box((i-9.5)*.278,4.827,2.98,.065,2.231,.106,'#b57f4f','timber')
          for(const dy of [3.849,4.531,5.659,5.907])b.box(0,dy,3.11,w,.086,.13,cypress,'timber')
          b.at(0,0,3.141,0,()=>xieshan(b,w,2.024,3.35,.506,{plain:true,flat:true,flare:.076}))
        }
        xieshan(b,w+.073,8.779,top+.094,1.752,{plain:true,flat:true,flare:.178})
        if((j+s)%2===0)lantern(b,-2.133,3.131,3.538,.267)
        if(j===2||j===3)plaque(zone,j===3?(s>0?'铜器':'茶行'):(s>0?'豆末糖':'酱菜'),0,2.728,3.337,1.711,.561,'#542920')
        if(j===3&&s===1){
          b.box(0,.746,3.566,3.688,.126,.877,'#9c6131','timber')
          for(const p of signs)b.box(p*1.524,.359,3.568,.218,.724,.741,cypress,'timber')
          for(let i=-1;i<=1;i++)copperPot(b,i*1.025,.821,3.57,.366)
        }
      })
      nav.wall(x,z,7.158,w)
      if(j!==3||s===-1)patio(zone,x-4.476*s,z-1.919,r.range(.86,1.254))
      if((j+s)%3===0)patio(zone,x-4.631*s,z-1.079,r.range(.637,.794))
      if(j===3&&s===1)nav.wall(x-3.596,z,.878,3.777)
    }
    for(let i=0;i<8;i++){
      const z=40.047-i*7.74
      const a=x+8.95*s
      b.box(a,3.091,z,6.213,5.23,7.531,'#c4b49e','plaster')
      b.at(a,0,z,pi*.5,()=>xieshan(b,7.798,7.357,5.914,1.31,{plain:true,flat:true,flare:.127}))
      if(i%3===1)v.tree(a+4*s,z,9.02,'broad',{far:true})
    }
  }
  for(let i=0;i<7;i++){
    const z=52.441+i*5.321
    const p:Point[]=[]
    for(let j=0;j<=9;j++){
      const k=j/9
      p.push([cx+9.7*(k-.5),5.844-.611*Math.sin(pi*k)+i*.18,z+k*2.331])
    }
    b.line(p,.016,'#4a403b','plain',5)
  }
  visitor(zone,728,[cx+2.207,plinth,73.946],1.674,'shopper')
  visitor(zone,528,[6.891,plinth,13.496],-2.662,'photos')
  pedestrian(zone,19,[[cx-1.973,55.417],[cx-1.311,62.046],[cx-1.444,78.247],[cx-1.016,81.736],[cx+.143,77.993],[cx+.318,65.132],[cx+.317,55.724]],.227,1.057)
  pedestrian(zone,329,[[-16.421,18.753],[-8.296,20.094],[-2.163,20.029],[4.439,18.17],[9.684,16.727],[9.581,19.567],[-5.816,21.455],[-14.189,20.896]],.616,1.029)
  laneEnds(zone,cx,outer)
  sideGates(zone)
  screenWall(zone)
  panPond(zone)
}

export function tonghai(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  const ground=(x:number,z:number)=>{
    if(z>sz-.993&&pond(x,z)<1.051)return -1.318
    const y=.287+ease(7.065,2.513,z)*2.156+ease(2.51,-1.429,z)*.862+ease(-14.81,-17.49,z)*1.89+ease(-37.06,-43.18,z)*1.592
    const hill=ease(-51.62,-111,z)*(50+hills(x*.029,z*.034)*13)
    return mix(y,.284,ease(14.339,28.16,Math.abs(x)))+hill+ease(54,101,Math.abs(x))*(6.57+3.41*hills(x*.05,z*.048))
  }
  zone.land(ground,undefined,'lotus')
  nav.within=(x,z)=>{
    if(z<7.193)return z>-44.417&&Math.abs(x)<(z<-37.021?11.957:z<-31?10.41:z<-15.552?11.306:z<4.726?10.324:13.467)
    if(z>45.208)return z<85.635&&Math.abs(x-cx)<(z<51?35.295:4.139)
    if(z<15.2)return Math.abs(x-cx)<outer-.113
    return Math.abs(x-cx)<35.376&&!(z>sz&&pond(x,z)<1)
  }
  stonework(zone)
  academy(zone)
  exterior(zone)
  for(let i=0;i<314;i++){
    const x=r.range(-71,71),z=r.range(-112,-35)
    if(Math.abs(x)<14.77&&z>-85.433||Math.abs(x)<21.03&&z>-56.7)continue
    v.tree(x,z,r.range(9.08,17.217),r.pick(['broad','pine','broad']),{hue:shade('#466d46',r.range(.56,1.342)),far:true})
  }
  for(const s of signs)for(let i=0;i<17;i++){
    const x=s*r.range(18.137,29.531),z=r.range(-38,2)
    v.tree(x,z,r.range(7.717,14.72),'broad',{far:true})
  }
  for(const s of signs)for(let i=0;i<12;i++){
    const x=cx+s*(12.41+i%4*6.879),z=55.87+Math.floor(i/4)*8
    const h=r.range(5.461,8.89)
    b.box(x,h*.5,z,6.711,h,7.771,r.pick(['#cdbda9','#ccc6b9','#d1c9b4']),'plaster')
    b.at(x,h,z,0,()=>xieshan(b,6.941,7.963,.088,1.727,{plain:true,flat:true,flare:.177}))
  }
}
