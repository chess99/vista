import { RepeatWrapping, type Texture } from 'three'
import { paintTexture } from './assets'
import { pi, Random, tau } from '../world/math'

function porcelain(c:CanvasRenderingContext2D){
  const r=new Random(97)
  c.fillStyle='#f5f9ee';c.fillRect(0,0,1024,512)
  const stroke=(col:string,x:number,y:number,rotation:number,w:number,h:number)=>{
    c.save();c.translate(x,y);c.rotate(rotation)
    c.fillStyle=col;c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(w,-h*.14,w*.6,-h*.81,0,-h)
    c.bezierCurveTo(-w*.31,-h*.59,-w,-h*.24,0,0)
    c.fill()
    c.lineWidth=2.8;c.strokeStyle='#dee6eb';c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(-w*.13,-h*.47,2,-h*.81);c.stroke()
    c.restore()
  }
  for(const side of [0,1]){
    c.save();c.translate(0,side*512);c.scale(1,side?-1:1)
    c.fillStyle='#164785'
    for(const [y,h] of [[4,6],[15,14],[32,3],[81,6],[95,3]])c.fillRect(0,y,1024,h)
    for(let i=0;i<32;i++){
      c.strokeStyle='#1b5790';c.lineWidth=4;c.beginPath();c.arc(i*32,77,17,pi,0);c.stroke()
      c.fillRect(i*32-3,47,6,9)
    }
    c.restore()
  }
  for(let j=0;j<=4;j++){
    const x=256*j,y=250+Math.cos(j*pi)*24
    c.save();c.translate(x,y);c.rotate(j*pi/4)
    for(let i=0;i<8;i++){
      stroke(i%2?'#10477e':'#246694',0,0,i*pi/4,38,94)
      stroke('#347bb2',0,0,(i+.5)*pi/4,21,57)
    }
    c.beginPath();c.arc(0,0,20,0,tau);c.fillStyle='#123f72';c.fill()
    c.restore()
    const sign=j%2?1:-1
    c.beginPath();c.moveTo(x,y+88*sign)
    c.bezierCurveTo(x+110,y+94*sign,x+128,y-102*sign,x+213,245-73*sign)
    c.strokeStyle='#164780';c.lineWidth=6;c.stroke()
    for(let k=0;k<4;k++){
      const xx=x+83+k*22,yy=y+(46-k*32)*sign
      stroke(r.pick(['#165181','#3f75a2','#2563a9']),xx,yy,k%2?-.72:.72+(sign===1?pi:0),19,r.range(47,73))
    }
  }
}
function brocade(c:CanvasRenderingContext2D){
  c.fillStyle='#222137';c.fillRect(0,0,1024,512)
  const bands=['#b72523','#ffbd50','#eee4cc','#138375','#c94248']
  for(let j=0;j<16;j++){
    const x=j*64
    for(let i=0;i<4;i++){
      const y=i*128
      for(let k=0;k<5;k++){
        c.save();c.translate(x+32,y+58);c.scale(.68,1);c.rotate(pi/4)
        c.fillStyle=bands[(j+i+k)%5]
        c.fillRect(-32+k*6,-32+k*6,64-k*12,64-k*12)
        c.restore()
      }
      c.fillStyle='#dc792d';c.fillRect(x,119+y,64,5)
      c.fillStyle='#f6d79b';c.fillRect(x,111+y,64,3)
      c.fillRect(x+4,119+y,6,9)
    }
  }
}

function mural(c:CanvasRenderingContext2D){
  c.fillStyle='#e3ce9d';c.fillRect(0,0,1024,512)
  const r=new Random(432)
  const fade=c.createLinearGradient(0,0,0,512)
  fade.addColorStop(0,'#368074');fade.addColorStop(.14,'#bacbb0')
  fade.addColorStop(.63,'#e7dcc2');fade.addColorStop(.96,'#6c9990')
  c.fillStyle=fade;c.fillRect(0,0,1024,512)
  c.fillStyle='#f18f51';c.beginPath();c.arc(644,126,49,0,tau);c.fill()
  for(let i=0;i<4;i++){
    c.fillStyle=['#78a49b','#549088','#326c6d','#274d4e'][i]
    c.beginPath();c.moveTo(0,386+i*29)
    for(let x=0;x<=1024;x+=8){
      const k=i*4.18+x*.009
      c.lineTo(x,196+i*54+Math.sin(k)*51+Math.sin(k*3)*18+r.range(-11,11))
    }
    c.lineTo(1024,421+i*19);c.closePath();c.fill()
  }
  c.fillStyle='#21443a'
  for(let i=0;i<13;i++){
    const x=r.range(0,1052),y=r.range(345,484),h=r.range(62,177)
    c.fillRect(x-3,y-h,6,h)
    for(let j=0;j<5;j++){
      const w=h*.27*(1-j*.16),z=y-j*h*.19
      c.beginPath();c.moveTo(x-w,z);c.lineTo(x,z-h*.47);c.lineTo(x+w,z);c.fill()
    }
  }
  c.strokeStyle='#c3a367';c.lineWidth=16;c.strokeRect(7,7,1010,498)
  c.strokeStyle='#224345';c.lineWidth=6;c.strokeRect(22,22,980,468)
}

const stash=new Map<string,Texture>()
export function motif(key:string){
  if(!stash.has(key)){
    const t=paintTexture(1024,512,key==='porcelain'?porcelain:key==='mural'?mural:brocade)
    t.wrapS=t.wrapT=RepeatWrapping
    stash.set(key,t)
  }
  return stash.get(key)!
}
