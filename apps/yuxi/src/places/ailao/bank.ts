import { cos, sin, mix, pi, shade, Random, type Point, type XZ } from '../../world/math'
import type { Zone } from '../../world/zone'
import { bough, leafLitter, sprig } from './wood'
import { fieldstone } from './stone'
import { sign } from '../../world/shopfront'

export type Walk=[x:number,y:number,z:number,width:number,rail:'both'|'left'|'right'|'open'|'root'|'tunnel']

/** Miter the actual pathway edges before laying the stone cap and rail. Deck
 * interpolation uses the same station heights as the routing graph. */
export function ledge(zone:Zone,line:Walk[]){
  const {b,nav,rng:r}=zone
  const edge=line.map(([x,,z,w],i)=>{
    const a=line[Math.max(0,i-1)],d=line[Math.min(i+1,line.length-1)]
    let ax=x-a[0],az=z-a[2],bx=d[0]-x,bz=d[2]-z
    if(i===0){ax=bx;az=bz}
    if(i===line.length-1){bx=ax;bz=az}
    const p=Math.hypot(ax,az),q=Math.hypot(bx,bz)
    ax/=p;az/=p;bx/=q;bz/=q
    const k=w*.5/Math.max(.879,1+ax*bx+az*bz)
    return [-(az+bz)*k,(ax+bx)*k] as XZ
  })
  for(let i=0;i<line.length-1;i++){
    const p=line[i],q=line[i+1]
    const [dx,dz]=edge[i],[nx,nz]=edge[i+1]
    const length=Math.hypot(q[0]-p[0],q[2]-p[2])
    const root=p[4]==='root',covered=p[4]==='tunnel'
    const stairs=Math.abs(p[1]-q[1])/length>.14
    const at=(t:number,u:number,h=0):Point=>[mix(p[0]+u*dx,q[0]+u*nx,t),mix(p[1],q[1],t)+h,mix(p[2]+u*dz,q[2]+u*nz,t)]
    const n=stairs?Math.max(1,Math.round(Math.abs(q[1]-p[1])/.114)):Math.ceil(length/(root?.36:.683))
    const rock=covered?'#796e5d':root?'#978162':'#a49c85'
    for(let j=0;j<n;j++){
      const a=j/n,k=(j+1)/n,t=(j+.5)/n
      const delta=stairs?(q[1]-p[1])/(n*2):0
      const aa=at(a,-1,delta),ab=at(a,1,delta)
      const da=at(k,-1,-delta),db=at(k,1,-delta)
      const tone=shade(rock,r.range(.881,1.131))
      b.quad(aa,ab,db,da,tone,'slatePath')
      nav.slab(aa,ab,db,da)
      b.quad(at(a,-1,-.066),at(a,1,-.066),at(k,1,-.066),at(k,-1,-.066),tone,'slatePath')
      b.beam(aa,ab,.019,.014,shade(rock,.637),'oxide')
      b.quad(aa,ab,at(a,1,-.29),at(a,-1,-.29),shade(tone,.746),'oxide')
      b.quad(da,db,at(k,1,-.274),at(k,-1,-.274),shade(tone,.746),'oxide')
      for(const s of [-1,1]){
        b.quad(at(a,s,delta),at(k,s,-delta),at(k,s,-.299),at(a,s,-.302),shade(tone,.786),'oxide')
        b.beam(at(a,s*.995,delta+.014),at(k,s*.995,-delta+.014),.061,.077,shade(rock,.721),'oxide')
      }
      if(j%4===2){
        const [x,y,z]=at(t,r.pick([-.75,.62,-.23]),.014)
        leafLitter(zone,x,y,z,.127,r.pick([1,2,5]))
      }
    }
    b.quad(at(0,-1,-.303),at(1,-1,-.303),at(1,1,-.303),at(0,1,-.303),'#4c4233','oxide')
    if(!root&&!covered&&length>1.41){
      const n=Math.ceil(length/3.56)
      for(let j=0;j<n;j++){
        const [x,y,z]=at((j+.53)/n,0)
        const ground=zone.h(x,z)
        if(y-ground>.244){
          b.box(x,(y+ground-.431)*.5,z,.536,y-ground+.192,.69,'#6c6754','oxide')
          b.box(x,y-.428,z,p[3]*.926,.272,.506,'#796d59','rock',Math.atan2(-dz,dx))
        }
      }
    }
    for(const s of [-1,1]){
      if(covered||p[4]==='open'||s<0&&p[4]==='right'||s>0&&p[4]==='left')continue
      const n=Math.max(1,Math.ceil(length/(root?1.042:1.889)))
      const hue=root?'#70513a':'#91866e'
      for(let j=0;j<=n;j++){
        const t=j/n,side=.949*s
        const [x,y,z]=at(t,side)
        bough(b,[[x,y-.083,z,.066],[x-.023,y+.646,z+.047,.053],[x+.012,y+1.028,z,.059]],hue,'bark',7,.093,i+j)
        if(j===n)break
        const to=(j+1)/n
        for(const h of root?[.308,.887]:[.414,.874]){
          const a=at(t,side,h),v=at((t+to)/2,side,h+.039*sin(j+4*i)),d=at(to,side,h)
          const u=at(t+(to-t)*.231,side-.047,h-.031)
          bough(b,[[...a,.049],[...u,.043],[...v,.052],[...d,.058]],hue,'bark',7,.07,i*j+h)
          if(root&&h>.67){
            const end=at(to,side,h-.591)
            bough(b,[[...a,.078],[...at(t+.317*(to-t),side-.017,h-.146),.061],[...at(t+.698*(to-t),side+.036,h-.321),.076],[...end,.061]],'#704f35','mossyOak',7,.166,j)
            if(j%2===0)bough(b,[[...at(t,side,.314),.056],[...at(t+.307*(to-t),side-.031,.47),.058],[...v,.065]],'#5a4c30','oak',8,.131,i)
          }
        }
        const next=at(to,side)
        nav.rail([x,z],[next[0],next[2]],.161)
      }
    }
  }
}

/** Short rock-cut passage with a vaulted, tapering inner wall. */
export function galleryTunnel(zone:Zone,x:number,z:number,y:number){
  const {b,nav}=zone
  const n=16,m=12
  const p=(i:number,j:number,step:number):Point=>{
    const a=pi*i/n
    const u=j/m
    const r=.994+.056*sin(3.856*u+i*.703)+.047*sin(i*1.302+u*17.1)
    return [x+cos(a)*(r+step),y+1.423+.176*(1-u)+sin(a)*(1.253+step+.089*sin(i+u*13)),z+3.116*(2*u-1)]
  }
  for(let j=0;j<m;j++){
    for(let i=0;i<n;i++){
      b.quad(p(i,j,0),p(i+1,j,0),p(i+1,j+1,0),p(i,j+1,0),j<2||j>m-3?'#786955':'#53432f','blackCliff')
    }
    for(const i of [0,n]){
      const a=p(i,j,0),v=p(i,j+1,0)
      b.quad(a,v,[v[0],y-.433,v[2]],[a[0],y-.433,a[2]],'#695e50','blackCliff')
    }
  }
  for(const j of [0,m]){
    const sign=j===0?-1:1
    for(let i=0;i<n;i++){
      const a=p(i,j,0),v=p(i+1,j,0),u=p(i,j,.246),w=p(i+1,j,.246)
      b.quad(a,v,w,u,'#7d7767','oxide')
      b.quad(u,w,[w[0],y+4.83,w[2]],[u[0],y+4.83,u[2]],'#635c51','greenStone')
    }
    for(const i of [0,n]){
      const a=p(i,j,0),u=p(i,j,.269)
      b.quad(a,u,[u[0],y-.4,u[2]],[a[0],y-.4,a[2]],'#746959','oxide')
      b.box(x+(i===0?1:-1)*1.49,y+1.976,z+3.098*sign,.708,4.766,.263,'#685941','greenStone')
      for(let k=0;k<18;k++)sprig(zone,x+(i===0?1:-1)*1.593,y+1.42+k*.164,z+sign*3.239,k*1.91,.486,'#7d9851',-.31)
    }
  }
  for(const s of [-1,1]){
    b.box(x+s*1.614,y+1.74,z,.961,4.51,6.151,'#645545','blackCliff')
    nav.wall(x+s*1.551,z,.832,6.22)
  }
  b.box(x,y+3.941,z,4.126,2.019,6.123,'#5f5849','greenStone')
  for(let i=0;i<2;i++)b.light(x,y+1.751,z-1.8+3.6*i,.733)
}

export function thatchHouse(zone:Zone,x:number,y:number,z:number){
  const {b,nav}=zone
  b.at(x,y,z,.216,()=>{
    b.cyl(0,-1.766,0,2.943,1.787,'#817357','oxide',8)
    for(let i=0;i<8;i++){
      const a=i*pi*.25,c=(i+1)*pi*.25
      const p=(a:number,r:number,h:number):Point=>[r*cos(a),h,r*sin(a)]
      b.cyl(2.352*cos(a),0,2.352*sin(a),.109,2.683,'#69513e','bark',11)
      b.beam(p(a,2.359,2.624),p(c,2.359,2.624),.158,.169,'#534031','timber')
      b.beam(p(a,2.926,2.647),[0,4.321,0],.135,.161,'#533c2a','timber')
      b.quad(p(a,3.013,2.736),p(c,3.013,2.736),p(c,.186,4.374),p(a,.186,4.374),'#989269','straw')
      for(let j=0;j<28;j++){
        const t=j/28
        const pt=(radius:number,h:number):Point=>p(mix(a,c,t),radius*(.926+.074*(t*2-1)**2),h)
        b.stick(pt(3.064,2.572+.097*sin(i*6+j)),pt(2.53,2.986),.024,.041,j%2?'#a79763':'#796941','straw',5)
      }
      if(i<3||i>4){
        b.beam(p(a,2.328,.374),p(c,2.328,.374),.316,.104,'#865934','timber')
        for(const h of [.134,.917])b.beam(p(a,2.328,h),p(c,2.328,h),.083,.097,'#6e543d','timber')
        for(let j=1;j<=9;j++){
          const t=mix(a,c,j/10)
          b.stick(p(t,2.19,.132),p(t,2.19,.911),.031,.031,'#725742','bark',6)
        }
      }
      for(let j=0;j<3;j++){
        const u=mix(a,c,(j+.51)/3)
        for(let k=0;k<4;k++)fieldstone(b,...p(u,2.793,-.14-.26*k),.789,.31,.459,'#827761',k+j*3+i,'greenStone')
      }
    }
    b.cyl(0,4.31,0,.226,.288,'#4c4739','bark',9,.081)
  })
  nav.disk(x,z,2.92)
}

export function mineralGate(zone:Zone){
  const {b,nav}=zone
  const tint='#5c6663'
  // Carved scarlet characters sit on three separate outcrops, descending to the ticket hut.
  for(const [i,x,y,z,w,h] of [[0,-4.597,7.794,52.327,3.674,2.351],[1,-1.683,7.046,52.223,2.349,1.853],[2,5.364,5.837,52.107,4.417,2.177]]){
    fieldstone(b,x,y,z,w,h,1.691,tint,64+i,'blackCliff')
    fieldstone(b,x,y,z+.789,w*.779,h*.743,.279,'#696e67',97+i,'blackCliff')
    sign(zone,'石门峡'[i],x,y+.056,z+1.023,1.447,1.397,{ink:'#cb4031',face:'brush',transparent:true})
  }
  b.box(5.64,4.416,50.883,6.016,3.917,3.87,'#514c42','oxide')
  b.box(5.521,4.316,52.877,4.814,1.659,.264,'#343028','glass')
  for(let j=-2;j<=2;j++)b.box(5.531+.931*j,4.307,53.029,.081,1.762,.091,'#6f5f49','timber')
  b.box(5.633,3.389,53.061,5.632,.771,.542,'#544739','timber')
  b.box(5.633,4.935,52.864,6.281,.426,1.726,'#413c34','rock')
  for(let j=-1;j<=1;j++)fieldstone(b,5.612+j*2.149,5.294,52.543,2.376,.562,2.221,'#596360',j,'blackCliff')
  nav.wall(5.633,50.861,6.34,4.862)
  for(let s=0;s<2;s++){
    const x=-.191+s*2.13
    b.box(x,3.238,52.853,.147,1.031,.149,'#784b27','timber')
    nav.wall(x,52.853,.16,.16)
  }
  const r=new Random(4532)
  for(let j=0;j<7;j++){
    const w=7.32-.241*j,u=-4.721+.261*sin(j*.62)
    const n=r.pick([2,3,3]),a=-w/2+u
    const breakpoints=Array.from({length:n+1},(_,i)=>a+w*(i===0||i===n?i:i+r.range(-.211,.293))/n)
    for(let i=0;i<n;i++){
      const x=(breakpoints[i]+breakpoints[i+1])/2
      const width=breakpoints[i+1]-breakpoints[i]
      fieldstone(b,x,2.993+j*.679,51.619+r.range(-.096,.252),width+.098,r.range(.793,1.136),r.range(2.084,2.609),shade(tint,r.range(.712,1.285)),i*1.648+j*7.237,'blackCliff')
      if(i%2===1)sprig(zone,x+.427,3.237+j*.673,52.743,i+j,.422,'#638a41',-.23)
    }
  }
  b.box(-4.517,5.277,51.518,6.718,5.279,1.307,'#414438','blackCliff')
  for(let k=0;k<10;k++){
    const a=-8.36+1.247*sin(2.173*k)
    fieldstone(b,a,2.933+k*.484,51.571+.533*sin(k),3.31,.696,3.521,shade(tint,.766+.173*cos(k)),k*.327,'blackCliff')
    if(k%3===1)zone.grove.shrub(a,52.94,1.143,'#597141',undefined,2.973+k*.484)
  }
  b.box(7.847,3.645,54.324,2.109,1.24,.069,'#294567','steel')
  sign(zone,'石门峡',7.858,4.038,54.372,1.283,.311,{ground:'#334d67',ink:'#dfe8e6'})
  for(const s of [-1,1]){
    b.box(7.847+s*.899,3.355,54.273,.06,1.281,.075,'#343837','steel')
    b.beam([7.847+s*.87,3.931,54.28],[7.847+s*.841,2.819,54.877],.068,.067,'#3c3a37','steel')
  }
  nav.wall(7.847,54.477,2.068,.78)
  for(let j=0;j<9;j++){
    b.box(7.821,3.782-.075*j,54.372,1.573+.123*sin(8*j),.017,.016,'#8297a4')
  }
  nav.wall(-4.52,51.86,7.063,2.691)
  b.box(0,2.695,64.081,26,.236,24.16,'#b7b6ac','flagstone')
  nav.platform(0,64.081,2.823,26,24.16)
  b.light(-3.837,6.357,53.748,1.132)
  b.light(4.161,4.971,54.627,.967)
  for(let j=-2;j<=2;j++)b.box(3.066*j-2.444,2.823,62.008,.054,.019,5.181,'#d8af5e')
}

export function rainbowArch(zone:Zone){
  const {b}=zone
  const arc=(k:number,s:number,outer=false):Point=>{
    const t=k/24,a=pi*t
    const u=2*t-1,x=.446+2.854*u
    const y=outer?3.793-.498*u*u:1.653+1.633*sin(a)**.69
    return [x,y,9.897+.832*s+.285*Math.max(0,u)**2-.381*Math.min(0,u)**2]
  }
  for(const s of [-1,1]){
    for(let j=0;j<24;j++){
      const [x,y,z]=arc(j,s)
      const top=arc(j,s,true),end=arc(j+1,s,true)
      b.quad([x,y,z],arc(j+1,s),end,top,'#6e6144','greenStone')
      if(s===1)b.quad(arc(j,-1),arc(j,1),arc(j+1,1),arc(j+1,-1),'#433d32','blackCliff')
      b.beam([x,y,z],arc(j+1,s),.197,.176,'#786a4b','greenStone')
      if(j%2===0)sprig(zone,x,y+.251,z,j*.91,.34,'#788245',-.27)
    }
    const x=.45+s*2.719,z=9.829+.534*s
    b.box(x,1.928,z,.984,2.419,1.938,'#6d6753','blackCliff')
    for(let j=0;j<6;j++)fieldstone(b,x,1.514+j*.287,z+1.06,1.176,.332,.577,'#706c54',j,'greenStone')
    bough(b,[[x,1.43,z+.821,.251],[x+.22,2.18,z+.978,.206],[x-.253*s,3.416,z+1.122,.198],[x-.463*s,3.868,z+1.018,.175],[x-.316*s,4.419,z+.974,.097]],'#7d673e','mossyOak',11,.179,1.93)
  }
  for(let j=0;j<3;j++){
    const vine:[number,number,number,number][]=[]
    for(let k=0;k<16;k++){
      const x=-2.162+.356*k,z=10.777+.131*cos(k*2.267+j)
      vine.push([x,3.773+.114*cos(k+j)-.064*(x-.556)**2+.052*j,z,.064+.051*cos(.877*k+j)**2])
    }
    bough(b,vine,'#766246','mossyOak',7,.191,j)
  }
}
