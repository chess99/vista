import type { Destination } from '../world/types'
import { clamp } from '../world/math'
import { url } from '../render/assets'
import { $, icon } from './icons'

// Bounds in WGS84; the relief carries no administrative boundaries.
const bounds=[101.298,103.193,23.209,24.938]
const coords=(d:Destination)=>[(d.coord[0]-bounds[0])/(bounds[1]-bounds[0]),(bounds[3]-d.coord[1])/(bounds[3]-bounds[2])]
const symbols={'湖泊':'Waves','山野':'Trees','古镇':'Landmark','人文':'Shell'} as const
const countyCenters:Record<string,[number,number]>={
  '红塔区':[102.52,24.35],'江川区':[102.75,24.337],'澄江市':[102.898,24.60],
  '新平县':[101.65,24.10],'元江县':[102.017,23.55],'峨山县':[102.334,24.218],
  '通海县':[102.73,24.13],'易门县':[102.145,24.67],'华宁县':[102.94,24.22]
}
type Marker={x:number;y:number;px:number;py:number;w:number;d:Destination;group:string;count:number}
export const matchedSpot=(d:Destination,q:string)=>q?d.spots.findIndex(s=>s.title.toLowerCase().includes(q)):-1
export function drawAtlas(holder:HTMLElement,items:Destination[],current:Destination,activeRoute:boolean,q=''){
  const labels=$('#labels',holder),W=holder.clientWidth,H=holder.clientHeight
  if(!W||!H)return
  holder.style.background='center / 100% 100% no-repeat url("'+url('geo/relief.webp')+'")'
  const narrow=W<585||W*H<365000
  const grouped=!activeRoute&&narrow&&items.length>8
  const groups=new Map<string,Destination[]>()
  if(grouped)for(const d of items){
    const district=d.district
    if(!groups.has(district))groups.set(district,[])
    groups.get(district)!.push(d)
  }
  const marks:Marker[]=[]
  const src=grouped?Array.from(groups.values()).map(v=>v[0]):items
  const w=W,h=H
  for(const d of src){
    const group=grouped?d.district:''
    const [u,v]=coords(group?{...d,coord:countyCenters[group]}:d)
    const n=group?groups.get(group)!.length:1
    const ww=group?91:42+14*d.name.length
    const px=u*w,py=v*h
    let best=Infinity,xx=0,yy=0
    for(let r=0;r<Math.hypot(w,h);r+=7){
      for(let i=0;i<28;i++){
        const x=clamp(px+Math.cos(i*Math.PI/14)*r,ww/2+7,w-ww*.5-7)
        const y=clamp(py+Math.sin(i*Math.PI/14)*r,65,h-56)
        if(marks.some(q=>Math.abs(q.x-x)<(ww+q.w)*.5+4&&Math.abs(q.y-y)<39))continue
        const cost=Math.hypot(x-px,y-py)
        if(cost<best){best=cost;xx=x;yy=y}
      }
      if(r>best+17)break
    }
    if(isFinite(best))marks.push({x:xx,y:yy,px,py,w:ww,d,group,count:n})
  }
  const lines=marks.map(({x,y,px,py})=>`<path d="M${px},${py} L${x},${y}" stroke="#194f47" stroke-width="1.25" fill="none" opacity=".75"/><circle cx="${px}" cy="${py}" r="3.6" fill="#165449" stroke="#fff8e8"/>`).join('')
  const connection=activeRoute?`<polyline points="${marks.map(m=>m.x+','+m.y).join(' ')}" stroke="#fff5c6" stroke-width="5" fill="none" stroke-linejoin="round"/><polyline points="${marks.map(m=>m.x+','+m.y).join(' ')}" stroke="#a85425" stroke-width="2.7" fill="none" stroke-linejoin="round" stroke-dasharray="7 5"/>`:''
  labels.innerHTML=`<svg class="leads" width="100%" height="100%" aria-hidden="true">${lines}${connection}</svg>`+
    marks.map(({x,y,d,group,count},i)=>{
      const isCurrent=group?group===current.district:current===d
      const iconHTML=activeRoute?'<i>'+(i+1)+'</i>':icon(symbols[d.theme],15)
      const action=group?'data-county="'+group+'"':`data-place="${d.id}" data-spot="${Math.max(0,matchedSpot(d,q))}"`
      return `<button class="mapLabel ${isCurrent?'here':''}" style="left:${x}px;top:${y}px" ${action}>${group?group+'<i>'+count+'</i>':iconHTML+d.name}</button>`
    }).join('')
}
