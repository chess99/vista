import {
  Bone, CatmullRomCurve3, Float32BufferAttribute, Group, Mesh, Skeleton, SkinnedMesh, Uint16BufferAttribute,
  Vector3, MeshBasicMaterial, PlaneGeometry, DoubleSide, type Object3D
} from 'three'
import { paintTexture } from '../render/assets'
import { Builder } from './mesh'
import { Random, cos, sin, tau, pi, type Point, type XZ } from './math'
import type { Zone } from './zone'

export type Stance='seated'|'potter'|'host'|'shopper'|'chat'|'photos'|'walk'
type Dress={coat:string;pants:string;skin:string;hair:string;feminine:boolean;cap:boolean;sleeves:boolean;style:number;scale:number}
export type Costume=Partial<Dress>&{
  /** Props in body space, facing +Z. Height values in metres. */
  accessories?:(builder:Builder,pose:Stance,hip:number,head:number)=>void
}
const top=['#334c57','#f5e2ba','#333338','#546988','#d97043','#c5a679','#bb4442','#347978','#677649','#efeae1','#b89986','#b8c8c6','#61637a','#28282b','#b06c7f','#eef0e5','#ded8cd']
const bottoms=['#2a3038','#213b59','#473735','#6787a1','#b9aba0','#2f292b','#373c39','#566263']
function person(seed:number,pose:Stance):Dress{
  const r=new Random(6362871+seed*11954)
  for(let j=0;j<7;j++)r.unit()
  const feminine=r.unit()<.489
  return {
    coat:pose==='host'?r.pick(['#efede4','#2a3233','#cac7bf','#a8afb3']):r.pick(top),
    pants:r.pick(bottoms),skin:r.pick(['#c88a64','#d59d76','#e7ac7c','#eab08b','#d29469','#e6ad87']),
    hair:r.pick(['#382a23','#282629','#16161b','#443733','#2a2828']),feminine,
    cap:r.unit()<.192||pose==='host',sleeves:r.unit()<.52,style:Math.floor(r.range(0,6)),
    scale:r.range(.96,1.05)*(feminine?.963:1.025)
  }
}
type Part='pelvis'|'spine'|'head'|'thighL'|'thighR'|'calfL'|'calfR'|'armL'|'armR'|'handL'|'handR'|'footL'|'footR'
type Bind=(key:Part,start:Point,draw:()=>void)=>void
const ink='#2b2625'
const toe='#e4ded2'

/** Body in local metres, forward +Z. Sitting changes the hip and knee positions, not the standing proportions. */
function silhouette(g:Builder,d:Dress,pose:Stance,part:Bind){
  const throwing=pose==='potter',sit=pose==='seated'||throwing
  const walk=pose==='walk',working=pose==='host',photo=pose==='photos'
  const {skin,hair,pants,coat,style}=d
  const hip=sit?.528:.901,head=hip+.655,shoulder=hip+.44
  const torso=d.feminine?.164:.187
  const pack=(walk&&style!==2&&style!==4)||pose==='shopper'&&style<3
  const joint=(p:Point,r:number,c:string)=>g.oval(...p,r,r,r,c,'plain',7,4)
  part('pelvis',[0,hip,0],()=>{
    g.oval(0,hip+.009,0,.17,.108,.11,pants,'plain',10,5)
  })
  part('spine',[0,hip+.133,0],()=>{
    g.cyl(0,hip+.422,.006,.068,.172,skin,'plain',10,.062)
    // A faceted elliptical loft gives the shoulders, waist and chest independent widths.
    const spans=[[-.031,torso+.021,.14],[.128,torso-.009,.119],[.291,torso+.005,.136],[.416,torso+.031,.12],[.471,torso-.007,.091],[.508,.076,.071]]
    for(let i=1;i<spans.length;i++){
      const at=(j:number,t:number):Point=>[spans[j][1]*cos(t),hip+spans[j][0],spans[j][2]*sin(t)+.012]
      for(let j=0;j<12;j++)g.quad(at(i-1,j*tau/12),at(i,j*tau/12),at(i,(j+1)*tau/12),at(i-1,(j+1)*tau/12),coat)
    }
    if(pack){
      g.oval(0,hip+.274,-.146,.146,.207,.091,style%2?'#a37c55':'#485153','plain',10,6)
      g.box(0,hip+.20,-.227,.216,.137,.046,style%2?'#805138':'#384143')
    }
    if(throwing){
      g.quad([-.145,hip+.051,.153],[.145,hip+.051,.153],[.092,hip+.391,.144],[-.092,hip+.391,.144],'#43575b')
      g.quad([-.177,hip+.055,.149],[.177,hip+.055,.149],[.177,hip+.064,.382],[-.177,hip+.064,.382],'#43575b')
    }
    if(working){
      g.quad([-.172,hip-.179,.164],[.172,hip-.179,.164],[.102,hip+.386,.153],[-.102,hip+.386,.153],'#32474a')
      g.box(0,hip+.141,.168,.174,.091,.018,'#49656b')
    }
    if(working||throwing||pack)for(const s of [-1,1]){
      g.line([[s*.128,hip+.166,.094],[s*.108,hip+.361,.132],[s*.128,hip+.499,.032],[s*.129,hip+.419,pack?-.146:-.061],[s*.118,hip+.227,pack?-.145:-.068]],.017,'#42423e','plain',5)
    }
    if(!working&&style===4){
      g.line([[-.134,hip+.466,.097],[0,hip+.291,.162],[.157,hip+.124,.121]],.013,'#7a5537','plain',5)
      g.box(.163,hip+.079,.141,.156,.146,.081,'#98633d')
    }
    if(!working&&style===2){
      for(let i=0;i<3;i++)g.box(0,hip+.333-i*.035,.149,.158,.013,.007,'#f7e7d6')
    }
  })
  part('head',[0,hip+.527,.016],()=>{
    const y=head
    g.oval(0,y,.021,.112,.146,.116,skin,'plain',13,8)
    g.oval(0,y+.037,-.018,.118,.128,.103,hair,'plain',12,7)
    g.oval(0,y+.107,.02,.114,.067,.12,hair,'plain',12,6)
    g.oval(.028,y+.083,.09,.086,.034,.038,hair,'plain',10,5,0,.205)
    if(d.feminine){
      g.oval(0,y-.077,-.067,.123,.142,.068,hair,'plain',10,6)
      if(!d.cap&&style%2)g.oval(.01,y+.089,-.113,.064,.073,.067,hair,'plain',8,5)
    }
    if(d.cap){
      const cap=working?'#33363a':style===2?'#a74636':'#f1dfb3'
      g.oval(0,y+.117,.013,.133,.078,.128,cap,'plain',12,5)
      g.oval(0,y+.096,.138,.111,.012,.086,cap,'plain',10,4)
    }
    for(const s of [-1,1]){
      g.oval(.111*s,y,.014,.019,.032,.021,skin,'plain',6,4)
      g.oval(.044*s,y+.012,.131,.008,.012,.007,ink,'plain',6,4)
      g.beam([.026*s,y+.044,.131],[.062*s,y+.042,.111],.005,.006,hair)
      if(d.feminine)g.oval(s*.102,y+.033,.051,.016,.061,.03,hair,'plain',6,4)
    }
    g.oval(0,y-.016,.134,.011,.014,.009,skin,'plain',6,4)
    g.line([[-.022,y-.058,.122],[0,y-.061,.128],[.022,y-.058,.122]],.0038,'#9f5145','plain',4)
    if(!d.cap&&style===3){
      for(const s of [-1,1])g.oval(.049*s,y+.011,.136,.044,.032,.011,'#2f363b','plain',8,4)
      g.box(0,y+.02,.144,.042,.005,.006,'#353132')
    }
  })
  for(const s of [-1,1]){
    const knee:Point=[s*.115,throwing?.432:sit?.51:.485,sit?.391:.025]
    const ankle:Point=[s*.121,.104,sit?.371:s*.049]
    const pelvis:Point=[s*.092,hip,0]
    const arm:Point=[s*(torso+.013),shoulder,throwing?.131:.016]
    const bent=working||sit||photo||pose==='chat'&&s===1
    const elbow:Point=throwing?[s*.258,shoulder-.149,.408]:[arm[0]+s*(bent?.082:.044),shoulder-(photo?.164:.284),bent?.12:-.006]
    const wrist:Point=throwing?[s*.142,.912+.027*s,.697]:photo?[s*.07,head-.073,.302]:working?[s*.166,1.103,.385]:sit?[s*.157,.922,.387]:bent?[s*.139,1.202,.322]:[arm[0]+s*.041,shoulder-.527,.071]
    part(s<0?'thighL':'thighR',pelvis,()=>{
      g.stick(pelvis,knee,.093,.069,pants,'plain',9,false)
      joint(knee,.069,pants)
    })
    part(s<0?'calfL':'calfR',knee,()=>{
      g.stick(knee,ankle,.068,.051,pants,'plain',8,false)
    })
    part(s<0?'footL':'footR',ankle,()=>{
      g.oval(ankle[0],.061,ankle[2]+.039,.065,.055,.137,style%3===1?toe:ink,'plain',9,5)
      g.oval(ankle[0],.019,ankle[2]+.039,.067,.018,.141,toe,'plain',8,4)
    })
    part(s<0?'armL':'armR',arm,()=>{
      joint(arm,.069,coat)
      const cuff:Point=arm.map((v,i)=>v+(elbow[i]-v)*.69) as Point
      const long=d.sleeves&&!working
      g.stick(arm,long?elbow:cuff,.074,long?.058:.066,coat,'plain',8)
      if(!long)g.stick(cuff,elbow,.049,.045,skin,'plain',8,false)
      joint(elbow,long?.057:.047,long?coat:skin)
    })
    part(s<0?'handL':'handR',elbow,()=>{
      const long=d.sleeves&&!working
      g.stick(elbow,wrist,long?.057:.045,long?.043:.033,long?coat:skin,'plain',8)
      if(throwing)for(let i=0;i<4;i++){
        g.stick([wrist[0]+s*.018,wrist[1]-.032+i*.017,wrist[2]+.012],[s*(.143+.001*i),wrist[1]-.032+i*.017,wrist[2]+.118],.012,.009,skin,'plain',6)
      }
      g.oval(wrist[0],wrist[1]-(bent?.008:.027),wrist[2],.038,bent?.044:.073,bent?.065:.047,skin,'plain',8,5)
      if(photo&&s===1){
        g.box(0,head-.057,.313,.16,.091,.016,ink)
        g.oval(-.057,head-.046,.324,.012,.012,.004,'#77868a','plain',6,4)
      }
    })
  }
}

export function visitor(zone:Zone,seed:number,position:Point,yaw:number,pose:Exclude<Stance,'walk'>='chat',block=true,costume:Costume={}){
  const d={...person(seed,pose),...costume}
  const [x,y,z]=position
  const sit=pose==='seated'||pose==='potter'
  const hip=sit?.528:.901
  zone.b.at(x,y,z,yaw,()=>{
    const sculpt=(part:Part,_p:Point,draw:()=>void)=>{
      if(pose!=='potter'||(part!=='head'&&part!=='spine'))return draw()
      const points=zone.b.batch().points,first=points.length
      draw()
      // Bend from the hips, with the head tipped slightly toward the wheel.
      const c=cos(yaw),s=sin(yaw)
      for(let i=first;i<points.length;i+=3){
        const dy=points[i+1]-y-hip,offset=Math.max(0,dy)*.249
        const front=(points[i]-x)*s+(points[i+2]-z)*c
        points[i]+=offset*s;points[i+2]+=offset*c
        points[i+1]-=Math.max(0,dy)*.021+(part==='head'?front*.259:0)
      }
    }
    silhouette(zone.b,d,pose,sculpt)
    sculpt('spine',[0,hip,0],()=>costume.accessories?.(zone.b,pose,hip,hip+.655))
  },sit?1:d.scale)
  zone.grove.shadow(x,y,z,.714,.661)
  if(block)zone.nav.disk(x,z,.344)
}

export function pedestrian(zone:Zone,seed:number,route:XZ[],offset:number,pace=1.21){
  const d=person(seed,'walk')
  const builder=new Builder()
  const bones:Bone[]=[],indices:number[]=[],weights:number[]=[]
  const joints={} as Record<Part,Bone>,at={} as Record<Part,Vector3>
  const parent:Partial<Record<Part,Part>>={
    head:'spine',spine:'pelvis',thighL:'pelvis',thighR:'pelvis',calfL:'thighL',calfR:'thighR',armL:'spine',armR:'spine',handL:'armL',handR:'armR',footL:'calfL',footR:'calfR'
  }
  silhouette(builder,d,'walk',(key,p,draw)=>{
    const geom=builder.batch()
    const first=geom.count
    draw()
    const joint=joints[key]=new Bone(),base=parent[key]
    joint.name=key;at[key]=new Vector3(...p)
    joint.position.copy(at[key])
    if(base){joint.position.sub(at[base]);joints[base].add(joint)}
    for(let i=first;i<geom.count;i++){
      indices.push(bones.length,0,0,0);weights.push(1,0,0,0)
    }
    bones.push(joint)
  })
  const geometry=builder.batch().build()
  geometry.setAttribute('skinIndex',new Uint16BufferAttribute(indices,4))
  geometry.setAttribute('skinWeight',new Float32BufferAttribute(weights,4))
  const mesh=new SkinnedMesh(geometry,zone.sky.get('plain'))
  mesh.add(joints.pelvis)
  mesh.bind(new Skeleton(bones))
  mesh.receiveShadow=true;mesh.name='行人'
  geometry.boundingSphere!.radius+=.32
  const group=new Group()
  group.add(mesh)
  group.scale.setScalar(d.scale)
  const footprint=softFoot(zone)
  group.add(footprint);zone.group.add(group)
  const line=new CatmullRomCurve3(route.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal')
  const length=line.getLength(),pos=new Vector3(),dir=new Vector3()
  const place=zone.passing.walker(group,pace)
  zone.animate.push(t=>{
    const u=(offset+pace*t/length)%1
    line.getPointAt(u,pos);line.getTangentAt(u,dir)
    place(pos,dir,t)
    const stride=t*tau*pace/(d.scale*1.405)+seed
    const down=sin(stride),swing=cos(stride)
    joints.pelvis.position.y=.902-.061*down*down
    joints.pelvis.rotation.y=-.044*down
    joints.spine.rotation.set(.064,.117*down,.027*swing)
    joints.head.rotation.set(-.057,.195*sin(t*.67+seed),.012*sin(stride))
    for(const side of [-1,1]){
      const suffix=side<0?'L':'R'
      const knee=.038+.96*Math.max(0,side*swing)**1.47
      joints[('thigh'+suffix) as Part].rotation.x=-.387*side*down-knee*.445
      joints[('calf'+suffix) as Part].rotation.x=knee
      joints[('foot'+suffix) as Part].rotation.x=.387*side*down-.531*knee
      joints[('arm'+suffix) as Part].rotation.x=.313*side*down+.037
      joints[('hand'+suffix) as Part].rotation.x=-.273-.093*swing*side
    }
  })
}
function softFoot(zone:Zone):Object3D{
  const key='footShadow'
  let mat=zone.surfaces.get(key)
  if(!mat){
    const tex=paintTexture(64,64,c=>{
      const g=c.createRadialGradient(32,32,1,32,32,32)
      g.addColorStop(0,'#171319b9');g.addColorStop(.53,'#211b213a');g.addColorStop(1,'#211b2100')
      c.fillStyle=g;c.fillRect(0,0,64,64)
    })
    zone.textures.add(tex)
    mat=new MeshBasicMaterial({map:tex,side:DoubleSide,transparent:true,opacity:.88,depthWrite:false,forceSinglePass:true})
    zone.surface(key,mat)
  }
  const plane=new Mesh(new PlaneGeometry(.91,1.11),mat)
  plane.position.y=.036;plane.rotation.x=-pi/2;plane.name='shade'
  return plane
}
