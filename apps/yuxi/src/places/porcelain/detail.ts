import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three'
import { Color, InstancedMesh, Matrix4 } from 'three'
import { cos, mix, pi, polar, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { sign, arch } from '../../world/shopfront'
import { Builder } from '../../world/mesh'
import { ceramic } from '../../world/outdoors'

export const iron='#303031',amber='#ffc36c',cream='#eee4d2',brick='#c57955',wood='#b57945'
export const floor=.134
export const laneYaw=-.257
export const pointOnLane=(s:number,h:number,lateral:number):Point=>[cos(laneYaw)*s+sin(laneYaw)*lateral,h,-17-sin(laneYaw)*s+cos(laneYaw)*lateral]
const aoc='#5f3625'
const buffs=['#f4572d','#ffc343','#56c6dd','#91d651','#ef95b5','#ffe49e']
export function outline(g:Builder,a:Point,b:Point,w=.037,tint=amber){
  g.stick(a,b,w*.5,w*.5,tint,'edgeLight',5,false)
}
export function piping(g:Builder,p:Point[],w=.031,tint=iron,key='steel'){
  g.line(p,w,tint,key,6)
}
export function planter(zone:Zone,x:number,y:number,z:number,scale=1,petals?:string){
  const {b}=zone
  ceramic(b,x,y,z,.237*scale,.368*scale,'#ecdebf')
  const p=b.point(x,y+.288*scale,z)
  zone.grove.shrub(p.x,p.z,.574*scale,'#5b7b32',petals,p.y)
}
export function rose(zone:Zone,x:number,y:number,z:number,size:number,flowers:string){
  const {b,rng:r}=zone
  const h=size*2.7
  for(let j=0;j<4;j++){
    const pts:Point[]=[]
    for(let i=0;i<10;i++){
      const f=i/9,tx=x+.124*cos(i*.45+j)+size*.44*sin(f*1.66*j+1.44)*f*f
      const p=b.point(tx,y+h*f,z+.23*sin(5*f+j))
      pts.push([tx,y+h*f,z+.23*sin(5*f+j)])
      if(i%2===0)zone.grove.shrub(p.x,p.z,r.range(.48,.856)*size,r.pick(['#436629','#4e742c','#34552a']),j%2?flowers:undefined,p.y-.13*size)
    }
    b.line(pts,.019,'#72512b','bark',4)
  }
  for(let j=0;j<7;j++){
    const [xx,zz]=polar(x,z,size*.58,j*tau/7)
    planter(zone,xx,y,zz,size*.87,flowers)
  }
}
export function vine(zone:Zone,x:number,y:number,z:number,h:number,span:number){
  const {rng:r,b}=zone
  for(let j=0;j<6;j++){
    const width=span*r.range(.294,.681)
    const pts:Point[]=[]
    for(let i=0;i<=11;i++){
      const a=i/11,u=x+sin(a*j*.848+2*j)*width*(.38+.87*a),v=y+h*a*(.84+.021*j)
      const p=b.point(u,v,z+.084)
      if(i%2===0||zone.low===false&&j<3)zone.grove.shrub(p.x,p.z,r.range(.51,.951),'#456936',j%4===0&&i>8?'#d35c55':undefined,p.y-.27)
      pts.push([u,v,z+.035])
    }
    b.line(pts,.018,'#354f2c','plain',4)
  }
}
export function rack(zone:Zone,x:number,y:number,z:number,w:number,rows:number,type:'clay'|'blue'|'bisque'='clay'){
  const b=zone.b
  const ww=w*.5
  const total=rows*.419+.067
  const count=Math.max(2,Math.floor(w/.42))
  const r=zone.rng
  const clays=['#7c573d','#ba7846','#855236','#745137','#af6b48','#566755','#899391']
  for(const s of [-1,1])b.box(x+s*(ww-.024),y+total*.5,z,.051,total,.37,wood,'timber')
  b.box(x,y+total*.5,z-.176,w,total,.046,'#ecdbc0','displayCase')
  for(let j=0;j<=rows;j++){
    const by=y+j*.419
    b.box(x,by,z,w,.042,.429,type==='bisque'?iron:wood,'timber')
    b.box(x,by-.031,z+.139,w-.042,.024,.052,'#ffe5ac','ceilingLamp')
    if(j===rows)continue
    for(let k=0;k<count;k++){
      const px=x+(k-(count-1)*.5)*(w-.083)/count
      const kind=(k+j*2)%4
      const tint=type==='clay'?r.pick(clays):type==='bisque'?r.pick(['#f0e3d6','#fff7e2','#ded0b5']):'#fff9ec'
      vessel(b,px,by+.023,z+.027,r.range(.088,.137),kind===0?.116:r.range(.218,.334),tint,kind,type==='blue'&&kind!==2)
    }
  }
}
/** Low-poly turned silhouettes with open necks: yun, jars, tea bowls and slip blanks. */
export function vessel(b:Builder,x:number,y:number,z:number,r:number,h:number,col:string,kind=0,pattern=false,n=10){
  const shape=kind===0?[[.41,0],[.43,.13],[.85,.51],[1,.994],[.947,1],[.76,.52],[0,.22]]:
    kind===1?[[.52,0],[.47,.112],[.92,.36],[1,.65],[.72,.832],[.351,.925],[.48,1],[.32,.982],[.29,.93]]:
    kind===2?[[.528,0],[.937,.31],[.989,.536],[.82,.786],[.68,.946],[.73,1],[.6,1],[.51,.841]]:
      [[.61,0],[.6,.127],[.822,.422],[.684,.599],[.32,.713],[.27,.93],[.37,1],[.244,.993],[.193,.887]]
  const key=pattern?'porcelain':'glaze'
  const row=b.batch(key)
  const start=row.uvs.length
  b.turn(x,y,z,shape.map(([a,v])=>[a*r,v*h]),col,key,n)
  if(pattern)for(let i=start+1;i<row.uvs.length;i+=2)row.uvs[i]/=h
  if(kind!==0)b.cyl(x,y+h*.872,z,r*(kind===2?.54:.206),.011,'#47372c','plain',n)
}
export function table(zone:Zone,x:number,z:number,w:number,d:number,height=.81,cloth=false){
  const {b}=zone
  b.box(x,height-.046,z,w,.093,d,cloth?'#d9cba7':'#a87349',cloth?'plaster':'timber')
  for(const s of [-1,1]){
    const xx=x+s*(w*.5-.067)
    for(const j of [-1,1])b.box(xx,height*.5,z+j*(d*.5-.062),.045,height,.046,iron,'steel')
    b.box(xx,.16,z,.044,.043,d-.104,iron,'steel')
  }
  b.box(x,.235,z,w-.1,.048,.046,iron)
  if(cloth)for(const s of [-1,1])b.box(x,(height-.161),z+s*d*.5,w,.342,.012,'#d8caa4','plaster')
}
export function windows(g:Builder,x:number,y:number,z:number,w:number,h:number,n:number,windowColor='#738492'){
  g.box(x,y,z,w+.079,h+.106,.118,iron,'steel')
  g.box(x,y,z+.073,w,h,.056,windowColor,'glass')
  for(let j=0;j<=n;j++)g.box(x+w*(j/n-.5),y,z+.136,.061,h+.122,.074,iron,'steel')
  for(const a of [-.5,.294,.5])g.box(x,y+a*h,z+.146,w+.142,.058,.085,iron,'steel')
  g.box(x,y-h*.5-.055,z+.13,w+.223,.074,.281,'#7a7067','steel')
}
export function shopPortal(zone:Zone,x:number,z:number,w:number,h:number,round:boolean){
  const g=zone.b
  const r=w*.5,k=h-(round?r:.57)
  const frame='#2f302f'
  if(round){
    arch(g,x,k,z+.091,r,r,.103,.181,frame,'steel',26)
    for(let j=0;j<12;j++)g.tri([x,k,z],[x+r*cos(j*pi/12),k+r*sin(j*pi/12),z],[x+r*cos((j+1)*pi/12),k+r*sin((j+1)*pi/12),z],'#e1ecee','glazing')
    for(let j=1;j<=3;j++)g.stick([x,k,z+.053],[x+cos(j*pi/4)*r,k+sin(j*pi/4)*r,z+.053],.028,.029,frame,'steel',6)
  }else{
    g.box(x,h-.26,z,w,.473,.014,'#b1ced0','glazing')
    g.box(x,h,z+.04,w+.179,.086,.131,frame,'steel')
  }
  g.box(x,k,z+.053,w+.123,.086,.134,frame,'steel')
  for(const s of [-1,1]){
    g.box(x+s*(r+.044),k*.5,z+.051,.091,k,.117,frame,'steel')
    g.at(x+s*(r-.043),0,z+.13,s*1.08,()=>{
      const dx=-s*(w*.25-.042),dw=w*.5-.082
      g.box(dx,k*.5,.02,dw,k-.081,.019,'#bacac8','glazing')
      for(const t of [-1,1]){
        g.box(dx+t*dw*.5,k*.5,.03,.053,k-.093,.051,frame,'steel')
        g.box(dx,k*.5+t*(k*.5-.078),.03,dw,.056,.058,frame,'steel')
      }
      g.box(dx*1.77,1.17,.128,.029,.602,.021,'#af9169','steel')
    })
  }
}
export class LampGrid {
  private balls:{p:Point;radius:number;color:string}[]=[]
  private pos:number[]=[]
  private color:number[]=[]
  private sizes:number[]=[]
  constructor(readonly zone:Zone){}
  glow(p:Point,c:string,size:number){
    const v=new Color(c)
    this.pos.push(...p);this.color.push(v.r,v.g,v.b);this.sizes.push(size)
  }
  wire(a:Point,d:Point,number:number,dip:number,offset:number,tiny=false,radial=false,warm=false){
    const {b}=this.zone
    const point=(t:number):Point=>[mix(a[0],d[0],t),mix(a[1],d[1],t)-dip*4*t*(1-t),mix(a[2],d[2],t)]
    b.line(Array.from({length:9},(_,i)=>point(i/8)),tiny?.004:.009,'#393534','plain',4)
    for(let j=0;j<number;j++){
      const t=(j+.44)/number,p=point(t)
      const radius=tiny?.02:radial?Math.min(.147,.047+.042*j):.142
      p[1]-=radius+.021
      const color=tiny?'#ffda93':warm?(offset%4<2?'#ed5445':'#ffe0a0'):buffs[offset<0?(j+Math.abs(offset))%buffs.length:offset%buffs.length]
      const q=b.point(...p)
      if(!tiny)this.balls.push({p:[q.x,q.y,q.z],radius,color})
      else if(j%2===0)b.oval(...p,radius,radius*1.028,radius,color,'edgeLight',4,3)
      this.glow([q.x,q.y,q.z],color,tiny?.324:radius*8.43)
      if(!tiny&&j%6===0)b.light(...p,.674)
    }
  }
  private mountGlobes(){
    const n=this.balls.length
    if(!n)return
    const lamp=new Builder(),low=this.zone.low
    lamp.oval(0,0,0,1,1.028,1,'#ffffff','festoon',low?7:11,low?5:8)
    if(!low){
      lamp.cyl(0,.943,0,.183,.329,'#422f24','plain',6)
      lamp.cyl(0,-1.027,0,.167,.156,'#dcba91','plain',6)
    }
    const body=new InstancedMesh(lamp.batch('festoon').build(),this.zone.sky.get('festoon'),n)
    const caps=low?null:new InstancedMesh(lamp.batch('plain').build(),this.zone.sky.get('plain'),n)
    const transform=new Matrix4(),ink=new Color()
    for(const [i,{p,radius:r,color}] of this.balls.entries()){
      transform.makeScale(r,r,r).setPosition(...p)
      body.setMatrixAt(i,transform);body.setColorAt(i,ink.set(color))
      caps?.setMatrixAt(i,transform)
    }
    body.name='灯网 · 纸罩';body.receiveShadow=true
    this.zone.group.add(body)
    if(caps){
      caps.name='灯网 · 金属帽';caps.receiveShadow=true
      this.zone.group.add(caps)
    }
  }
  finish(){
    this.mountGlobes()
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.pos,3))
    g.setAttribute('tint',new Float32BufferAttribute(this.color,3))
    g.setAttribute('diameter',new Float32BufferAttribute(this.sizes,1))
    const m=new ShaderMaterial({
      transparent:true,depthWrite:false,blending:AdditiveBlending,
      uniforms:{...this.zone.sky.shared,screen:{value:Math.min(1760,innerHeight*devicePixelRatio)}},
      vertexShader:`
        attribute vec3 tint;attribute float diameter;
        uniform float night,dusk,screen;
        varying vec3 col;varying float power;
        void main(){
          vec4 q=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*q;
          float sz=diameter*screen*.72/max(-q.z,1.);
          gl_PointSize=clamp(sz,1.,142.);
          power=min(1.,sz*.28)*(.04+dusk*.59+night);
          col=mix(tint,vec3(1.,.61,.32),.27);
        }`,
      fragmentShader:`
        varying vec3 col;varying float power;
        void main(){
          float d=length(gl_PointCoord-.5)*2.;
          float halo=(exp(-d*d*6.)*.236+exp(-d*d*28.)*.691)*power;
          gl_FragColor=vec4(col,halo);
          #include <colorspace_fragment>
        }`
    })
    const mesh=new Points(g,m)
    mesh.renderOrder=12;mesh.name='彩球微光'
    this.zone.group.add(mesh);this.zone.privateMaterials.add(m)
  }
}
export function streetSign(zone:Zone,x:number,z:number){
  const g=zone.b
  g.cyl(x,floor,z,.066,3.482,iron,'steel',9)
  g.cyl(x,3.62,z,.121,.076,iron,'steel',10)
  for(const [j,title] of ['文创主街区','陶艺工作室','工业遗存博物馆'].entries()){
    const y=3.22-j*.379
    g.at(x,y,z,.38-j*.57,()=>{
      sign(zone,title,j%2?-.781:.771,0,.018,1.416,.317,{ground:aoc,ink:'#fff4e1',border:'#c4a782'})
    })
  }
  zone.nav.disk(x,z,.28)
}
