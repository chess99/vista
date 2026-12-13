import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { stoneSteps } from './kit'

const radius=14.081
const hubY=17.872
const hubZ=10
const count=20
const increment=tau/count
const speed=tau/75
const rose='#df4a73'
const cream='#f7ebd7'
const rail='#b3b4af'

function gondola(zone:Zone,color:string){
  const b=new Builder()
  const rubber='#39424a',rim='#f6e8d4',inner=shade(color,.713)
  // The roof and lower shell are revolved around the passenger, below the bearing.
  b.turn(0,0,0,[[0,-2.517],[.51,-2.482],[.784,-2.385],[.926,-2.214],[1.026,-1.915],
    [1.052,-1.794],[.989,-1.76],[.876,-1.949],[.777,-2.247],[0,-2.236]],color,'plain',20)
  b.turn(0,0,0,[[0,-.406],[.792,-.471],[.996,-.579],[1.073,-.542],[1.041,-.425],
    [.906,-.329],[.631,-.244],[.387,-.211],[0,-.206]],color,'plain',20)
  b.cyl(0,-.541,0,1.047,.054,rim,'plain',20)
  b.cyl(0,-.554,0,1.054,.042,'#ffd69b','edgeLight',20)
  b.cyl(0,-1.832,0,1.047,.09,rim,'plain',20)
  b.cyl(0,-2.444,0,.689,.051,rubber,'plain',16)
  b.cyl(0,-2.286,0,.793,.074,'#4e5854','plain',20)
  b.cyl(0,-.263,0,.313,.102,rubber,'plain',16)
  for(const s of [-1,1]){
    b.stick([s*.521,-.247,0],[s*.118,-.006,0],.049,.041,rubber,'plain',8)
    b.box(s*.562,-1.846,0,.347,.139,1.042,inner)
    b.box(s*.756,-1.677,0,.073,.334,1.02,inner)
    for(const d of [-1,1])b.box(s*.541,-2.062,.297*d,.046,.373,.046,'#455561')
  }
  const edges=[-35,35,78,109,145,215,251,282,325].map(a=>a*pi/180)
  const pos=(a:number,d:number,h:number):Point=>[d*sin(a),h,d*cos(a)]
  for(let j=0;j<edges.length-1;j++){
    const a=edges[j],u=edges[j+1]
    const top=pos(a,.934,-.545),low=pos(a,.985,-1.771)
    const top2=pos(u,.934,-.545),low2=pos(u,.985,-1.771)
    b.quad(top,top2,low2,low,'#aac1c8','glazing')
    b.stick(low,top,.047,.042,rim,'plain',7)
    b.beam(top,top2,.057,.077,rubber)
    b.beam(low,low2,.067,.067,rubber)
    b.beam(pos(a,.973,-1.628),pos(u,.973,-1.628),.028,.041,rail)
    if(j===2||j===6){
      b.stick(pos(a,1.011,-1.472),pos(a,1.011,-1.282),.038,.033,rubber,'plain',7)
      b.beam(pos(a,.956,-.87),pos(u,.956,-.87),.021,.046,rim)
    }
  }
  const group=new Group()
  b.finish(group,zone.sky.get)
  return group
}

function motor(zone:Zone){
  const {b,nav}=zone
  const base=1.188
  b.box(0,.81,hubZ,11.91,.756,7.52,'#9e8f81','flagstone')
  b.box(0,base-.065,hubZ+.01,12.12,.13,7.645,'#decab0','flagstone')
  nav.wall(0,hubZ,11.9,4.46)
  nav.platform(0,hubZ,base,12.12,7.61)
  stoneSteps(zone,[0,hubZ+5.31],[0,hubZ+3.78],5.52,.663,base,4,false)
  nav.wall(0,hubZ,30.74,2.714)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const leg:Point=[s*4.81,base+.087,hubZ+d*3.338]
      const head:Point=[0,hubY,hubZ+d*1.94]
      b.beam(leg,head,.552,.531,rose,'steel')
      b.beam([s*4.74,base+.312,hubZ+d*3.628],[s*.07,hubY-.114,hubZ+d*2.229],.17,.103,'#fa91ae')
      b.beam([s*4.68,base+.342,hubZ+d*3.695],[s*.131,hubY-.21,hubZ+d*2.274],.054,.051,'#ff6698','edgeLight')
      b.box(leg[0],base+.314,leg[2],1.173,.641,.986,'#877d79','flagstone')
      b.box(leg[0],base+.721,leg[2],1.077,.161,.854,'#c44869','steel')
      nav.wall(leg[0],leg[2],1.251,1.09)
      for(const i of [-1,1])for(const j of [-1,1]){
        b.cyl(leg[0]+i*.412,base+.803,leg[2]+j*.308,.049,.069,'#666968','steel',6)
      }
      b.light(leg[0],base+.571,leg[2]+d*.7,.936)
    }
    const z=hubZ+s*2.737
    b.beam([-2.448,9.562,z],[2.448,9.562,z],.347,.318,'#ce4368','steel')
    b.beam([0,9.516,z],[0,hubY,hubZ+s*1.921],.413,.241,'#fc91a6')
    b.stick([0,hubY,hubZ+s*1.347],[0,hubY,hubZ+s*2.437],.914,.914,rose,'steel',28)
    b.stick([0,hubY,hubZ+s*2.433],[0,hubY,hubZ+s*2.533],.772,.587,cream,'plain',20)
    b.stick([0,hubY,hubZ+s*2.528],[0,hubY,hubZ+s*2.654],.569,.428,'#e34c72','edgeLight',24)
    for(let j=0;j<=8;j++){
      const x=s*(2.777+j*.403)
      b.cyl(x,base,hubZ+3.697,.026,1.02,'#798f95','steel',6)
    }
    for(const h of [.21,.97])b.beam([s*2.777,base+h,hubZ+3.697],[s*6.043,base+h,hubZ+3.697],.046,.062,'#76868d','steel')
    nav.rail([s*2.777,hubZ+3.697],[s*6.043,hubZ+3.697])
    for(let k=0;k<2;k++){
      const z=hubZ+(k?-1:1)*1.764
      for(let j=0;j<=11;j++)b.cyl(s*(6.013+j*.86),.661,z,.032,1.104,rail,'steel',7)
      for(const h of [.772,1.691])b.beam([s*6.03,h,z],[s*15.493,h,z],.053,.067,rail,'steel')
      nav.rail([s*6.013,z],[s*15.49,z])
    }
  }
}

export function ferrisWheel(zone:Zone){
  motor(zone)
  const frame=new Group(),rotor=new Builder()
  const p=(a:number,r:number,z:number):Point=>[r*cos(a),r*sin(a),z]
  for(let j=0;j<count;j++){
    const a=j*increment,side=1.242
    const node=(k:number,d:number,s:number)=>p(a+k*increment,d,s*side)
    rotor.stick(node(0,radius,-1.154),node(0,radius,1.154),.094,.094,'#67717a','plain',10)
    for(const s of [-1,1]){
      const cap=node(0,radius,s*1.182)
      rotor.oval(...cap,.118,.119,.107,j%3?'#f788a1':'#ffd9a3','edgeLight',7,4)
      rotor.stick(node(.5,.795,s),node(.5,radius,s),.052,.046,rose,'plain',7)
      for(const k of [-1,1]){
        rotor.stick(node(0,.835,s*.65),node(.56*k,radius-.722,s),.017,.031,'#e6ded3','plain',5,false)
        rotor.stick(node(0,1.495,s),node(.5*k,radius,s),.017,.018,'#c4d1d6','plain',5,false)
      }
      for(let i=0;i<4;i++){
        const k=i/4,l=(i+1)/4
        rotor.stick(node(k,radius+.021,s),node(l,radius+.021,s),.055,.055,rose,'plain',6,false)
        rotor.stick(node(k,radius-.73,s),node(l,radius-.73,s),.041,.041,cream,'plain',6,false)
        rotor.stick(node(k,radius,s),node(l,radius-.73,s),.023,.023,'#d77984','plain',5,false)
        rotor.stick(node(k,radius-.73,s),node(l,radius,s),.02,.02,cream,'plain',5,false)
        rotor.stick(node(k,radius+.077,s*1.013),node(l,radius+.077,s*1.013),.025,.025,
          i<2?'#f56891':'#ffba87','edgeLight',5,false)
      }
      if(j%2===0)rotor.stick(node(.41,1.38,s*1.073),node(.49,radius-.748,s*1.048),.019,.028,'#ffc781','edgeLight',5,false)
    }
  }
  rotor.stick([0,0,-1.413],[0,0,1.413],.754,.754,'#9b5466','plain',24)
  rotor.finish(frame,zone.sky.get)
  frame.position.set(0,hubY,hubZ);frame.name='摩天轮 · 轮缘与钢索'
  zone.group.add(frame)
  const colors=['#e65460','#f1a842','#50bc9f','#4691c5','#ed7795']
  const shells=colors.map(color=>gondola(zone,color))
  const cabins=Array.from({length:count},(_,i)=>{
    const pod=shells[i%colors.length].clone()
    frame.add(pod);pod.position.set(...p(i*increment,radius,0));pod.name='吊舱 '+(i+1)
    return pod
  })
  const start=zone.sky.shared.clock.value
  const phase=(t:number)=>(t-start)*speed-pi/2
  const roll=(a:number,t:number)=>.012*sin(2*a+.894*t)
  const update=(t:number)=>{
    frame.rotation.z=phase(t)
    cabins.forEach((pod,j)=>{pod.rotation.z=roll(phase(t)+j*increment,t)-frame.rotation.z})
  }
  update(start)
  zone.animate.push(update)
  // The camera is inside the selected cabin at seated eye height.
  zone.ride={
    label:'乘摩天轮',spot:2,
    position:t=>{
      const a=phase(t)+(zone.ride?.seat??0)*increment,w=roll(a,t)
      return [radius*cos(a)+1.183*sin(w),hubY+radius*sin(a)-1.183*cos(w),hubZ+.209]
    },
    board:()=>{zone.ride!.seat=Math.round((-pi/2-frame.rotation.z)/increment)},
    yaw:pi,pitch:-.228
  }
}
