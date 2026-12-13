import { Color, Float32BufferAttribute, ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShapePath } from 'three'
import type { Point } from './math'
import type { Zone } from './zone'
import shapes from './outlines.json'

const outlines:Record<string,number[][]>=shapes

/** Solid, independently spaced channel letters. Local face is +Z; coordinates are world metres. */
export function letters(zone:Zone,text:string,p:Point,width:number,height:number,yaw=0,color='#fff7dc',depth=.071,lit:boolean|'roof'=false){
  const chars=Array.from(text)
  if(chars.some(ch=>ch!==' '&&!outlines[ch])){
    return zone.label(text,p,width,height,yaw,color,'transparent')
  }
  const path=new ShapePath()
  const advance=width/chars.length
  const solids=[]
  for(const [idx,ch] of chars.entries()){
    const offset=advance*(idx+.5)-width*.5
    const spec=lit==='roof'?outlines[ch+'-roof']:undefined
    for(const part of spec??outlines[ch]??[]){
      for(let j=0;j<part.length;){
        const op=part[j++]
        const getX=()=>offset+(part[j++]-500)*advance*.001
        const getY=()=>(part[j++]-380)*height*.001
        if(op===0)path.moveTo(getX(),getY())
        else if(op===1)path.lineTo(getX(),getY())
        else if(op===2)path.quadraticCurveTo(getX(),getY(),getX(),getY())
        else path.bezierCurveTo(getX(),getY(),getX(),getY(),getX(),getY())
      }
      path.currentPath?.closePath()
    }
    solids.push(...path.toShapes(false));path.subPaths.length=0
  }
  const bevel=Math.min(.007,height*.005,depth*.06)
  const g=new ExtrudeGeometry(solids,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:3})
  g.center()
  if(lit){
    const normals=g.getAttribute('normal')
    const tint=new Float32Array(normals.count*3)
    for(let i=0;i<normals.count;i++){
      const nz=normals.getZ(i)
      const face=Math.max(0,nz)**.42
      tint[i*3]=.07+.93*face;tint[i*3+1]=.082+.918*face;tint[i*3+2]=.092+.908*face
    }
    g.setAttribute('color',new Float32BufferAttribute(tint,3))
  }
  const m=lit?new MeshBasicMaterial({color,vertexColors:true}):new MeshStandardMaterial({color,roughness:.43,metalness:.14,emissive:new Color(color).multiplyScalar(.126)})
  m.name='sign · '+text
  zone.privateMaterials.add(m)
  const mesh=new Mesh(g,m)
  mesh.name='字标 · '+text
  mesh.castShadow=true;mesh.receiveShadow=true
  mesh.position.set(...p);mesh.rotation.y=yaw
  zone.group.add(mesh)
  return mesh
}
