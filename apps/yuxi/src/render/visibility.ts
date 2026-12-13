import {
  Box3, DynamicDrawUsage, Frustum, Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry, type Object3D,
  type PerspectiveCamera
} from 'three'

interface Section {
  bounds:Box3
  offset:number
  count:number
  visible:boolean
}

/**
 * Reuse one index buffer per surface. Static cells outside both the camera and
 * its planar reflection can be skipped without creating hundreds of draw calls.
 * Always restore the full index buffer for shadow passes and Blender interchange.
 */
class DrawList {
  private source:Uint16Array|Uint32Array
  private cells:Section[]=[]
  constructor(readonly geometry:BufferGeometry,size:number){
    const index=geometry.index!
    const points=geometry.getAttribute('position').array
    const inputs=index.array as Uint16Array|Uint32Array
    index.setUsage(DynamicDrawUsage)
    this.source=inputs instanceof Uint16Array?new Uint16Array(inputs.length):new Uint32Array(inputs.length)
    const lookup=new Map<number,number>()
    const ids=new Uint32Array(inputs.length/3)
    for(let k=0;k<inputs.length;k+=3){
      const p=inputs[k]*3
      const tile=Math.floor(points[p]/size)+4096*Math.floor(points[p+2]/size)
      let id=lookup.get(tile)
      if(id===undefined){
        id=this.cells.length
        this.cells.push({bounds:new Box3(),offset:0,count:0,visible:true})
        lookup.set(tile,id)
      }
      const block=this.cells[id]
      ids[k/3]=id
      block.count+=3
      const {min,max}=block.bounds
      for(let i=k;i<k+3;i++){
        const q=inputs[i]*3,x=points[q],y=points[q+1],z=points[q+2]
        if(x<min.x)min.x=x;if(x>max.x)max.x=x
        if(y<min.y)min.y=y;if(y>max.y)max.y=y
        if(z<min.z)min.z=z;if(z>max.z)max.z=z
      }
    }
    // Two passes keep the per-triangle scratch space to one integer. Each cell
    // writes into its own range of the typed array.
    let offset=0
    const cursor=new Uint32Array(this.cells.length)
    for(const [id,cell] of this.cells.entries()){
      cell.bounds.expandByScalar(.39)
      cell.offset=offset;cursor[id]=offset
      offset+=cell.count
    }
    for(let k=0;k<inputs.length;k+=3){
      const id=ids[k/3],dst=cursor[id]
      this.source[dst]=inputs[k]
      this.source[dst+1]=inputs[k+1]
      this.source[dst+2]=inputs[k+2]
      cursor[id]+=3
    }
    inputs.set(this.source)
  }
  cull(eye?:Frustum,water?:Frustum){
    let changed=false
    for(const part of this.cells){
      const show=!eye||eye.intersectsBox(part.bounds)||!!water?.intersectsBox(part.bounds)
      if(show!==part.visible){part.visible=show;changed=true}
    }
    if(!changed)return
    const index=this.geometry.index!
    let offset=0
    for(const part of this.cells){
      if(!part.visible)continue
      index.array.set(this.source.subarray(part.offset,part.offset+part.count),offset)
      offset+=part.count
    }
    this.geometry.setDrawRange(0,offset)
    if(offset){
      index.clearUpdateRanges()
      index.addUpdateRange(0,offset)
      index.needsUpdate=true
    }
  }
}
export class Visibility {
  private eye=new Frustum()
  private reflected=new Frustum()
  private matrix=new Matrix4()
  private flip=new Matrix4().makeScale(1,-1,1)
  private draws:DrawList[]=[]
  private lastPosition=new Vector3(Infinity,0,0)
  private lastFacing=new Quaternion()
  private fov=0
  private aspect=0
  private full=true
  constructor(group:Object3D,private water:boolean){
    group.updateWorldMatrix(true,true)
    const origin=new Matrix4()
    group.traverse(obj=>{
      if(!(obj instanceof Mesh)||obj.geometry.userData.shared||obj.material.transparent||
        (obj.geometry.index?.count??0)<23500||!obj.matrixWorld.equals(origin))return
      this.draws.push(new DrawList(obj.geometry,obj.name==='远山'?102:obj.name==='地表'?19:13))
    })
  }
  update(camera:PerspectiveCamera,full:boolean,waterY=0){
    if(full){
      if(!this.full)this.draws.forEach(draw=>draw.cull())
      this.full=true
      return
    }
    if(!this.full&&this.lastPosition.equals(camera.position)&&this.lastFacing.equals(camera.quaternion)
      &&this.fov===camera.fov&&this.aspect===camera.aspect)return
    this.lastPosition.copy(camera.position);this.lastFacing.copy(camera.quaternion)
    this.fov=camera.fov;this.aspect=camera.aspect
    this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    this.eye.setFromProjectionMatrix(this.matrix)
    if(this.water){
      this.flip.elements[13]=2*waterY
      this.reflected.setFromProjectionMatrix(this.matrix.multiply(this.flip))
    }
    for(const draw of this.draws)draw.cull(this.eye,this.water?this.reflected:undefined)
    this.full=false
  }
}
