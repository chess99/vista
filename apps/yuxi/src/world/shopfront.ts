import { DoubleSide, MeshBasicMaterial } from 'three'
import { paintTexture } from '../render/assets'
import { cos, sin, pi, type Paint, type Point } from './math'
import type { Zone } from './zone'
import type { Builder } from './mesh'

type PrintStyle={
  ink?:string
  ground?:string
  border?:string
  face?:'modern'|'song'|'brush'
  sub?:string
  weight?:number
  inset?:number
  vertical?:boolean
  badge?:string
  transparent?:boolean
}
type Page={key:string;ctx:CanvasRenderingContext2D;x:number;y:number;rowHeight:number}
type Label={key:string;uv:number[]}
const pages=new WeakMap<Zone,{page:Page;packed:Map<string,Label>}>()
const size=2048
function createPage(zone:Zone,j:number){
  const map=paintTexture(size,size,()=>{})
  const ctx=(map.image as HTMLCanvasElement).getContext('2d')!
  zone.textures.add(map)
  const material=new MeshBasicMaterial({map,alphaTest:.34,side:DoubleSide})
  material.name='印刷标识 '+j
  const key=zone.surface('printing'+j,material)
  return {key,ctx,x:0,y:0,rowHeight:0}
}
function makeLabel(zone:Zone,text:string,aspect:number,options:PrintStyle):Label{
  if(!pages.has(zone))pages.set(zone,{page:createPage(zone,1),packed:new Map()})
  const data=pages.get(zone)!
  const name=JSON.stringify([text,aspect.toFixed(2),options])
  if(data.packed.has(name))return data.packed.get(name)!
  let page=data.page
  const w=options.vertical?115:Math.min(1008,Math.max(168,Math.round(aspect*129)))
  const h=options.vertical?Math.min(1012,Math.round(115/aspect)):Math.min(384,Math.round(w/aspect))
  if(page.x+w+8>size){page.x=0;page.y+=page.rowHeight;page.rowHeight=0}
  if(page.y+h+8>size)page=data.page=createPage(zone,1+data.packed.size)
  const {ctx:c}=page
  const x=page.x+4,y=page.y+4
  c.save();c.translate(x,y)
  const fg=options.ink??'#fff3c6',bg=options.ground??'#383029',pad=options.inset??.08
  if(!options.transparent){
    c.fillStyle=bg;c.fillRect(-2,-2,w+4,h+4)
  }
  if(options.border){
    c.strokeStyle=options.border;c.lineWidth=2.1;c.strokeRect(6,6,w-12,h-12)
  }
  c.fillStyle=fg
  c.textAlign='center';c.textBaseline='middle'
  const face=options.face==='brush'?'YuxiBrush,KaiTi,serif':options.face==='song'?'YuxiSong,SimSun,serif':'"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif'
  let start=0
  if(options.badge){
    start=Math.min(w*.33,h*1.47)
    c.font='600 '+start*.273+'px '+face
    c.fillText(options.badge,start*.513,h*.491,start*.874)
    c.fillRect(start,.127*h,2,.746*h)
  }
  const sub=options.sub
  if(options.vertical){
    const n=Math.min(w*(1-pad*2),h/(text.length+.74))
    c.font=(options.weight??600)+' '+n+'px '+face
    Array.from(text).forEach((ch,i)=>c.fillText(ch,w/2,h*.51+(i-(text.length-1)/2)*n))
  }else{
    const tw=w-start
    const fn=Math.min((sub?.58:1-pad*2)*h,tw/(text.length+.32))
    c.font=(options.weight??600)+' '+fn+'px '+face
    const spacing=Math.min(fn*.215,Math.max((tw-c.measureText(text).width-fn*.22)/Math.max(1,text.length-1),0))
    c.letterSpacing=spacing+'px'
    c.fillText(text,start+tw*.5+spacing*.5,sub?h*.39:h*.52,tw*.936)
    if(sub){
      c.font='500 '+Math.min(h*.17,tw/(sub.length*.7))+'px '+face
      c.letterSpacing=h*.021+'px'
      c.fillText(sub,start+tw*.5,h*.818,tw*.956)
    }
  }
  c.restore()
  page.x+=w+8;page.rowHeight=Math.max(page.rowHeight,h+8)
  const a=x/size,d=(x+w)/size,o=1-(y+h)/size,t=1-y/size
  const result={key:page.key,uv:[a,o,d,o,d,t,a,t]}
  data.packed.set(name,result)
  return result
}
/** A shop sign, transformed with the enclosing Builder.at, with the design printed onto the front face. */
export function sign(zone:Zone,text:string,x:number,y:number,z:number,w:number,h:number,options:PrintStyle={}){
  const {key,uv}=makeLabel(zone,text,w/h,options)
  if(!options.transparent)zone.b.box(x,y,z-.032,w+.015,h+.015,.062,'#483c31','steel')
  zone.b.quad([x-w*.5,y-h*.5,z+.004],[x+w*.5,y-h*.5,z+.004],[x+w*.5,y+h*.5,z+.004],[x-w*.5,y+h*.5,z+.004],'#ffffff',key,uv)
}

/** Inset arch with continuous brickwork extending into the reveals. */
export function arch(g:Builder,x:number,y:number,z:number,radius:number,rise:number,
                     band:number,depth:number,tint:Paint,key='masonry',segments=22){
  const p=(angle:number,r:number,d:number):Point=>[x+(radius+r)*cos(angle),y+(rise+r)*sin(angle),z+d]
  for(let i=0;i<segments;i++){
    const a=i*pi/segments,c=(i+1)*pi/segments
    g.quad(p(a,0,0),p(a,band,0),p(c,band,0),p(c,0,0),tint,key)
    g.quad(p(a,0,-depth),p(a,0,0),p(c,0,0),p(c,0,-depth),tint,key)
    g.quad(p(a,band,0),p(a,band,-depth),p(c,band,-depth),p(c,band,0),tint,key)
    g.quad(p(a,band,-depth),p(a,0,-depth),p(c,0,-depth),p(c,band,-depth),tint,key)
  }
}
