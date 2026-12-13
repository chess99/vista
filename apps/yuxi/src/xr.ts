import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, RingGeometry, Vector3
} from 'three'
import type { Engine } from './engine'
import type { HUD } from './ui/hud'
import type { Travel } from './travel'
import type { XZ } from './world/math'

const samples=53

function pointer(app:Engine,rig:Group,index:number,place:(p:XZ)=>void,next:(side:XRHandedness)=>void){
  const hand=app.renderer.xr.getController(index)
  const vertices=new Float32BufferAttribute(new Float32Array(3*samples),3)
  const g=new BufferGeometry()
  g.setAttribute('position',vertices)
  const arc=new Line(g,new LineBasicMaterial({color:'#fff3ca',depthWrite:false,transparent:true,opacity:.86}))
  arc.frustumCulled=false
  const mark=new Mesh(new RingGeometry(.154,.217,28),new MeshBasicMaterial({
    color:'#ffe196',side:DoubleSide,transparent:true,opacity:.94,depthWrite:false
  }))
  mark.rotation.x=-Math.PI/2
  arc.visible=false;mark.visible=false
  app.scene.add(arc,mark);rig.add(hand)
  let aim:XZ|undefined
  const handle=()=>{if(aim)place(aim)}
  const step=(e:{data:XRInputSource})=>next(e.data.handedness)
  hand.addEventListener('select',handle)
  hand.addEventListener('squeeze',step)
  const origin=new Vector3(),dir=new Vector3()
  return {
    update(){
      aim=undefined
      arc.visible=hand.visible;mark.visible=false
      if(!hand.visible)return
      const nav=app.zone.nav
      hand.getWorldPosition(origin);hand.getWorldDirection(dir).negate()
      let n=0
      for(let j=0;j<samples;j++){
        const t=.275*j
        const x=origin.x+dir.x*t,z=origin.z+dir.z*t
        const y=origin.y+dir.y*t-.066*t*t
        const h=Math.max(nav.height(x,z),nav.min)
        vertices.setXYZ(j,x,Math.max(h+.052,y),z);n=j+1
        if(y<=h+.065){
          if(j>2&&nav.open(x,z)){
            aim=[x,z]
            mark.position.set(x,h+.063,z)
            mark.visible=true
          }
          break
        }
      }
      g.setDrawRange(0,n);vertices.needsUpdate=true
      arc.material.color.set(aim?'#fff3ca':'#ec845b')
    },
    release(){
      hand.removeEventListener('select',handle)
      hand.removeEventListener('squeeze',step)
      rig.remove(hand);app.scene.remove(arc,mark)
      g.dispose();arc.material.dispose();mark.geometry.dispose();mark.material.dispose()
    }
  }
}
async function enter(app:Engine,travel:Travel,hud:HUD){
  const {xr}=app.renderer
  if(!navigator.xr||xr.isPresenting||app.busy)return
  let session:XRSession
  try{
    session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
  }catch{
    hud.toast('头显未连接或未允许进入 VR')
    return
  }
  travel.cancel();travel.release()
  if(app.pose.air)travel.fly(false)
  travel.enabled=false
  const rig=new Group(),p=app.pose
  const {camera,scene}=app
  const nav=app.zone.nav
  const {x,z,yaw}=p
  scene.add(rig);rig.add(camera)
  camera.position.set(0,0,0);camera.quaternion.identity()
  rig.position.set(x,nav.height(x,z),z);rig.rotation.y=-yaw
  let canTurn=true,disposed=false
  const mark=new Vector3()
  const recenter=([x,z]:XZ)=>{
    mark.copy(camera.position).applyQuaternion(rig.quaternion)
    rig.position.set(x-mark.x,nav.height(x,z),z-mark.z)
    rig.updateMatrixWorld()
    Object.assign(app.pose,{x,z,y:nav.height(x,z)+1.65,yaw:-rig.rotation.y})
    travel.markNearby([x,z],2.9)
    app.zone.onWalk?.(x,z)
  }
  const next=(hand:XRHandedness)=>{
    const spots=app.zone.dest.spots
    const i=(travel.current+(hand==='left'?-1:1)+spots.length)%spots.length
    const {pos,look}=spots[i]
    rig.rotation.y=-Math.atan2(look[0]-pos[0],pos[1]-look[2])
    recenter(pos)
  }
  const rays=[0,1].map(i=>pointer(app,rig,i,recenter,next))
  app.xrStep=()=>{
    let turn=0
    for(const input of session.inputSources){
      const axis=input.gamepad?.axes[2]??0
      if(Math.abs(axis)>Math.abs(turn))turn=axis
    }
    if(Math.abs(turn)<.25)canTurn=true
    if(canTurn&&Math.abs(turn)>.76){
      canTurn=false
      const at=camera.getWorldPosition(new Vector3())
      rig.rotation.y-=Math.sign(turn)*Math.PI/6
      recenter(nav.open(at.x,at.z)?[at.x,at.z]:[p.x,p.z])
    }
    rig.updateMatrixWorld()
    for(const ray of rays)ray.update()
  }
  function finish(){
    if(disposed)return
    disposed=true
    app.xrStep=undefined
    for(const ray of rays)ray.release()
    const facing=camera.getWorldDirection(new Vector3())
    app.pose.yaw=Math.atan2(facing.x,-facing.z)
    app.pose.pitch=-.079
    scene.add(camera);scene.remove(rig)
    xr.enabled=false
    travel.enabled=true
    app.resize();app.sync()
    app.sky.tick(app.camera.position,0,true)
    requestAnimationFrame(()=>app.resize())
    xr.removeEventListener('sessionend',finish)
  }
  try{
    xr.enabled=true
    xr.setReferenceSpaceType('local-floor')
    xr.setFramebufferScaleFactor(.79)
    xr.setFoveation(.69)
    xr.addEventListener('sessionend',finish)
    await xr.setSession(session)
  }catch{
    await session.end().catch(()=>{})
    finish()
    hud.toast('无法启动沉浸模式，已返回网页')
  }
}
export async function detectXR(app:Engine,travel:Travel,hud:HUD){
  if(!window.isSecureContext||!navigator.xr)return
  const supported=await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false)
  if(supported)hud.enableVR(()=>{void enter(app,travel,hud)})
}
