import { Group, RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { Builder } from '../../world/mesh'
import { cos, pi, Random, shade, sin, tau, type Paint, type Point, type XZ } from '../../world/math'
import { visitor } from '../../world/people'
import type { Zone } from '../../world/zone'
import { signs } from './technique'

export const clay='#c3804e'
export const tones=['#499d91','#42b1ad','#26777a','#8e592e','#c49542','#705253','#d0c79b','#7c8c5b','#235763','#81578c']

/** 局部釉泪、细小铁斑、冰裂纹与胎足分层处理。 */
export function glazeTexture(zone:Zone){
  const t=paintTexture(1024,1024,c=>{
    const r=new Random(6822)
    c.fillStyle='#e6e4dd';c.fillRect(0,0,1024,1024)
    for(let i=0;i<3400;i++){
      const x=r.range(0,1024),y=r.range(0,1024),w=r.range(1,18)
      c.save();c.translate(x,y);c.scale(1,r.range(1.14,3.81))
      const g=c.createRadialGradient(0,0,0,0,0,w)
      g.addColorStop(0,i%2?'#f9f5e764':'#7c827927')
      g.addColorStop(1,'#ffffff00')
      c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()
    }
    c.lineWidth=.84;c.strokeStyle='#543f362b'
    const rows:XZ[][]=Array.from({length:35},(_,j)=>Array.from({length:35},(_,i)=>[i*32-32+r.range(-9,9),j*32-32+r.range(-9,9)]))
    for(let i=1;i<35;i++)for(let j=1;j<35;j++){
      c.beginPath();c.moveTo(...rows[j-1][i]);c.lineTo(...rows[j][i]);c.lineTo(...rows[j][i-1]);c.stroke()
      if(r.unit()<.23){
        c.beginPath();c.moveTo(...rows[j-1][i-1]);c.lineTo(...rows[j][i]);c.stroke()
      }
    }
    for(let i=0;i<6132;i++){
      c.fillStyle=r.pick(['#8e490e6b','#38362584','#ffffee8c'])
      const x=r.unit()*1024,y=r.unit()*1024
      c.beginPath();c.arc(x,y,r.range(.12,1.611),0,tau);c.fill()
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping
  zone.textures.add(t)
  const glaze=zone.sky.lambert('glaze',t)
  glaze.customProgramCacheKey=()=> 'yuxi/HuaningCeramic'
  const compile=glaze.onBeforeCompile
  glaze.onBeforeCompile=(shader,renderer)=>{
    compile.call(glaze,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float p=vMapUv.x*6.2831853;
      float flow=.52+.09*cos(19.*p)+.08*sin(8.*p+cos(3.*p))+.04*cos(36.*p);
      float run=smoothstep(.0,.41,flow-vMapUv.y);
      float rim=smoothstep(.84,.919,vMapUv.y+.09*flow);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.45,.44,.59),run);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.17,1.21,1.21)+vec3(.062,.092,.086),.72*rim);
      diffuseColor.rgb*=.976+.031*sin(vMapUv.y*176.+.68*sin(5.*p));
    `)
  }
  zone.surface('huaningGlaze',glaze)
}

const forms:Record<string,XZ[]>={
  jar:[[.64,.061],[.75,.118],[.894,.229],[.976,.394],[1,.562],[.986,.693],[.9,.807],[.687,.884],[.613,.926],[.66,.949],[.661,.99],[.636,1],[.566,.991],[.55,.934],[.633,.83],[.763,.726],[.726,.49],[.021,.36]],
  pear:[[.483,.05],[.559,.112],[.787,.183],[.945,.318],[1,.454],[.91,.561],[.677,.648],[.402,.719],[.285,.806],[.261,.921],[.356,.967],[.392,.997],[.311,1],[.254,.972],[.21,.862],[.016,.769]],
  flask:[[.67,.06],[.789,.139],[.92,.302],[.992,.584],[.956,.703],[.846,.79],[.451,.889],[.363,.926],[.364,.981],[.481,.987],[.495,1],[.276,.992],[.209,.926],[.003,.831]],
  bowl:[[.369,.09],[.438,.151],[.641,.303],[.84,.581],[1,.989],[.973,1],[.946,.991],[.807,.633],[.672,.416],[.445,.249],[.251,.226],[0,.226]],
  cup:[[.661,.071],[.79,.148],[.899,.317],[.942,.549],[.961,.823],[1,.968],[.98,1],[.902,.988],[.874,.817],[.83,.347],[.598,.219],[.102,.186],[0,.19]],
  bottle:[[.526,.059],[.612,.118],[.874,.178],[1,.292],[.973,.442],[.685,.568],[.318,.707],[.224,.833],[.193,.971],[.259,.996],[.219,1],[.137,.982],[.112,.863],[.012,.711]]
}

type Form='jar'|'pear'|'flask'|'bowl'|'cup'|'bottle'
export function ware(b:Builder,x:number,y:number,z:number,r:number,h:number,color:Paint,form:Form='jar',raw=false,n=18,lid=false){
  const p=forms[form],glaze=raw?'plaster':'huaningGlaze'
  const [foot,base]=p[0]
  b.at(x,y,z,.287*sin(x+z),()=>{
    b.turn(0,0,0,[[0,0],[foot*r/h,0],[foot*1.1*r/h,base*.439],[foot*r/h,base+.008]],raw?color:'#a76639','plaster',n)
    b.turn(0,0,0,p.map(([px,py])=>[px*r/h,py]),color,glaze,n)
    if(lid){
      b.turn(0,0,0,[[.04,1],[.667,1],[.703,1.034],[.639,1.062],[.161,1.109],[.196,1.167],[.087,1.191],[0,1.196]].map(([px,py])=>[px*r/h,py]),color,glaze,n)
    }
  },h)
}

export function saggar(b:Builder,x:number,y:number,z:number,r:number,col:Paint){
  b.at(x,y,z,(x+z)*.211,()=>{
    b.turn(0,0,0,[[.889,0],[.99,.048],[1,.561],[.973,.598],[.849,.597],[.823,.087],[.889,0]],col,'plaster',13)
    for(let k=0;k<5;k++){
      const a=k*tau/5
      b.stick([.931*cos(a),.267,.931*sin(a)],[.991*cos(a),.267,.991*sin(a)],.11,.111,'#4a372a','plain',8)
    }
  },r)
}

export function wheel(zone:Zone,x:number,z:number,y:number){
  const {b}=zone
  const r=new Builder(),rotor=new Group()
  b.cyl(x,y,z,.31,.644,'#7d4f34','timber',17,.285)
  b.cyl(x,y+.632,z,.396,.079,'#6d4a32','timber',23)
  r.cyl(0,0,0,.324,.042,'#bfa78c','steel',29)
  for(let j=0;j<4;j++)r.turn(0,.042,0,[[.222+j*.019,0],[.227+j*.019,.005]],'#c49c76','plaster',29)
  ware(r,0,.043,0,.143,.313,clay,'cup',true,29)
  r.finish(rotor,zone.sky.get)
  rotor.position.set(x,y+.711,z);zone.group.add(rotor)
  zone.animate.push(t=>{rotor.rotation.y=3.417*t})
  zone.nav.disk(x,z,.657)
  const artistX=x-.803
  visitor(zone,236,[artistX,y,z],pi*.5,'potter',true,{coat:'#496976',pants:'#544337',feminine:false,cap:false,style:1})
  b.box(artistX,y+.419,z,.428,.073,.438,'#73442d','timber')
  for(const s of signs)for(const k of signs)b.box(artistX+s*.167,y+.205,z+k*.165,.049,.414,.051,'#704732','timber')
  b.box(x-.309,y+.236,z+.711,.557,.463,.614,'#825439','timber')
  b.cyl(x-.309,y+.476,z+.742,.166,.186,'#ab6731','plaster',14,.184)
  b.cyl(x-.309,y+.664,z+.742,.158,.006,'#594a36','plain',14)
  for(let i=0;i<4;i++)b.stick([x-.31,y+.54,z+.743],[x-.433+i*.08,y+.826+.058*sin(i*2.71),z+.72+.09*cos(i)],.014,.008,'#c5a275','timber',6)
}

export function workbench(zone:Zone,x:number,y:number,z:number,kind:'glaze'|'raw'){
  const {b,nav,rng:r}=zone
  const raw=kind==='raw'
  b.at(x,y,z,0,()=>{
    for(const s of signs)for(const k of signs)b.box(s*.414,.414,k*1.632,.111,.836,.124,'#5c392a','timber')
    for(let i=-1;i<=1;i++)b.box(i*.331,.863,0,.324,.102,3.788,shade('#945933',1+.049*i),'timber')
    b.box(0,.284,0,.949,.071,3.402,'#78482f','timber')
    for(let i=0;i<7;i++){
      const p=(i-3)*.497
      const glaze=raw?'#b67a52':r.pick(tones)
      const form=r.pick<Form>(['jar','flask','bottle','pear','jar','flask'])
      ware(b,-.22,.921,p,.189,r.range(.316,.651),glaze,form,raw,31,form==='jar'&&i%2===0)
      ware(b,.162,.92,p,.162,.151,raw?'#c0845a':r.pick(tones),'bowl',raw,27)
      if(i%2===0){
        ware(b,.171,.966,p,.162,.151,raw?'#c3845c':'#53968c','bowl',raw,21)
        for(const s of signs)ware(b,-.038,.322,p+.109*s,.102,.146,raw?'#be8353':r.pick(tones),'cup',raw,14)
      }
      if(i%3===1)ware(b,.353,.917,p-.216,.091,.106,glaze,'cup',raw,17)
    }
  })
  nav.wall(x,z,1.033,3.796)
}

export function tray(b:Builder,x:number,y:number,z:number){
  b.turn(x,y,z,[[0,.01],[.236,0],[.299,.082],[.287,.086],[.246,.031],[0,.029]],'#cb9762','straw',19)
  for(let k=0;k<9;k++){
    const a=tau*k/9
    b.oval(x+.164*cos(a),y+.061,z+.165*sin(a),.052,.043,.052,'#b06d43','plaster',7,4,.152)
  }
}

export function stackedLogs(zone:Zone,x:number,y:number,z:number,n=8){
  const {rng:r,b}=zone
  for(let j=0;j<5;j++)for(let i=0;i<n-j;i++){
    const a=x+(i-(n-j-1)*.5)*.107,h=y+.063+j*.093
    const p:Point=[a+r.range(-.041,.041),h,z+r.range(.271,.451)]
    b.stick([a,h,z-.322],p,.052,.051,r.pick(['#755337','#825d3e','#4a352b']),'bark',8)
    b.stick(p,[p[0],p[1],p[2]+.008],.043,.043,'#cca46f','timber',8)
  }
}
