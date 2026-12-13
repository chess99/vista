import { cos, pi, shade, sin, type Point } from '../../world/math'
import { sign, arch } from '../../world/shopfront'
import { visitor } from '../../world/people'
import type { Zone } from '../../world/zone'
import { LampGrid, laneYaw, outline, vine, iron, planter, table, vessel, windows, pointOnLane } from './detail'

const honey='#b17f4f',coarse='#b36e50'

/** Rounded wooden doors in the low brick frontage facing away from the main night market. */
export function boltedRow(zone:Zone,count:number,start:number,z:number,label:boolean){
  const {b,rng:r,nav}=zone
  const span=2.058,w=span*count,x=start+w*.5
  b.at(x,0,z,0,()=>{
    b.box(0,1.689,-.16,w,3.41,.31,coarse,'masonry')
    b.box(0,3.319,.049,w+.088,.178,.557,'#5d3725','timber')
    b.box(0,3.51,.074,w+.122,.186,.766,'#4c504c','tileRoof')
    outline(b,[-w/2,3.43,.446],[w/2,3.43,.446])
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*span
      const col=shade(honey,r.range(.841,1.31))
      const round=(a:number):Point=>[u+.482*cos(a),2.021+.56*sin(a),.034]
      b.box(u,1.054,.024,.971,2.026,.06,col,'timber')
      for(let j=0;j<10;j++)b.tri([u,2.016,.033],round(j*pi/10),round((j+1)*pi/10),col,'timber')
      for(let j=-2;j<=2;j++){
        const h=.558*Math.sqrt(1-(j*.165/.477)**2)+2.01
        b.box(u+j*.165,h*.5,.062,.014,h,.018,'#684125','timber')
      }
      arch(b,u,2.021,.131,.49,.574,.057,.14,iron,'steel',18)
      for(let k=0;k<15;k++){
        const a=k*pi/15
        b.beam([u+.638*cos(a),2.018+.709*sin(a),.037],[u+.638*cos(a+.195),2.018+.709*sin(a+.195),.037],.085,.169,shade(coarse,r.range(1.03,1.339)),'masonry')
      }
      for(const s of [-1,1]){
        b.box(u+.512*s,1.047,.086,.059,2.056,.094,iron,'steel')
        b.box(u+s*.366,.911,.143,.033,.388,.071,iron,'steel')
      }
      for(const y of [.166,2.043])b.box(u,y,.082,1.046,.064,.081,iron,'steel')
      b.box(u,2.989,.019,.546,.309,.036,'#352a26','steel')
      for(let j=-2;j<=2;j++)b.box(u+j*.089,2.991,.047,.015,.32,.02,'#63534a')
      b.box(u,2.316,.087,.194,.261,.027,'#7f5036','timber')
      if(label)sign(zone,String(i+1).padStart(2,'0'),u,2.319,.11,.178,.17,{ink:'#cda261',transparent:true})
      for(const k of [-1,0,1]){
        b.cyl(u+k*.662,3.189,.399,.009,.298,iron,'plain',4)
        b.oval(u+k*.662,3.058,.397,.125,.136,.125,k===0?'#e65e49':'#d8482c','lantern',8,5)
      }
      if(i===0)continue
      const dx=u-span*.5
      b.box(dx,.467,.396,.521,.966,.553,coarse,'masonry')
      b.box(dx,.951,.396,.623,.07,.623,'#ca976f','masonry')
      planter(zone,dx,.979,.374,.837,i%2?'#e94554':'#cc4279')
      const p=b.point(dx,0,.384)
      nav.wall(p.x,p.z,.546,.62,laneYaw)
      if(i%4===2)vine(zone,dx,1.289,.129,1.919,.663)
      if(i%3===1){
        b.stick([dx,2.228,.046],[dx,2.229,.206],.021,.021,iron)
        b.cyl(dx,1.951,.211,.067,.228,'#ffe4ba','ceilingLamp',7)
        b.cyl(dx,2.182,.211,.108,.106,iron,'steel',7,.031)
      }
      b.light(dx,2.711,.578,.838)
    }
    const p=b.point(0,0,-.113)
    nav.wall(p.x,p.z,w,.42,laneYaw)
  })
}

function turningShop(zone:Zone,x:number,z:number,angle:number,title:string,roof:boolean){
  const {b}=zone
  b.at(x,0,z,angle,()=>{
    b.box(0,1.613,-.17,3.12,3.183,.34,'#b37354','masonry')
    b.box(0,1.603,.012,2.39,2.26,.052,'#473525','timber')
    b.box(0,1.653,.042,2.181,1.716,.061,'#bf9b6d','displayCase')
    for(let k=0;k<=3;k++){
      const y=.829+.521*k
      b.box(0,y,.112,2.156,.039,.29,'#654431','timber')
      if(k===3)continue
      for(let j=-2;j<=2;j++)vessel(b,j*.421,y+.019,.104,.158,k===2?.18:.32,['#ecd7af','#bc843f','#f5ebd9'][k],k===1?1:k===2?0:3,k===0)
    }
    b.box(0,1.639,.329,2.149,1.669,.011,'#92adb7','glazing')
    b.box(0,1.653,.344,.061,1.733,.073,iron,'steel')
    b.box(0,.779,.201,2.526,.113,.529,'#674637','timber')
    sign(zone,title,0,2.834,.107,2.648,.486,{face:'song',ground:'#482819',ink:'#ffe3ab'})
    b.box(0,3.154,.279,3.2,.11,.718,'#634432','timber')
    outline(b,[-1.58,3.131,.617],[1.58,3.131,.617])
    if(roof){
      b.tri([-1.65,3.297,0],[1.65,3.297,0],[0,4.616,0],'#a15a3c','masonry')
      for(const s of [-1,1]){
        b.beam([0,4.597,.027],[1.727*s,3.22,.027],.174,.167,'#804338','timber')
        outline(b,[0,4.658,.126],[1.732*s,3.274,.126],.048)
        b.quad([0,4.645,.179],[0,4.645,-1.996],[1.688*s,3.263,-1.996],[1.688*s,3.263,.179],'#8e4136','metalRoof')
      }
    }
    for(const s of [-1,1])planter(zone,s*1.228,.013,.49,1.11,'#de5b62')
    b.light(0,1.869,.715,.923)
    const p=b.point(0,0,-.062)
    zone.nav.wall(p.x,p.z,3.126,.663,angle+laneYaw)
  })
}
function rowDisplays(zone:Zone,s:number,t:number,i:number){
  const {b,nav}=zone
  b.at(s,0,t,0,()=>{
    table(zone,0,0,2.626,1.171,.767,i%2===1)
    const p=b.point(0,0,0)
    nav.wall(p.x,p.z,2.743,1.271,laneYaw)
    for(let j=-3;j<=3;j++){
      const h=.224+.155*cos(i+4*j)
      vessel(b,.353*j,.776,-.257,.141,h,'#f7ecda',(i+j+9)%4,i%2===1)
      vessel(b,.351*j,.776,.154,.152,.175,j%2?'#bf764f':'#efe5cd',0,i%3===0)
    }
    b.cyl(0,.752,0,.028,2.38,'#423522','steel',8)
    const red=i%3===1?'#903a49':i%3===2?'#31604f':'#e7d8b6'
    if(i%2){
      b.turn(0,0,0,[[1.566,2.373],[1.567,2.474],[.976,2.761],[.042,3.137]],red,'plaster',12)
      for(let j=0;j<12;j++){
        const a=j*pi/6
        b.stick([0,3.1,0],[1.563*cos(a),2.448,1.563*sin(a)],.012,.012,'#ad8d71','plain',4)
      }
    }else{
      b.turn(0,0,0,[[.231,1.105],[.09,1.982],[.187,2.439],[.123,2.874],[.246,2.893],[.055,3.165]],red,'plaster',10)
      b.cyl(0,1.946,0,.109,.083,'#503528','timber',8)
    }
  })
}

/** Enclose the square with real side faces so the portal and the kiln frame a continuous pedestrian lane. */
export function marketReturns(zone:Zone,lamps:LampGrid){
  const {b}=zone
  boltedRow(zone,2,6.537,16.376,true)
  boltedRow(zone,4,14.727,16.376,true)
  boltedRow(zone,16,25.17,8.821,false)
  b.at(0,0,-9.842,pi,()=>boltedRow(zone,16,-58.112,0,false))
  turningShop(zone,24.884,7.062,-pi/2,'云南手作',false)
  turningShop(zone,24.882,-8.051,-pi/2,'青花小铺',true)
  turningShop(zone,6.404,14.59,-pi/2,'陶艺体验',false)
  turningShop(zone,22.999,14.587,pi/2,'花市',false)
  const angles=[25.64,30.531,35.31,40.376,45.37,50.19,55.119]
  for(const [i,s] of angles.entries()){
    rowDisplays(zone,s,-12.435,i)
    rowDisplays(zone,s,12.173,i+3)
  }
  // Low courtyard walls, balconies and the upper windows behind the line of stalls.
  for(let j=0;j<4;j++){
    const x=24.67+8.61*j,z=-17.999+.651*sin(2*j),h=j%2?8.15:10.611
    b.at(x,0,z,0,()=>{
      b.box(0,h*.5,-3.782,8.412,h,7.606,'#bf7c5b','masonry')
      b.box(0,h-1.467,-3.739,8.463,2.932,7.681,'#ead7b7','plaster')
      b.box(0,h+.049,-3.684,8.872,.207,8.77,'#614e39','tileRoof')
      for(const s of [-1,1]){
        windows(b,1.944*s,1.919,.067,3.483,2.68,5)
        windows(b,1.944*s,4.874,.067,3.478,1.737,4)
        windows(b,1.944*s,h-1.277,.186,3.296,1.343,4)
        b.box(4.031*s,4.141,.17,.163,8.265,.37,'#d5b991','flagstone')
        outline(b,[s*4.12,3.678,.373],[s*4.12,h,.373])
      }
      for(const y of [3.363,h-.038])outline(b,[-4.376,y,.623],[4.376,y,.623],.067)
      b.box(0,3.451,.827,8.572,.151,1.673,'#bda077','flagstone')
      b.box(0,4.002,1.617,8.467,.964,.041,'#7595ab','glazing')
      b.box(0,4.513,1.622,8.582,.059,.061,iron,'steel')
      for(let i=-4;i<=4;i++)b.box(i*1.038,3.975,1.636,.029,1.083,.058,iron,'steel')
      const p=b.point(0,0,-3.782)
      zone.nav.wall(p.x,p.z,8.503,7.663,laneYaw)
    })
  }
  for(let i=0;i<13;i++){
    const x=25.201+i*2.676
    for(const side of [-1,1]){
      const z=side>0?8.67:-9.713
      const dest=side>0?16.078:-17.951
      if(i%3===0&&side>0){
        b.cyl(x,0,dest,.058,4.579,iron,'steel',6)
        const p=b.point(x,0,dest)
        zone.nav.disk(p.x,p.z,.181)
        if(i<12)b.line([[x,4.5,dest],[x+8.049,4.5,dest]],.024,iron,'steel',5)
      }
      lamps.wire([x,3.803,z],[x,4.49,dest],14,.486,i,true)
    }
  }
  for(let j=0;j<3;j++){
    const x=6.671+j*8.071
    b.cyl(x,0,25.684,.051,5.832,iron,'steel',7)
    const p=b.point(x,0,25.684)
    zone.nav.disk(p.x,p.z,.194)
  }
  b.line([[6.672,5.758,25.684],[22.821,5.758,25.684]],.026,iron,'steel',5)
  for(const i of [0,1,2,3,5,7,9,11]){
    const x=6.674+i*1.453
    lamps.wire([x,3.724,16.195],[x,5.753,25.684],16,.616,i,true)
  }
}
export function stallGuests(zone:Zone){
  for(const [s,t,a] of [[25.29,-13.66,.623],[26.382,-13.657,-.782],[32.677,13.119,2.94],[36.085,-11.072,.58],[44.764,-11.072,.13],[19.077,17.55,2.91]]){
    const p=pointOnLane(s,.14,t)
    if(zone.nav.open(p[0],p[2],.134))visitor(zone,824+Math.floor(s*71),p,a,t>0?'chat':'shopper')
  }
}
