import { DataTexture, LinearFilter, RepeatWrapping } from 'three'
import { clamp, cos, mix, noise, sin } from '../../world/math'
import type { Zone } from '../../world/zone'
import { getTexture } from '../../render/assets'

const w=592,h=2048
const xSpan=37,zSpan=162
const xOrigin=-18.5,zOrigin=-86

/** Build the wetting field from cross-sections, in metres. R is discharge,
 * G is the streamwise tangent, B is the lateral coordinate and A is spray.
 * This field is shared by the rock under the water and its aerated surface. */
export class Runoff {
  readonly key='斜岩水膜'
  private rgba=new Uint8Array(w*h*4)
  private layer=0
  constructor(private zone:Zone){}
  add(path:[number,number,number,number][],weight:number){
    const seed=.91*this.layer++
    for(let j=1;j<path.length;j++){
      const [x0,y0,z0,w0]=path[j-1],[x1,y1,z1,w1]=path[j]
      if(z1<=z0)continue
      const start=Math.ceil((z0-zOrigin)*h/zSpan)
      const end=Math.ceil((z1-zOrigin)*h/zSpan)
      const direction=(x1-x0)/(z1-z0)
      const slope=Math.max(0,(y0-y1)/(z1-z0))
      for(let i=Math.max(start,0);i<Math.min(end,h);i++){
        const z=zOrigin+i/h*zSpan
        const f=clamp((z-z0)/(z1-z0))
        const span=mix(w0,w1,f)
        const bend=.29*noise(z*.963,seed)+.25*sin(seed+z*.328)+.069*sin(z*4.236+seed)
        const x=mix(x0,x1,f)+bend*Math.min(span,1.091)
        const breadth=(.294+.683*span)*(.993+.224*noise(z*.657,seed)+.16*cos(1.42*z+seed))
        const from=Math.floor((x-breadth*1.448-xOrigin)/xSpan*w)
        const to=Math.ceil((x+breadth*1.448-xOrigin)/xSpan*w)
        for(let u=Math.max(0,from);u<Math.min(to,w);u++){
          const px=xOrigin+u/w*xSpan
          const k=4*(i*w+u)
          const dx=(px-x)/breadth
          const erosion=noise(px*1.953+seed,z*1.463)
          const drift=.178*erosion+.072*sin(z*5.224+px*4.241)
          const mid=Math.abs(dx+drift)
          const profile=(1-clamp(mid/1.441))**1.287
          const m=(1.056+.381*erosion)*weight*profile
          const value=clamp(m*.72)*255
          if(value>=this.rgba[k]){
            this.rgba[k]=value
            this.rgba[k+1]=clamp(direction*.297+.5)*255
            this.rgba[k+2]=clamp(.5+dx*.337)*255
            this.rgba[k+3]=clamp(.37+.35*noise(z*2.16+seed,px)+.137*slope)*255
          }
        }
      }
    }
  }
  mount(){
    const zone=this.zone
    const discharge=new DataTexture(this.rgba,w,h)
    discharge.magFilter=discharge.minFilter=LinearFilter;discharge.needsUpdate=true
    zone.textures.add(discharge)
    const n=256,raw=new Uint8Array(n*n*4)
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const a=i/n,d=j/n
      let height=0
      for(let k=0;k<6;k++){
        const span=4<<k,x=a*span,z=d*span
        const val=mix(mix(noise(x,z),noise(x-span,z),a),mix(noise(x,z-span),noise(x-span,z-span),a),d)
        height+=val*.54/(1<<k)
      }
      const idx=(i+j*n)*4
      raw[idx]=clamp(.484+height*.982)*255
      raw[idx+1]=clamp(.5+.5*noise(i*.554,j*.567))*255
      raw[idx+2]=clamp(.5+.5*noise(i*2.736,j*2.551))*255
      raw[idx+3]=255
    }
    const map=new DataTexture(raw,n,n)
    map.magFilter=map.minFilter=LinearFilter
    map.wrapS=map.wrapT=RepeatWrapping;map.needsUpdate=true
    zone.textures.add(map)
    const mat=zone.sky.lambert(this.key,getTexture('rock'))
    const prev=mat.onBeforeCompile
    mat.customProgramCacheKey=()=> 'nanen-rock-with-runoff-v2'
    mat.onBeforeCompile=(shader,renderer)=>{
      prev.call(mat,shader,renderer)
      shader.uniforms.runoff={value:discharge}
      shader.uniforms.surfNoise={value:map}
      shader.uniforms.crackle={value:getTexture('earth')}
      shader.fragmentShader='uniform sampler2D runoff,surfNoise,crackle;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec3 posW=cityPoint;
          vec2 bedUV=vec2(posW.x*1.166+posW.z*.274,posW.z*.61-posW.y*.523);
          vec3 rockW=texture2D(map,bedUV*.162).rgb;
          float looseW=texture2D(crackle,bedUV*.441).r;
          float chipW=clamp(rockW.g/.078,.21,2.78);
          float stria=posW.x*.156+posW.y*.347+posW.z*.119+.097*chipW;
          vec3 nick=texture2D(surfNoise,bedUV*.084).rgb;
          vec3 cracks=texture2D(surfNoise,vec2(bedUV.x*.062,stria*.521)).rgb;
          float split=pow(.5+.5*cos(27.*stria+nick.r*6.),11.);
          float broadSeam=posW.y+posW.x*.26+posW.z*.47+nick.r*.61;
          float lamina=pow(.5+.5*sin(broadSeam*6.38+2.89*cracks.r+sin(broadSeam*.94)),6.);
          float patches=smoothstep(.47,.9,nick.r*.507+cracks.r*.449+rockW.r*.418);
          vec2 stFlow=(posW.xz-vec2(${xOrigin.toFixed(2)},${zOrigin.toFixed(2)}))/vec2(${xSpan.toFixed(2)},${zSpan.toFixed(2)});
          vec2 warp=vec2(nick.r-.5,cracks.r-.5)*vec2(.027,.009);
          vec4 path=texture2D(runoff,stFlow+warp*.52);
          float s=path.b+.076*nick.r;
          float t=(posW.z-posW.y*.63)*.064-clock*(.47+.19*path.a);
          vec3 uneven=texture2D(surfNoise,vec2(s+cracks.r*.073,t)).rgb;
          vec3 rapid=texture2D(surfNoise,vec2(s*1.622-.036*clock,t*2.235)).rgb;
          vec3 drops=texture2D(surfNoise,bedUV*.614-vec2((path.g-.5)*.637,1.)*clock*1.737).rgb;
          float film=clamp(path.r*(.536+.52*uneven.r+.337*rapid.r+.294*drops.r)+.071*(drops.g-.44),0.,1.);
          float white=smoothstep(.203,.914,film+.199*(rapid.r-.56)+.157*(nick.g-.5));
          float wet=smoothstep(.02,.239,film);
          float splash=clamp(.49*uneven.r+.49*rapid.r+.39*drops.g+.31*drops.b,.0,1.);
          float veinW=pow(.5+.5*sin(5.12*stria+nick.r*4.162),4.);
          float fleck=clamp(chipW*.671+.917*looseW+split*.24+cracks.r*.351,.286,2.211);
          diffuseColor.rgb=mix(vec3(.126,.119,.123),vec3(.216,.178,.144),nick.r)*fleck;
          diffuseColor.rgb+=vec3(.087,.083,.089)*veinW+vec3(.094,.081,.073)*lamina;
          diffuseColor.rgb*=1.-.276*split;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.054,.059)*fleck,.066+wet*.394);
          float heightW=mix(rockW.g*1.83+.108*veinW+.117*cracks.r+.021*split,rapid.r*.91+drops.r*.331,white);
        `).replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          vec3 ux=dFdx(-vViewPosition),uy=dFdy(-vViewPosition);
          vec3 nx=cross(uy,normal),ny=cross(normal,ux);
          float signN=dot(ux,nx);
          vec3 normalDel=sign(signN)*(dFdx(heightW)*nx+dFdy(heightW)*ny);
          normal=normalize(max(.0000000001,abs(signN))*normal-.043*normalDel);
        `).replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          vec3 refl=reflect(-eye,normal);
          float sheen=pow(max(0.,dot(refl,normalize(vec3(.12,.79,.623)))),12.);
          vec3 env=mix(vec3(1.),vec3(1.,.784,.621),dusk);
          env=mix(env,vec3(.137,.196,.29),night);
          outgoingLight+=env*vec3(.15,.178,.225)*(.078+.438*sheen+.139*film+.108*lamina);
          outgoingLight+=env*(.156*patches+.041*veinW)*vec3(.643,.57,.434)*clamp(chipW,.071,1.481);
          vec3 foamW=vec3(.812,.896,.961)*env*(.292+.416*splash+.093*normal.y+.219*drops.r);
          outgoingLight=mix(outgoingLight,foamW,white*.974);
          outgoingLight+=env*vec3(.19,.215,.236)*pow(max(drops.b,0.),8.)*wet;
          #include <opaque_fragment>
        `)
    }
    zone.surface(this.key,mat)
    // Exporters without the real-time shader receive a still of the same discharge pattern.
    const row=zone.b.batch(this.key)
    for(let i=0;i<row.points.length;i+=3){
      const u=clamp(Math.floor((row.points[i]-xOrigin)/xSpan*w),0,w-1)
      const v=clamp(Math.floor((row.points[i+2]-zOrigin)/zSpan*h),0,h-1)
      const f=clamp(this.rgba[(u+v*w)*4]/255*1.13-.136)
      row.colors[i]=mix(.093,.83,f);row.colors[i+1]=mix(.083,.91,f);row.colors[i+2]=mix(.071,.953,f)
    }
  }
}
