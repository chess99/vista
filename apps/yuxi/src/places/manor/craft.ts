import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, pi, Random, shade, sin, tau, type Point, type Paint } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { signs, stonework } from '../heritage/technique'

export const plaza=1.823,front=plaza+7*.161,middle=front+8*.173,court=middle+3*.168,hall=court+1.038
export const cream='#eee7d8',gray='#aba391',stone='#c2b9a3',ink='#433b32',tile='#807e75',red='#73382e',dark='#482922',azure='#40777f',blue='#23458b'

export function finishes(zone:Zone){
  stonework(zone)
  const r=new Random(75828)
  const t=paintTexture(768,768,c=>{
    c.fillStyle='#e4e5e2';c.fillRect(0,0,768,768)
    for(let i=0;i<612;i++){
      const x=r.range(-64,834),y=r.range(-64,832),w=r.range(4,111)
      const g=c.createRadialGradient(x,y,.1,x,y,w)
      g.addColorStop(0,i%2?'#6a533c38':'#faf1d18b');g.addColorStop(1,'#ded4c100')
      c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2)
    }
    for(let i=0;i<1193;i++){
      const x=r.range(0,768),y=r.range(0,768)
      c.fillStyle=i%2?'#463b3013':'#cba55a17'
      c.fillRect(x,y,r.range(.216,5.31),r.range(6,169))
    }
    for(let i=0;i<15128;i++){
      c.fillStyle=i%3?'#29251a23':'#fff8e962'
      c.fillRect(r.unit()*768,r.unit()*768,r.range(.431,3.726),r.range(.341,2.396))
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping;zone.textures.add(t)
  const m=zone.sky.lambert('longxiAshlar',t)
  const compile=m.onBeforeCompile
  m.onBeforeCompile=(shader,renderer)=>{
    compile.call(m,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('vec3 toneY=outgoingLight;',`
      vec3 toneY=outgoingLight;
      vec2 surface=vec2(cityPoint.x+cityPoint.z*.624,cityPoint.y);
      float dirt=texture2D(map,surface*.46).r;
      float streak=texture2D(map,surface*vec2(.97,.137)).g;
      float soot=1.-smoothstep(.32,.62,streak*.73+dirt*.27);
      float threshold=1.-smoothstep(.08,1.476,cityPoint.y-${front.toFixed(4)});
      toneY*=.851+.47*streak;
      toneY*=mix(vec3(1.),vec3(.47,.49,.54),soot);
      toneY*=mix(vec3(1.),vec3(1.01,.827,.641),threshold*(.4+soot*.66));
    `)
  }
  zone.surface('longxiAshlar',m)
  // 门枋与窗扇的装饰分成卷草和折枝花两类。
  const motif=paintTexture(1024,384,c=>{
    c.fillStyle='#403227';c.fillRect(0,0,1024,384)
    for(const [n,col] of ['#987343','#d2a655','#233e53','#b79b66'].entries()){
      c.strokeStyle=col;c.lineWidth=n%2?3:7
      c.strokeRect(7+n*8,7+n*8,1010-n*16,370-n*16)
    }
    for(const s of signs){
      c.save();c.translate(512,192);c.scale(s,1)
      for(let j=0;j<3;j++){
        c.strokeStyle=j===0?'#bf9e61':j===1?'#718578':'#927a51';c.lineWidth=6
        c.beginPath();c.moveTo(0,96-j*8)
        c.bezierCurveTo(174,120-j*8,111,-158+12*j,348,-105+j*7)
        c.bezierCurveTo(482,-54,387,130-j*3,308,67)
        c.bezierCurveTo(247,13,308,-53,349,-7);c.stroke()
      }
      for(let i=0;i<4;i++){
        c.save();c.translate(107+i*62,52-i*41);c.rotate(.57+i*.18)
        c.fillStyle=i%2?'#b58844':'#48806a';c.beginPath();c.ellipse(0,-29,14,49,0,0,tau);c.fill()
        c.restore()
      }
      c.restore()
    }
    c.translate(512,192)
    for(let i=0;i<9;i++){
      c.rotate(tau/9);c.fillStyle=i%2?'#ad7040':'#cca568';c.strokeStyle='#8a5327';c.lineWidth=2
      c.beginPath();c.ellipse(0,-62,24,47,0,0,tau);c.fill();c.stroke()
    }
    c.fillStyle='#d7b675';c.beginPath();c.arc(0,0,23,0,tau);c.fill()
  })
  zone.textures.add(motif)
  zone.surface('longxiScroll',zone.sky.lambert('longxiScroll',motif))
  const relief=paintTexture(384,1024,c=>{
    c.fillStyle='#341e17';c.fillRect(0,0,384,1024)
    for(const [j,col] of ['#80502c','#d3aa6f','#845231'].entries()){
      c.strokeStyle=col;c.lineWidth=4.6
      const a=12+j*9
      c.strokeRect(a,a,384-a*2,1024-2*a)
      c.beginPath();c.ellipse(192,512,135-7*j,239-9*j,0,0,tau);c.stroke()
    }
    for(const s of signs){
      c.save();c.translate(192,512);c.scale(s,s)
      c.strokeStyle='#bc8f56';c.lineWidth=5
      c.beginPath();c.moveTo(0,-390);c.bezierCurveTo(183,-538,138,-221,23,-312);c.bezierCurveTo(-4,-331,44,-361,49,-337);c.stroke()
      c.beginPath();c.moveTo(0,-402);c.bezierCurveTo(-181,-503,-129,-229,-26,-311);c.stroke()
      for(let j=0;j<5;j++){
        c.beginPath();c.ellipse(-57+j*29,-44-19*j,15,51,.28*j,0,tau);c.stroke()
      }
      c.restore()
    }
    for(let i=0;i<1828;i++){
      c.fillStyle=r.pick(['#401d1642','#d1a46633','#9a5c4260'])
      c.fillRect(r.unit()*384,r.unit()*1024,r.range(.2,4.136),r.range(.5,9.372))
    }
  })
  zone.textures.add(relief)
  zone.surface('longxiPanel',zone.sky.lambert('longxiPanel',relief))
  const fu=paintTexture(768,768,c=>{
    c.lineJoin='miter';c.lineWidth=5;c.strokeStyle='#2a2d2e';c.fillStyle='#222323'
    c.translate(384,384);c.rotate(pi/4)
    for(let i=0;i<4;i++){
      c.rotate(pi*.5);c.beginPath()
      c.moveTo(-211,-245);c.lineTo(211,-245);c.stroke()
      c.moveTo(-211,-224);c.lineTo(211,-224);c.stroke()
      for(let j=0;j<15;j++){
        const x=-202+j*27.17
        c.beginPath();c.moveTo(x,-245);c.lineTo(x,-232);c.lineTo(x+15,-232);c.lineTo(x+15,-240);c.stroke()
      }
      c.beginPath();c.moveTo(-21,-239);c.lineTo(0,-264);c.lineTo(21,-239);c.lineTo(0,-214);c.closePath();c.fill()
    }
  })
  zone.textures.add(fu)
  const band=zone.sky.lambert('longxiFrame',fu)
  band.alphaTest=.328
  zone.surface('longxiFrame',band)
}

export function screen(b:Builder,x:number,y:number,z:number,w:number,h:number,mat='longxiScroll',color='#ffffff'){
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],color,mat,[0,0,1,0,1,1,0,1])
}

/** 庄园的小青瓦坡面，檐边密排灰筒瓦，脊端只作微翘。 */
export function roof(b:Builder,w:number,d:number,y:number,h:number,color=tile,fine=true,flare=.168){
  const a=w*.5,c=d*.5
  const roof=(t:number,u:number,s:number):Point=>[t*a,y+h*(.724*u+.276*u*u)+flare*t**6*(1-u),s*c*(1-u)]
  const down=([x,y,z]:Point,k:number):Point=>[x,y-k,z]
  const n=fine?16:6
  for(const s of signs){
    for(let j=0;j<n;j++){
      const r=2*j/n-1,q=r+2/n
      for(let k=0;k<4;k++){
        const l=k*.25,v=l+.25
        const a=roof(r,l,s),c=roof(q,l,s),d=roof(q,v,s),e=roof(r,v,s)
        b.quad(a,c,d,e,color,'tileRoof',[a,c,d,e].flatMap(([x,,z])=>[x/3.6,z/3.6]))
        b.quad(down(a,.116),down(c,.116),down(d,.116),down(e,.116),dark,'timber')
        if(!k)b.beam(down(a,.113),down(c,.113),.101,.167,dark,'timber')
      }
    }
    const count=Math.round(w/.201)
    if(fine)for(let i=0;i<count;i++){
      const t=(i+.5)*2/count-1
      const a=roof(t,-.021,s),c=roof(t,.496,s),v=roof(t,1,s)
      const paint=shade(color,.936+.122*cos(i*2.771)+.141*sin(i*.643))
      b.stick(a,c,.052,.053,paint,'xiuStone',7)
      b.stick(c,v,.053,.051,paint,'xiuStone',7,false)
      b.beam(down(a,.164),down(c,.164),.081,.101,red,'timber')
    }
    const end=roof(s,1,1)
    b.tri(roof(s,0,1),roof(s,0,-1),end,cream,'plaster')
    for(const k of signs)b.beam(roof(s,0,k),end,.156,.161,ink,'tileRoof')
  }
  b.box(0,y+h+.054,0,w+.04,.163,.228,ink,'tileRoof')
  b.stick([-a-.084,y+h+.132,0],[a+.084,y+h+.132,0],.082,.082,gray,'xiuStone',9)
}

export function gateSlot(b:Builder,x:number,y:number,z:number,half:number,clear:number,lift:number,d:number,top:number,wall=cream,stoneColor=gray){
  const cap=(t:number,z:number,offset=0):Point=>[x+half*(t*2-1),y+clear+lift*4*t*(1-t)+offset,z]
  const front=z+d*.5,back=z-d*.5
  for(let j=0;j<16;j++){
    const a=j/16,q=(j+1)/16
    for(const face of [front,back]){
      const p=cap(a,face),r=cap(q,face)
      b.quad(p,r,[r[0],y+top,face],[p[0],y+top,face],wall,'plaster')
      const dz=face>z?.019:-.019
      b.quad(cap(a,face+dz),cap(q,face+dz),cap(q,face+dz,.174),cap(a,face+dz,.174),stoneColor,'xiuStone')
    }
    b.quad(cap(a,back),cap(q,back),cap(q,front),cap(a,front),stoneColor,'xiuStone')
  }
  for(const s of signs){
    b.box(x+s*(half+.078),y+clear*.5+.07,z,.164,clear+.144,d+.088,stoneColor,'xiuStone')
    b.box(x+s*(half-.039),y+clear*.5,z,.093,clear,.169,red,'timber')
  }
}

export function cornice(b:Builder,x:number,y:number,z:number,w:number,depth:number,paint:Paint=gray){
  for(const [i,[dh,dy,dx]] of [[.071,.033,.022],[.043,.091,.094],[.074,.142,.181],[.039,.203,.224]].entries()){
    b.box(x,y+dy,z,w+dx,dh,depth+dx,shade(paint,i%2?.84:1.06),'longxiAshlar')
  }
}

export function pot(zone:Zone,x:number,y:number,z:number,r:number,pink=false){
  const {b,rng,grove:v}=zone
  b.turn(x,y,z,[[r*.766,0],[r*.917,r*1.145],[r,r*1.187],[r,r*1.372],[r*.835,r*1.379],[r*.821,r*1.209]],rng.pick(['#c08a4a','#c4a26a','#8b6c47','#804822']),'plaster',15)
  b.cyl(x,y+r*1.193,z,r*.863,r*.031,'#513629','earth',14)
  b.cyl(x,y+r*.98,z,r*.941,r*.036,'#694329','timber',14)
  v.shrub(x,z,r*2.571,rng.pick(['#356a35','#4f793e','#5b8335']),pink?'#eb7992':undefined,y+r*1.264)
}

export function ring(b:Builder,x:number,y:number,z:number,r:number,thick:number,col:Paint,mat='plain'){
  const points:Point[]=[]
  for(let i=0;i<=24;i++)points.push([x+r*cos(i*pi/12),y+r*sin(i*pi/12),z])
  b.line(points,thick,col,mat,6)
}
