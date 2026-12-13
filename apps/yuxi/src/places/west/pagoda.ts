import { cos, mix, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'

type Canopy={radius:number;base:number;rise:number;sides?:number;upper?:number;tile?:string;wood?:string;lit?:boolean;flare?:number}

/** 多角攒尖顶。下檐留口承托上层，逐段举折，斜脊两端卷翘。 */
export function canopy(b:Builder,options:Canopy){
  const {radius:r,base:y,rise:h,sides:n=6,upper=.063,tile='#e48c38',wood='#753728',lit=false,flare=.921}=options
  const a=pi/n
  const p=(u:number,v:number,delta=0):Point=>{
    const q=mix(r,upper,v),lift=flare*(1-v)**2*u**4
    return [q*u*sin(a),y+lift+h*(.26*v+.74*v*v)+delta,q*cos(a)]
  }
  for(let j=0;j<n;j++){
    b.at(0,0,0,tau*j/n,()=>{
      for(let i=0;i<10;i++){
        const u=i*.2-1,v=u+.2
        for(let k=0;k<7;k++){
          const q=k/7,t=(k+1)/7
          const a=p(u,q),c=p(v,q),d=p(v,t),e=p(u,t)
          b.quad(a,c,d,e,tile,'tileRoof',[a,c,d,e].flatMap(([x,,z])=>[x/3.6,z/3.6]))
          b.quad(p(u,q,-.122),p(v,q,-.122),p(v,t,-.122),p(u,t,-.122),wood,'timber')
          if(i===0){
            b.beam(p(u,q,.071),p(u,t,.071),.157,.207,shade(tile,.813),'timber')
            b.stick(p(u,q,.181),p(u,t,.181),.058,.058,tile,'glaze',7,false)
          }
        }
        b.quad(p(u,0),p(v,0),p(v,0,-.122),p(u,0,-.122),tile,'timber')
        b.beam(p(u,0,-.169),p(v,0,-.169),.145,.127,wood,'timber')
        if(lit)b.beam(p(u,0,.023),p(v,0,.023),.04,.046,'#f3b45c','edgeLight')
      }
      const count=Math.ceil(2*r*sin(a)/.213)
      for(let k=0;k<count;k++){
        const u=2*(k+.5)/count-1
        b.stick(p(u,0,.018),p(u,-.021,.012),.064,.066,tile,'glaze',7)
        b.beam(p(u,0,-.156),p(u,.327,-.156),.071,.084,shade(wood,.79),'timber')
      }
      const end=p(1,0,.109),tip=p(1,-.113,.423)
      b.stick(end,tip,.13,.023,shade(tile,1.134),'glaze',8)
      b.beam(p(1,0,-.189),p(1,.46,-.272),.24,.194,wood,'timber')
    })
  }
  if(upper<.2){
    const top=y+h
    b.turn(0,top,0,[[.226,0],[.252,.128],[.179,.17],[.128,.311],[.192,.442],[.108,.582],[.054,.768],[0,.856]],shade(tile,1.218),'glaze',14)
  }
}
