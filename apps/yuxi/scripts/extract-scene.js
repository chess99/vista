import { BufferGeometry, Color, Matrix4, Matrix3, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { aerial } from '../src/world/aerial.ts'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

/** Keep repeated fixtures as two editable, coloured mesh batches on interchange.
 * Blender's glTF importer varies in support for per-instance colours. */
function expandedGeometry(obj){
  const input=obj.geometry,attr=input.attributes,n=attr.position.count
  const g=new BufferGeometry(),index=input.index
  const vertices=new Float32BufferAttribute(obj.count*n*3,3)
  const normals=new Float32BufferAttribute(obj.count*n*3,3)
  const colors=new Float32BufferAttribute(obj.count*n*3,3)
  const uv=attr.uv&&new Float32BufferAttribute(obj.count*n*2,2)
  const faces=[]
  const matrix=new Matrix4(),normal=new Matrix3(),tint=new Color(),v=new Vector3()
  for(let i=0;i<obj.count;i++){
    const base=i*n
    obj.getMatrixAt(i,matrix);normal.getNormalMatrix(matrix)
    if(obj.instanceColor)obj.getColorAt(i,tint)
    for(let j=0;j<n;j++){
      v.fromBufferAttribute(attr.position,j).applyMatrix4(matrix)
      vertices.setXYZ(base+j,v.x,v.y,v.z)
      v.fromBufferAttribute(attr.normal,j).applyNormalMatrix(normal)
      normals.setXYZ(base+j,v.x,v.y,v.z)
      if(attr.color)v.fromBufferAttribute(attr.color,j)
      else v.setScalar(1)
      colors.setXYZ(base+j,v.x*tint.r,v.y*tint.g,v.z*tint.b)
      if(uv)uv.setXY(base+j,attr.uv.getX(j),attr.uv.getY(j))
    }
    if(index)for(let j=0;j<index.count;j++)faces.push(base+index.getX(j))
  }
  g.setAttribute('position',vertices);g.setAttribute('normal',normals);g.setAttribute('color',colors)
  if(uv)g.setAttribute('uv',uv)
  if(index)g.setIndex(faces)
  return g
}

/** Freeze model transforms and hand the meshes and authored camera poses to Blender. */
export async function extract(app,destinations,id){
  app.frozen=true
  const dest=destinations.find(d=>d.id===id)
  if(!dest)throw new Error('未知景区 '+id)
  if(app.zone.dest!==dest)await app.visit(dest)
  app.goto(0)
  app.sky.shared.clock.value=.572
  app.draw(.033,true)
  const cameras=dest.spots.map((s,i)=>{
    app.goto(i)
    return {...app.pose,name:s.title,fov:app.camera.fov}
  })
  const over=aerial(id,false)
  if(over){
    const [x,y,z]=over.point
    app.place([x,z],over.focus,Math.max(app.zone.nav.height(x,z)+6,y),true)
    cameras.push({...app.pose,name:'鸟瞰',fov:app.camera.fov})
  }
  const {group}=app.zone
  group.updateWorldMatrix(true,true)
  const output=new Group(),materials=new Map(),classes={},shared=new Map(),spots=[]
  group.traverse(obj=>{
    if(obj.isPointLight)spots.push({pos:obj.getWorldPosition(new Vector3()).toArray(),color:obj.color.toArray(),power:obj.intensity})
    if(!obj.isMesh||!obj.visible)return
    const m=obj.material
    const key=m.name||obj.name||'plain'
    if(m.isShaderMaterial&&!['水面','远山','镜田','山谷低云','飞瀑','jets'].includes(key))return
    if(key.includes('shade'))return
    const textured=m.map&&('toDataURL' in m.map.image||m.map.image instanceof HTMLImageElement)
    const useTexture=textured&&!['slatePath','oxide','greenStone','blackCliff','oak','mossyOak','斜岩水膜','rock','meadow','cedar','bark','wood','brick','walls','pavers','tiles','slate','earth','plaster','gravel','straw','sand'].includes(key)
    const materialKey=key+(useTexture?m.map.uuid:'')+(m.color?.getHexString()??'')
    const glass=key==='glazing'||key==='cabinet-glass'||key==='cabinet-shadow'
    const blendGlass=glass||m.transparent&&!m.isShaderMaterial&&m.opacity<.991
    if(!materials.has(materialKey)){
      const mat=new MeshStandardMaterial({
        name:key,vertexColors:!!obj.geometry.getAttribute('color'),
        transparent:blendGlass,opacity:glass?Math.min(.22,m.opacity):blendGlass?m.opacity:1,
        side:DoubleSide,color:m.color||0xffffff,roughness:m.roughness??.76,metalness:m.metalness??0,
        alphaTest:useTexture&&!blendGlass?m.alphaTest:0,map:useTexture?m.map:null,
        emissive:key.startsWith('lit')?m.color:m.emissive??0x000000
      })
      materials.set(materialKey,mat)
    }
    if(!shared.has(obj.geometry)){
      const g=obj.geometry.clone()
      // Contours wind clockwise in x/z. A glass surface must face upwards for refraction.
      if(key==='镜田'&&g.index){
        const ix=g.index.array
        for(let i=0;i<ix.length;i+=3){
          const j=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=j
        }
      }
      for(const k of Object.keys(g.attributes))if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k)
      // glTF requires float normals and does not have a half-float colour type.
      for(const key of ['normal','color']){
        const a=obj.geometry.getAttribute(key)
        if(!a||(!a.normalized&&!a.isFloat16BufferAttribute))continue
        const full=new Float32BufferAttribute(a.count*a.itemSize,a.itemSize)
        for(let i=0;i<a.count;i++)full.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i))
        g.setAttribute(key,full)
      }
      if(obj.isSkinnedMesh){
        // The local Blender document opens at the pose that was visible during capture.
        const positions=g.getAttribute('position'),normals=g.getAttribute('normal')
        const p=new Vector3(),tip=new Vector3()
        for(let i=0;i<positions.count;i++){
          p.fromBufferAttribute(positions,i)
          tip.fromBufferAttribute(normals,i).add(p)
          obj.applyBoneTransform(i,p);obj.applyBoneTransform(i,tip)
          tip.sub(p).normalize()
          positions.setXYZ(i,p.x,p.y,p.z);normals.setXYZ(i,tip.x,tip.y,tip.z)
        }
      }
      const normals=g.getAttribute('normal')
      if(normals){
        for(let i=0;i<normals.count;i++){
          const x=normals.getX(i),y=normals.getY(i),z=normals.getZ(i)
          const length=Math.hypot(x,y,z)
          if(length<.000001)normals.setXYZ(i,0,1,0)
          else if(Math.abs(length-1)>.000001)normals.setXYZ(i,x/length,y/length,z/length)
        }
      }
      shared.set(obj.geometry,g)
    }
    const geom=obj.isInstancedMesh?expandedGeometry(obj):shared.get(obj.geometry)
    const mesh=new Mesh(geom,materials.get(materialKey))
    obj.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale)
    mesh.name=obj.name||key
    mesh.userData={kind:key,original:mesh.name}
    classes[key]=(classes[key]||0)+1
    output.add(mesh)
  })
  const binary=await new GLTFExporter().parseAsync(output,{binary:true,onlyVisible:true,trs:true})
  for(let i=0;i<binary.byteLength;i+=3*1024*1024){
    const chunk=await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(String(reader.result).split(',')[1])
      reader.onerror=reject
      reader.readAsDataURL(new Blob([binary.slice(i,i+3*1024*1024)]))
    })
    await window.sendGLB(chunk)
  }
  return {id,name:dest.name,district:dest.district,area:dest.area,description:dest.summary,cameras,classes,lights:spots,
    viewpointCount:dest.spots.length,coord:dest.coord,bearing:dest.bearing,elevation:dest.elevation,
    sun:new Vector3().copy(app.sky.shared.sunVec.value).toArray()}
}
