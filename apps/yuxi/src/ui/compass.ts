import type { Engine } from '../engine'
import type { Travel } from '../travel'
import { clamp, cos, pi, sin, tau } from '../world/math'

/** A local, north-up relief dial. Walkable bridges are sampled separately from the shore. */
export class Dial {
  private tile=document.createElement('canvas')
  private factor=1
  private theta=0
  private last=''
  constructor(private app:Engine,private travel:Travel,private canvas:HTMLCanvasElement){
    this.canvas.width=this.canvas.height=324
    this.tile.width=this.tile.height=292
    this.bake()
  }
  private point(x:number,z:number){
    const k=this.factor,a=this.theta
    return [162+(cos(a)*x-sin(a)*z)*k,162+(sin(a)*x+cos(a)*z)*k]
  }
  bake(){
    this.last=''
    const {dest,nav}=this.app.zone
    this.theta=dest.bearing*pi/180
    this.factor=117/Math.max(34,...dest.spots.map(p=>Math.hypot(...p.pos)))
    const n=this.tile.width,ctx=this.tile.getContext('2d')!
    const px=ctx.createImageData(n,n)
    const a=this.theta
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const dx=(i-n*.5)/this.factor,dz=(j-n*.5)/this.factor
      const x=cos(a)*dx+sin(a)*dz,z=-sin(a)*dx+cos(a)*dz
      const k=(i+j*n)*4,y=nav.ground(x,z),h=nav.height(x,z)
      const water=h<nav.min
      const b=clamp(1+(nav.ground(x+.8,z+.8)-y)*.38,.63,1.39)
      const l=water?clamp(1+y*.043,.64,1.2):1
      let c=water?[48*l,123*l,138*l]:[120*b,148*b,106*b]
      if(h>y+.02)c=[203,186,143]
      if(!water&&nav.blocks.get(x,z)?.some(fn=>fn(x,z)))c=[63,84,69]
      if(!water&&Math.abs(h%3)<.091)c=[95*b,134*b,102*b]
      if(!water&&y-h===0&&h<.25&&h>0)c=[206,202,156]
      for(let f=0;f<3;f++)px.data[k+f]=c[f]
      px.data[k+3]=255
    }
    ctx.putImageData(px,0,0)
    this.paint()
  }
  paint(){
    const {x,z,yaw}=this.app.pose
    const key=[x.toFixed(1),z.toFixed(1),yaw.toFixed(2),this.travel.current,!!this.travel.target].join('/')
    if(key===this.last)return
    this.last=key
    const ctx=this.canvas.getContext('2d')!,r=135
    ctx.clearRect(0,0,324,324);ctx.save()
    ctx.beginPath();ctx.arc(162,162,r,0,tau);ctx.clip()
    ctx.drawImage(this.tile,16,16)
    const shade=ctx.createRadialGradient(162,162,40,162,162,r)
    shade.addColorStop(0,'rgba(7,34,34,0.15)');shade.addColorStop(1,'rgba(7,31,33,.52)')
    ctx.fillStyle=shade;ctx.fillRect(0,0,324,324)
    const spots=this.app.zone.dest.spots
    ctx.strokeStyle='rgba(255,252,220,.65)';ctx.lineWidth=2.1;ctx.setLineDash([5,7])
    ctx.beginPath()
    for(const [i,s] of spots.entries()){
      const [u,v]=this.point(...s.pos)
      if(i===0)ctx.moveTo(u,v)
      else ctx.lineTo(u,v)
    }
    ctx.stroke();ctx.setLineDash([])
    for(const s of spots){
      const [u,v]=this.point(...s.pos)
      ctx.fillStyle='rgba(12,41,40,.63)'
      ctx.beginPath();ctx.arc(u,v,9,0,tau);ctx.fill()
      ctx.fillStyle='#fce5a3'
      ctx.beginPath();ctx.arc(u,v,6,0,tau);ctx.fill()
    }
    const [u,v]=this.point(x,z)
    const dc=Math.hypot(u-162,v-162)
    const radius=Math.min(1,(r-13)/dc)
    if(this.travel.target){
      ctx.strokeStyle='#fff';ctx.lineWidth=3
      ctx.beginPath();ctx.moveTo(u,v)
      for(const p of this.travel.path){const [a,b]=this.point(...p);ctx.lineTo(a,b)}
      ctx.stroke()
    }
    ctx.translate(162+(u-162)*radius,162+(v-162)*radius)
    ctx.rotate(yaw+this.theta)
    const fan=ctx.createLinearGradient(0,0,0,-79)
    fan.addColorStop(0,'rgba(255,244,192,.68)');fan.addColorStop(1,'rgba(255,248,203,0)')
    ctx.fillStyle=fan
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-63,-81);ctx.lineTo(63,-81);ctx.fill()
    ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(15,14);ctx.lineTo(0,8);ctx.lineTo(-15,14);ctx.closePath()
    ctx.lineWidth=4;ctx.strokeStyle='#234b50';ctx.stroke();ctx.fillStyle='#fff';ctx.fill()
    ctx.restore()
    ctx.strokeStyle='#fff9ddaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(162,162,r+3,0,tau);ctx.stroke()
    ctx.lineWidth=2.3
    for(let j=1;j<60;j++){
      const a=j*tau/60,len=j%5===0?12:5
      if(j===1||j===59)continue
      ctx.beginPath();ctx.moveTo(162+sin(a)*144,162-cos(a)*144);ctx.lineTo(162+sin(a)*(144+len),162-cos(a)*(144+len));ctx.stroke()
    }
    ctx.font='bold 29px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffe7ac';ctx.fillText('N',162,25)
  }
}
