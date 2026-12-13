import { BufferGeometry, Color, DataUtils, Float16BufferAttribute, Float32BufferAttribute, Int16BufferAttribute, Matrix4, Mesh, Object3D, Vector3, type Material } from 'three'
import { spans } from '../render/craft'
import { clamp, cos, pi, sin, tau, type Paint, type Point } from './math'

const noUV=new Set(['plain','glass','steel','glazing','lantern','festoon','edgeLight','ceilingLamp','displayCase','glaze','facade','model'])
const colors=new Map<string,Color>()
const ink=(v:Paint)=>{
  if(typeof v!=='string') return v
  if(!colors.has(v))colors.set(v,new Color(v))
  return colors.get(v)!
}
export type Palette=(name:string)=>Material
type V=Vector3
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const up=vec(0,1,0), right=vec(1)
export const surfaces:Record<string,number>={
  ...spans,plain:1,rock:3.2,cedar:2.6,bark:2.8,sand:4,wood:3.6,earth:3,plaster:3.6,
  meadow:4,tiles:2,brick:2.6,walls:2.8,pavers:3.5,slate:3.4,gravel:3,straw:2.6
}

/** CPU-side mesh batches. Separate UVs by face, keep each surface to a single draw per chunk. */
export class Geometry {
  points:number[]=[]
  normals:number[]=[]
  colors:number[]=[]
  uvs:number[]=[]
  faces:number[]=[]
  private readonly textured:boolean
  constructor(readonly name:string){this.textured=!noUV.has(name)&&!name.startsWith('lit#')}
  put(p:V,n:V,c:Paint,u=0,v=0,shade=1){
    const rgb=ink(c)
    this.points.push(p.x,p.y,p.z)
    this.normals.push(n.x,n.y,n.z)
    this.colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade)
    if(this.textured)this.uvs.push(u,v)
  }
  get count(){return this.points.length/3}
  grid(base:number,w:number,flip=false){
    if(flip)this.faces.push(base,base+w,base+1,base+1,base+w,base+w+1)
    else this.faces.push(base,base+1,base+w,base+1,base+w+1,base+w)
  }
  surface(a:V,b:V,c:V,d:V|null,paint:Paint,uv?:number[]){
    const i=this.count
    const n=vec().subVectors(b,a).cross(vec().subVectors(c,a)).normalize()
    const k=surfaces[this.name]??1
    const w=uv?1:a.distanceTo(b)/k,h=uv?1:a.distanceTo(d??c)/k
    const t=uv??[0,0,w,0,w,h,0,h]
    this.put(a,n,paint,t[0],t[1]);this.put(b,n,paint,t[2],t[3])
    this.put(c,n,paint,t[4],t[5])
    this.faces.push(i,i+1,i+2)
    if(d){this.put(d,n,paint,t[6],t[7]);this.faces.push(i,i+2,i+3)}
  }
  build(){
    const g=new BufferGeometry()
    // Retain full spatial and texture precision. Unit normals need only signed short
    // storage. Half-float colours preserve highlights above 1 and detail in dark pigments.
    const normal=new Int16BufferAttribute(this.normals.length,3,true)
    const color=new Float16BufferAttribute(this.colors.length,3)
    const snorm=normal.array,linear=color.array
    for(let i=0;i<this.normals.length;i++){
      snorm[i]=Math.round(clamp(this.normals[i],-1,1)*32767)
      linear[i]=DataUtils.toHalfFloat(this.colors[i])
    }
    g.setAttribute('position',new Float32BufferAttribute(this.points,3))
    g.setAttribute('normal',normal)
    g.setAttribute('color',color)
    if(this.textured)g.setAttribute('uv',new Float32BufferAttribute(this.uvs,2))
    g.setIndex(this.faces)
    g.computeBoundingSphere()
    return g
  }
}
export class Builder {
  readonly lights:[number,number,number,number][]=[]
  light(x:number,y:number,z:number,power=1){
    const p=this.point(x,y,z)
    this.lights.push([p.x,p.y,p.z,power])
  }
  private batches=new Map<string,Geometry>()
  private transform=new Matrix4()
  private transformed=false
  batch(name='plain'){
    if(!this.batches.has(name))this.batches.set(name,new Geometry(name))
    return this.batches.get(name)!
  }
  /** Rotation about +Y. A facade facing +Z turns towards +X at +PI/2. */
  at(x:number,y:number,z:number,angle:number,draw:()=>void,s=1){
    const prev=this.transform,was=this.transformed
    const m=new Matrix4().makeRotationY(angle)
    if(s!==1)m.scale(vec(s,s,s))
    this.transform=prev.clone().multiply(m.setPosition(x,y,z))
    this.transformed=true
    draw()
    this.transform=prev
    this.transformed=was
  }
  point(x:number,y:number,z:number){
    return this.transformed?vec(x,y,z).applyMatrix4(this.transform):vec(x,y,z)
  }
  quad(a:Point,b:Point,c:Point,d:Point,paint:Paint,mat='plain',uv?:number[]){
    this.batch(mat).surface(this.point(...a),this.point(...b),this.point(...c),this.point(...d),paint,uv)
  }
  tri(a:Point,b:Point,c:Point,paint:Paint,mat='plain'){
    this.batch(mat).surface(this.point(...a),this.point(...b),this.point(...c),null,paint)
  }
  private solid(center:V,ax:V,ay:V,az:V,paint:Paint,mat:string){
    const p:V[]=[]
    for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1])
      p.push(center.clone().addScaledVector(ax,i).addScaledVector(ay,j).addScaledVector(az,k))
    const batch=this.batch(mat)
    for(const [a,b,c,d] of [[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]])
      batch.surface(p[a],p[b],p[c],p[d],paint)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,paint:Paint,mat='plain',yaw=0){
    const p=this.point(x,y,z),cx=cos(yaw),sx=sin(yaw)
    const ax=this.point(x+w*.5*cx,y,z-w*.5*sx).sub(p),ay=this.point(x,y+h*.5,z).sub(p),az=this.point(x+d*.5*sx,y,z+d*.5*cx).sub(p)
    this.solid(p,ax,ay,az,paint,mat)
  }
  beam(a:Point,b:Point,w:number,h:number,paint:Paint,mat='plain'){
    const p=this.point(...a),q=this.point(...b)
    const ax=q.clone().sub(p).multiplyScalar(.5)
    const az=vec().crossVectors(ax,Math.abs(ax.y)>ax.length()*.9999?right:up).normalize().multiplyScalar(w/2)
    const ay=vec().crossVectors(az,ax).normalize().multiplyScalar(h/2)
    this.solid(p.add(ax),ax,ay,az,paint,mat)
  }
  stick(a:Point,b:Point,r:number,s:number,paint:Paint,mat='plain',n=8,caps=true){
    const p=this.point(...a),q=this.point(...b)
    const axis=q.clone().sub(p),h=axis.length()
    if(h<1e-6)return
    const k=this.transformed?this.transform.getMaxScaleOnAxis():1
    r*=k;s*=k
    const batch=this.batch(mat),t=surfaces[mat]??1
    const v=axis.normalize(),u=vec().crossVectors(v,Math.abs(v.y)>.999?right:up).normalize()
    const z=vec().crossVectors(v,u)
    const start=batch.count
    for(let i=0;i<=n;i++){
      const angle=i*tau/n
      const rad=u.clone().multiplyScalar(cos(angle)).addScaledVector(z,sin(angle))
      const norm=rad.clone().addScaledVector(v,(r-s)/h).normalize()
      const x=(i/n)*pi*(r+s)/t
      batch.put(p.clone().addScaledVector(rad,r),norm,paint,x,0)
      batch.put(q.clone().addScaledVector(rad,s),norm,paint,x,h/t)
      if(i)batch.grid(start+2*i-2,2,true)
    }
    if(caps)for(const end of [0,1]){
      const base=batch.count
      const dir=v.clone().multiplyScalar(end?1:-1),radius=end?s:r
      for(let i=0;i<n;i++){
        const a=(end?1:-1)*i*tau/n
        const pt=(end?q:p).clone().addScaledVector(u,radius*cos(a)).addScaledVector(z,radius*sin(a))
        batch.put(pt,dir,paint,.5+cos(a)*radius/t,.5+sin(a)*radius/t)
        if(i>1)batch.faces.push(base,base+i-1,base+i)
      }
    }
  }
  cyl(x:number,y:number,z:number,r:number,h:number,paint:Paint,mat='plain',n=16,top=r){
    this.stick([x,y,z],[x,y+h,z],r,top,paint,mat,n)
  }
  line(points:Point[],r:number,paint:Paint,mat='plain',n=6){
    for(let i=1;i<points.length;i++)this.stick(points[i-1],points[i],r,r,paint,mat,n,false)
  }
  oval(x:number,y:number,z:number,rx:number,ry:number,rz:number,paint:Paint,mat='plain',n=10,m=6,rough=0,tilt=0){
    const batch=this.batch(mat)
    const start=batch.count,k=surfaces[mat]??1
    const tx=cos(tilt),ty=sin(tilt)
    for(let j=0;j<=m;j++){
      const a=(j/m-.5)*pi
      for(let i=0;i<=n;i++){
        const b=i*tau/n
        const dx=cos(a)*cos(b),dz=cos(a)*sin(b),dy=sin(a)
        const h=1+rough*(sin(3*dx+4*dz+8*dy+x)*.65+cos(5*dz+dx*4+z)*.35)
        const px=dx*rx*h,py=dy*ry*h
        const pt=this.point(x+px*tx-py*ty,y+px*ty+py*tx,z+dz*rz*h)
        const ny=dy/ry,nx=dx/rx
        const normal=vec(nx*tx-ny*ty,nx*ty+ny*tx,dz/rz).normalize()
        if(this.transformed)normal.transformDirection(this.transform)
        batch.put(pt,normal,paint,(i/n)*tau*rx/k,j/m*pi*ry/k,clamp(.87+dy*.21+(h-1)*.48,.5,1.12))
        if(j&&i){
          // At either pole the adjacent longitudinal points coincide.
          const a=start+(j-1)*(n+1)+i-1
          if(j!==1)batch.faces.push(a,a+n+1,a+1)
          if(j!==m)batch.faces.push(a+1,a+n+1,a+n+2)
        }
      }
    }
  }
  /** [radius,height] profile, bottom to lip. */
  turn(x:number,y:number,z:number,profile:[number,number][],paint:Paint,mat='plain',n=18){
    const batch=this.batch(mat)
    for(let j=1;j<profile.length;j++){
      const [r0,h0]=profile[j-1],[r1,h1]=profile[j]
      const start=batch.count
      for(let i=0;i<=n;i++){
        const a=i*tau/n,c=cos(a),s=sin(a)
        const normal=vec(c*(h1-h0),r0-r1,s*(h1-h0)).normalize()
        if(this.transformed)normal.transformDirection(this.transform)
        for(const [r,h] of [profile[j-1],profile[j]])batch.put(this.point(x+c*r,y+h,z+s*r),normal,paint,i/n,h)
        if(i)batch.grid(start+(i-1)*2,2)
      }
    }
  }
  finish(parent:Object3D,get:Palette,shadow=true){
    for(const [key,b] of this.batches){
      if(!b.count)continue
      const mesh=new Mesh(b.build(),get(key))
      mesh.name=key;mesh.castShadow=shadow&&key!=='glazing'&&key!=='festoon'&&!key.startsWith('lightWire');mesh.receiveShadow=shadow
      parent.add(mesh)
    }
    this.batches.clear()
  }
}
