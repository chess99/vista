import { Group } from 'three'
import { Builder } from '../../world/mesh'
import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { visitor } from '../../world/people'
import { ceramic } from '../../world/outdoors'
import { boulder, fieldstone } from '../ailao/stone'

/** Lane-side brick farmhouses, including tiled eaves and later flat-roof additions. */
export function homestead(zone:Zone,x:number,z:number,y:number,angle:number,kind:number,far=false){
  const {b,nav}=zone
  const w=6.816+1.526*cos(kind*.813),d=5.479+.714*sin(kind)
  const height=far?4.417:5.806
  const clay=['#b58b61','#ae7754','#c9b794','#c97247','#e1dcd0'][kind%5]
  const earth=kind%3===0
  const wood='#5e3928',tiles='#514e44'
  b.at(x,y,z,angle,()=>{
    b.box(0,-.89,0,w+.327,2.731,d+.261,'#847155','brick')
    b.box(0,height*.5,0,w,height,d,clay,earth?'earth':kind%2?'masonry':'plaster')
    if(kind%3!==1){
      const ridge=height+1.014
      const half=w/2+.411
      for(const s of [-1,1]){
        b.quad([-half,ridge,0],[half,ridge,0],[half,height,s*(d*.5+.584)],[-half,height,s*(d*.5+.584)],tiles,'tileRoof')
        b.tri([s*w*.5,height,d*.5],[s*w*.5,height,-d*.5],[s*w*.5,ridge,0],clay,'masonry')
        b.box(0,height-.077,s*(d*.5+.494),w+1.016,.16,.147,wood,'timber')
        if(!far){
          for(let k=-8;k<=8;k++){
            const u=k*half/8
            b.beam([u,height+.169,s*(d*.5-.477)],[u,height-.102,s*(d*.5+.622)],.076,.081,'#76533a','timber')
          }
        }
      }
      b.box(0,ridge,0,w+1.061,.151,.213,'#5b554b','tileRoof')
    }else{
      b.box(0,height,0,w+.261,.323,d+.38,'#ae9f84','plaster')
      b.box(0,height+.312,d*.5,w+.094,.679,.146,'#bb9f82','plaster')
      b.cyl(w*.274,height,-1.112,.571,1.281,'#b5bbb7','steel',13)
      b.cyl(w*.274,height+1.282,-1.112,.604,.083,'#819194','steel',13)
      b.quad([-2.314,height+.111,1.148],[.438,height+.111,1.148],[.438,height+.904,-.811],[-2.314,height+.904,-.811],'#385067','glass')
    }
    for(const s of [-1,1]){
      for(let k=-1;k<=1;k++){
        const xx=w*.313*k
        const f=s*(d*.5+.086),cy=height*.717
        b.box(xx,cy,f,1.463,1.431,.161,wood,'timber')
        b.box(xx,cy,f+s*.108,1.343,1.317,.087,'#334d54','glass')
        b.box(xx,cy,f+s*.184,.048,1.339,.063,'#af9478')
        b.box(xx,cy+.343,f+s*.178,1.333,.054,.046,'#93785d')
        b.box(xx,cy-.718,f+s*.164,1.547,.114,.372,'#b09d82','rock')
      }
      for(const k of [-1,1]){
        b.box(s*(w*.5+.029),height*.661,k*1.066,.123,1.264,1.276,'#66402a','timber')
        b.box(s*((w*.5+.029)+.071),height*.661,k*1.066,.067,1.156,1.125,'#313937','glass')
      }
    }
    b.box(.151,1.33,d*.5+.106,1.864,2.682,.171,wood,'timber')
    for(let i=-4;i<=4;i++)b.box(.151+i*.184,1.294,d*.5+.231,.162,2.501,.081,'#735138','timber')
    if(far){
      for(let j=0;j<2;j++){
        const s=j===0?1:-1
        if((kind+j)%3===1)continue
        b.box(s*w*.313,height*.717,d*.5+.199,1.265,1.223,.041,'#b19a71','lit#ffc679')
      }
      if(kind%2===0)b.light(.32,2.41,d*.5+.373,.921)
      return
    }
    for(let j=-11;j<=11;j++){
      const xx=j*(w+.459)/22
      b.beam([xx,2.754,d*.5],[xx,2.751,d*.5+1.724],.083,.087,'#774d31','timber')
    }
    b.box(0,2.841,d*.5+.646,w+.332,.152,1.92,wood,'timber')
    b.box(0,2.952,d*.5+.655,w+.472,.117,2.023,'#847563','tileRoof')
    for(const s of [-1,1]){
      b.cyl(s*(w*.5-.194),-.156,d*.5+1.417,.107,3.011,'#674437','oak',9)
      b.box(s*1.982,1.737,d*.5+.113,1.117,.927,.117,'#34322a')
      for(let j=-2;j<=2;j++)b.box(s*1.982+j*.181,1.724,d*.5+.226,.062,.947,.081,wood,'timber')
      for(let j=0;j<4;j++)b.box(s*.949,1.021+j*.454,d*.5+.262,.094,.087,.115,'#967745','steel')
    }
    b.light(.151,2.56,d*.5+.934,.824)
    for(let i=0;i<5;i++)b.box(.158,.138-i*.176,d*.5+.378+i*.329,2.21,.231,.364,'#9e927e','flagstone')
  })
  if(!far)nav.wall(x+.574*sin(angle),z+.574*cos(angle),w+.161,d+1.391,angle)
}

export function village(zone:Zone){
  const {b,nav,grove:g,rng:r}=zone
  const base=39.137
  const houses=[
    [-13.983,38.113,.14,0],[-6.261,38.317,-.043,3],[1.711,38.74,-.167,1],[-24.476,36.937,.083,4],
    [11.683,34.528,-.292,2],[22.317,39.372,-.216,1],[29.681,33.786,.314,0],
    [-19.319,48.436,.179,2],[-11.28,46.376,-.011,4],[-2.013,49.622,.331,1]
  ]
  for(const [x,z,a,k] of houses)homestead(zone,x,z,zone.h(x,z),pi+a,k,z>45)
  b.box(-10.733,base-.237,30.711,21.837,.478,6.537,'#ac9875','gravel')
  nav.platform(-10.733,30.711,base+.016,21.837,6.537)
  // A hand reel with a wooden spindle beneath the eaves.
  const x=-14.046,z=32.517
  const frame=new Group(),reel=new Builder()
  for(const s of [-1,1]){
    b.box(x+s*.447,base+.374,z,.112,.767,.11,'#684931','timber')
    b.box(x+s*.447,base-.022,z,.124,.128,.917,'#76523b','timber')
  }
  b.stick([x-.581,base+.702,z],[x+.594,base+.702,z],.044,.044,'#825634','timber',8)
  for(let j=0;j<6;j++){
    const a=j*tau/6
    for(const s of [-1,1]){
      const p:Point=[s*.336,0,0]
      reel.beam(p,[p[0],p[1]+.451*sin(a),p[2]+.451*cos(a)],.047,.043,'#92714c','timber')
    }
    reel.beam([-.346,.423*sin(a),.423*cos(a)],[.346,.423*sin(a),.423*cos(a)],.038,.039,'#714f32','timber')
    for(let k=-6;k<=6;k++){
      const p=k*.042
      reel.beam([p,.434*sin(a),.434*cos(a)],[p,.434*sin(a+pi/3),.434*cos(a+pi/3)],.013,.027,'#e6d5b8','plain')
    }
  }
  reel.finish(frame,zone.sky.get,false)
  frame.position.set(x,base+.702,z)
  frame.name='绕线架'
  zone.animate.push(t=>{frame.rotation.x=-.548*t+.313*sin(t*1.569)})
  zone.group.add(frame)
  nav.disk(x,z,.764)
  for(const [j,[x,z]] of [[-16.413,33.337],[-15.734,32.996],[-4.44,33.06],[-3.616,32.933],[.339,33.82]].entries()){
    ceramic(b,x,base+.029,z,.273,.573,j%2?'#a1603b':'#795036','jar')
    nav.disk(x,z,.337)
    if(j%2)g.shrub(x,z,.727,'#607f35',j%3?'#db7b6d':'#ffe499',base+.514)
  }
  for(let j=0;j<14;j++){
    const x=-19.83+j*.482,z=27.711
    for(let k=0;k<2;k++)fieldstone(b,x,base+.181+k*.334,z,.522,.392,.371,r.pick(['#957763','#806950','#847868']),j*3+k,'oxide')
  }
  nav.wall(-16.641,27.711,6.914,.461)
  const chairX=-13.162,chairZ=32.791
  b.box(chairX,base+.373,chairZ,.472,.117,.446,'#79513b','timber')
  for(const s of [-1,1])b.box(chairX+s*.184,base+.176,chairZ,.064,.366,.447,'#785239','timber')
  visitor(zone,497,[chairX,base+.017,chairZ],-1.71,'seated',true,{feminine:true,cap:false,coat:'#283245',pants:'#202e42',sleeves:true,style:5,
    accessories:(g,_pose,hip)=>{
      for(const s of [-1,1]){
        g.box(s*.118,hip+.317,.131,.084,.037,.021,'#8eaeaf')
        g.box(s*.118,hip+.253,.136,.081,.029,.021,'#b17d6c')
      }
    }
  })
  visitor(zone,517,[-3.237,base+.012,31.911],-.88,'chat',true,{coat:'#775447',pants:'#2b3442'})
  for(let i=0;i<29;i++){
    const u=-19.983+14.817*(i/28),z=33.861+.553*cos(i*.38)
    if(Math.abs(u+14.06)<2.33||Math.abs(u+6.31)<1.93)continue
    g.shrub(u,z,r.range(.527,.913),'#5c7c34',i%3===0?'#c16c5c':undefined,zone.h(u,z))
  }
  for(const [x,z,h] of [[-23.674,29.66,7.426],[6.654,31.524,7.315],[-2.148,25.839,7.536],[-31.461,27.482,6.537]]){
    g.tree(x,z,h,'broad',{hue:'#496535'})
    boulder(b,x+.646,zone.h(x,z)-.193,z,.736,.573,.842,'#917358','oxide',.017,x)
  }
  for(let i=0;i<120;i++){
    const x=r.range(-76,77),z=r.range(41.134,92.714)
    if(z<54&&Math.abs(x)<29)continue
    g.tree(x,z,r.range(4.47,10.81),i%2?'pine':'broad',{far:true,hue:r.pick(['#48643c','#617541','#6f7339'])})
  }
}
