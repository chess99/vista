import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { paintTexture } from '../../render/assets'
import { Builder } from '../../world/mesh'
import { Random, cos, mix, pi, shade, sin, tau, type Paint, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'

type Pen=CanvasRenderingContext2D
function stroke(c:Pen,x:number,y:number,u:number,v:number,w:number,tint:string){
  c.strokeStyle=tint;c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function bud(c:Pen,r:Random,x:number,y:number,size:number,rape=false){
  const petals=rape?4:5
  const colour=rape?r.pick(['#ffdc22','#fff063','#ffc813','#ffec25']):
    r.pick(['#ffadce','#ff6892','#ff8ebd','#ffe0db','#ff477b','#f95188','#ff90b8'])
  c.save()
  c.translate(x,y);c.rotate(r.angle());c.scale(1,r.range(.62,1))
  c.fillStyle=colour;c.beginPath()
  for(let j=0;j<petals;j++){
    c.moveTo(0,0)
    c.bezierCurveTo(-size*.68,-size*.37,-size*.52,-size*1.24,0,-size*.88)
    c.bezierCurveTo(size*.48,-size*1.25,size*.69,-size*.43,0,0)
    c.rotate(tau/petals)
  }
  c.fill()
  c.fillStyle=rape?'#e9990a':'#d6275a'
  c.beginPath();c.arc(0,0,.311*size,0,tau);c.fill()
  if(!rape&&size>6)for(let j=0;j<5;j++){
    const a=j*tau/5
    stroke(c,0,0,.43*size*cos(a),.43*size*sin(a),1.18,'#ffd788')
  }
  c.restore()
}

/** The tips of one branch, rooted at the bottom centre. The forks and trunk
 * are built in 3D. Keep gaps between the clusters of flowers. */
function spray(c:Pen,seed:number){
  const r=new Random(seed)
  c.lineCap='round'
  const clusters:[number,number][]=[]
  const tip=(x:number,y:number,a:number,length:number)=>{
    const u=x+sin(a)*length,v=y-cos(a)*length
    stroke(c,x,y,u,v,r.range(2.1,4.2),'#623a2f')
    const n=Math.floor(r.range(2,5))
    for(let j=1;j<=n;j++){
      const t=j/n
      clusters.push([mix(x,u,t),mix(y,v,t)])
    }
    if(r.unit()<.57){
      for(let k=0;k<4;k++){
        const theta=a+.37*(k-1.5)
        c.fillStyle=r.pick(['#d0964a','#9fa032','#89aa3d','#ad613a'])
        c.beginPath();c.ellipse(u+sin(theta)*18,v-18*cos(theta),6.7,22.51,theta,0,tau);c.fill()
      }
    }
  }
  let x=384,y=767
  for(let j=0;j<6;j++){
    const u=x+r.range(-23,24),v=y-r.range(81,110)
    stroke(c,x,y,u,v,9.2-j*1.18,'#543532')
    if(j<5)for(const side of [-1,1]){
      const theta=side*r.range(.46,1.33)
      const l=r.range(153,241)*(1-.051*j)
      const xx=u+l*sin(theta),yy=v-l*cos(theta)
      stroke(c,u,v,xx,yy,5.1-j*.61,'#53302d')
      const f=r.range(.391,.697)
      tip(mix(u,xx,f),mix(v,yy,f),theta-side*.49,r.range(86,156))
      tip(xx,yy,theta*.81,r.range(74,138))
    }
    x=u;y=v
  }
  for(let k=-1;k<=1;k++)tip(x,y,k*.54,Math.min(y-34,r.range(83,168)))
  for(const [u,v] of clusters){
    const count=r.range(2,9)
    for(let j=0;j<count;j++){
      const phi=j*2.4,d=Math.sqrt(j)*r.range(5.3,12)
      const x=u+d*sin(phi),y=v+d*cos(phi)
      stroke(c,u,v,x,y,2.3,'#a33144')
      bud(c,r,x,y,r.range(6.67,14.52))
    }
  }
}

function rapeseed(c:Pen){
  const r=new Random(673)
  for(let i=0;i<11;i++){
    const x=(i+.6)*48+r.range(-27,6),y=512
    const u=x+r.range(-63,59),v=r.range(38,163)
    const green=r.pick(['#8cb540','#8fb42e','#bfd13a','#588d44','#809a22'])
    stroke(c,x,y,u,v,2.5,green)
    for(let j=0;j<7;j++){
      const t=r.range(.05,.64)
      const a=(j%2?1:-1)*r.range(.51,1.47),l=r.range(10,27)
      c.fillStyle=r.pick(['#67852a','#80a432','#649b47','#729a38'])
      c.beginPath();c.ellipse(mix(x,u,t)+sin(a)*l,mix(y,v,t)-cos(a)*l,l*.41,l,a,0,tau);c.fill()
    }
    for(let j=0;j<4;j++){
      const t=.42+.13*j
      const a=mix(x,u,t),b=mix(y,v,t),d=j===3?u:a+(j%2?1:-1)*r.range(20,53),h=j===3?v:b-r.range(48,112)
      stroke(c,a,b,d,h,2.2,green)
      for(let k=0;k<12;k++){
        const dx=r.range(-16,16),dy=k*3.1
        stroke(c,d,h+dy+11,d+dx,h+dy,1.3,green)
        bud(c,r,d+dx,h+dy,r.range(3.4,7.62),true)
      }
      stroke(c,d,h+1,d-2,h-7,3.7,'#d2dd3f')
    }
  }
}

function botanical(zone:Zone,key:string,n:number,paint:(c:Pen)=>void,wind:number){
  const map=paintTexture(n,n,paint)
  zone.textures.add(map)
  const mat=zone.sky.lambert(key,map,wind)
  mat.alphaTest=.309
  if(key!=='芸薹'){
    // A spray viewed edge-on should fade out, not leave a solid pink line.
    const prepare=mat.onBeforeCompile
    mat.onBeforeCompile=(shader,renderer)=>{
      prepare.call(mat,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
        float facing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
        diffuseColor.a*=smoothstep(.025,.142,facing);
        #include <alphatest_fragment>
      `)
    }
  }
  return zone.surface(key,mat)
}

function card(zone:Zone,key:string,p:Point,a:number,lean:number,w:number,h:number,c:Paint){
  const [x,y,z]=p
  const u=cos(a)*w*.5,v=sin(a)*w*.5,l=h*sin(lean)
  const xx=x-l*sin(a),yy=y+h*cos(lean),zz=z+l*cos(a)
  if(key==='芸薹'||zone.low){
    zone.b.quad([x-u,y,z-v],[x+u,y,z+v],[xx+u,yy,zz+v],[xx-u,yy,zz-v],c,key,[0,0,1,0,1,1,0,1])
    return
  }
  // A shallow fold catches light and keeps the flower clusters visible as
  // the camera passes along a branch.
  const ex=w*.121*sin(a),ez=-w*.121*cos(a)
  for(const side of [-1,1]){
    const f=side<0?0:1
    zone.b.quad([x,y,z],[x+u*side+ex,y,z+v*side+ez],[xx+u*side+ex,yy,zz+v*side+ez],[xx,yy,zz],c,key,[.5,0,f,0,f,1,.5,1])
  }
}

export function nursery(zone:Zone){
  const {b,low,grove,nav}=zone
  const crop=botanical(zone,'芸薹',512,rapeseed,.061)
  const bloom=[0,1,2].map(i=>botanical(zone,'山樱'+i,768,c=>spray(c,177+i*418),.042))
  const cherries=(x:number,z:number,h:number,seed:number,close=true)=>{
    const r=new Random(seed),ground=zone.h(x,z),girth=h*r.range(.013,.022)
    const base:Point=[x,ground-.18,z]
    const knot:Point=[x+r.range(-.17,.17),ground+h*r.range(.227,.397),z+r.range(-.17,.17)]
    const bark=r.pick(['#50403a','#624134','#50382f','#635453','#4d3b33'])
    b.stick(base,knot,girth,girth*.727,bark,'bark',close?9:5,false)
    nav.disk(x,z,.23+girth)
    if(close)grove.shadow(x,ground,z,1.05)
    if(close)b.oval(...knot,girth*.758,girth*.849,girth*.758,bark,'bark',7,4)
    const flower=r.pick(['#ffe1f4','#ffeeed','#ffdbdc','#ffaace','#ffe0fb','#ffecf4'])
    const a=r.angle(),branches=close?(low?5:7):4
    for(let j=0;j<branches;j++){
      const angle=a+2.39*j+r.range(-.36,.39)
      const reach=h*(j===0?.038:r.range(.129,.314))
      const v=ground+h*(j===0?.773:r.range(.471,.728))
      const tx=knot[0]+reach*cos(angle),tz=knot[2]+reach*sin(angle)
      const elbow:Point=[mix(knot[0],tx,.49)+r.range(-.25,.25),mix(knot[1],v,.446),mix(knot[2],tz,.49)+r.range(-.24,.24)]
      const tip:Point=[tx,v,tz]
      const thick=girth*(j===0?.661:r.range(.24,.437))
      const offset=j%3===1?.73:1
      const fork=knot.map((q,i)=>mix(base[i],q,offset)) as Point
      if(close){
        b.stick(fork,elbow,thick,.61*thick,bark,'bark',6,false)
        b.stick(elbow,tip,thick*.637,.014,bark,'bark',5,false)
      }else b.stick(fork,tip,thick,.015,bark,'bark',4,false)
      const scale=r.range(.218,.326)*h*(close?1:1.35)
      for(let i=0;i<(close?3:2);i++){
        const theta=angle+pi*.5+r.range(-.52,.47)+i*1.77
        const lean=-(j===0?.26:r.range(.039,.789))
        card(zone,r.pick(bloom),tip,theta,lean,scale*r.range(.73,1.08),scale,shade(flower,r.range(.69,1.229)))
      }
      if(!close){
        card(zone,bloom[(j+seed)%bloom.length],tip,angle+2.86,-1.142,scale*.907,scale*.904,shade(flower,.942))
        continue
      }
      for(let i=0;i<(low?2:3);i++){
        const t=.12+.36*i
        const start:Point=[mix(elbow[0],tx,t),mix(elbow[1],v,t),mix(elbow[2],tz,t)]
        const phi=angle+(i%2===1?1:-1)*r.range(.63,1.39)
        const f=r.range(.104,.174)*h
        const p:Point=[start[0]+f*cos(phi),start[1]+f*r.range(.22,1.13),start[2]+f*sin(phi)]
        b.stick(start,p,thick*.39,.006,bark,'bark',4,false)
        const theta=phi+pi*.5
        for(let k=0;k<(low?1:2);k++){
          card(zone,r.pick(bloom),p,theta+k*1.37,r.range(-.96,.21),f*1.53,f*1.625,shade(flower,r.range(.687,1.18)))
        }
      }
    }
  }
  const yellow=(x:number,z:number,h:number,r:Random,close=true)=>{
    const a=r.angle(),y=zone.h(x,z)
    for(let i=0;i<(close?low?2:3:1);i++)card(zone,crop,[x,y-.078,z],a+i*1.77,r.range(-.23,.25),h*(close?.91:1.31),h,shade('#fffee7',r.range(.663,1.147)))
  }
  return {cherries,yellow}
}

export function petals(zone:Zone){
  const r=new Random(5195)
  const shape=new Builder()
  for(const s of [-1,1]){
    shape.quad([-.024,0,0],[.009,.006,.017*s],[.023,.003,.008*s],[.018,-.002,0],s===1?'#ffefec':'#ffddd9')
  }
  const count=zone.low?104:234
  const fall=new InstancedMesh(shape.batch().build(),zone.sky.get('plain'),count)
  fall.name='樱花落瓣';fall.frustumCulled=false;fall.receiveShadow=true
  const seeds=Array.from({length:count},(_,i)=>{
    const x=-7+r.range(-4.4,4.3),z=r.range(-22,35)
    fall.setColorAt(i,new Color(r.pick(['#ffbad7','#ff8da5','#ffe4f4','#fa759b'])))
    return {x,z,y:zone.nav.height(x,z),start:r.unit(),a:r.angle(),v:r.range(.079,.159),scale:r.range(.67,1.4)}
  })
  const mat=new Matrix4(),q=new Quaternion(),p=new Vector3(),e=new Euler(),s=new Vector3()
  zone.group.add(fall)
  zone.animate.push(t=>{
    for(let i=0;i<count;i++){
      const f=seeds[i],u=(t*f.v+f.start)%1,a=t*2.31+f.a
      p.set(f.x+.61*sin(a)+u*.89,f.y+4.62*(1-u)-.106+.11*sin(1.184*a),f.z+.45*cos(a*.931)+.53*sin(t*.635+f.a))
      q.setFromEuler(e.set(.53*sin(a*1.4),a*.577,a*1.177))
      s.setScalar(f.scale*Math.min(1,u*13,12*(1-u)))
      fall.setMatrixAt(i,mat.compose(p,q,s))
    }
    fall.instanceMatrix.needsUpdate=true
  })
}
