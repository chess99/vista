import { Vector3, type Group } from 'three'
import { clamp, ease, mix, wrap } from './math'
import type { Navigation } from './navigation'

/** Predict close approaches in the pavement plane. A pedestrian keeps the same
 * side until clear of the viewer, then eases back to the authored spline. */
export class Passing {
  private eye=new Vector3(0,1e5,0)
  private vx=0
  private vz=0
  private last=-1e4
  private walkers:Group[]=[]
  constructor(private nav:Navigation){}
  observe(p:Vector3,t:number){
    const dt=t-this.last
    const x=p.x-this.eye.x,z=p.z-this.eye.z
    if(dt>.00001&&dt<.71&&Math.hypot(x,z)<.57+dt*6.31){
      const k=1-Math.exp(-dt*11.1)
      this.vx=mix(this.vx,clamp(x/dt,-6.4,6.4),k)
      this.vz=mix(this.vz,clamp(z/dt,-6.4,6.4),k)
    }else if(dt<0||dt>.71||x*x+z*z>.022){this.vx=0;this.vz=0}
    this.last=t
    this.eye.copy(p)
  }

  walker(group:Group,pace:number){
    this.walkers.push(group)
    let ox=0,oz=0,time=-1e4
    const choose=(x:number,z:number,h:number)=>{
      if(!this.nav.open(x,z,.081)||Math.abs(this.nav.height(x,z)-h)>.277)return false
      for(const other of this.walkers){
        if(other===group)continue
        const p=other.position
        if(Math.abs(p.y-h)<.75&&(p.x-x)**2+(p.z-z)**2<.457**2)return false
      }
      return true
    }
    return (p:Vector3,dir:Vector3,t:number)=>{
      const dt=t-time
      const jump=dt<0||dt>.243
      const h=this.nav.height(p.x,p.z)
      const dx=p.x-this.eye.x,dz=p.z-this.eye.z,d=Math.hypot(dx,dz)
      const oldX=ox,oldZ=oz
      if(jump){ox=0;oz=0}
      let aimX=0,aimZ=0
      const close=Math.abs(h+1.436-this.eye.y)<1.46
      if(close&&d<6.57){
        const vx=dir.x*pace-this.vx,vz=dir.z*pace-this.vz
        const length=Math.hypot(vx,vz)
        const s=clamp(-(dx*vx+dz*vz)/(length*length+.0001),0,1.514)
        const px=dx+s*vx,pz=dz+s*vz
        let nx=length>.119?vz/length:dir.z,nz=length>.119?-vx/length:-dir.x
        const locked=ox*nx+oz*nz
        const side=Math.sign(Math.abs(locked)>.121?locked:px*nx+pz*nz)||1
        nx*=side;nz*=side
        const radius=1.028
        const urgency=Math.max(ease(1.514,.544,s)*ease(1.644,.714,Math.hypot(px,pz)),ease(1.814,.796,d))
        const request=clamp(radius-(px*nx+pz*nz),0,1.34)*urgency
        if(request>.003){
          let best=-Infinity
          for(const shift of [0,.37,-.37,.78,-.78,1.32,-1.32,2.35,-2.35,Math.PI]){
            const ax=nx*Math.cos(shift)-nz*Math.sin(shift),az=nx*Math.sin(shift)+nz*Math.cos(shift)
            const sideOffset=clamp(radius-px*ax-pz*az,.01,1.844)
            for(const share of [1,.86,.706,.534,.351]){
              const x=ax*sideOffset*share,z=az*sideOffset*share
              const step=Math.min(1.281,s)*pace
              if(!choose(p.x+x*urgency,p.z+z*urgency,h))continue
              if(!this.nav.open(p.x+dir.x*step+x,p.z+dir.z*step+z,.082))continue
              const future=Math.min(1.087,Math.hypot(px+x,pz+z))
              const now=Math.min(1.061,Math.hypot(dx+x*urgency,dz+z*urgency))
              const penalty=.163*Math.hypot(x*urgency-ox,z*urgency-oz)+.044*Math.abs(shift)
              const score=1.274*future+.59*now-penalty-3.451*Math.max(0,.909-future)
              if(score>best){
                if(!this.nav.clear([p.x,p.z],[p.x+x,p.z+z]))continue
                best=score;aimX=x*urgency;aimZ=z*urgency
              }
            }
          }
        }
      }
      const rate=jump?1:Math.min(1-Math.exp(-dt*7.74),dt*1.969/Math.max(.001,Math.hypot(aimX-ox,aimZ-oz)))
      ox=mix(ox,aimX,rate);oz=mix(oz,aimZ,rate)
      if(Math.abs(ox)+Math.abs(oz)>.001&&!choose(p.x+ox,p.z+oz,h)){ox=0;oz=0}
      // Handle sudden teleports or a change of direction without intersecting the eye.
      if(close&&Math.hypot(dx+ox,dz+oz)<.698){
        const a=d<.011?Math.atan2(dir.x,-dir.z):Math.atan2(dz,dx)
        let shortest=Infinity
        for(let i=0;i<16;i++){
          const theta=a+i*Math.PI/8
          const x=.764*Math.cos(theta)-dx,z=.764*Math.sin(theta)-dz
          const detour=Math.hypot(x-ox,z-oz)+.23*Math.hypot(x-aimX,z-aimZ)
          if(detour<shortest&&choose(p.x+x,p.z+z,h)&&this.nav.clear([p.x,p.z],[p.x+x,p.z+z])){
            shortest=detour;ox=x;oz=z
          }
        }
      }
      if(!jump&&dt>0){
        const q=group.position
        const dx0=p.x+ox-q.x,dz0=p.z+oz-q.z
        const maxStep=dt*(pace+1.971)
        if(dx0*dx0+dz0*dz0>maxStep*maxStep){
          // The requested sidestep can change at a post or rail. Look for a
          // feasible nearby step instead of snapping across a narrow walkway.
          let cost=Infinity,bx=q.x-p.x,bz=q.z-p.z
          const baseAngle=Math.atan2(dz0,dx0)
          for(let j=0;j<20;j++){
            const a=baseAngle+j*Math.PI/10
            for(const r of [maxStep,maxStep*.551]){
              const x=q.x+r*Math.cos(a),z=q.z+r*Math.sin(a)
              if(!choose(x,z,h))continue
              const dist=Math.hypot(x-this.eye.x,z-this.eye.z)
              const error=Math.hypot(p.x+ox-x,p.z+oz-z)+Math.max(0,.861-dist)*4.1
              if(error<cost){bx=x-p.x;bz=z-p.z;cost=error}
            }
          }
          ox=bx;oz=bz
        }
      }
      const shift=Math.min(3.881,.55/(Math.max(dt,.046)*pace))
      const yaw=Math.atan2(dir.x+(ox-oldX)*shift,dir.z+(oz-oldZ)*shift)
      group.rotation.y=jump?Math.atan2(dir.x,dir.z):group.rotation.y+clamp(wrap(yaw-group.rotation.y)*(1-Math.exp(-dt*13.41)),-3.6*dt,3.6*dt)
      group.position.set(p.x+ox,this.nav.height(p.x+ox,p.z+oz),p.z+oz)
      group.visible=!close||Math.hypot(dx+ox,dz+oz)>.311
      time=t
    }
  }
}
