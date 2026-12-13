import {
  AdditiveBlending, Color, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial,
  NormalBlending
} from 'three'
import type { Zone } from '../world/zone'
import type { Point } from '../world/math'

const turbulent=`
  float hash2(vec2 p){return fract(sin(dot(p,vec2(341.51,267.17)))*4741.071);}
  float hashNoise(vec2 p){
    vec2 f=fract(p);f=f*f*(3.-2.*f);
    vec2 i=floor(p);
    return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
  }
  float terrainNoise(vec2 p){
    float t=.0,w=.55;
    for(int i=0;i<4;i++){
      t+=w*hashNoise(p);
      p=mat2(1.663,-1.37,1.37,1.663)*p+13.619;
      w*=.49;
    }
    return t;
  }
`
const vertex=`
  varying vec2 p;
  void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
export function fire(zone:Zone,point:Point,w:number,h:number,angle=0,open=false){
  const mat=new ShaderMaterial({
    uniforms:{...zone.sky.shared,seed:{value:point[0]*.819+point[2]}},
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,blending:AdditiveBlending,
    vertexShader:vertex,
    fragmentShader:`
      varying vec2 p;
      uniform float clock,seed;
      ${turbulent}
      void main(){
        float t=clock*1.89+seed;
        float h=p.y;
        float x=(p.x-.5)*2.+.093*sin(9.*h-t)+.064*cos(h*13.+t*1.61);
        float shape=1.-smoothstep(.0,1.03,abs(x)+h*.35);
        float tu=terrainNoise(vec2(5.*x,h*4.-t*2.1));
        float wide=terrainNoise(vec2(x*2.-seed,h*1.7-t));
        float fade=smoothstep(.0,.151,h)*(1.-smoothstep(.78,1.,h));
        float energy=shape*(tu*1.05+wide*1.45)-h;
        vec3 warm=mix(vec3(1.,.115,.012),vec3(1.,.827,.241),smoothstep(.41,1.51,energy));
        float alpha=smoothstep(.04,.57,energy)*fade;
        gl_FragColor=vec4(warm,alpha);
        #include <colorspace_fragment>
      }`
  })
  const root=new Group();root.position.set(...point);root.rotation.y=angle
  const front=new Mesh(new PlaneGeometry(w,h),mat)
  front.position.y=h/2;front.renderOrder=5;root.add(front)
  if(open){
    const side=front.clone();side.rotation.y=Math.PI/2;root.add(side)
    const cross=front.clone();cross.rotation.y=.74;cross.scale.set(.81,1.26,1);root.add(cross)
  }
  zone.privateMaterials.add(mat);zone.group.add(root)
}
export function veil(zone:Zone,point:Point,size:[number,number],angle:number,tint='#caebfc',alpha=.49,vertical=false){
  const mat=new ShaderMaterial({
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,blending:NormalBlending,
    uniforms:{...zone.sky.shared,tint:{value:new Color(tint)},density:{value:alpha},seed:{value:point[0]+point[1]}},
    vertexShader:vertex,
    fragmentShader:`
      varying vec2 p;
      uniform float clock,density,seed,night;
      uniform vec3 tint;
      ${turbulent}
      void main(){
        vec2 u=p;
        float a=terrainNoise(u*vec2(6.,3.)-vec2(${vertical?'.0,clock*.63':'clock*.14,.0'})+seed);
        float d=distance(u,vec2(.5));
        vec3 mistColor=mix(tint,vec3(.13,.21,.39),night);
        gl_FragColor=vec4(mistColor,(1.-smoothstep(.14,.51,d))*a*density);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new Mesh(new PlaneGeometry(...size),mat)
  mesh.position.set(...point);mesh.rotation.y=angle
  zone.privateMaterials.add(mat);zone.group.add(mesh)
}

/** Water runs on a segmented, curved ribbon between two ledges. */
export function cascade(zone:Zone,top:Point,bottom:Point,width:number,power=1){
  const [x,y,z]=top,[bx,by,bz]=bottom
  const seed=zone.rng.range(0,55)
  const height=y-by
  const g=new PlaneGeometry(1,1,23,46)
  const attr=g.getAttribute('position'),uv=g.getAttribute('uv')
  for(let j=0;j<attr.count;j++){
    const t=1-uv.getY(j),u=uv.getX(j)-.5
    const r=width*(1+t*.31+.106*Math.sin(t*3.65))
    const curve=(1.25*Math.sin(t*Math.PI)+Math.sin(t*Math.PI*2)*.37)*Math.min(.16*height,1.58)
    attr.setXYZ(j, x+(bx-x)*t+u*r+.05*Math.sin(t*7+seed),
      y-height*(t*.54+t*t*.46)+u*Math.sin(4*t)*.34,
      z+(bz-z)*t+curve+.127*Math.sin(u*27+t*4.6+seed)+.076*Math.cos(u*59-t))
  }
  g.computeVertexNormals()
  const m=new ShaderMaterial({
    uniforms:{...zone.sky.shared,seed:{value:seed},strength:{value:power},height:{value:height}},
    transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 p;varying vec3 pt;
      uniform float clock,seed;
      void main(){
        p=uv;
        pt=position;
        pt.x+=sin(position.y*2.43+clock*3.+seed)*.036;
        pt.z+=cos(position.x*2.62+clock*2.8+seed)*.13;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
      }`,
    fragmentShader:`
      varying vec2 p;varying vec3 pt;
      uniform vec3 haze;uniform float night,dusk,clock,seed,mist,height,strength;
      ${turbulent}
      void main(){
        float v=p.y*min(1.6,.044*height+.46);
        vec2 st=vec2(p.x*9.+seed,v*4.82+clock*2.5);
        float fall=terrainNoise(st);
        float chutes=terrainNoise(vec2(53.*p.x+2.5*fall,27.*v+clock*6.3));
        float streams=hashNoise(vec2(p.x*17.-.6*fall,v*.65+seed));
        float fade=smoothstep(.02,.17,min(p.x,1.-p.x))*(.8+.2*streams);
        fade*=smoothstep(0.,.097,p.y)*(.86+.14*(1.-smoothstep(.87,1.,p.y)));
        float noise=clamp(chutes*.51+fall*.42+streams*.41-.21,0.,1.);
        vec3 c=mix(vec3(.148,.342,.347),vec3(.969,1.01,1.08),noise);
        c+=vec3(.13,.155,.136)*(1.-smoothstep(.05,.34,p.y));
        c*=.86+.16*terrainNoise(vec2(p.x*118.,p.y*79.+clock*13.5));
        c*=mix(vec3(1.),vec3(.18,.31,.47),night)*mix(vec3(1.),vec3(1.,.73,.59),dusk);
        c=mix(c,haze,clamp(length(cameraPosition-pt)*.00117*mist,0.,.91));
        gl_FragColor=vec4(c,clamp((noise*1.23+streams*.416+.031)*fade*strength,0.,.97));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new Mesh(g,m)
  mesh.name='飞瀑';mesh.renderOrder=5
  zone.group.add(mesh);zone.privateMaterials.add(m)
  veil(zone,[bx,by+width*.18,bz+.65],[width*2.36,width*.93],0,'#e1fbff',1.42)
  if(width>4.4)veil(zone,[bx-.38,by+width*.31,bz+1.78],[width*1.5,width*.64],.33,'#fffffc',.79,true)
  if(by>.2)return
  // A band of white water runs around the base of the falls.
  const splash=new ShaderMaterial({
    uniforms:{...zone.sky.shared,seed:{value:seed}},
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:vertex,fragmentShader:`
      varying vec2 p;uniform float clock,seed,night;
      ${turbulent}
      void main(){
        vec2 c=p-.5;float r=length(c);
        float q=terrainNoise(vec2(15.*r-1.2*clock,7.*sin(c.x*3.+seed)+r*5.));
        float alpha=(1.-smoothstep(.124,.46,r+.14*q))*smoothstep(.21,.54,q);
        vec3 water=mix(vec3(.73,.97,.98),vec3(.14,.29,.41),night);
        gl_FragColor=vec4(water,alpha);
        #include <colorspace_fragment>
      }`
  })
  const pad=new Mesh(new PlaneGeometry(width*2.97,width*1.61),splash)
  pad.rotation.x=-Math.PI/2;pad.position.set(bx,.043,bz+1.05)
  pad.renderOrder=6
  zone.group.add(pad);zone.privateMaterials.add(splash)
}

export function sunbeam(zone:Zone,bottom:Point,skew:number,height:number,width:number,opacity=.166){
  const mat=new ShaderMaterial({
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,blending:AdditiveBlending,
    uniforms:{...zone.sky.shared,strength:{value:opacity}},
    vertexShader:vertex,fragmentShader:`
      varying vec2 p;uniform float clock,night,dusk,strength;
      ${turbulent}
      void main(){
        float a=terrainNoise(vec2(p.x*6.+clock*.029,p.y*.81));
        float fade=smoothstep(.04,.46,p.y)*(1.-smoothstep(.63,1.,p.y));
        fade*=smoothstep(.0,.4,min(p.x,1.-p.x));
        gl_FragColor=vec4(1.,.98,.69,fade*(.71+a)*strength*(1.-night)*(.98-.49*dusk));
        #include <colorspace_fragment>
      }`
  })
  const g=new PlaneGeometry(width,height)
  const pt=g.getAttribute('position')
  for(let i=0;i<pt.count;i++)if(pt.getY(i)>0)pt.setX(i,pt.getX(i)*.48+skew)
  const mesh=new Mesh(g,mat)
  mesh.position.set(bottom[0],bottom[1]+height*.5,bottom[2])
  mesh.renderOrder=6
  zone.group.add(mesh);zone.privateMaterials.add(mat)
}
