import { DoubleSide, InstancedMesh, MeshLambertMaterial, Object3D, CircleGeometry } from 'three'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import { pedestrian, visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import { parkedCar } from '../../world/vehicles'
import type { Zone } from '../../world/zone'
import { endStreet } from './pass'
import { brick, flame, green, grey, iron, pavement, plant, road, sash, seat, sides, star, white, wood } from './materials'

function paving(zone:Zone){
  const {b,nav}=zone
  const paved=(x0:number,x1:number,z0:number,z1:number,y:number,col:string,mat:string)=>{
    const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0
    b.box(x,y-.258,z,w,.516,d,col,mat)
    nav.platform(x,z,y,w,d)
  }
  paved(-73,endStreet,23.48,30.62,road,'#767975','plaster')
  for(const [a,q] of [[-32,23.48],[30.62,64.3]])paved(11.119,17.557,a,q,road,'#85867b','plaster')
  for(const [a,u] of [[-55,11.119],[17.557,57.343]]){
    paved(a,u,30.62,61.421,pavement,'#c2b094','flagstone')
    const h=u>50?7.499:-25.108
    paved(a,u,h,23.48,pavement,'#c5ac93','flagstone')
    for(const z of [23.47,30.63])b.box((a+u)*.5,pavement-.045,z,u-a,.112,.218,'#d2cbbd','flagstone')
    b.box(a<0?11.082:17.591,pavement-.068,1.398,.157,.138,43.83,'#d0c6b5','flagstone')
  }
  paved(17.557,44.815,-25.423,7.499,pavement,'#b0a18d','flagstone')
  for(let i=0;i<24;i++){
    const x=-67.413+i*5.683
    if(Math.abs(x-14.39)<4.636||x>endStreet-1.441)continue
    b.box(x,road+.009,27.05,2.819,.012,.113,'#dfbd54','plaster')
  }
  for(let i=0;i<7;i++)b.box(14.331,road+.009,19.451-i*6.411,.098,.012,2.861,'#ebd9ad','plaster')
  for(let i=0;i<16;i++){
    const x=-48.423+i*6.459
    for(const z of [23.69,30.41]){
      if(Math.abs(x-14.336)<3.878)continue
      b.box(x,road+.005,z,.529,.023,.246,'#36372e','steel')
      for(let j=-3;j<=3;j++)b.box(x+j*.067,road+.018,z,.018,.013,.244,'#7d7765','steel')
    }
  }
  for(const x of [-24.426,6.643,29.318]){
    b.cyl(x,road-.004,28.115,.342,.024,iron,'steel',23)
    b.cyl(x,road+.019,28.115,.308,.007,'#69685c','lvOxide',23)
  }
}

function flare(zone:Zone){
  const {b,rng:r}=zone
  for(const s of sides){
    const z=s<0?22.46:31.593
    const list=s<0?[-50,-44.283,-37.08,-27.151,-9.347,20.474,27.997,35.408,43.809,51.467,54.823]:
      [-50,-44.4,-38.73,1.617,20.357,28.648,36.296,43.676,51.338,55.231]
    for(const x of list){
      flame(zone,x,z,r.range(.89,1.143),pavement,x< -47||x>55)
      for(let i=0;i<145;i++){
        const a=r.angle(),d=r.range(.098,5.47),u=x+d*cos(a),v=z+d*sin(a)
        const h=zone.nav.height(u,v)
        if(v<20.194||v>34.74)continue
        const tint=r.pick(['#bd3723','#f55419','#b33523','#d94829','#cb491b'])
        b.tri([u,h+.021,v],[u+.04*sin(a),h+.024,v+.072*cos(a)],[u+.073,h+.017,v+.018],tint)
      }
    }
  }
  // 少量落花绕枝轻旋。整个街区只增加一个实例绘制批次。
  const mat=new MeshLambertMaterial({color:'#ea421b',side:DoubleSide})
  zone.privateMaterials.add(mat)
  const n=zone.low?49:119
  const petals=new InstancedMesh(new CircleGeometry(1,9).scale(.026,.014,.017),mat,n)
  const set=Array.from({length:n},()=>({x:r.range(17.513,51.947),z:r.range(22.641,31.291),v:r.range(.077,.161),a:r.angle()}))
  const node=new Object3D()
  petals.name='落花';petals.frustumCulled=false;zone.group.add(petals)
  const update=(t:number)=>{
    set.forEach(({x,z,v,a},i)=>{
      const k=(t*v+a)%1
      node.position.set(x+sin(3*t+a)*.179+k*.974,road+.027+6.123*(1-k),z+sin(t*1.756+a)*.81)
      node.rotation.set(2.628*t+a,a,4.02*t)
      node.scale.setScalar(Math.min(1,(1-k)*8,k*7))
      node.updateMatrix();petals.setMatrixAt(i,node.matrix)
    })
    petals.instanceMatrix.needsUpdate=true
  }
  update(0);zone.animate.push(update)
}

function cables(zone:Zone){
  const {b,nav}=zone
  const poles=[-52.336,-30.782,-10.828,17.822,30.661,50.716]
  for(const [j,x] of poles.entries()){
    const z=21.358,h=8.793
    b.cyl(x,pavement,z,.173,h,'#b7ac94','plaster',11,.108)
    nav.disk(x,z,.455)
    for(let i=0;i<2;i++){
      b.box(x,pavement+h-1.463+i*.812,z,.076,.089,1.88,iron,'steel')
      for(let k=-1;k<=1;k++){
        const u=z+k*.733+.243*i,y=pavement+h-1.381+i*.812
        b.cyl(x,y,u,.069,.179,'#d6d4c4','glaze',8)
        if(!j)continue
        const line:Point[]=[]
        for(let a=0;a<=8;a++){
          const t=a/8
          line.push([poles[j-1]+t*(x-poles[j-1]),y+.144-t*(1-t)*(1.86+.371*k+.42*i),u])
        }
        b.line(line,.0126,iron,'steel',5)
      }
    }
    b.cyl(x,pavement+1.27,z,.176,.387,iron,'steel',11)
  }
  for(const x of [-45.716,-21.612,19.189,39.602,52.75])for(const s of sides){
    if(s===1&&x<0)continue
    const z=s<0?22.734:31.421
    b.cyl(x,pavement,z,.062,5.856,'#606464','steel',9,.051)
    b.cyl(x,pavement,z,.123,.963,iron,'steel',9,.084)
    b.line([[x,6.32,z],[x,6.624,z-.335*s],[x,6.853,z-.845*s],[x,6.863,z-1.475*s]],.043,grey,'steel',6)
    b.oval(x,6.821,z-1.561*s,.173,.092,.427,grey,'steel',10,5)
    b.oval(x,6.768,z-1.561*s,.154,.093,.387,'#ffe0a7','ceilingLamp',10,5)
    b.light(x,5.151,z-1.704*s,.948)
    nav.disk(x,z,.461)
  }
}

function minersStore(zone:Zone){
  const {b,nav}=zone
  b.at(1.278,pavement,35.461,pi,()=>{
    b.box(0,3.896,-4.817,15.417,7.794,9.634,'#d9caa8','plaster')
    b.box(0,7.936,-4.909,16.319,.339,11.106,'#888277','tileRoof')
    b.box(0,.638,.062,15.541,1.274,.18,'#958777','flagstone')
    for(let j=0;j<4;j++){
      const x=(j-1.5)*3.786
      sash(b,x,5.772,.06,2.424,2.784,green,5,5)
      b.box(x+1.762,1.841,.038,.379,3.646,.47,grey,'plaster')
      if(j!==2)sash(b,x,2.016,.141,2.721,1.927,green,5,4,j===1)
      else{
        b.box(x,1.769,.209,2.619,2.87,.24,'#3e3027','timber')
        for(const s of sides)b.at(x+s*1.289,0,.282,s*.887,()=>{
          b.box(-s*.482,1.786,.028,.97,2.795,.101,green,'timber')
          sash(b,-s*.482,2.174,.092,.819,1.724,green,2,3)
        })
        for(let i=0;i<3;i++){
          const p=1.134-i*.299
          b.box(x,.078+i*.159,p,2.728,.159,.315,'#d5c5ad','flagstone')
        }
      }
    }
    b.box(0,4.334,.424,9.177,1.421,.412,white,'lvCeramic')
    sign(zone,'矿工商场',0,4.266,.657,4.771,1.134,{ink:'#555550',transparent:true})
    for(const s of sides){
      star(b,s*2.68,4.349,.661,.446)
      for(let j=0;j<3;j++)b.box(s*(3.604+j*.147),4.201+j*.167,.669,1.038,.083,.081,'#b82d20','steel')
      b.box(s*4.328,1.441,2.239,.063,2.882,.067,iron,'steel')
    }
    b.beam([0,3.247,.27],[0,2.851,2.597],9.057,.084,'#4a6150','metalRoof')
    b.light(1.46,2.342,.92,.84)
    for(const s of sides)b.at(7.747*s,0,-4.829,s*pi*.5,()=>{
      for(let i=0;i<3;i++){
        const z=(i-1)*2.956
        sash(b,z,5.571,.074,1.874,2.291,green,4,4)
        if(i===1)b.box(z,1.676,.109,2.479,3.34,.193,'#77937b','lvOxide')
        else sash(b,z,2.041,.062,1.843,1.632,green,4,4,i===0)
      }
      b.box(0,3.874,.293,9.823,.152,.784,'#93846e','flagstone')
      b.cyl(4.223,.047,.163,.065,7.957,'#897d5e','lvOxide',8)
    })
    b.at(0,0,-9.668,pi,()=>{
      for(let j=0;j<5;j++)for(const h of [2.127,5.672])sash(b,(j-2)*2.817,h,.037,1.839,1.936,green,4,4)
    })
    b.box(-2.882,8.446,-7.338,4.646,.764,2.738,'#756858','lvBrick')
    b.box(-2.882,8.861,-7.338,4.838,.116,2.83,grey,'metalRoof')
    b.cyl(4.937,8.036,-6.979,.649,1.276,'#c4c2b8','steel',15)
    for(let i=0;i<5;i++)b.cyl(4.937,8.179+i*.227,-6.979,.678,.057,'#8e8b80','steel',15)
  })
  nav.wall(1.278,40.278,15.895,9.989)
  nav.wall(1.278,34.376,8.842,2.428)
  for(let j=0;j<4;j++)plant(zone,5.738+j*.615,34.427,.92)
}

function barber(zone:Zone){
  const {b,nav}=zone
  b.at(23.451,pavement,18.749,0,()=>{
    b.box(0,1.921,-3.193,9.487,3.842,6.387,brick,'lvBrick')
    b.box(0,.44,.046,9.593,.891,.147,'#afa18a','flagstone')
    b.box(0,3.937,-3.098,9.931,.166,7.849,'#80715a','metalRoof')
    for(const s of sides){
      const x=s*2.081
      b.box(x,2.004,.066,3.657,3.408,.145,'#6f2f24','timber')
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.717
        b.box(u,1.714,.151,.646,2.537,.064,'#8b4130','timber')
        b.box(u,2.247,.193,.526,.903,.04,wood,'timber')
        b.box(u,1.273,.194,.526,.768,.031,wood,'timber')
      }
      sash(b,x,3.271,.115,3.568,.531,'#5e3629',6,2)
    }
    b.box(-4.091,2.776,.205,.438,.638,.184,'#948472','lvOxide')
    sign(zone,'理发',-1.771,3.269,.279,1.083,.422,{ink:'#5a352a',ground:'#dfd1ae',face:'song'})
    b.box(0,.122,.367,4.016,.246,.675,grey,'flagstone')
    b.light(-1.65,2.849,.624,.564)
    for(const s of sides)b.at(s*4.761,0,-3.197,pi*.5*s,()=>{
      b.box(0,.432,.037,6.364,.857,.164,'#ad9c7b','flagstone')
      sash(b,-1.229,2.091,.071,1.764,1.971,green,4,4)
      b.box(1.138,1.127,.123,1.271,2.239,.142,'#80513c','timber')
      b.box(1.136,2.482,.272,1.937,.112,.816,'#98806b','metalRoof')
    })
    b.at(0,0,-6.412,pi,()=>{
      for(let j=0;j<3;j++)sash(b,(j-1)*2.729,1.996,.083,1.774,1.814,green,4,4,j===2)
    })
  })
  nav.wall(23.451,15.579,9.629,6.811)
  seat(zone,21.536,19.617,0,1.728,'#825c38')
  plant(zone,20.045,19.618,1.226)
  plant(zone,22.899,19.717,.898)
  plant(zone,27.426,19.721,1.481)
}

function brickRow(zone:Zone){
  const {b,nav,rng:r}=zone
  b.at(39.118,pavement,34.873,pi,()=>{
    b.box(0,2.117,-4.042,38.837,4.234,8.084,'#cb754b','lvBrick')
    b.box(0,4.297,-4.1,39.822,.258,9.251,'#796b54','tileRoof')
    b.box(0,.58,.097,38.958,1.158,.237,'#938471','flagstone')
    b.box(0,1.186,.128,38.94,.139,.291,grey,'flagstone')
    for(let i=0;i<12;i++){
      const x=(i-5.5)*3.201
      b.box(x+1.601,2.705,.043,.239,2.96,.192,brick,'lvBrick')
      sash(b,x,2.174,.152,1.992,1.683,green,4,4,i===7||i===2||i===10)
      b.box(x,3.109,.154,2.476,.158,.214,'#988165','plaster')
      b.light(x,2.296,.733,i%3===1?.459:.242)
    }
    for(let j=0;j<19;j++)b.box((j-9)*2.122,3.962,.116,.081,.093,.857,'#624536','timber')
  })
  nav.wall(39.118,38.916,38.858,8.583)
  for(let j=0;j<3;j++){
    const u=23.83+j*8.147
    seat(zone,u,33.309,pi,2.211)
    for(const s of sides)plant(zone,u+s*1.624,33.231,r.range(.869,1.194))
  }
  visitor(zone,785,[31.567,pavement,33.236],3.164,'seated',false)
  visitor(zone,22,[26.462,pavement,32.78],-2.637,'chat')
  visitor(zone,205,[22.02,pavement,32.162],1.743,'photos')
}

/** 四层砖混家属楼。两道镂空花格楼梯间、外廊、太阳能水箱和小院花池。 */
function quarters(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  const x=30.346,z=6.116
  b.at(x,pavement,z,0,()=>{
    b.box(0,6.165,-5.951,21.885,12.328,8.431,'#bf744a','lvBrick')
    b.box(0,12.408,-5.107,22.617,.223,10.984,'#80776b','flagstone')
    for(let j=0;j<3;j++){
      const u=(j-1)*8.716
      b.box(u,6.137,-.841,4.616,12.272,1.746,brick,'lvBrick')
      for(const s of sides)b.box(u+2.182*s,6.143,.06,.181,12.27,.284,grey,'plaster')
      for(let i=0;i<4;i++){
        const y=i*3.074
        b.box(u,y+.026,.062,4.569,.199,.127,'#b0a189','plaster')
        for(const s of sides)sash(b,u+1.003*s,y+1.81,.108,1.346,1.819,green,3,4,r.unit()>.773)
      }
    }
    for(const s of sides){
      const u=4.327*s
      b.box(u,6.158,-1.627,4.109,12.307,.226,'#6b5c4c','plaster')
      for(let i=0;i<4;i++){
        const y=i*3.074
        b.box(u,y+.038,-.625,4.212,.171,2.154,'#b5aa92','flagstone')
        b.box(u-s*.791,y+1.142,-1.449,1.425,2.284,.163,green,'timber')
        if(i!==0){
          b.box(u,y+.337,.217,4.212,.51,.139,grey,'plaster')
          b.box(u,y+.996,.217,4.211,.099,.108,white,'plaster')
          for(let j=0;j<24;j++)b.box(u+(j-11.5)*.177,y+.727,.234,.046,.624,.072,white,'plaster')
          for(let j=0;j<4;j++){
            const t=u-1.38+j*.467
            b.box(t,y+2.143,-.169,.339,.731,.083,r.pick(['#5e7c8c','#e6c0a7','#a95138','#cfb778','#959890']),'plaster')
          }
        }
        const f=u+s*.503
        b.box(f,y+1.524,.311,1.412,3.049,.158,'#604f43')
        for(let j=0;j<6;j++)for(let k=0;k<3;k++){
          const a=f+(k-1)*.469,c=y+.253+j*.505
          b.box(a,c+.229,.426,.474,.062,.172,'#cabfae','plaster')
          b.box(a-.203,c,.426,.067,.495,.184,grey,'plaster')
          b.beam([a-.174,c-.178,.444],[a+.184,c+.166,.444],.062,.063,'#c2b59d','plaster')
          b.beam([a-.174,c+.176,.444],[a+.184,c-.165,.444],.06,.061,'#b9ac94','plaster')
        }
      }
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*4.317
      b.stick([x-.781,13.513,-2.041],[x+.781,13.513,-2.041],.232,.232,'#d7d1c1','steel',12)
      for(const s of sides)b.box(x+.547*s,12.956,-2.109,.056,.973,.062,iron,'steel')
      for(let i=0;i<11;i++)b.stick([x+.122*(i-5),12.565,-.296],[x+.122*(i-5),13.489,-2.023],.051,.052,'#3a5060','steel',6)
    }
    b.box(0,1.516,.298,3.62,2.552,.207,'#734233','timber')
    sash(b,0,1.857,.483,3.171,1.749,'#754032',7,4)
    b.box(0,3.219,.823,4.943,.147,1.857,grey,'flagstone')
    b.box(0,3.682,1.655,4.941,.818,.172,'#d3c7b5','lvCeramic')
    for(let j=0;j<11;j++)b.box((j-5)*.409,3.66,1.747,.275,.431,.046,'#8f7b64','masonry')
    b.light(0,2.737,1.526,.944)
    b.cyl(0,3.018,1.157,.167,.068,'#ffebc8','ceilingLamp',12)
  })
  nav.wall(x,z-4.86,22.04,10.99)
  for(let j=0;j<3;j++)plant(zone,20.912+1.056*j,7.373,r.range(.881,1.245))
  const tx=36.794,tz=12.104
  b.cyl(tx,pavement,tz,1.886,.479,'#935e40','lvBrick',24)
  b.cyl(tx,pavement+.478,tz,1.972,.114,'#c5b69e','flagstone',24)
  b.cyl(tx,pavement+.59,tz,1.786,.028,'#786249','earth',24)
  for(let j=0;j<14;j++)v.shrub(tx+1.52*cos(j*tau/14),tz+1.52*sin(j*tau/14),.35,'#648442','#cc483f',pavement+.614)
  nav.disk(tx,tz,2.26)
  seat(zone,38.842,7.596,0,2.31,'#668584')
  for(let i=0;i<3;i++)plant(zone,40.531+i*.573,7.666,1.079)
}

export function street(zone:Zone){
  paving(zone)
  minersStore(zone)
  barber(zone)
  brickRow(zone)
  quarters(zone)
  cables(zone)
  flare(zone)
}

export function neighbours(zone:Zone){
  visitor(zone,712,[-13.184,pavement,19.113],-1.477,'shopper')
  visitor(zone,481,[3.375,pavement,18.598],-.532,'chat')
  visitor(zone,46,[-.89,pavement,19.395],3.074,'shopper')
  visitor(zone,241,[-33.019,pavement,18.237],-2.041,'photos')
  visitor(zone,2411,[-18.395,pavement,.764],-1.757,'photos')
  visitor(zone,413,[-10.713,pavement,-20.971],-2.338,'photos')
  visitor(zone,376,[32.734,pavement,20.318],1.282,'photos')
  visitor(zone,217,[36.173,pavement,21.478],-.922,'chat')
  visitor(zone,95,[29.376,pavement,11.918],2.079,'shopper')
  visitor(zone,714,[24.117,pavement,21.157],-.915,'shopper')
  pedestrian(zone,92,[[-20.496,24.902],[-11.674,24.851],[-4.787,24.759],[4.465,24.713],[6.872,25.137],[1.927,25.89],[-13.57,25.827],[-19.416,25.951]],.34,.916)
  pedestrian(zone,265,[[20.799,24.786],[24.821,23.951],[34.247,24.651],[43.681,24.231],[48.157,25.333],[44.431,25.819],[37.344,25.539],[28.871,25.491]],.583,.977)
  pedestrian(zone,257,[[18.607,28.658],[26.307,29.061],[35.924,28.794],[44.156,28.627],[46.027,29.114],[41.223,29.884],[28.829,29.91],[21.774,29.876]],.076,.847)
  pedestrian(zone,612,[[4.467,-17.9],[6.349,-15.81],[5.55,-12.96],[-2.736,-12.87],[-7.355,-14.22],[-4.688,-15.674],[1.84,-15.89]],.398,1.032)
  parkedCar(zone,-40.611,21.207,pi*.498,{kind:'sedan',color:'#826249'})
  parkedCar(zone,10.16,9.86,-.108,{kind:'suv',color:'#e1e5dd'})
  parkedCar(zone,20.527,-9.543,2.938,{kind:'van',color:'#8d806e'})
}
