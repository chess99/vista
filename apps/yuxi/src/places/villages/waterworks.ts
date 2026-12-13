import {
  BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Mesh,
  MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, ShaderMaterial, Vector3
} from 'three'
import { cos, mix, pi, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

const ivory='#e8e7db'
const shadow='#b7b3a4'

/** Carved elephants seated on the coping, with a flared outlet at the end of the curved trunk. */
function nozzle(b:Builder){
  b.oval(0,.487,-.034,.252,.451,.243,ivory,'plaster',20,15,0,.037)
  b.oval(0,.877,-.023,.202,.237,.202,ivory,'plaster',20,14)
  b.oval(0,.961,.094,.206,.174,.205,ivory,'plaster',20,13)
  b.oval(0,.914,.214,.119,.088,.123,ivory,'plaster',15,10)
  for(const side of [-1,1]){
    // A broad recessed ear with a raised lip and a shallow lower fold.
    const ear=(a:number,k:number):Point=>{
      const x=side*(.183+.15*k*cos(a)+.055)
      return [x,.865+.143*k*sin(a)-.034*k*cos(a),-.019-.065*k*cos(a)+.052*k*k]
    }
    for(let i=0;i<22;i++){
      const a=i*tau/22,c=(i+1)*tau/22
      b.quad(ear(a,.183),ear(c,.183),ear(c,1),ear(a,1),'#d4d0c4','plaster')
      b.tri(ear(0,0),ear(a,.183),ear(c,.183),shadow,'plaster')
      b.stick(ear(a,1),ear(c,1),.019,.019,ivory,'plaster',7,false)
    }
    b.oval(side*.117,1.013,.241,.031,.014,.022,'#242a29','plain',10,6,0,.207*side)
    b.oval(side*.121,1.017,.259,.006,.004,.005,'#eee4bd')
    b.oval(side*.161,.248,.027,.126,.233,.194,ivory,'plaster',14,10,.014,.091*side)
    b.oval(side*.168,.073,.182,.119,.074,.122,ivory,'plaster',13,8)
    for(let j=-1;j<=1;j++)b.oval(side*.171+j*.041,.057,.283,.024,.027,.017,'#d4cdbd','plaster',8,5)
    b.oval(side*.192,.637,.068,.082,.191,.096,ivory,'plaster',14,8,0,side*.261)
    b.stick([side*.211,.542,.137],[side*.031,.645,.284],.078,.061,ivory,'plaster',10)
    b.oval(side*.036,.639,.287,.059,.067,.064,ivory,'plaster')
    b.stick([side*.074,.969,.256],[side*.105,.999,.384],.023,.003,'#f4f0db','plain',9)
  }
  const trunk=new CatmullRomCurve3([[0,.996,.16],[0,1.084,.23],[0,1.216,.193],[0,1.343,.22],
    [0,1.428,.31],[0,1.46,.443],[0,1.416,.573],[0,1.337,.656],[0,1.304,.681]].map(p=>new Vector3(...p)))
  const radius=(t:number)=>.046+.043*(1-t)**2+.02*(t>.95?1:0)
  const p=(t:number,a:number):Point=>{
    const q=trunk.getPoint(t),v=trunk.getTangent(t),r=radius(t)
    return [q.x+r*cos(a),q.y+r*sin(a)*v.z,q.z-r*sin(a)*v.y]
  }
  for(let i=0;i<34;i++){
    const lo=i/34,hi=(i+1)/34
    for(let j=0;j<12;j++){
      const a=j*tau/12,c=(j+1)*tau/12
      b.quad(p(lo,a),p(lo,c),p(hi,c),p(hi,a),i%3===1?'#dbdbce':ivory,'plaster')
    }
  }
  b.stick([0,1.321,.665],[0,1.293,.697],.076,.072,ivory,'plaster',16)
  b.stick([0,1.294,.697],[0,1.289,.704],.039,.039,'#6f766f','plain',13)
}

/** Thin animated ripples follow the jets and the whirlpool, slightly above the reflected water. */
export function rings(zone:Zone,x:number,z:number,w:number,d:number,spin=false,y=.048){
  const mat=new ShaderMaterial({
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{...zone.sky.shared,spin:{value:spin?1:0}},
    vertexShader:`varying vec2 st;
      void main(){ st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 st;
      uniform float clock,night,spin;
      void main(){
        float a=atan(st.y,st.x);
        float r=length(st)+.009*cos(11.*a+clock*1.7)+.004*sin(19.*a-3.5*clock);
        float bands=.5+.5*sin(95.*r-clock*6.1+spin*3.*a);
        float arc=.5+.5*sin(13.*a+clock*3.+2.61*cos(20.*a-2.91*clock));
        float foam=.66*(1.-smoothstep(.018,.117,r))*(1.-spin);
        float shine=pow(bands,7.)*(.21+.29*arc)*(1.-smoothstep(.09,.49,r));
        float hollow=spin*.56*(1.-smoothstep(.012,.13,r));
        vec3 tint=mix(vec3(.61,.91,.93),vec3(.16,.31,.39),night);
        gl_FragColor=vec4(mix(tint,vec3(.03,.13,.16),hollow*1.79),foam+shine+hollow);
        #include <colorspace_fragment>
      }`
  })
  zone.privateMaterials.add(mat)
  const surf=new Mesh(new PlaneGeometry(w,d),mat)
  surf.rotation.x=-pi/2;surf.position.set(x,y,z);surf.renderOrder=8
  surf.name=spin?'旋涡':'落水波纹'
  zone.group.add(surf)
}

/** Fine sheets from a weir break into separate jets as they fall. */
export function curtainFlow(zone:Zone,x:number,z:number,w:number,h:number){
  const g=new PlaneGeometry(w,h,57,19),p=g.getAttribute('position'),uv=g.getAttribute('uv')
  for(let i=0;i<p.count;i++){
    const t=1-uv.getY(i),u=uv.getX(i)-.5
    p.setXYZ(i,u*w*(1-.024*t)+.013*sin(4.42*t+u*17.37),h*(1-t),.29*Math.sqrt(t)+.033*sin(u*58.21)*t)
  }
  g.computeVertexNormals()
  const mat=new ShaderMaterial({
    uniforms:{...zone.sky.shared},transparent:true,depthWrite:false,forceSinglePass:true,side:DoubleSide,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock,night;
    void main(){
      float k=1.-st.y;
      float u=st.x+.00173*k*sin(4.*clock+st.x*21.+st.y*5.);
      float line=.5+.5*sin(u*349.13+sin(st.x*193.42)+2.711*sin(u*41.65));
      float veil=smoothstep(.32,.8,.54+.2*sin(u*24.17)+.37*cos(u*32.78+cos(82.*u)));
      float drop=.5+.5*sin(k*55.-clock*32.17+u*38.+6.12*sin(u*196.271));
      float scatter=.47*pow(line,4.)+.141*drop+.2;
      float alpha=(.22+.67*veil)*scatter*smoothstep(.0,.03,st.x)*smoothstep(.0,.03,1.-st.x);
      vec3 tint=mix(vec3(.68,.88,.96),vec3(.22,.37,.42),night);
      gl_FragColor=vec4(tint,alpha);
      #include <colorspace_fragment>
    }`
  })
  const mesh=new Mesh(g,mat)
  mesh.position.set(x,.041,z);mesh.name='叠水泉 · 水帘';mesh.renderOrder=7
  zone.privateMaterials.add(mat);zone.group.add(mesh)
  for(let j=0;j<5;j++)rings(zone,x+w*.189*(j-2),z+.32,1.442,.777)
}

export function waterworks(zone:Zone){
  const {b,nav}=zone
  const jetMat=new MeshBasicMaterial({color:'#dbf0f1',transparent:true,opacity:.51,depthWrite:false,side:DoubleSide})
  zone.surface('jets',jetMat)
  const jets:[Point,Point][]=[]
  const X=-3.488
  for(let i=0;i<4;i++){
    const z=3.867-1.79*i
    b.at(X,.297,z,pi/2,()=>nozzle(b))
    nav.disk(X,z,.44)
    jets.push([[X+.706,1.586,z],[-1.056,.037,z]])
    b.light(X,.661,z,.714)
  }
  for(const z of [-2.851,-.739,1.353]){
    b.box(2.841,-.166,z,.981,.061,.658,'#afbebe','steel')
    b.beam([2.187,-.297,z],[3.132,.071,z],.622,.102,'#9fb4b4','steel')
    b.oval(3.168,.119,z,.223,.133,.337,'#d9d9cb','plaster',14,8)
    b.stick([3.879,.377,z],[3.879,1.726,z],.028,.028,'#a7a69d','steel',8)
    b.line([[3.879,1.722,z],[3.826,1.881,z],[3.672,1.949,z],[3.113,1.886,z],[2.898,1.746,z]],.031,'#ada99d','steel',9)
    jets.push([[2.9,1.746,z],[1.316,.017,z]])
  }
  const stream=(i:number,t:number):Point=>{
    const [start,end]=jets[i]
    return [mix(start[0],end[0],t),mix(start[1],end[1],t*(.547+.453*t)),mix(start[2],end[2],t)]
  }
  for(let j=0;j<jets.length;j++){
    const [x,,z]=jets[j][1]
    for(let i=0;i<16;i++){
      const w=(j<4?.036:.028)*(1-.281*i/16)
      b.stick(stream(j,i/16),stream(j,(i+1)/16),w,w*.988,'#c8e3e2','jets',9,false)
    }
    rings(zone,x,z,1.964,1.669)
  }
  const per=139
  const shape=new BufferGeometry(),position=new Float32BufferAttribute(new Float32Array(per*jets.length*3),3)
  shape.setAttribute('position',position)
  const spray=new PointsMaterial({size:.027,opacity:.708,transparent:true,color:'#e3f9fd',depthWrite:false})
  zone.privateMaterials.add(spray)
  const drops=new Points(shape,spray)
  drops.name='水疗池 · 细沫';drops.frustumCulled=false;drops.renderOrder=9
  zone.group.add(drops)
  let ordered=false
  zone.animate.push(t=>{
    if(!ordered){
      const jet=zone.group.getObjectByName('jets')
      if(jet){jet.renderOrder=7;ordered=true}
    }
    for(let i=0;i<jets.length;i++){
      const [x,,z]=jets[i][1]
      for(let j=0;j<per;j++){
        const id=i*per+j,a=id*2.3987
        const u=(t*1.972+id*.618034)%1
        if(j<101){
          const [px,py,pz]=stream(i,u)
          const r=.016+u**2*.062
          position.setXYZ(id,px+r*cos(a),py+r*.61*sin(a),pz+r*sin(a))
        }else{
          const d=.453*u*(.741+.352*sin(a*71))
          position.setXYZ(id,x+d*cos(a),.041+u*(1-u)*(.536+.291*sin(a*31)),z+d*sin(a))
        }
      }
    }
    position.needsUpdate=true
    const dim=zone.sky.shared.night.value
    jetMat.opacity=.451-.122*dim
    spray.opacity=.712-.164*dim
  })
}
