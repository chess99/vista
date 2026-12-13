import { Random, cos, pi, shade, sin } from '../../world/math'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'

export const gateY=.86
export const gateZ=48
export const gateX=-3

/** Three detached red masonry gables. Both carriage passages stay open. */
function gate(zone:Zone){
  const {b,nav}=zone,r=new Random(4917)
  const red='#ae543d',mortar='#783f32'
  const blocks=(l:number,w:number,y:number,h:number,z:number,d:number)=>{
    b.box(l+w*.5,y+h*.5,z,w,h,d,mortar,'rock')
    for(const face of [-1,1]){
      const n=Math.max(1,Math.round(h/.271)),step=h/n
      for(let row=0;row<n;row++){
        let x=l
        while(x<l+w-.01){
          const next=x+r.range(.411,.897)
          const span=(next>l+w-.176?l+w:next)-x
          const py=y+(row+.5)*step
          const v=.94+.19*sin(.81*x+py*.37)+.09*cos(py*2.29)
          b.box(x+span*.5,py,z+face*(d*.5+.015),span-.007,step-.008,.058,shade(red,v*r.range(.819,1.154)),'rock')
          x+=span
        }
      }
    }
  }
  const peak=(left:number,right:number,y:number,h1:number,h2:number,d:number)=>{
    for(const s of [-1,1]){
      b.quad([left,y,s*d],[right,y,s*d],[right,y+h2,s*d],[left,y+h1,s*d],red,'rock')
    }
    b.quad([left,y+h1,-d],[left,y+h1,d],[right,y+h2,d],[right,y+h2,-d],mortar,'rock')
    b.beam([left,y+h1,0],[right,y+h2,0],d*2+.037,.058,'#683d31','plain')
  }
  b.at(gateX,gateY,gateZ,0,()=>{
    const depth=2.93
    for(const s of [-1,1]){
      const l=s===-1?-2.25:.838
      blocks(l,1.412,0,12.364,0,depth)
      peak(0,s*2.25,12.364,1.336,.016,depth*.5)
    }
    blocks(-.838,1.676,0,1.984,0,depth)
    blocks(-.838,1.676,1.984,8.734,-.118,depth-.236)
    blocks(-.838,1.676,10.718,1.646,0,depth)
    b.box(0,6.35,1.317,1.679,8.776,.073,'#271f1c')
    sign(zone,'磨盘山国家森林公园',0,6.353,1.399,1.59,8.62,{face:'brush',ink:'#ebc475',ground:'#252324',vertical:true,inset:.047})
    b.cyl(0,13.7,0,.017,.73,'#56483e','steel',5,.008)
    b.box(0,.095,1.939,4.57,.2,.766,'#aa957e','plaster')
    for(const s of [-1,1]){
      const mid=s*9.905
      const front=mid-.78*s,left=front-.711,right=front+.711
      blocks(mid-3.205,left-mid+3.205,0,3.86,0,3.37)
      blocks(right,mid+3.205-right,0,3.86,0,3.37)
      blocks(left,1.422,2.159,1.701,0,3.37)
      blocks(mid-1.991*s-1.214,2.428,3.86,3.64,0,3.37)
      peak(mid-.777*s,mid+3.205*s,3.86,3.64,.018,1.684)
      b.box(front,1.08,.83,1.4,2.158,.053,'#2c2926')
      for(let j=-6;j<=6;j++)b.box(front+j*.11,1.086,1.372,.025,2.146,.027,'#575451','steel')
      for(const y of [.082,1.075,2.088])b.box(front,y,1.384,1.434,.031,.024,'#685751','steel')
      b.box(front,.025,1.712,1.49,.074,.492,'#c7b297','rock')
      for(let j=0;j<19;j++)b.box(6.591*s,1.186,-1.457+j*.144,.03,2.14,.022,'#7d8179','steel')
      for(const y of [.089,1.755,1.87,2.208])b.box(s*6.59,y,-.157,.065,.052,2.691,'#b2a488','steel')
      b.box(s*2.442,.842,1.562,.217,1.68,.271,'#494842','steel')
      b.box(s*2.458,1.609,1.72,.162,.38,.065,'#203b40','glass')
      b.box(s*2.446,2.915,1.547,.061,2.555,.07,'#c4bfb2','steel')
      b.box(1.856*s,.61,1.569,.447,.74,.058,'#12605b')
      b.box(1.856*s,.684,1.599,.268,.156,.021,'#baccbe')
      b.light(s*1.96,2.71,2.39,1.164)
    }
  })
  nav.wall(gateX,gateZ+.361,4.968,3.808)
  for(const s of [-1,1]){
    nav.wall(gateX+s*9.905,gateZ,6.698,3.623)
    for(let i=0;i<6;i++)zone.grove.shrub(gateX+s*(.17+i*.27),gateZ+1.952,.49+i*.097,'#466227','#ca4045',gateY+.167)
  }
}

function service(zone:Zone){
  const {b,nav}=zone
  const x=16.98,z=18.5,y=zone.h(x,z)+.142
  const wall='#a49b81',tree='#624032'
  b.at(x,y,z,-pi*.5,()=>{
    b.box(0,2.84,0,28,7.2,10,wall,'masonry')
    for(const s of [-1,1]){
      for(let k=0;k<4;k++){
        const dx=s*(5.312+k*2.302)
        b.box(dx,2.09,5.117,1.644,2.95,.189,'#344c51','glass')
        for(const off of [-.816,0,.816])b.box(dx+off,2.105,5.236,.068,3,.041,tree,'timber')
        b.box(dx,2.694,5.236,1.67,.057,.041,tree)
        b.box(dx,5.508,5.123,1.504,.62,.21,'#413a32','glass')
      }
      b.quad([-14.889,6.484,s*6.426],[14.889,6.484,s*6.426],[14.889,8.017,0],[-14.889,8.017,0],'#606060','tileRoof')
      b.box(0,6.399,s*6.433,29.826,.241,.247,'#4b4542','tileRoof')
      b.box(0,4.144,s*5.344,28.728,.32,1.324,'#716457','tileRoof')
      b.box(0,3.881,s*5.231,28.56,.161,1.371,'#ebe4cb','plaster')
      for(const dz of [5.631,7.748]){
        b.box(s*4.236,2.297,dz,.669,5.477,.674,wall,'masonry')
        b.box(s*4.234,.489,dz,.822,.867,.852,'#e2d3ba','plaster')
      }
      b.cyl(s*3.314,3.067,7.311,.331,.565,'#ad3927','lantern',12,.346)
      b.cyl(s*3.314,2.958,7.311,.264,.112,'#be7738','steel',12)
      b.cyl(s*3.314,3.635,7.311,.264,.138,'#be7744','steel',12)
      b.light(s*3.31,2.94,7.6,.93)
    }
    b.box(0,1.952,5.123,7.4,3.901,.146,'#334343','glass')
    for(let k=-3;k<=3;k++)b.box(k*1.204,1.939,5.206,.079,3.92,.044,'#998d74','steel')
    b.box(0,4.672,6.535,9.162,1.88,3.081,wall,'masonry')
    b.box(0,5.704,6.544,9.623,.197,3.597,'#ece8d9','plaster')
    b.box(0,5.929,6.542,9.844,.27,3.727,'#57524b','tileRoof')
    for(const side of [-1,1]){
      b.tri([side*14,6.422,-5],[side*14,6.422,5],[side*14,8.104,0],wall,'masonry')
      for(const dz of [-3.317,0,3.317]){
        b.box(side*14.063,2.417,dz,.135,2.716,1.958,'#374445','glass')
        b.box(side*14.133,2.417,dz,.094,2.716,.061,tree,'timber')
        b.box(side*14.133,3.047,dz,.08,.068,1.982,tree,'timber')
        b.box(side*14.139,1.024,dz,.355,.194,2.211,'#d8cbb1','plaster')
      }
      b.box(side*14.231,4.826,0,.448,.217,11.193,'#675344','tileRoof')
      b.box(side*14.165,4.668,0,.411,.138,11.004,'#e1d7c1','plaster')
    }
    b.box(0,8.015,0,30,.211,.347,'#555454','tileRoof')
    sign(zone,'游客服务中心',0,4.694,8.142,7.604,1.177,{ink:'#fff5db',ground:'#863a36'})
    b.box(0,-.157,6.583,29.27,.321,3.383,'#c5b498','flagstone')
  })
  nav.wall(x,z,10.11,28.31)
  for(const side of [-1,1]){
    nav.wall(x-6.711,z+side*4.224,3.082,.852)
    for(let i=0;i<10;i++)zone.grove.shrub(x-8.56,z+side*(5.13+i*.978),1.02,'#547436')
  }
  nav.platform(x-6.583,z,y,3.383,29.27)
}

export function entry(zone:Zone){
  const {b,nav,grove}=zone
  b.box(gateX,gateY-.112,58,30,.224,42,'#d2c6b3','flagstone')
  nav.platform(gateX,58,gateY,30,42)
  b.box(gateX,gateY-.074,gateZ,19.946,.157,4.73,'#bda891','pavers')
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const x=gateX+s*15.213,z=37+i*3.614
      b.box(x,gateY+.041,z,.361,.218,3.61,'#c3b69f','plaster')
      if(i%2===1){
        const tone=i%3===0?'#5b7640':'#7e923b'
        grove.tree(x+1.49*s,z,6.15+1.76*sin(z),'broad',{hue:tone})
      }
      for(let j=0;j<5;j++)grove.shrub(x+s*.736,z-1.36+j*.664,.63+.159*cos(i*2+j),'#618341',i%2?'#bc423e':'#dfb134')
    }
    nav.rail([gateX+15.64*s,36],[gateX+15.64*s,80],.535)
  }
  b.box(6.378,.849,19.97,5.331,.111,34.03,'#d4c5ad','flagstone')
  nav.platform(6.378,19.97,.905,5.331,34.03)
  for(let j=0;j<7;j++){
    const z=6.4+j*4.441
    b.box(3.667,.889,z,.18,.167,4.43,'#b2a495','rock')
    for(let j=0;j<6;j++)grove.shrub(3.091,z-1.961+j*.714,.593+.081*cos(z+j),'#547833',j%3?'#dbb236':undefined)
  }
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      if(j===1)continue
      const x=gateX+side*11.357,z=40.833+j*6.804
      b.box(x,.94,z,1.987,.337,2.385,'#bbae92','flagstone')
      grove.shrub(x,z,1.223,'#577939',j%2?'#d15645':'#f2b459',1.049)
      nav.wall(x,z,1.983,2.38)
    }
  }
  nav.rail([3.1,4.1],[3.1,35.01],.541)
  gate(zone)
  service(zone)
}
