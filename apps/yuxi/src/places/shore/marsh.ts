import { cos, dist, mix, shade, sin, tau, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'

type Boardwalk={
  width:number
  elevation:number
  rail:'stiles'|'pickets'|'none'
  gaps?:(point:XZ)=>number
  cap?:string
  planks?:string
}

/** Share mitered joints between deck, beams and guardrails. All distances in metres. */
export function boardwalk(zone:Zone,line:XZ[],opt:Boardwalk){
  const {b,nav}=zone
  const {width:w,elevation:y,rail,gaps=()=>0,cap='#604636',planks='#ae7957'}=opt
  const dark=shade(cap,.49)
  const half=w*.5
  const paths=line.slice(1).map(([x,z],j)=>{
    const [a,c]=line[j],l=Math.hypot(x-a,z-c)
    return [(x-a)/l,(z-c)/l] as XZ
  })
  const normals=line.map((_,j)=>{
    const [a,c]=paths[Math.max(0,j-1)],[x,z]=paths[Math.min(j,paths.length-1)]
    const dot=1+a*x+c*z
    return [(c+z)/dot,-(a+x)/dot] as XZ
  })
  for(let j=1;j<line.length;j++){
    const p=line[j-1],q=line[j],length=dist(p,q)
    const pt=(t:number,offset:number,h=0):Point=>[
      mix(p[0],q[0],t)+offset*mix(normals[j-1][0],normals[j][0],t),
      y+h,
      mix(p[1],q[1],t)+offset*mix(normals[j-1][1],normals[j][1],t)
    ]
    nav.path(p,q,w,y)
    const boards=Math.max(1,Math.round(length/.169))
    for(let i=0;i<boards;i++){
      const a=i/boards,c=(i+.966)/boards
      const paint=shade(planks,.911+.077*cos(2.517*i+j))
      b.quad(pt(a,-half),pt(a,half),pt(c,half),pt(c,-half),paint,'timber')
    }
    b.quad(pt(0,-half,-.031),pt(1,-half,-.031),pt(1,half,-.031),pt(0,half,-.031),dark)
    const posts=Math.max(1,Math.round(length/1.893))
    for(const s of [-1,1]){
      const offset=(half-.127)*s
      const edge=(t:number,h=0):Point=>pt(t,offset,h)
      b.quad(pt(0,s*half),pt(1,s*half),pt(1,s*half,-.294),pt(0,s*half,-.294),cap,'timber')
      b.beam(pt(0,offset,-.271),pt(1,offset,-.271),.171,.156,dark,'timber')
      for(let i=0;i<=posts;i+=2){
        const [x,,z]=pt(i/posts,s*half*.742)
        b.cyl(x,-1.736,z,.104,y+1.603,'#81776b','rock',8)
        b.cyl(x,y-.651,z,.126,.448,'#857c69','brick',8)
      }
      if(rail==='none')continue
      const clip=(r:number)=>Math.sqrt(Math.max(0,(r-.144)**2-offset**2))/length
      const startT=clip(gaps(p)),endT=1-clip(gaps(q))
      const spans=Math.max(1,Math.round(length*(endT-startT)/1.918))
      if(startT>=endT)continue
      for(let i=0;i<spans;i++){
        const t=mix(startT,endT,i/spans),u=mix(startT,endT,(i+1)/spans)
        const start=edge(t),end=edge(u)
        nav.rail([start[0],start[2]],[end[0],end[2]],.169)
        const h=rail==='stiles'?1.114:.972
        for(const k of i===0?[t,u]:[u]){
          const [a,,c]=edge(k)
          const angle=Math.atan2(end[0]-start[0],end[2]-start[2])
          b.box(a,y+h*.5,c,.113,h+.116,.112,cap,'timber',angle)
          b.box(a,y+h+.064,c,.151,.047,.154,cap,'timber',angle)
          b.box(a,y+.079,c,.147,.098,.154,dark,'steel',angle)
          if(s>0&&i%6===2){
            b.box(a,y+.326,c,.132,.104,.143,'#ead2a1','lit#efb674',angle)
            b.light(a,y+.377,c,.677)
          }
        }
        b.beam(edge(t,h-.051),edge(u,h-.051),.088,.081,cap,'timber')
        b.beam(edge(t,.126),edge(u,.126),.078,.087,cap,'timber')
        if(rail==='stiles')b.beam(edge(t,.851),edge(u,.851),.064,.063,cap,'timber')
        const count=Math.max(2,Math.round(dist([start[0],start[2]],[end[0],end[2]])/(rail==='stiles'?.17:.222)))
        for(let k=1;k<count;k++){
          const a=mix(t,u,k/count)
          const threshold=rail==='stiles'?.853:.892
          b.beam(edge(a,.119),edge(a,threshold),rail==='stiles'?.047:.042,.044,shade(cap,.891),'timber')
        }
      }
    }
  }
}

export function lookout(zone:Zone,x:number,z:number,y:number,radius:number,planks='#b5825b'){
  const {b,nav}=zone
  b.cyl(x,y-.328,z,radius,.303,'#684936','timber',36)
  const n=Math.ceil(radius*2/.182)
  for(let i=0;i<n;i++){
    const station=(k:number,s:number):Point=>{
      const t=k*2/n-1
      return [x+s*radius*Math.sqrt(Math.max(0,1-t*t)),y+.004,z+radius*t]
    }
    b.quad(station(i,-1),station(i+.977,-1),station(i+.977,1),station(i,1),shade(planks,.953+.077*cos(i*1.426)),'timber')
  }
  for(let i=0;i<48;i++){
    const p=(j:number):Point=>[x+radius*cos(tau*j/48),y-.014,z+radius*sin(tau*j/48)]
    b.beam(p(i),p(i+1),.093,.069,'#805338','timber')
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8
    b.cyl(x+radius*.806*cos(a),-2.061,z+radius*.806*sin(a),.126,y+1.797,'#93826a','rock',9)
  }
  nav.decks.add(x,z,radius,radius,(a,c)=>Math.hypot(a-x,c-z)<radius?y+.004:-1e4)
}

/** Deciduous conifers seen along the causeways, with narrow, tapering crowns. */
export function dawnRedwood(zone:Zone,x:number,z:number,h:number,hue:string,thin=false,far=false){
  const {b,grove:g}=zone
  const y=zone.h(x,z)
  const lean=.137*sin(.172*x+z)
  const brown=thin?'#79604b':'#715238'
  const foot=Math.min(-.066,y-.153)
  b.stick([x,foot,z],[x+lean,y+h,z],h*.019,.026,brown,'bark',far?6:10)
  if(!far){
    zone.nav.disk(x,z,h*.022+.148)
    if(y>0)g.shadow(x,y,z,h*.272,h*.238)
    for(let k=0;k<5;k++){
      const a=tau*k/5
      b.stick([x+h*.039*sin(a),y-.073,z+h*.039*cos(a)],[x,y+.314,z],.046,h*.014,brown,'bark',6)
    }
  }
  const n=far?13:thin?27:34
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,a=j*2.401+z
    const y0=y+h*(.307+.631*t),branch=h*(.035+.161*(1-t)**.913)*(.799+.18*sin(1.384*j+x))
    const root:Point=[x+lean*(.24+.681*t),y0,z]
    const pt=(u:number,v:number):Point=>[
      root[0]+branch*(u*cos(a)+v*sin(a)),y0+branch*(.142*u+.413*u*u+v*.644),z+branch*(u*sin(a)-v*cos(a))
    ]
    const thick=(far?.017:.031)*(1-.419*t)
    b.stick(root,pt(.653,0),thick,thick*.676,brown,'bark',5,false)
    b.stick(pt(.653,0),pt(1,0),thick*.678,.009,brown,'bark',5,false)
    if(!far)for(const s of [-1,1])b.stick(pt(.526,0),pt(.919,.221*s),.012,.005,brown,'bark',4,false)
    if(thin){
      const count=far?2:4
      for(let m=0;m<count;m++){
        const t=(m+.37)/count,u=.436+t*.633,s=m%2?1:-1
        const q=pt(u,0),w=pt(u+.216,s*.243)
        w[1]+=.27
        b.stick(q,w,.009,.004,brown,'plain',4,false)
        const tip:Point=[w[0]+.147*cos(a*2.47),w[1]+.174,w[2]+.123*sin(a*2.47)]
        b.stick(w,tip,.005,.002,brown,'plain',4,false)
        if((m+j)%3===2)continue
        const tint=shade(hue,.981+.369*cos(a*2.81))
        for(let i=0;i<8;i++){
          const f=i/7,dx=.189*sin(a+i*2.63),dz=.233*cos(a*1.326+i*2.63)
          const p:Point=[mix(q[0],tip[0],f),mix(q[1],tip[1],f),mix(q[2],tip[2],f)]
          b.tri(p,[p[0]+dx,p[1]+.064,p[2]+dz],[p[0]+dx*.61,p[1]-.094,p[2]+dz*.561],tint)
        }
      }
      continue
    }
    const [u,v,w]=pt(.787,0)
    const tone=shade(hue,.86+.24*cos(2.47*j+z)+.159*t)
    g.tuft(u,w,h*(thin?.073:.108),tone,'pine',v-h*.047)
    if(!thin&&j%3===0)g.tuft(root[0],z,h*.111,tone,'pine',y0-h*.04)
  }
  if(!thin)g.tuft(x+lean,z,h*.101,hue,'pine',y+h*.893)
}

/** A low, two-tone exercise path sampled on a sinuous, level berm. */
export function greenway(zone:Zone,profile:(x:number)=>number,y:number,w:number,min=-117,max=117){
  const {b,nav}=zone
  const point=(x:number,s:number,h=0):Point=>[x,y+h,profile(x)+s]
  const half=w*.5
  for(let x=min;x<max;x+=2){
    const u=x+2
    for(const s of [-1,1]){
      b.quad(point(x,0),point(x,half*s),point(u,half*s),point(u,0),s<0?'#b34836':'#c28745','gravel',[x/3,0,x/3,.716,u/3,.716,u/3,0])
      b.beam(point(x,half*s,.009),point(u,half*s,.009),.088,.049,'#e1d7b3','flagstone')
      b.beam(point(x,(half-.186)*s,.018),point(u,(half-.186)*s,.018),.043,.018,'#e6d29f')
    }
    b.beam(point(x,0,.013),point(x+1,0,.013),.043,.015,'#eadba7')
    if(x>=-86&&x<86)nav.path([x,profile(x)],[u,profile(u)],w,y)
  }
}
