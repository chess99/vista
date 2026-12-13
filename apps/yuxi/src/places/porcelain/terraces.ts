import type { Zone } from '../../world/zone'
import { cos, sin, tau, pi, polar, type Point, type XZ } from '../../world/math'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { floor, iron, LampGrid, outline, windows, vessel } from './detail'

const yellows=['#aa642f','#c08c42','#c48b3a','#c4984b','#b7732a']
const flora=['#fc618b','#df3764','#ffadcc','#fbecdc','#bd3960']
const wall='#d58f60'
const center:XZ=[48.264,32.868]
const theta=.777
const arc=(a:number,r:number,y:number):Point=>[center[0]-r*cos(a),y,center[1]-r*sin(a)]
function bouquet(zone:Zone,[x,y,z]:Point,size:number,k:number){
  const {b,grove}=zone
  const tall=k%5===0,h=size*(tall?.641:.219),r=size*(tall?.297:.28)
  b.turn(x,y,z,[[r*.49,0],[r,.681*h],[r*.97,h],[r*.842,h],[r*.821,h*.823]],tall?yellows[k%3]:'#944835','glaze',zone.low?7:10)
  b.cyl(x,y+h*.839,z,r*.882,.012,'#533923','plain',7)
  grove.shrub(x,z,size*(tall?.397:.314),'#687538',flora[k%5],y+h*.847)
  if(!zone.low)for(let j=0;j<3;j++){
    const a=k+j*2.092
    const [u,v]=polar(x,z,.114*size,a)
    grove.tuft(u,v,.238*size,flora[k%5],'petal',y+h*.99)
  }
}

function terraces(zone:Zone){
  const {b,nav}=zone,n=18
  // Each crescent has two separate ends. A staircase occupies the radial slot between them.
  const inner=6.591,outer=17.766
  const width=(outer-inner)/4
  const side=(r:number)=>Math.asin(1.357/r)
  for(let layer=0;layer<4;layer++){
    const r=outer-width*layer,back=r-width+.012
    const h=floor+(layer+1)*.531
    for(const s of [-1,1]){
      const start=theta+s*side(r),end=theta+s*.872
      for(let j=0;j<n;j++){
        const p=(j:number,r:number,y:number)=>arc(theta+s*side(r)+(end-theta-s*side(r))*j/n,r,y)
        const q=(j:number,y:number)=>p(j,r,y)
        const u=j*.25
        b.quad(q(j,.056),q(j+1,.056),q(j+1,h),q(j,h),wall,'masonry',[u,0,u+.243,0,u+.243,h/3.84,u,h/3.84])
        b.quad(q(j,h),q(j+1,h),p(j+1,back,h),p(j,back,h),layer===3?'#b98c6f':'#af7a5b','terracotta')
        // The projecting top bond catches the contour lighting.
        b.quad(p(j,r+.079,h-.068),p(j+1,r+.079,h-.068),p(j+1,r+.079,h+.026),p(j,r+.079,h+.026),'#bd7746','masonry')
        b.quad(p(j,r+.079,h+.026),p(j+1,r+.079,h+.026),p(j+1,r-.174,h+.026),p(j,r-.174,h+.026),'#df9963','masonry')
        outline(b,p(j,r+.096,h-.096),p(j+1,r+.096,h-.096),.026)
        if(layer===3){
          b.quad(p(j,back,.058),p(j+1,back,.058),p(j+1,back,h),p(j,back,h),wall,'masonry')
          const c=p(j,back,0),e=p(j+1,back,0)
          nav.rail([c[0],c[2]],[e[0],e[2]],.236)
        }
        const a=q(j,0),d=q(j+1,0)
        nav.rail([a[0],a[2]],[d[0],d[2]],.232)
        const endcap=(index:number)=>{
          b.quad(q(index,.069),p(index,back,.069),p(index,back,h),q(index,h),wall,'masonry')
          const f=p(index,r,0),g=p(index,back,0)
          nav.rail([f[0],f[2]],[g[0],g[2]],.231)
        }
        if(j===0)endcap(0)
        if(j===n-1)endcap(n)
      }
      const count=Math.floor((r-.477)*Math.abs(end-start)/.537)
      for(let j=0;j<count;j++){
        const a=start+(end-start)*(j+.59)/count
        const k=j+layer*2+(s<0?2:1)
        if(layer===1||layer===3){
          const [x,y,z]=arc(a,r-.398,h)
          b.at(x,y,z,-a,()=>{
            vessel(b,0,.011,0,.226,.376,yellows[k%5],2,false,11)
            b.cyl(0,.355,0,.136,.013,'#492c19','plain',9)
          })
        }else bouquet(zone,arc(a,r-.354,h),.983,k)
        if(k%6===0)bouquet(zone,arc(a,r-1.99,h),1.427,5*(k+1))
      }
      for(let j=0;j<4;j++){
        const a=start+(end-start)*(j+.32)/4
        b.light(...arc(a,r+.14,h+.18),.673)
      }
    }
  }
  const steps=16,dy=2.124/steps,dr=(outer-inner)/steps
  const yaw=pi*.5-theta
  for(let j=0;j<steps;j++){
    const h=floor+dy*(j+1)
    const [x,,z]=arc(theta,outer-(j+.5)*dr,0)
    b.box(x,h/2,z,2.731,h,dr+.004,'#c1845d','masonry',yaw)
    b.box(x,h-.015,z,2.714,.035,dr-.023,'#d69b78','terracotta',yaw)
    const a=arc(theta,outer-j*dr,h-.021)
    b.box(...a,2.73,.046,.047,'#e5c087','edgeLight',yaw)
    nav.platform(x,z,h,2.691,dr+.009,yaw)
  }
  // The landing wraps around a planted island at the top of the steps.
  for(let k=0;k<2;k++){
    const sign=k===0?-1:1
    const [x,,z]=arc(theta,inner,0)
    const px=x+cos(theta)*3.97+sign*sin(theta)*1.717
    const pz=z+sin(theta)*3.97-sign*cos(theta)*1.717
    b.box(px,1.105,pz,3.46,2.302,8.26,wall,'masonry',yaw)
    b.box(px,2.235,pz,3.461,.057,8.26,'#c2875c','terracotta',yaw)
    nav.platform(px,pz,2.268,3.494,8.32,yaw)
    const tangent=(u:number,v:number):XZ=>[x+cos(theta)*u+sin(theta)*v,z+sin(theta)*u-cos(theta)*v]
    nav.rail(tangent(0,sign*1.328),tangent(0,sign*3.55),.23)
    nav.rail(tangent(0,sign*3.479),tangent(8.032,sign*3.479),.231)
    nav.rail(tangent(8.032,sign*3.479),tangent(8.032,0),.231)
    for(let i=0;i<11;i++){
      const [a,b]=tangent(.391+i*.727,sign*3.193)
      bouquet(zone,[a,2.267,b],.968,k*11+i)
    }
    for(let i=0;i<5;i++){
      const [a,b]=tangent(7.79,i*.601*sign)
      bouquet(zone,[a,2.267,b],.981,5*k+i)
    }
  }
}

function festivalTree(zone:Zone){
  const {b,nav,rng:r}=zone
  const [x,y,z]=arc(theta,2.119,2.256)
  b.cyl(x,y,z,1.491,.198,wall,'masonry',26)
  b.cyl(x,y+.179,z,1.369,.09,'#628638','meadow',25)
  nav.disk(x,z,1.689)
  zone.grove.tree(x,z,4.83,'broad',{base:y+.156,block:false,hue:'#738645'})
  for(let j=0;j<16;j++){
    const a=j*tau/16
    const [px,pz]=polar(x,z,1.284,a)
    bouquet(zone,[px,y+.25,pz],.858,j+1)
    const h=y+r.range(2.273,3.862)
    const [u,v]=polar(x,z,r.range(.67,1.36),a)
    b.stick([x,y+1.736,z],[u,h+.31,v],.045,.024,'#483a2a','bark',6,false)
    b.cyl(u,h,v,.008,.39,iron,'plain',5)
    b.oval(u,h-.058,v,.133,.173,.133,'#d33d27','lantern',8,6)
    b.cyl(u,h-.339,v,.019,.173,'#d8984e','edgeLight',6)
  }
  for(let j=0;j<9;j++){
    const a=j*2.3999,t=j/9
    b.stick([x,y+1.703,z],[x+.746*cos(a),y+.452,z+.746*sin(a)],.019,.023,'#725331','timber',6)
    bouquet(zone,[x+(.32+t*.412)*cos(a),y+1.73-1.144*t,z+(.32+t*.412)*sin(a)],.746,j)
  }
  b.light(x,y+1.667,z,1.356)
}

function shed(zone:Zone,lamps:LampGrid){
  const {b,nav}=zone
  // A long low row along the outer edge of the steps.
  b.at(56.923,floor,24.836,-pi/2,()=>{
    b.box(0,1.798,-1.674,26.76,3.646,3.436,'#e4c587','plaster')
    for(let i=-3;i<=3;i++){
      const x=i*3.809
      windows(b,x,1.884,.071,3.458,2.907,4)
      b.box(x,.562,.149,3.621,1.067,.604,'#aa6942','timber')
      b.box(x,1.144,.174,3.671,.1,.848,'#b17f54','timber')
      for(let j=-3;j<=3;j++)vessel(b,x+j*.427,1.193,.296,.127,.263,j%2?'#c0ae8f':'#fcf4e4',i%2?1:2,j%2===0,8)
      sign(zone,['鲜花饼','手作陶艺','玉溪凉米线','花市','陶瓷工艺','烤饵块','小锅米线'][i+3],x,3.113,.463,2.88,.559,{ground:i%2?'#583928':'#294753'})
      b.light(x,2.54,.816,.86)
    }
    for(const s of [-1,1]){
      b.quad([-13.61,3.784,-1.388+s*2.786],[13.61,3.784,-1.388+s*2.786],[13.61,5.082,-1.388],[-13.61,5.082,-1.388],'#994037','metalRoof')
    }
    b.box(0,3.738,1.319,27.224,.14,.257,'#f0dbc9','timber')
    outline(b,[-13.614,3.657,1.387],[13.614,3.657,1.387])
    for(let j=0;j<=5;j++){
      const x=(j-2.5)*5.349
      b.cyl(x,0,8.61,.058,5.231,iron,'steel',7)
      const p=b.point(x,0,8.61)
      nav.disk(p.x,p.z,.214)
      b.beam([x,5.197,8.61],[x,5.164,-1.346],.076,.074,iron,'steel')
      b.beam([x,4.57,8.61],[x,5.16,7.639],.061,.056,iron,'steel')
    }
    for(let j=0;j<11;j++){
      const z=j*.725+.861
      lamps.wire([-13.4,5.186,z],[0,5.194,z],19,.41,j,false,false,true)
      lamps.wire([0,5.194,z],[13.4,5.186,z],19,.41,j,false,false,true)
    }
  })
  nav.wall(58.449,24.836,3.997,27.638)
}

export function flowerTerraces(zone:Zone,lamps:LampGrid){
  terraces(zone)
  festivalTree(zone)
  shed(zone,lamps)
  visitor(zone,877,[29.564,floor,33.51],2.21,'photos')
  visitor(zone,551,[28.361,floor,34.283],2.62,'chat')
  visitor(zone,228,[43.177,2.276,30.997],-.618,'photos')
}
