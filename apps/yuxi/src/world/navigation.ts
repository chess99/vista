import { clamp, dist, midpoint, segment, type Point, type XZ } from './math'
import type { Surface } from './types'

type Action=(x:number,z:number)=>number
type Constraint=(x:number,z:number,padding?:number)=>boolean
const curbHeight=.354
const cell=5,step=.56,span=344,half=span/2
const key=(x:number,z:number)=>Math.floor(z/cell)*8192+Math.floor(x/cell)
type Node={ id:number;score:number }
class Heap {
  nodes:Node[]=[]
  push(n:Node){
    let i=this.nodes.length
    while(i){
      const p=(i-1)>>1
      if(this.nodes[p].score<=n.score)break
      this.nodes[i]=this.nodes[p];i=p
    }
    this.nodes[i]=n
  }
  pop(){
    const head=this.nodes[0],last=this.nodes.pop()!
    if(this.nodes.length){
      let i=0
      while(2*i+1<this.nodes.length){
        let j=2*i+1
        if(j+1<this.nodes.length&&this.nodes[j+1].score<this.nodes[j].score)j++
        if(this.nodes[j].score>=last.score)break
        this.nodes[i]=this.nodes[j];i=j
      }
      this.nodes[i]=last
    }
    return head
  }
}
class Field<T>{
  cells=new Map<number,T[]>()
  add(x:number,z:number,dx:number,dz:number,fn:T){
    for(let i=Math.floor((x-dx)/cell);i<=Math.floor((x+dx)/cell);i++){
      for(let j=Math.floor((z-dz)/cell);j<=Math.floor((z+dz)/cell);j++){
        const k=j*8192+i,arr=this.cells.get(k)
        if(arr)arr.push(fn)
        else this.cells.set(k,[fn])
      }
    }
  }
  get(x:number,z:number){return this.cells.get(key(x,z))}
}

/** Flat and sloping walkable overlays share the same height function with collision and routing. */
export class Navigation {
  ground:Surface=()=>.4
  within:Constraint=(x,z)=>Math.hypot(x,z)<74
  min=.01
  readonly blocks=new Field<Constraint>()
  readonly decks=new Field<Action>()
  private cache=new Float32Array(span*span).fill(NaN)
  private xy(id:number):XZ{return [(id%span-half)*step,(Math.floor(id/span)-half)*step]}
  private idx([x,z]:XZ){return (Math.round(z/step)+half)*span+Math.round(x/step)+half}
  disk(x:number,z:number,r:number){
    this.blocks.add(x,z,r+.08,r+.08,(a,b,pad=0)=>(x-a)**2+(z-b)**2<(r+pad)**2)
  }
  wall(x:number,z:number,w:number,d:number,angle=0){
    const a=Math.cos(angle),b=Math.sin(angle)
    const l=w*.5+.21,h=d*.5+.21
    this.blocks.add(x,z,l+h+.08,l+h+.08,(u,v,pad=0)=>Math.abs((u-x)*a-(v-z)*b)<l+pad&&Math.abs((u-x)*b+(v-z)*a)<h+pad)
  }
  rail(a:XZ,b:XZ,r=.22){
    this.blocks.add((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])/2+r+.08,Math.abs(a[1]-b[1])/2+r+.08,(x,z,pad=0)=>segment(x,z,a,b)<r+pad)
  }
  platform(x:number,z:number,y:number,w:number,d:number,rot=0){
    const a=Math.cos(rot),b=Math.sin(rot)
    this.decks.add(x,z,w/2+d/2,w/2+d/2,(u,v)=>Math.abs((u-x)*a-(v-z)*b)<w/2&&Math.abs((u-x)*b+(v-z)*a)<d/2?y:-1e4)
  }
  /** Walk on the same two triangles that form a rendered deck. Unlike a centre
   * line with round end caps, a sloped landing cannot raise the preceding step. */
  slab(a:Point,b:Point,c:Point,d:Point){
    const triangle=(p:Point,q:Point,r:Point)=>{
      const ux=q[0]-p[0],uz=q[2]-p[2],vx=r[0]-p[0],vz=r[2]-p[2]
      const det=ux*vz-uz*vx
      if(Math.abs(det)<1e-9)return
      const x=Math.min(p[0],q[0],r[0]),z=Math.min(p[2],q[2],r[2])
      const w=(Math.max(p[0],q[0],r[0])-x)/2,h=(Math.max(p[2],q[2],r[2])-z)/2
      this.decks.add(x+w,z+h,w+.014,h+.014,(a,b)=>{
        const i=((a-p[0])*vz-(b-p[2])*vx)/det
        const j=(ux*(b-p[2])-uz*(a-p[0]))/det
        if(i<-.00001||j<-.00001||i+j>1.00001)return -1e4
        return p[1]+i*(q[1]-p[1])+j*(r[1]-p[1])
      })
    }
    triangle(a,b,c);triangle(a,c,d)
  }
  path(a:XZ,b:XZ,w:number,y0:number,y1=y0){
    const dx=b[0]-a[0],dz=b[1]-a[1]
    this.decks.add((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(dx)/2+w,Math.abs(dz)/2+w,(x,z)=>{
      const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))
      if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2>(w*.49)**2)return -1e4
      return y0+(y1-y0)*t
    })
  }
  height(x:number,z:number){
    let y=this.ground(x,z)
    const decks=this.decks.get(x,z)
    if(decks)for(const fn of decks)y=Math.max(y,fn(x,z))
    return y
  }
  open(x:number,z:number,pad=0){
    if(!this.within(x,z)||this.blocks.get(x,z)?.some(fn=>fn(x,z,pad)))return false
    return this.height(x,z)>=this.min
  }
  walkable(x:number,z:number,y:number,pad=0){
    if(!this.open(x,z,pad))return false
    // A step edge has a fixed physical height regardless of frame time.
    return Math.abs(y-this.height(x,z))<curbHeight
  }
  clear(a:XZ,b:XZ){
    const len=dist(a,b),n=Math.ceil(len/.079)
    let y=this.height(...a)
    for(let i=1;i<=n;i++){
      const [x,z]=midpoint(a,b,i/n)
      if(!this.walkable(x,z,y,i<n&&n>2?.043:0))return false
      y=this.height(x,z)
    }
    return true
  }
  private sample(id:number){
    if(id<0||id>=span*span)return -Infinity
    if(!Number.isNaN(this.cache[id]))return this.cache[id]
    const p=this.xy(id)
    return this.cache[id]=this.open(...p)?this.height(...p):-Infinity
  }
  nearest(p:XZ,r=4):XZ|null{
    if(this.open(...p))return p
    for(let s=.22;s<=r;s+=.23){
      for(let j=0;j<32;j++){
        const test:XZ=[p[0]+Math.sin(j*.19635)*s,p[1]+Math.cos(j*.19635)*s]
        if(this.open(...test))return test
      }
    }
    return null
  }
  route(from:XZ,to:XZ):XZ[]|null{
    const goal=this.nearest(to,3)
    if(!goal)return null
    if(this.clear(from,goal))return [goal]
    const queue=new Heap()
    const cost=new Float32Array(span*span).fill(Infinity)
    const closed=new Uint8Array(span*span)
    const prev=new Int32Array(span*span).fill(-1)
    const source=this.idx(from)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const id=source+i*span+j,p=this.xy(id)
      if(!this.clear(from,p))continue
      cost[id]=dist(from,p)
      queue.push({id,score:cost[id]+dist(p,goal)})
    }
    while(queue.nodes.length){
      const id=queue.pop().id
      if(closed[id])continue
      closed[id]=1
      const p=this.xy(id)
      if(dist(p,goal)<1.1&&this.clear(p,goal)){
        const path=[goal]
        for(let current=id;current>=0;current=prev[current])path.unshift(this.xy(current))
        const compact:XZ[]=[]
        let a=from
        for(let k=0;k<path.length;){
          let end=path.length-1
          while(end>k&&!this.clear(a,path[end]))end--
          a=path[end];compact.push(a);k=end+1
        }
        return compact
      }
      const h=this.sample(id)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const next=id+i*span+j
        if(closed[next]||(!i&&!j))continue
        const len=step*(i&&j?Math.SQRT2:1)
        const dh=Math.abs(this.sample(next)-h)
        if(dh>curbHeight+.94*len)continue
        const c=cost[id]+len+dh*.44
        if(cost[next]<=c)continue
        const v=this.xy(next)
        if(!this.clear(p,v))continue
        cost[next]=c
        prev[next]=id
        queue.push({id:next,score:c+dist(v,goal)*1.08})
      }
    }
    return null
  }
}
