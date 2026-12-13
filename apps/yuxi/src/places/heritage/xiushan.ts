import { blend, cos, ease, hills, mix, noise, pi, shade, sin } from '../../world/math'
import { sailFlock } from '../../world/outdoors'
import type { Zone } from '../../world/zone'
import type { Destination } from '../../world/types'
import { signs, stonework, xieshan } from './technique'
import { lower, summit, yongjin } from './yongjin'
import { breezeHall, jadeLodge, pathToSummit } from './xiushanLodges'

export const xiushanPark:Destination={
  id:'xiushan',name:'秀山',district:'通海县',area:'秀山古建筑群',theme:'山野',assets:['waterside'],
  coord:[102.759,24.104],bearing:2,elevation:1903,
  summary:'秀山上，山门、石阶和古树顺着山势交错。涌金寺的圆窗、清凉台的檐下，都能借一段屋脊，把目光引向山脚的通海城。',
  taste:['通海豆末糖','把炒香的黄豆磨成细末，裹进拉薄的麦芽糖里，反复折叠。咬开一块，糖片和豆粉层层分明。'],
  spots:[
    {title:'涌金寺',pos:[-2.277,-3.218],look:[.317,22.463,6.399],portraitPos:[-1.147,-3.369],portrait:[.127,22.189,6.455],note:'绕过写着“佛”字的红墙，清香木斜向山门。半圆形石阶一级级收窄，门里远远露出古柏阁的一扇圆窗。'},
    {title:'古柏阁',pos:[.014,27.612],look:[0,31.336,15.142],portraitPos:[.026,28.425],portrait:[0,30.328,16.834],note:'“秀山轻雨青山秀，香柏鼓风古柏香。”站到圆窗前，方才仰望的山门屋脊，已经落到视线下方。'},
    {title:'清凉台',pos:[-13.392,-29.148],look:[-11.816,4.425,-65.582],portraitPos:[-13.726,-29.062],portrait:[-14.267,5.378,-66.71],note:'蓬莱阁临湖这一面是敞廊。透过两根朱柱，近处是古城的灰瓦，远处是菜田、杞麓湖与湖对岸的山。'},
    {title:'玉皇阁',pos:[17.549,-18.414],look:[17.536,17.283,-11.375],portraitPos:[17.452,-20.129],portrait:[17.5,17.827,-11.378],note:'“玄真天上”白石坊下面有三路石阶。登上去迎面却是一堵高墙，往两旁一绕，才见通向山门的梯道。'}
  ]
}

/** 城区视线由灰瓦近景过渡到白墙、平顶民居和蔬菜田。 */
function tonghaiView(zone:Zone){
  const {rng:r,grove:v,b}=zone
  const windows=zone.sky.lambert('xiushanWindow')
  const compile=windows.onBeforeCompile
  windows.onBeforeCompile=(shader,renderer)=>{
    compile.call(windows,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('vec3 toneY=outgoingLight;',`
      vec3 toneY=outgoingLight;
      float home=fract(sin(dot(floor(cityPoint*vec3(1.43,1.27,.01)),vec3(10.17,45.79,41.16)))*43758.545);
      toneY+=vec3(1.,.53,.201)*smoothstep(.43,.87,home)*(.38*dusk+1.01*night);
    `)
  }
  zone.surface('xiushanWindow',windows)
  const alleys:[number,number][]=[]
  for(let j=0;j<11;j++){
    const q=ease(0,8,j),n=j<5?33:41
    for(let i=0;i<n;i++){
      const x=(i-n*.5)*4.716+1.836*sin(j*2.87)
      const z=-39.513-j*4.293+r.range(-.757,.647)
      if(Math.abs(x-5.73+.098*z)<1.42||(i*13+j*5)%9===4){
        if(j>0&&j<7)alleys.push([x,z])
        continue
      }
      const w=r.range(3.529,4.407),d=r.range(2.786,4.156)
      const old=j<2||r.unit()<.738-.65*q
      const y=zone.h(x,z)-.973,h=r.range(2.345,old?3.868:4.913)-.407*q
      const wall=r.pick(['#e2d8c9','#c8b7a5','#c4b9aa','#d0c2ab','#a8917e','#b9afa5'])
      const roof=r.pick(['#544f4c','#686362','#676563','#6d6e66','#71564b','#585a59'])
      const rot=r.range(-.066,.066)+(old&&i%6===2?pi*.5:0)
      b.at(x,y,z,rot,()=>{
        b.box(0,h*.5,0,w,h,d,wall,'plaster')
        if(old){
          const a=w*.55,c=d*.578
          const lift=d*.289
          for(const s of signs){
            b.quad([-a,h,s*c],[a,h,s*c],[a,h+lift,0],[-a,h+lift,0],roof,'tileRoof',[0,0,w/3.6,0,w/3.6,d/7.2,0,d/7.2])
            b.tri([s*a,h,-c],[s*a,h,c],[s*a,h+lift,0],wall,'plaster')
          }
          b.box(0,h+lift,0,w*1.14,.151,.138,'#646059','timber')
        }else{
          b.box(0,h,0,w+.104,.169,d+.112,shade(wall,1.136),'plaster')
          if(i%2===1)b.box(-w*.26,h+.221,d*.267,1.031,.408,.693,'#a7aca8')
          if(i%3===1&&j>1){
            b.box(w*.152,h+.201,d*.111,1.437,.141,.774,'#6c858e','steel')
            b.stick([w*.152-.738,h+.385,d*.111],[w*.152+.738,h+.385,d*.111],.129,.129,'#b1babd','steel',7)
          }
          if(i%5===2)b.cyl(.33,h,.1,.26,.512,'#bcc1bd','steel',7)
        }
        for(let k=0;k<4;k++)b.box((k-1.5)*w*.201,h-.633,d*.51,.343,.529,.085,'#47565a','xiushanWindow')
        if(j<4||!old){
          b.box(0,h-1.252,d*.5,w*.932,.071,.166,old?'#674436':'#9b9e9a')
          for(const k of signs){
            b.box(k*(w*.5+.014),h-.599,0,.064,.556,d*.664,'#696d69')
            if(j<7)b.box(k*(w*.5+.027),h-.6,.066,.08,.621,.094,wall)
          }
        }
      })
    }
  }
  for(const [x,z,h] of [[1.66,-71.27,8.095],[-36.632,-64.37,6.123],[31.749,-74.13,6.621]]){
    const y=zone.h(x,z)
    b.box(x,y+h*.5,z,3.011,h,2.924,'#c59a7d','plaster')
    for(let k=.681;k<h;k+=.623){
      b.box(x,y+k,z+1.481,2.838,.281,.066,'#475151','xiushanWindow')
      for(let i=-2;i<=2;i++)b.box(x+i*.579,y+k,z+1.551,.091,.378,.182,'#c6977b')
    }
    b.box(x,y+h,z,3.163,.167,3.058,'#bfa597')
    b.box(x+.181,y+h+.23,z,1.463,.533,.921,'#9f8e79')
  }
  // 视野前沿保留几栋秀山脚下的翘脊屋面。
  for(const [x,z,h] of [[-24.426,-35.344,8.833],[-15.438,-36.681,7.262],[-8.77,-36.312,7.577],[3.648,-36.99,6.344]]){
    b.box(x,h-3.917,z,7.873,7.834,4.133,'#a64533','plaster')
    b.at(x,h,z,0,()=>xieshan(b,8.812,5.472,.04,1.379,{plain:true,flare:.469,tile:x<-22?'#b67846':'#67675f'}))
  }
  for(let j=0;j<4;j++)for(let k=-12;k<=12;k++){
    const x=k*8.173,z=-86.83-j*4.128
    b.box(x,zone.h(x,z)+.032,z,r.range(7.521,8.111),.279,r.range(3.64,4.112),r.pick(['#8dad4e','#96a34d','#aebb69','#58814d','#bd9b61']),'meadow',r.range(-.047,.049))
  }
  // 老城的树以小院和巷口为限，树冠不与平顶屋面交切。
  for(const [x,z] of alleys){
    const h=r.range(4.371,6.784)
    b.cyl(x,zone.h(x,z)-.343,z,.084,h*.759,'#674931','bark',7)
    v.shrub(x,z,r.range(1.928,2.737),'#45723b',undefined,zone.h(x,z)+h*.603)
  }
  // 对岸县城与山脚之间是一条密集的低层聚落带，地形的远端继续上抬，接回远山。
  for(const center of [-154,-98,-66,-24,19,63,120,148]){
    const n=Math.floor(r.range(5,13)),z0=r.range(-190.21,-184.43)
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const x=center+(i-n*.5)*2.18+r.range(-.24,.24)
      const z=z0-j*2.146+r.range(-.55,.55),y=zone.h(x,z)
      if(y<.52||y>10.76)continue
      const h=r.range(.891,2.303),w=r.range(1.461,2.211),d=r.range(1.283,1.89)
      b.box(x,y+h*.5-1.156,z,w,h+2.322,d,r.pick(['#9c9789','#b8b8ab','#a89e91','#957b68']),'plaster')
      b.box(x,y+h+.052,z,w+.133,.187,d+.127,i%3?'#626461':'#8c674c')
      b.box(x,y+h-.278,z+d*.516,w*.664,.229,.034,'#676e67','xiushanWindow')
    }
  }
  for(let i=0;i<312;i++){
    const x=r.range(-165,158),z=r.range(-189.636,-181.572),y=zone.h(x,z)
    if(y<.52||y>8)continue
    v.shrub(x,z,r.range(1.716,3.437),'#325e3a',undefined,y-.376)
    if(i%3===0)v.tree(x,z,r.range(2.786,4.613),'broad',{far:true})
  }
  for(let i=0;i<179;i++){
    const x=r.range(-83.2,84.1),z=r.range(-84.72,-66.963),y=zone.h(x,z)
    const w=r.range(1.361,2.512),h=r.range(1.537,3.624)
    const color=r.pick(['#b2987f','#e1dcd3','#d5b194','#ded5c6','#a59c95'])
    b.box(x,y+h*.424,z,w,h,1.941,color,'plaster')
    b.box(x,y+h*.929,z,w+.119,.116,2.026,'#9f9486','plaster')
    b.box(x,y+h*.793,z+.98,w*.714,.212,.038,'#46535a','xiushanWindow')
  }
  for(const p of [[-13.4,-41.3],[6.2,-44.751],[-25.496,-45.21]])b.light(p[0],6.56,p[1],1.71)
  sailFlock(zone,[-12,-57],22,12.714,7)
}

function hillside(zone:Zone){
  const {b,grove:v,rng:r}=zone
  for(let j=0;j<397;j++){
    const a=r.range(-pi,pi),d=r.range(22.92,93.28)
    const x=d*sin(a),z=d*cos(a)+13.646
    if(z<-33||z<0&&Math.abs(x)<33||z>=0&&z<36&&x>-13&&x<28)continue
    v.tree(x,z,r.range(8.612,14.162),r.pick(['broad','pine','broad']),{far:true,hue:r.pick(['#345b39','#486937','#4d703a','#496433'])})
  }
  for(const side of signs){
    for(let k=0;k<9;k++){
      const x=side*(12.853+1.457*sin(k)),z=1.583+k*4.026
      if(side>0&&z<12)continue
      v.tree(x,z,r.range(9.724,13.184),k%3===0?'pine':'broad',{base:zone.h(x,z),hue:'#46663a'})
    }
    for(let i=0;i<9;i++){
      const x=side*r.range(4.187,7.826),z=r.range(-5.887,2.175)
      v.shrub(x,z,r.range(.66,1.56),'#496a2d',i%2?'#ea6c78':undefined,summit-.022)
    }
    b.box(side*8.337,summit+.527,.102,.387,1.203,13.193,'#998e77','flagstone')
    b.box(side*8.337,summit+1.118,.102,.532,.152,13.196,'#aa9982','xiuStone')
  }
  for(let i=0;i<11;i++){
    const x=-2.941+2.211*i,z=-25.626+1.582*sin(i*2.26)
    v.tree(x,z,r.range(4.737,9.482),i%4?'broad':'pine',{hue:'#557c3a',far:true})
  }
  for(let i=0;i<87;i++){
    const x=r.range(7.829,28.55),z=r.range(-33.953,-23.771)
    const h=zone.h(x,z)
    v.shrub(x,z,r.range(1.674,2.932),'#567a36',i%4===1?'#bc4255':undefined,h)
    if(i%10===0)v.tree(x,z,r.range(7.46,9.973),'broad',{far:true})
  }
  // 林缘在廊下视野的两个上角留下窄窄的框景。
  for(const s of signs){
    const x=-13.746+s*4.281
    const top=lower+3.952
    b.stick([x+s*.39,lower-3.187,-33.281],[x,top,-33.223],.216,.139,'#69563e','bark',11)
    b.stick([x,top-.724,-33.251],[x-s*1.971,top+.181,-33.037],.148,.065,'#6d5a3f','bark',10)
    for(let j=0;j<4;j++)v.shrub(x-s*j*.728,-33.22+j*.093,2.132,'#416537',undefined,top-1.136+.323*sin(j))
  }
  for(let i=0;i<34;i++){
    const x=r.range(-26,-20),z=r.range(-23.541,-3.09)
    v.shrub(x,z,r.range(1.534,2.34),'#597538',i%4===0?'#db5969':undefined)
  }
}

export function xiushan(zone:Zone){
  const {nav}=zone
  const h=(x:number,z:number)=>{
    const city=.938+ease(-85,-32,z)*1.872+.273*noise(x*.062,z*.056)
    const far=24.623+4.65*hills(x*.032,z*.052)+5.617*sin(x*.023+.142)
    const lake=city-ease(-99,-109,z)*9.761+ease(-168-7.13*sin(x*.053),-184,z)*10.42+ease(-184,-209,z)*far
    if(z<-35)return lake
    const ledge=lower-.74+ease(-18,-5,z)*5.391
    const path=x>-3.14&&x<3.614?Math.min(ledge,lower-.493+Math.max(0,z+17.341)*.51):ledge
    const back=ease(8,26,z)*(10.96+2.938*hills(x*.091,z*.061))
    const edge=ease(12.026,32.189,Math.abs(x))
    const rise=(Math.max(0,z-29)*.331+edge*3.793)*(1+.707*hills(x*.065,z*.061))
    const hill=path+back+rise
    const flat=Math.min(hill,z< -17.28?lower-.494:z< -6.88?path:z<8?summit-.441:z<11?gateBase:z<22.534?gateBase+(z-11)*.589:summit+8.188)
    let terrain=mix(flat,hill,Math.max(ease(32,41,z),ease(28,40,Math.abs(x))))
    if(x>9&&x<28&&z<2)terrain=Math.min(terrain,lower-.476+Math.max(0,z+15.731)*.312)
    return mix(lake,terrain,ease(-35,-28.63,z))
  }
  const gateBase=summit+.83
  zone.land(h,(x,z,y)=>{
    const f=noise(x*.169,z*.136)
    if(z< -178)return [blend('#577658','#356069',ease(1,21,y)+f*.21),.973,.03,.013]
    const town=ease(-32,-38,z)*ease(-180,-137,z)
    return [blend(blend('#4f7137','#8e814b',.48+f*.47),'#b3a477',town),.843*(1-town),.283+.651*town,y<0?.73:.13]
  },'lotus')
  nav.within=(x,z)=>{
    if(z>10.113)return z<31.719&&Math.abs(x)<(z<22.362?5.868:9.011)
    if(z>-6.835)return Math.abs(x)<8.02||x>11.462&&x<23.547&&z<-1.419
    if(z>-17.363)return Math.abs(x-.136)<1.78||x>11.44&&x<23.56&&z< -1.434
    if(z< -22.401)return x> -19.831&&x< -7.72&&z> -29.836
    return x> -20.496&&x<24.993
  }
  stonework(zone)
  yongjin(zone)
  breezeHall(zone)
  jadeLodge(zone)
  pathToSummit(zone)
  hillside(zone)
  tonghaiView(zone)
}
