import { DoubleSide, Mesh, ShaderMaterial } from 'three'
import { Builder } from '../../world/mesh'
import { cos, hills, mix, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { veil } from '../../render/effects'

/** A band of cloud below the far shoulder. The crest has its own topography;
 * the fine eddies drift with the same clock as the atmospheric sky. */
export function inversion(zone:Zone){
  const g=new Builder()
  const n=zone.low?51:78,m=zone.low?19:32
  const p=(i:number,j:number):Point=>{
    const x=mix(-327,327,i/n),z=mix(-77,-332,j/m)
    const y=4.871+1.763*sin(x*.039+z*.047)+1.216*cos(x*.092-z*.057)+4.691*hills(x*.038,z*.038)
    return [x,y,z]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),'#ffffff')
  const mat=new ShaderMaterial({
    uniforms:{...zone.sky.shared},
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      varying vec3 world;
      void main(){
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform float clock,dusk,night;
      uniform vec3 haze;
      float randomAt(vec2 p){return fract(sin(dot(p,vec2(47.681,529.441)))*48325.614);}
      float value(vec2 p){
        vec2 u=fract(p);u=u*u*(3.-2.*u);
        vec2 cell=floor(p);
        return mix(mix(randomAt(cell),randomAt(cell+vec2(1.,0.)),u.x),
          mix(randomAt(cell+vec2(0.,1.)),randomAt(cell+1.),u.x),u.y);
      }
      float cloud(vec2 p){
        float a=0.,m=.55;
        for(int j=0;j<5;j++){
          a+=m*value(p);
          p=mat2(1.723,-1.224,1.224,1.723)*p+vec2(3.317,11.831);
          m*=.463;
        }
        return a;
      }
      void main(){
        vec2 p=world.xz*.064+vec2(.018,-.004)*clock;
        float vapor=cloud(p),light=cloud(p+vec2(.173,-.079));
        float factor=clamp(.214+1.632*(vapor-light)+.432*vapor+.031*world.y,0.,1.);
        vec3 day=mix(vec3(.252,.371,.501),vec3(.969,.981,.993),factor);
        vec3 evening=mix(vec3(.242,.197,.243),vec3(.952,.746,.537),factor);
        vec3 tint=mix(day,evening,dusk);
        tint=mix(tint,vec3(.019,.034,.068)+vec3(.049,.081,.142)*factor,night);
        float nearEdge=smoothstep(113.,164.,-world.z+32.*vapor);
        float farEdge=1.-smoothstep(263.,326.,-world.z);
        float sides=1.-smoothstep(247.,319.,abs(world.x));
        float alpha=min(.989,nearEdge*farEdge*sides*(.641+vapor*.74));
        gl_FragColor=vec4(mix(tint,haze,.094),alpha);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new Mesh(g.batch().build(),mat)
  mesh.name='山谷低云';zone.group.add(mesh);zone.privateMaterials.add(mat)
  for(let i=0;i<8;i++){
    const x=-137.563+i*39.47
    veil(zone,[x,8.66+2.371*cos(i),-121.63-9.467*sin(i*.43)],[132.744,29.68],.214*sin(i),'#d9e5ee',.613)
  }
  for(let i=0;i<6;i++){
    const x=-91.349+i*42.414
    veil(zone,[x,16.286+3.163*sin(i),-84.631+9.317*cos(i)],[82.613,18.651],.17,'#dbe9f4',.481)
  }
}
