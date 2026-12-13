import { RepeatWrapping } from 'three'
import { paintTexture } from '../../render/assets'
import { cos, pi, Random, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Builder } from '../../world/mesh'

/** Hand-shaped earthen blocks. The old village retains the deeper joints and irregular repairs. */
export function adobe(zone:Zone,worn=false){
  const n=1024,r=new Random(worn?8125:1301)
  const tile=paintTexture(n,n,c=>{
    c.fillStyle=worn?'#947d60':'#f6edd7'
    c.fillRect(0,0,n,n)
    const nx=worn?12:11,ny=worn?20:23
    const gap=worn?2.03:1.17,h=n/ny,w=n/nx
    for(let j=0;j<ny;j++){
      let drift=0
      for(let i=0;i<nx;i++){
        const next=i===nx-1?0:r.range(-.11,.11)*w
        const x=(i-.48*(j%2))*w+drift,dx=w+next-drift
        drift=next
        const tint=r.range(worn?184:199,239)
        const gray=(k:number)=>'rgb('+k+','+k*.969+','+k*.918+')'
        const trace=Array.from({length:24},(_,k)=>{
          const t=(k%6)/6,edge=Math.floor(k/6)
          const u=edge===0?t:edge===1?1:edge===2?1-t:0
          const v=edge===0?0:edge===1?t:edge===2?1:1-t
          const easeCorner=k%6===0?.027:.009
          const a=(u===0?easeCorner:u===1?1-easeCorner:u)*dx
          const b=(v===0?easeCorner:v===1?1-easeCorner:v)*h
          return [a+r.range(-1.31,1.34),b+r.range(-1.31,1.31)]
        })
        for(const u of (x<0?[x,x+n]:[x])){
          c.save();c.translate(u,j*h)
          c.fillStyle=gray(tint)
          c.beginPath()
          if(worn)for(const [a,b] of trace)c.lineTo(a,b)
          else c.roundRect(gap*.5,gap*.5,dx-gap,h-gap,1.98)
          c.closePath();c.fill()
          c.lineWidth=worn?1.47:.64
          c.strokeStyle=gray(tint*.8);c.stroke()
          c.clip()
          for(let k=0;k<137;k++){
            const y=r.range(0,h)
            c.fillStyle=k%3?'rgba(67,48,19,.22)':'rgba(255,247,213,.35)'
            c.fillRect(r.range(0,dx),y,r.range(.3,1.81),r.range(.4,1.7))
          }
          for(let k=0;k<(worn?12:5);k++){
            const a=r.range(.46,dx),b=r.range(.14,h)
            c.strokeStyle='rgba(242,216,167,.53)';c.lineWidth=.823
            c.beginPath();c.moveTo(a,b);c.lineTo(a+r.range(-6.74,5.48),b+r.range(-5.72,5.281));c.stroke()
          }
          if(worn&&r.unit()<.43){
            const crack=r.range(.162,.748)
            c.beginPath();c.moveTo(dx*crack,0);c.lineTo((crack+.039)*dx,.136*h)
            c.lineTo(dx*(crack-.013),h*.26);c.lineTo(dx*(crack+.034),r.range(.367,.674)*h)
            c.lineWidth=.678;c.strokeStyle='rgba(94,73,42,.56)';c.stroke()
          }
          c.restore()
        }
      }
    }
  })
  tile.wrapS=tile.wrapT=RepeatWrapping;tile.repeat.setScalar(.207);tile.anisotropy=6
  zone.textures.add(tile)
  zone.surface('adobe',zone.sky.lambert(worn?'masonry':'adobe',tile))
}

export function fabric(zone:Zone,tradition:'gasa'|'zhega'){
  const reds=tradition==='gasa'
  for(let k=0;k<3;k++){
    const n=768
    const tile=paintTexture(n,n,c=>{
      const colors=reds?['#b32347','#d23a5d','#932741','#2e242f','#f29657','#e3c68e','#18887b','#e9d8ab']:
        ['#342641','#173b62','#731e38','#9d3734','#e8c771','#e5c091','#f75e4e','#efeac2']
      const diamond=(x:number,y:number,w:number,h:number,col:string)=>{
        c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y+h);c.lineTo(x+w,y);c.lineTo(x,y-h);c.fill()
      }
      c.fillStyle=colors[k];c.fillRect(0,0,n,n)
      for(let j=0;j<8;j++){
        const y=j*96
        const color=colors[(j%3+k)%4]
        c.fillStyle=color;c.fillRect(0,y,n,96)
        for(let t=0;t<4;t++){
          c.fillStyle=colors[t+4];c.fillRect(0,y+3+t*3,n,2)
        }
        for(let i=0;i<=12;i++){
          const x=i*64
          if((j+k)%3===0){
            c.fillStyle=colors[(i+j)%3+4];c.fillRect(x-24,y+34,48,35)
            diamond(x,y+51,15,14,colors[k])
          }else{
            diamond(x,y+54,31,32,colors[4+(i+j)%3])
            diamond(x,y+54,22,23,colors[(i+k)%4])
            diamond(x,y+54,12,13,colors[(k+i*3)%2+6])
            diamond(x+31,y+32,7,8,colors[7])
            diamond(x+31,y+76,7,8,colors[7])
          }
        }
      }
      for(let i=0;i<n;i+=3){
        c.fillStyle='rgba(255,221,200,.17)';c.fillRect(i,0,1,n)
        c.fillStyle='rgba(18,11,14,.24)';c.fillRect(0,i,n,1)
      }
    })
    tile.wrapS=tile.wrapT=RepeatWrapping;tile.anisotropy=7
    zone.textures.add(tile)
    zone.surface('dai-thread-'+k,zone.sky.lambert('dai-thread-'+k,tile))
  }
}

export function banana(zone:Zone,x:number,z:number,scale:number,more=false){
  const {b,rng:r,nav}=zone
  const y=zone.h(x,z)
  b.at(x,y,z,r.angle(),()=>{
    b.stick([0,-.117,0],[.023,2.171,.084],.141,.104,'#7f8948','bark',8)
    for(let j=0;j<(more?11:7);j++){
      const a=j*2.43,up=.211+(j%4)*.162
      const len=r.range(1.386,2.571)
      const color=r.pick(['#6f9e3a','#95b54d','#597d36','#77a246'])
      const p=(i:number,t:number):Point=>{
        const u=i/9
        const w=Math.pow(sin(pi*u),.68)*.291*t*(i%3===1?1:.868)
        const d=(.159+u*len)*(1-.252*up)
        return [d*cos(a)-w*sin(a),1.949+d*up+.446*sin(u*pi)-u*u*.439-Math.abs(w)*.44,d*sin(a)+w*cos(a)]
      }
      for(let i=0;i<9;i++){
        b.stick(p(i,0),p(i+1,0),.011,.009,'#b8c55f','plain',4,false)
        for(const side of [-1,1]){
          b.quad(p(i,0),p(i+1,0),p(i+1,side),p(i,side),shade(color,i%2?.975:1.032))
        }
      }
    }
  },scale)
  nav.disk(x,z,.131*scale+.104)
}

export function casement(b:Builder,x:number,y:number,z:number,w:number,h:number,order=0){
  const timber='#994d2a'
  b.box(x,y,z,w,h,.098,'#452f23','timber')
  b.box(x,y,z+.059,w-.119,h-.117,.055,'#57707c','glass')
  for(const s of [-1,1]){
    b.box(x+s*w*.481,y,z+.074,.062,h,.057,timber,'timber')
    b.box(x,y+s*h*.479,z+.077,w,.066,.056,timber,'timber')
  }
  b.box(x+.13*w*(order%2?1:-1),y,z+.078,.052,h,.061,timber,'timber')
  b.box(x,y+.204*h,z+.083,w,.063,.051,timber,'timber')
}
