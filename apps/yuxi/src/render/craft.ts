import { RepeatWrapping, type Texture } from 'three'
import { paintTexture } from './assets'
import { pi, Random } from '../world/math'

/** Physical texture spans, in metres. Pigment comes from object/vertex colours. */
export const spans:Record<string,number>={
  masonry:3.84,terracotta:3.84,flagstone:4.8,metalRoof:3.2,tileRoof:3.6,timber:3.6
}
const tileCache=new Map<string,Texture>()

function bed(c:CanvasRenderingContext2D,kind:string){
  const brick=kind==='masonry'
  const stone=kind==='flagstone'
  const rng=new Random(stone?9168:3121)
  const gray=(v:number)=>'rgb('+v+' '+v+' '+v+')'
  c.fillStyle=gray(stone?116:brick?147:102)
  c.fillRect(0,0,1536,1536)
  const block=(x:number,y:number,w:number,h:number,vertical=false)=>{
    const shade=rng.range(stone?212:brick?188:201,254)
    const r=stone?3.3:1.32
    c.save();c.translate(x,y)
    if(vertical){c.translate(h,0);c.rotate(pi*.5)}
    const pad=stone?1.71:1.15
    const a=rng.range(.83,1.27)
    c.fillStyle='rgb('+shade+' '+shade*(.992+.024*(a-1))+' '+shade*(.981+.126*(a-1))+')'
    c.beginPath();c.roundRect(pad,pad,w-pad*2,h-pad*2,r);c.fill()
    c.strokeStyle='rgba(63,42,20,.44)'
    c.lineWidth=stone?2.24:1.31
    c.beginPath();c.moveTo(w-1,1);c.lineTo(w-1,h-1.2);c.lineTo(1,h-1.2);c.stroke()
    c.lineWidth=stone?2.37:1.23
    c.strokeStyle='rgba(255,255,244,.56)'
    c.beginPath();c.moveTo(2,h-3);c.lineTo(2,2);c.lineTo(w-2,2);c.stroke()
    for(let j=0;j<(stone?221:26);j++){
      const xx=rng.unit()*w,yy=rng.unit()*h
      c.fillStyle=j%3?'rgba(67,57,50,.137)':'rgba(255,254,245,.18)'
      c.fillRect(xx,yy,rng.range(.6,stone?6:2.6),rng.range(.36,stone?3:1.67))
    }
    c.restore()
  }
  if(kind==='terracotta'){
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const x=i*96,y=j*96,up=(i+j)%2===1
      for(let q=0;q<4;q++)block(x+(up?q*24:0),y+(up?0:q*24),96,24,up)
    }
  }else{
    const rows=brick?54:12,w=brick?96:256,h=1536/rows
    for(let j=0;j<rows;j++){
      for(let i=0;i<1536/w;i++){
        const x=i*w-(j%2)*w/2
        block(x,j*h,w,h)
        if(x<0)block(x+1536,j*h,w,h)
      }
    }
  }
}
function roofSkin(c:CanvasRenderingContext2D,metal:boolean){
  const w=metal?48:96
  const h=metal?1536:96
  const rng=new Random(623422)
  for(let i=0;i<1536;i+=w)for(let j=0;j<1536;j+=h){
    const stops=metal?[[0,116],[.02,157],[.15,251],[.18,229],[.47,202],[.84,226],[.89,252],[1,132]]:[[0,99],[.06,177],[.17,234],[.28,251],[.4,218],[.51,132],[.59,107],[.82,172],[1,121]]
    const g=c.createLinearGradient(i,0,i+w,0),k=rng.range(.92,1)
    for(const [p,v] of stops)g.addColorStop(p,'rgb('+[1,1,1].map(n=>Math.round(v*n*k)).join(',')+')')
    c.fillStyle=g;c.fillRect(i,j,w,h)
    if(!metal){
      c.fillStyle='rgba(12,15,26,.42)';c.fillRect(i,j,w,5)
      c.fillStyle='rgba(246,242,218,.22)';c.fillRect(i,j+h-5,w,4)
    }
  }
}
function timber(c:CanvasRenderingContext2D){
  const r=new Random(22771)
  c.fillStyle='#eee4d8';c.fillRect(0,0,1536,1536)
  for(let j=0;j<1318;j++){
    const y=r.unit()*1536
    c.beginPath();c.moveTo(0,y)
    c.bezierCurveTo(513,y+r.range(-19,20),1024,y+r.range(-12,11),1536,y)
    c.strokeStyle=j%3===0?'rgba(247,242,226,.25)':'rgba(69,36,7,.114)'
    c.lineWidth=r.range(.37,3.61);c.stroke()
  }
}
export function finishTexture(key:string){
  if(!spans[key])return
  if(!tileCache.has(key)){
    const t=paintTexture(1536,1536,c=>{
      if(key==='timber')timber(c)
      else if(key==='tileRoof'||key==='metalRoof')roofSkin(c,key==='metalRoof')
      else bed(c,key)
    })
    t.wrapS=t.wrapT=RepeatWrapping
    t.anisotropy=8
    tileCache.set(key,t)
  }
  return tileCache.get(key)
}

export const glazedShader=`
  vec3 rayG=reflect(normalize(cityPoint-cameraPosition),inverseTransformDirection(normal,viewMatrix));
  vec2 stG=vec2(atan(rayG.x,-rayG.z)*.159155+.594,asin(clamp(rayG.y,0.,1.))*.63662);
  vec3 skyG=textureLod(mirrorSky,stG,1.1).rgb;
  vec2 wallG=vec2(atan(rayG.x,rayG.z)*11.7,rayG.y*17.);
  float sill=smoothstep(.19,.22,fract(wallG.y))*(1.-smoothstep(.79,.84,fract(wallG.x)));
  float interior=clamp(.55+.23*sin(floor(wallG.x)*14.271+floor(wallG.y)*37.731),0.,1.);
  vec3 blocks=mix(vec3(.083,.077,.064),vec3(.089,.193,.246)*interior,sill);
  blocks=mix(blocks,vec3(1.,.583,.261)*sill*step(.687,interior),.83*night+.41*dusk);
  skyG=mix(skyG,skyG*vec3(1.,.59,.32),dusk)*(1.-.88*night);
  vec3 viewReflection=mix(blocks,skyG,smoothstep(.13,.46,rayG.y));
  float reflectionG=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
`
