import { Matrix4, Vector3, Ray, Triangle } from 'three'

/** Intersect the rendered surfaces, independently of the 2-D route graph. */
export function scan(app,travel){
  const {group,dest,nav}=app.zone
  const saved=travel.change
  travel.change=undefined
  const say=travel.say
  travel.say=()=>{}
  const cells=new Map(),samples=[]
  let segment=0,previous
  function put(t,fixed=false){
    const {x,y,z,yaw,pitch}=app.pose
    if(!fixed&&previous&&Math.hypot(x-previous.x,y-previous.y,z-previous.z)<.184)return
    const eye=new Vector3(x,y,z)
    const ray=new Ray(eye,new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)))
    const q={x,y,z,ray,segment,t,fixed,surface:'',distance:Infinity,closest:Infinity,clip:'',ground:nav.height(x,z),floor:-Infinity}
    previous=q
    const id=Math.floor(x)+Math.floor(z)*8192
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(q)
    samples.push(q)
  }
  for(segment=0;segment<dest.spots.length;segment++){
    previous=null
    travel.reset(segment);app.sync();put(0,true)
    travel.startTour()
    for(let j=0;j<3000&&(j===0||travel.target!==null)&&travel.tour;j++){
      travel.tick(1/30)
      put((j+1)/30)
    }
    travel.cancel()
  }
  travel.change=saved;travel.say=say
  app.draw(0,true)
  group.updateWorldMatrix(true,true)
  const v=new Vector3(),tip=new Vector3(),tmp=new Vector3()
  const tri=new Triangle(),{a,b,c}=tri,foot=new Ray(new Vector3(),new Vector3(0,-1,0))
  const identity=new Matrix4()
  let n=0
  group.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||o.material.transparent||
       o.name==='远山'||o.name==='水面'||o.name.startsWith('植被')||o.material.alphaTest>.01||
       ['frond','smallLeaf','edgeLight','festoon','blade'].includes(o.name))return
    const g=o.geometry,idx=g.index?.array,p=g.getAttribute('position')
    if(!p)return
    const count=idx?.length??p.count,translate=!o.matrixWorld.equals(identity)
    const at=(v,i)=>{v.fromBufferAttribute(p,idx?idx[i]:i);if(translate)v.applyMatrix4(o.matrixWorld)}
    for(let j=0;j<count;j+=3){
      at(a,j);at(b,j+1);at(c,j+2)
      const x0=Math.floor(Math.min(a.x,b.x,c.x)-.74),x1=Math.floor(Math.max(a.x,b.x,c.x)+.74)
      const z0=Math.floor(Math.min(a.z,b.z,c.z)-.74),z1=Math.floor(Math.max(a.z,b.z,c.z)+.74)
      const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
      if((x1-x0)*(z1-z0)>125000)continue
      for(let h=z0;h<=z1;h++)for(let u=x0;u<=x1;u++){
        const near=cells.get(u+h*8192)
        if(!near)continue
        for(let k=0;k<near.length;k++){
          const s=near[k]
          if(y1<s.ground-.81||y0>s.y+.726)continue
          if(y1>=s.y-.734&&y0<=s.y+.732){
            const hit=s.ray.intersectTriangle(a,b,c,false,tip)
            if(hit){
              const d=s.ray.origin.distanceTo(tip)
              if(d<s.distance){s.distance=d;s.surface=o.name}
            }
            if(y1>=s.y-.138&&y0<=s.y+.138){
              tri.closestPointToPoint(s.ray.origin,v)
              const d=s.ray.origin.distanceTo(v)
              if(d<s.closest){s.closest=d;s.clip=o.name}
            }
          }
          if(y1>s.ground-.741&&y0<s.ground+.617){
            foot.origin.set(s.x,s.ground+.615,s.z)
            if(foot.intersectTriangle(a,b,c,false,tmp))if(tmp.y>s.floor){s.floor=tmp.y;s.groundMaterial=o.name}
          }
          n++
        }
      }
    }
  })
  const problems=[],footing=[]
  const round=x=>Math.round(x*100)/100
  for(const s of samples){
    const pos=[s.segment,round(s.t),round(s.x),round(s.y),round(s.z)]
    const clip=s.closest<.114
    if(clip||s.distance<(s.fixed?.741:.349)){
      const key=clip?s.clip:s.surface
      if(!problems.some(a=>a[0]===s.segment&&a[5]===key&&Math.abs(a[1]-s.t)<.334)){
        problems.push([...pos,key,clip?'clip':'sight',round(clip?s.closest:s.distance)])
      }
    }
    if(s.floor<s.ground-.238||s.floor>s.ground+.424){
      if(!footing.some(a=>a[0]===s.segment&&Math.abs(a[1]-s.t)<.64)){
        footing.push([...pos,Number.isFinite(s.floor)?round(s.floor-s.ground):'gap',s.groundMaterial])
      }
    }
  }
  return {n,samples:samples.length,problems,footing}
}
