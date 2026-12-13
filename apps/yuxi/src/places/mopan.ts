import { RepeatWrapping } from 'three'
import { paintTexture } from '../render/assets'
import { Random, shade, sin, type Point, type XZ } from '../world/math'
import { pedestrian, visitor } from '../world/people'
import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { entry } from './mopan/stage'
import { nursery, petals } from './mopan/branches'
import { avenue, bank, inbound, lake, lakePos, outbound, terrain } from './mopan/lake'

const aim=(n:number,e:number,y:number):Point=>{
  const [x,z]=lakePos(n,e)
  return [x,y,z]
}

export const mopanTrip:Destination={
  id:'mopan',name:'磨盘山',district:'新平县',area:'樱花大道与森林湖',theme:'山野',
  coord:[101.94151,23.96141],bearing:250,elevation:2100,mist:1.074,
  summary:'磨盘山国家森林公园在新平县城以南。三月上中旬，深粉色的樱花开满枝头，树下铺着金黄的油菜花。穿过花田，再拐进一段林间小路，就能看见森林湖。',
  taste:['新平腌菜','新平人把青菜晾到发蔫，切碎后拌上盐和辣椒入坛。发酸以后，拿来炒肉或煮一锅酸菜鱼。'],
  spots:[
    {title:'红砖山门',pos:[-3.14,67.9],look:[-3,6.386,48],portraitPos:[-3.76,72.42],portrait:[-3.29,2.129,48],note:'磨盘山的名字竖写在中间的高墙上。两边的坡墙顺着屋脊向外落，进山的路从三座红墙之间穿过。'},
    {title:'樱花大道',pos:[-7.16,29.2],look:[-6.98,4.413,5.087],portrait:[-7.072,5.42,8.3],note:'这条山路上，樱花开得早，叶子还没长齐就已花满枝头。沿着两列花树往前看，路的尽头露出一道林坡。'},
    {title:'花田交叉口',pos:[-11.316,.543],look:[-19.316,6.643,-1.814],portraitPos:[-10.466,1.236],portrait:[-18.317,5.736,-2.79],note:'十字路口往坡上看，樱树一行行铺开。油菜花从树下长到路沟边，落下的粉色花瓣留在石子缝里。'},
    {title:'森林湖湾',pos:bank(-16.1,1.936),look:aim(8,-3,1.011),portrait:aim(7,-5,1.481),note:'山里有几座湖。森林湖顺着山谷弯了一道，南边这段水湾窄些，水面尽头是北面的短坝和木屋。'},
    {title:'树下倒影',pos:lakePos(4.391,15.939),look:aim(7.76,-12.03,1.3),portraitPos:lakePos(3.891,15.546),portrait:aim(7.511,-9.859,1.67),note:'靠近岸边的枝条从头顶斜斜伸向湖面。隔着水看对岸，深色的树冠和刚冒出来的嫩叶一层叠着一层。'},
    {title:'林间小坝',pos:lakePos(39.39,3.75),look:aim(-6,-3.307,.86),portrait:aim(-8,-4.864,1.94),note:'从坝上往南看，林子一直长到水边。风一停，水面的亮纹慢慢散去，两岸的树冠就在湖里连成一片。'}
  ]
}

function roadSkin(zone:Zone){
  const tex=paintTexture(1024,1024,c=>{
    const r=new Random(6591)
    c.fillStyle='#c4b5a1';c.fillRect(0,0,1024,1024)
    for(let j=0;j<39;j++){
      const h=1024/39
      let x=-r.range(17,44)
      while(x<1024){
        const w=r.range(17,52),y=(j+.5)*h+r.range(-5,5)
        c.save();c.translate(x+w*.5,y);c.rotate(r.range(-.184,.233))
        const light=r.range(174,249)
        c.fillStyle='rgb('+light+' '+light*.96+' '+light*.921+')'
        c.strokeStyle='rgba(79,50,26,.37)';c.lineWidth=r.range(.944,1.757)
        c.beginPath()
        c.roundRect(-w*.5,-h*.5,w*.99,h*.95,[r.range(4,9),r.range(4,8),r.range(3,10),r.range(4,9)])
        c.fill();c.stroke();c.restore()
        x+=w
      }
    }
    c.fillStyle='rgba(230,214,194,.349)';c.fillRect(0,0,1024,1024)
    for(let i=0;i<62101;i++){
      c.fillStyle=r.unit()<.561?'rgba(63,51,36,.233)':'rgba(253,249,228,.31)'
      c.fillRect(r.range(0,1024),r.range(0,1024),r.range(.8,3.93),r.range(.77,3.58))
    }
  })
  tex.wrapS=tex.wrapT=RepeatWrapping
  zone.textures.add(tex)
  return zone.surface('山路弹石',zone.sky.lambert('山路弹石',tex))
}

function orchard(zone:Zone){
  const {b,nav,grove}=zone,r=new Random(2535)
  const {cherries,yellow}=nursery(zone),stone=roadSkin(zone)
  const road=(x:number,z:number):Point=>[x,zone.h(x,z)+.061,z]
  const slab=(v:Point[])=>{
    const [a,p,q,d]=v
    b.quad(a,p,q,d,shade('#edcfac',r.range(.961,1.02)),stone,v.flatMap(([x,,z])=>[x*.223,z*.223]))
    nav.slab(a,p,q,d)
  }
  for(let z=-21;z<37;z++){
    for(const x of [-9.412,-7])slab([road(x,z),road(x,z+1),road(x+2.412,z+1),road(x+2.412,z)])
    if(z<4&&z>=-1)continue
    for(const s of [-1,1]){
      const x=-7+s*2.563
      b.beam([x,avenue(z)+.055,z],[x,avenue(z+1)+.055,z+1],.189,.171,'#bfa589','rock')
      const p=-7+s*2.787
      b.beam([p,avenue(z)+.063,z],[p,avenue(z+1)+.063,z+1],.218,.159,'#c6b294','rock')
    }
  }
  for(const s of [-1,1]){
    const start=-7+s*2.412
    for(let i=0;i<(s===-1?43:14);i++){
      const x=start+s*i
      for(const z of [-.415,1.5])slab([road(x,z),road(x+s,z),road(x+s,z+1.915),road(x,z+1.915)])
    }
    const columns=s===1?3:10
    for(let row=0;row<columns;row++){
      const near=row===0
      for(let j=-7;j<=10;j++){
        const x=-7+s*(3.317+4.416*row+r.range(-.154,.154))
        const z=1.478+j*3.229+r.range(-.247,.247)
        if(j===0||z<-20.5||z>33.97||s===1&&x>4&&z>3.6)continue
        cherries(x,z,r.range(5.595,7.17),251331+row*731+j*1187+19*s,near||Math.abs(j)===1&&row<6)
      }
    }
    for(let i=0;i<(zone.low?475:741);i++){
      const d=r.unit()**1.67
      const x=-7+s*(2.988+d*(s===-1?7.29:6.312)),z=r.range(-20.567,34.215)
      if(Math.abs(z-1.5)<2.147)continue
      yellow(x,z,r.range(.88,1.424)+.09*sin(x+z*.48),r,d<.235)
      if(d<.26)grove.tuft(x,z,r.range(.33,.643),'#84a140')
    }
    for(let i=0;i<(zone.low?134:239);i++){
      const x=-7+r.range(-43,2),z=1.5+s*r.range(2.12,4.876)
      if(Math.abs(x+7)<3.074)continue
      yellow(x,z,r.range(.82,1.26),r,true)
    }
    for(let i=0;i<(zone.low?456:884);i++){
      const x=-7+s*(1-r.unit()**2)*2.373,z=r.range(-19,36)
      const y=zone.nav.height(x,z)+.008,a=r.range(.013,.03)
      b.quad([x-a,y,z],[x,y+.005,z+a*.77],[x+a,y,z],[x,y+.004,z-a*.74],r.pick(['#e6738e','#efb1be','#d16983','#bf9576']))
    }
  }
  const drift=new Random(1887)
  for(let i=0;i<(zone.low?829:1454);i++){
    const x=drift.range(-49,-14.737),z=drift.range(-19.938,33.382)
    if(Math.abs(z-1.5)<2.876)continue
    const h=drift.range(.793,1.28)
    yellow(x,z,h,drift,false)
    if(i%2===0)grove.tuft(x,z,h*.583,drift.pick(['#899b38','#97ae31','#689449']))
  }
  petals(zone)
}

function guests(zone:Zone){
  const at=(x:number,z:number):Point=>[x,zone.nav.height(x,z),z]
  visitor(zone,73,at(-8.736,17.631),-1.766,'photos',true,{coat:'#b9394b',pants:'#282729',cap:false})
  visitor(zone,129,at(-4.987,-4.246),1.947,'chat')
  visitor(zone,251,at(-5.387,-5.002),.36,'chat',true,{coat:'#69718d',pants:'#3a363b'})
  visitor(zone,21,at(-19.565,2.972),-2.553,'photos')
  visitor(zone,58,at(5.854,55.96),-.886,'photos')
  pedestrian(zone,51,[[-5.574,28.18],[-5.824,19.608],[-5.77,7.24]],.249,1.032)
  pedestrian(zone,392,[[-8.468,-4.43],[-8.465,-16.372]],.639,1.116)
  pedestrian(zone,203,[[1.215,66.22],[1.638,48.067],[2.722,36.984]],.371,1.164)
  const from:XZ[]=[[-6.933,51.379],[-6.944,43.121]]
  zone.via.set(1,from)
  zone.via.set(2,[[-7.06,5.1],[-7.87,2.071]])
  zone.via.set(3,[[-7.059,1.271],...inbound,bank(-12.872,3.912)])
  zone.via.set(4,[-12,-6,-1.16].map(n=>bank(n,3.916)))
  zone.via.set(5,[6,12,22,32,36].map(n=>bank(n,3.916)).concat([lakePos(39.437,14.562)]))
  zone.via.set(0,[lakePos(39.482,14.3),bank(35,3.916),...outbound,[6.6,12.84],[6.134,33.65],[1.617,42.632],[1.583,52.14]])
  zone.framing.set(3,(x,z)=>z<-37.5&&x<-6?aim(-24,-6.42,1.77):undefined)
  zone.framing.set(4,()=>aim(1,-11.24,1.317))
  zone.framing.set(5,(x,z)=>z<-29&&x<26?aim(19,-4.73,1.577):undefined)
}

export function mopan(zone:Zone){
  terrain(zone)
  entry(zone)
  orchard(zone)
  lake(zone)
  guests(zone)
}
