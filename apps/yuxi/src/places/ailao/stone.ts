import { Vector3 } from 'three'
import { getTexture } from '../../render/assets'
import { cos, sin, pi, tau, shade, noise, clamp, mix, type Paint, type Point, type XZ } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

export type Outcrop='slatePath'|'oxide'|'greenStone'|'blackCliff'|'oak'|'mossyOak'
const mineralNames:Outcrop[]=['slatePath','oxide','greenStone','blackCliff','oak','mossyOak']

/** Diffuse mineral layers, sporadic wet edges and moss all use world-space textures.
 * Across adjacent faces of a split stone the weathering remains contiguous. */
export function uplandSurfaces(zone:Zone){
  for(const key of mineralNames){
    if(zone.surfaces.has(key))continue
    const bark=key==='oak'||key==='mossyOak'
    const material=zone.sky.lambert(key,getTexture(bark?'bark':'rock'))
    const base=material.onBeforeCompile
    material.customProgramCacheKey=()=> 'yuxi/wet-upland/'+key
    material.onBeforeCompile=(shader,renderer)=>{
      base.call(material,shader,renderer)
      shader.uniforms.turf={value:getTexture('meadow')}
      shader.uniforms.brown={value:getTexture('earth')}
      shader.fragmentShader='uniform sampler2D turf,brown;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 pU=cityPoint;
        vec3 nU=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));
        vec3 mixU=pow(abs(nU),vec3(3.1));
        mixU/=dot(mixU,vec3(1.));
        vec3 baseU=pU*.427;
        float turfU=dot(mixU,vec3(texture2D(turf,baseU.yz*.414).g,texture2D(turf,baseU.xz*.414).g,texture2D(turf,baseU.xy*.414).g));
        float soilU=dot(mixU,vec3(texture2D(brown,baseU.yz*1.74).g,texture2D(brown,baseU.xz*1.74).g,texture2D(brown,baseU.xy*1.74).g));
        float grainU=dot(mixU,vec3(texture2D(turf,baseU.yz*3.31).g,texture2D(turf,baseU.xz*3.31).g,texture2D(turf,baseU.xy*3.31).g));
        float rubbleU=texture2D(brown,pU.xy*.376+vec2(.415,.176)*pU.z).r;
        ${bark?`
          vec3 woodU=texture2D(map,vMapUv).rgb;
          float gritU=clamp(dot(woodU,vec3(.33,.61,.06))/.044,.17,2.29);
          float coatU=clamp(.048+.82*(turfU-.213)+.032*(gritU-1.)+.383*soilU+.197*grainU,0.,1.);
          float mossU=smoothstep(.053,.286,coatU+.143*nU.y+.094*sin(pU.y*1.84+pU.z*1.162+pU.x*.615)-.004*pU.y);
          mossU*=${key==='mossyOak'?'1.0':'.51'};
          diffuseColor.rgb*=.409+gritU*.743;
        `:`
          vec3 pu=pU*vec3(.427,.602,.463);
          vec3 mineralU=texture2D(map,pu.yz).rgb*mixU.x+texture2D(map,pu.xz).rgb*mixU.y+texture2D(map,pu.xy).rgb*mixU.z;
          float gritU=clamp(dot(mineralU,vec3(.23,.64,.13))/.072,.15,2.74);
          float coatU=grainU*.46+.53*turfU+.368*soilU+.112*rubbleU;
          float mossU=smoothstep(.104,.418,coatU+.264*nU.y-.086);
          mossU*=${key==='greenStone'?'1.0':key==='blackCliff'?'.32':key==='oxide'?'.51':'.103'};
          diffuseColor.rgb*=(.631+gritU*.387)*clamp(.736+1.72*rubbleU,.62,1.39);
          ${key==='blackCliff'?`
            float bandU=pU.y*.924+pU.x*.378+pU.z*.162+gritU*.089+soilU*.36;
            float seamU=pow(.5+.5*cos(bandU*13.18),8.);
            diffuseColor.rgb*=.87+.238*sin(bandU*1.593)+.213*seamU;
            diffuseColor.rgb*=mix(vec3(.42,.51,.52),vec3(1.),smoothstep(-.01,2.44,pU.y+.231*soilU));
          `:''}
        `}
        vec3 mossHue=mix(vec3(.028,.081,.015),vec3(.254,.391,.067),smoothstep(.031,.416,grainU+.328*rubbleU));
        mossHue*=.46+.519*gritU+.62*soilU+.261*turfU;
        diffuseColor.rgb=mix(diffuseColor.rgb,mossHue,clamp(mossU,.0,.92));
        float heightU=gritU*.47+grainU*.8+.26*mossU;
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        vec3 ux=dFdx(-vViewPosition),uy=dFdy(-vViewPosition);
        vec3 nx=cross(uy,normal),ny=cross(normal,ux);
        float areaU=dot(ux,nx);
        vec3 derivU=sign(areaU)*(dFdx(heightU)*nx+dFdy(heightU)*ny);
        normal=normalize(max(.0000000001,abs(areaU))*normal-.0116*derivU);
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float shadeU=.43+.57*smoothstep(-.33,.67,nU.y);
        float bloomU=smoothstep(.27,.51,soilU*.416+grainU);
        outgoingLight+=vec3(.033,.059,.016)*bloomU*mossU*shadeU*(1.-.88*night);
        outgoingLight+=mossHue*mossU*shadeU*(.237-.128*dusk-.153*night);
        outgoingLight+=night*(.082+.091*shadeU)*diffuseColor.rgb;
        #include <opaque_fragment>
      `)
      if(key==='blackCliff')shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 reflectedU=reflect(-normalize(vViewPosition),normal);
        float glossU=pow(max(.0,dot(reflectedU,normalize(vec3(-.1,.8,.6)))),17.);
        float slickU=.165+.373*(1.-smoothstep(.1,5.3,pU.y));
        outgoingLight+=mix(vec3(.21,.247,.263),vec3(.049,.069,.12),night)*slickU*glossU;
        #include <opaque_fragment>
      `)
    }
    zone.surface(key,material)
  }
}

const rounded=(x:number,p:number)=>Math.sign(x)*Math.abs(x)**p
/** Chipped, tilted superellipsoids. All outcrop dimensions are radii. */
export function boulder(b:Builder,x:number,y:number,z:number,w:number,h:number,d:number,col:Paint,
                        key:Outcrop='greenStone',tilt=0,seed=0,detail=1){
  const shape=(key==='greenStone'?.737:.476)+.139*sin(1.713*seed+x*31.18)
  const a=sin(x+z+seed*1.337)*.337,ca=cos(a),sa=sin(a)
  const courses=detail===0?4:detail===1?6:9,n=detail===0?7:detail===1?10:14
  const row=b.batch(key),start=row.count
  const p0=b.point(x,y,z)
  const px=b.point(x+1,y,z).sub(p0).normalize(),pz=b.point(x,y,z+1).sub(p0).normalize()
  const q=new Vector3()
  for(let j=0;j<=courses;j++){
    const t=pi*(j/courses-.5),edge=rounded(cos(t),shape),v=rounded(sin(t),shape)
    for(let k=0;k<=n;k++){
      const phi=tau*k/n
      const u=rounded(cos(phi),shape)*edge,s=rounded(sin(phi),shape)*edge
      const q0=sin(9.14*u+v*6.251+s*5.923+x*2.67+seed)
      const c0=cos(4.11*u-5.384*v+s*4.251+z+seed*1.51)
      const radial=1+.129*c0+.084*q0
      const dx=u*w*radial,dz=s*d*radial
      const dy=h*(v*(1+.077*q0+.045*c0)+.061*u-.088*s)+tilt*dx
      const point=b.point(x+dx*ca+dz*sa, y+dy,z+dz*ca-dx*sa)
      const nx=rounded(cos(phi)*cos(t),1.52)/w,ny=rounded(sin(t),1.52)/h,nz=rounded(sin(phi)*cos(t),1.52)/d
      q.set(0,ny,0).addScaledVector(px,(nx-ny*tilt)*ca+nz*sa+.093*q0/w).addScaledVector(pz,nz*ca-(nx-ny*tilt)*sa+.084*c0/d).normalize()
      row.put(point,q,col,k/n,j/courses,clamp(.739+.225*v+.159*c0+.062*q0,.28,1.132))
      if(j&&k){
        const i=start+(j-1)*(n+1)+k-1
        if(j!==1)row.faces.push(i,i+n+1,i+1)
        if(j!==courses)row.faces.push(i+1,i+n+1,i+n+2)
      }
    }
  }
}

/** Rough-riven blocks for a short span of dry stacked masonry. All points are local to b.at. */
export function fieldstone(b:Builder,x:number,y:number,z:number,w:number,h:number,d:number,col:Paint,seed:number,key:Outcrop='oxide'){
  const bx=w*.5,dy=h*.5,bz=d*.5
  const outline=[[-.82,-1],[.72,-1],[1,-.64],[.981,.57],[.69,1],[-.719,.979],[-1,.611],[-.982,-.583]]
  const p=(i:number,k:number):Point=>{
    const [u,v]=outline[i%8],val=sin((i%8)*3.76+k*2.47+seed*2.374)
    const f=k===1?1.029:.91
    return [x+(u*(f+.061*val)+.041*val)*bx,y+(k-1)*dy*(.991+.127*val)+.033*val*h,z+(v*(f+.123*val)+.147*val)*bz]
  }
  for(let j=0;j<8;j++){
    for(let k=0;k<2;k++)b.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),shade(col,.821+.069*sin(seed+j)+.14*k),key)
    b.tri(p(j,2),p(j+1,2),[x,y+dy,z],col,key)
    b.tri(p(j+1,0),p(j,0),[x,y-dy,z],shade(col,.55),key)
  }
}

export type Trail=(z:number)=>number
export function alignment(points:XZ[]):Trail{
  const p=[...points].sort((a,b)=>a[1]-b[1])
  return z=>{
    let i=0
    while(i<p.length-2&&z>p[i+1][1])i++
    const f=clamp((z-p[i][1])/(p[i+1][1]-p[i][1]))
    const slope=(j:number)=>{
      const a=p[Math.max(0,j-1)],b=p[Math.min(p.length-1,j+1)]
      return (b[0]-a[0])/(b[1]-a[1])
    }
    const span=p[i+1][1]-p[i][1]
    return mix(p[i][0],p[i+1][0],f*f*(3-2*f))+
      span*f*(1-f)*(slope(i)*(1-f)-slope(i+1)*f)
  }
}

/** Staggered stone paving tied to one continuous trail. Edge points are shared across rows. */
export function crazyPaving(zone:Zone,knots:XZ[],width:number,old=false,heights?:number[]){
  const {b,rng:r,nav}=zone
  const verts:[Point,Point][]=[]
  const heightsAt=(x:number,z:number)=>zone.h(x,z)+.069
  for(let i=0;i<knots.length-1;i++){
    const [x,z]=knots[i],[xx,zz]=knots[i+1]
    const span=Math.hypot(xx-x,zz-z),dx=(zz-z)/span,dz=(x-xx)/span
    const count=Math.max(1,Math.round(span/(old?.474:.358)))
    for(let j=0;j<count||i===knots.length-2&&j===count;j++){
      const t=j/count
      const points=[-1,1].map(s=>{
        const half=width*(.498+(old?.135:.094)*noise(x+j*.511,z+s)*.972)
        const x0=mix(x,xx,t)+s*dx*half,z0=mix(z,zz,t)+s*dz*half
        return [x0,heights?mix(heights[i],heights[i+1],t):heightsAt(x0,z0),z0] as Point
      })
      verts.push([points[0],points[1]])
    }
    const a=heights?heights[i]:heightsAt(x,z),end=heights?heights[i+1]:heightsAt(xx,zz)
    nav.path([x,z],[xx,zz],width*.97,a,end)
  }
  const across=(j:number,t:number):Point=>verts[j][0].map((v,k)=>mix(v,verts[j][1][k],t)) as Point
  for(let i=0;i<verts.length-1;i++){
    if(old){
      const edge=(k:number,t:number,h:number):Point=>{
        const p=across(k,t)
        return [p[0],p[1]+h,p[2]]
      }
      b.quad(edge(i,-.081,-.061),edge(i,1.081,-.061),edge(i+1,1.081,-.061),edge(i+1,-.081,-.061),'#664f3c','earth')
      for(const u of [-.078,1.078])b.quad(edge(i,u,-.06),edge(i+1,u,-.06),edge(i+1,u,-1.25),edge(i,u,-1.25),'#79624c','oxide')
    }
    const n=old?r.pick([1,2,2,3]):r.pick([2,3,3,4])
    const color=r.pick(old?['#857962','#6c6252','#978a73','#706657']:['#a1967d','#a4977f','#b0a995','#8f8879'])
    const bot=Array.from({length:n+1},(_,j)=>j===0||j===n?j/n:(j+r.range(-.293,.307))/n)
    const top=bot.map((t,j)=>j===0||j===n?t:(j+r.range(-.294,.29))/n)
    for(let j=0;j<n;j++){
      const l=across(i,bot[j]),m=across(i,bot[j+1]),o=across(i+1,top[j+1]),p=across(i+1,top[j])
      const corners=[l,m,o,p]
      const at=(a:Point,c:Point,t:number):Point=>a.map((v,k)=>mix(v,c[k],t)) as Point
      const poly:Point[]=[]
      const mid=at(at(l,o,.5),at(m,p,.5),.5)
      for(let k=0;k<4;k++){
        const a=corners[k],c=corners[(k+1)%4]
        poly.push(at(a,c,r.range(.043,.153)),at(c,a,r.range(.031,.163)))
      }
      const step=old&&i%3===0
      const tint=shade(color,r.range(.803,1.248)),lift=r.range(-.009,.017)
      const cap=poly.map(q=>{
        const u=at(q,mid,old?.071:.05)
        u[1]=step?mid[1]+.023:u[1]+lift
        return u
      })
      mid[1]+=(step?.028:.007)+lift
      for(let k=0;k<8;k++){
        const a=cap[k],d=cap[(k+1)%8]
        b.tri(a,d,mid,tint,'slatePath')
        b.quad(a,d,[d[0],d[1]-.191,d[2]],[a[0],a[1]-.191,a[2]],shade(tint,.66),'slatePath')
      }
    }
  }
}
