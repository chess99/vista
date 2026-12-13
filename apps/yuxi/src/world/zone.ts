import {
  BufferGeometry, Group, Material, Mesh, SkinnedMesh, InstancedMesh, Points, MeshBasicMaterial,
  PlaneGeometry, type Texture, type Object3D
} from 'three'
import { Visibility } from '../render/visibility'
import { Grove } from './flora'
import { Builder } from './mesh'
import { Passing } from './passing'
import { Navigation } from './navigation'
import type { Atmosphere } from '../render/appearance'
import { model, paintTexture } from '../render/assets'
import { Lake, type LakeStyle, type Watercourse } from '../render/lake'
import { groundMesh, panorama, natural, type TerrainLook } from '../render/terrain'
import { Random, type Point, type Paint, type XZ } from './math'
import type { Destination, Surface } from './types'

export type Animate=(t:number,dt:number)=>void
export class Zone {
  readonly group=new Group()
  readonly b=new Builder()
  readonly nav=new Navigation()
  readonly passing=new Passing(this.nav)
  readonly rng:Random
  readonly grove:Grove
  readonly animate:Animate[]=[]
  readonly privateMaterials=new Set<Material>()
  readonly surfaces=new Map<string,Material>()
  surface(key:string,m:Material){
    this.privateMaterials.add(m);this.surfaces.set(key,m);return key
  }
  readonly textures=new Set<Texture>()
  ride?:{label:string;spot:number;seat?:number;position:(t:number)=>Point;board?:()=>void;leave?:()=>void;yaw:number;pitch:number;heading?:(t:number)=>number}
  /** Optional approach bends used only on the automatic tour. */
  readonly via=new Map<number,XZ[]>()
  /** Places to keep in frame during a sideways move, keyed by arrival index. */
  readonly framing=new Map<number,(x:number,z:number)=>Point|undefined>()
  canopyAt?:(x:number,y:number,z:number)=>number
  onWalk?:(x:number,z:number)=>void
  note?:(index:number)=>void
  lake?:Lake
  visibility!:Visibility
  channel?:Watercourse
  private style?:LakeStyle
  private look:TerrainLook=natural
  private beauty=new Map<string,Material>()
  constructor(readonly dest:Destination,readonly sky:Atmosphere,readonly low:boolean){
    this.group.name=dest.id
    this.rng=new Random([...dest.id].reduce((k,c)=>Math.imul(31,k)+c.charCodeAt(0),19))
    this.grove=new Grove(this.b,this.nav,this.rng,low)
  }
  land(height:Surface,look?:TerrainLook,water?:LakeStyle){
    this.nav.ground=height
    if(look)this.look=look
    this.style=water
    if(!water)this.nav.min=-250
  }
  get h(){return this.nav.ground}
  private own(m:Material){
    this.privateMaterials.add(m);return m
  }
  private createLabel(name:string,fg:string,bg:string,ratio:number){
    const w=Math.min(1536,Math.round(320*ratio)),h=320
    const t=paintTexture(w,h,ctx=>{
      if(bg!=='transparent'){
        ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
        ctx.strokeStyle=fg;ctx.lineWidth=4
        ctx.strokeRect(12,12,w-24,h-24)
        ctx.lineWidth=1.6;ctx.strokeRect(22,22,w-44,h-44)
      }
      ctx.fillStyle=fg
      const vertical=ratio<.6
      const size=vertical?Math.min(w*.8,h/(name.length+1)):Math.min(h*.78,w/(name.length+.64))
      ctx.font=size+'px YuxiBrush,KaiTi,serif'
      ctx.textAlign='center';ctx.textBaseline='middle'
      if(vertical)Array.from(name).forEach((c,i)=>ctx.fillText(c,w*.5,h*.5+(i-(name.length-1)*.5)*size*1.03))
      else ctx.fillText(name,w*.5,h*.499)
    })
    this.textures.add(t)
    const m=new MeshBasicMaterial({map:t,alphaTest:.3})
    this.own(m)
    return m
  }
  label(text:string,p:Point,w:number,h:number,yaw=0,fg='#f4cc76',bg='#292e32',pitch=0){
    const key=[text,fg,bg,w,h].join('|')
    if(!this.beauty.has(key))this.beauty.set(key,this.createLabel(text,fg,bg,w/h))
    const mesh=new Mesh(new PlaneGeometry(w,h),this.beauty.get(key))
    mesh.position.set(...p);mesh.rotation.set(pitch,yaw,0,'YXZ')
    mesh.name=text
    this.group.add(mesh)
    return mesh
  }
  prop(name:string,p:Point,yaw=0,scale=1,parent:Object3D=this.group){
    const mesh=new Mesh(model(name),this.sky.get(name==='oxTable'?'verdigris':name==='anomalocaris'?'shell':'model'))
    mesh.position.set(...p);mesh.rotation.y=yaw;mesh.scale.setScalar(scale)
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=name
    parent.add(mesh)
    return mesh
  }
  rock(x:number,z:number,w:number,h:number,d:number,y=this.h(x,z),color:Paint='#a4927b',block=true){
    const r=this.rng
    this.b.oval(x,y,z,w,h,d,color,'rock',w<.44?7:11,w<.44?4:7,r.range(.1,.29),r.range(-.32,.32))
    if(block&&w>.47&&h>.4)this.nav.disk(x,z,Math.max(w,d)*.88+.13)
  }
  finish(){
    this.sky.shared.mist.value=this.dest.mist??1
    this.sky.bakeLights(this.b.lights,!!this.style)
    const mountains=panorama(this.group,this.sky,this.dest,this.low)
    this.own(mountains.material)
    const land=groundMesh(this.group,this.sky,this.h,this.look,this.low)
    this.own(land.material)
    if(this.style){
      this.lake=new Lake(this.sky,this.h,this.style,this.low,this.channel)
      this.group.add(this.lake.mesh);this.own(this.lake.mesh.material)
    }
    this.b.finish(this.group,key=>this.surfaces.get(key)??this.sky.get(key))
    const foliage=new Group()
    this.grove.finish(foliage,this.sky)
    this.group.add(foliage)
    for(const child of foliage.children)this.own((child as Mesh).material as Material)
    this.visibility=new Visibility(this.group,!!this.lake)
  }
  dispose(){
    const geo=new Set<BufferGeometry>()
    this.group.traverse(obj=>{
      if(obj instanceof SkinnedMesh)obj.skeleton.dispose()
      if(obj instanceof InstancedMesh)obj.dispose()
      if((obj instanceof Mesh||obj instanceof Points)&&!obj.geometry.userData.shared)geo.add(obj.geometry)
    })
    geo.forEach(g=>g.dispose())
    this.textures.forEach(t=>t.dispose());this.privateMaterials.forEach(m=>m.dispose())
    this.lake?.dispose();this.group.removeFromParent();this.group.clear()
  }
}
