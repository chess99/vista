import { visitor, pedestrian } from '../../world/people'
import { pi, cos, sin, type XZ } from '../../world/math'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { bench } from '../../world/outdoors'
import { iron, brick, cream, floor, wood, LampGrid, laneYaw, pointOnLane, rack, shopPortal, table, vessel, vine, windows, outline, rose } from './detail'

function parapet(zone:Zone,x:number,y:number,z:number,w:number){
  const b=zone.b
  b.box(x,y,z-.49,w,.11,1.073,iron,'steel')
  b.box(x,y+.522,z,w-.094,.948,.016,'#899b9c','glazing')
  b.box(x,y+1.01,z,w,.053,.057,iron,'steel')
  for(let i=0;i<6;i++)b.box(x+(i/5-.5)*w,y+.512,z,.048,.997,.048,iron,'steel')
  for(const s of [-1,1])b.box(x+s*w*.498,y+1.016,z-.49,.039,.046,.99,iron)
  for(let j=-1;j<=1;j++)b.beam([x+j*w*.31,y-.374,z-.913],[x+j*w*.31,y-.047,z-.21],.065,.063,iron)
}
function airUnit(zone:Zone,x:number,y:number,z:number){
  const g=zone.b
  g.box(x,y,z,.916,.637,.358,'#dad4c6','metalRoof')
  g.stick([x-.132,y,z+.184],[x-.132,y,z+.203],.269,.269,'#45413e','plain',17)
  for(let j=0;j<12;j++){
    const a=j*pi/12
    g.stick([x-.132+.256*cos(a),y+.256*sin(a),z+.232],[x-.132-.256*cos(a),y-.256*sin(a),z+.232],.007,.007,'#dad4c6','plain',4,false)
  }
  for(const s of [-1,1])g.box(x+s*.293,y-.348,z-.024,.067,.065,.562,iron,'steel')
  g.line([[x+.415,y-.06,z],[x+.56,y-.06,z],[x+.56,y-.1,z-.293],[x+.56,y+.91,z-.317]],.023,'#e1d8c9')
}

function shopInterior(zone:Zone,kind:string,index:number){
  const {b}=zone
  b.box(0,1.781,-4.941,4.91,3.659,.142,'#e7d3b2','displayCase')
  for(const s of [-1,1])b.box(s*2.43,1.761,-2.41,.089,3.68,4.99,'#d8bd93','displayCase')
  b.box(0,.017,-2.463,4.87,.042,5.06,'#ebdcc5','flagstone')
  b.box(0,3.628,-2.433,4.92,.141,5.1,'#fef5df','displayCase')
  for(const s of [-1,1]){
    b.box(s*1.08,3.553,-2.192,.036,.057,4.04,iron)
    for(let j=0;j<4;j++){
      b.cyl(s*1.08,3.36,-.673-j*1.047,.061,.18,iron,'plain',7)
      b.cyl(s*1.08,3.321,-.673-j*1.047,.059,.036,'#ffefb8','ceilingLamp',7)
    }
  }
  rack(zone,0,.16,-4.423,4.07,index===1?6:4,index===1?'blue':index===0?'bisque':'clay')
  b.at(-1.924,0,-2.398,pi/2,()=>rack(zone,0,.173,0,2.839,3,'clay'))
  b.at(1.885,0,-2.186,-pi/2,()=>rack(zone,0,.173,0,2.828,4,'blue'))
  b.box(.94,.497,-3.511,1.381,.936,.691,wood,'timber')
  b.box(.94,.993,-3.511,1.478,.068,.735,'#ede8d2','displayCase')
  if(index===0)sign(zone,kind,0,2.99,-4.781,2.18,.681,{ink:'#403121',ground:'#f4daad',face:'brush'})
  b.light(0,2.023,-2.461,1.671)
  b.light(0,2.006,-.159,1.178)
  const p=b.point(0,0,-4.492)
  zone.nav.wall(p.x,p.z,5.286,.624,laneYaw)
  for(const s of [-1,1]){
    const q=b.point(s*2,0,-2.331)
    zone.nav.wall(q.x,q.z,.95,4.252,laneYaw)
    const t=b.point(s*1.412,0,.221)
    zone.nav.wall(t.x,t.z,1.332,1.61,laneYaw)
  }
  const desk=b.point(.94,0,-3.518)
  zone.nav.wall(desk.x,desk.z,1.511,.93,laneYaw)
}
function front(zone:Zone,names:string[],open:boolean,yaw:number){
  const {b,rng:r}=zone
  const width=names.length*5.236
  const tint=r.pick(['#b77151','#d18a61','#b76446'])
  for(const side of [-1,1])b.box(width*.497*side,5.03,-4.063,.162,10.11,8.31,tint,'masonry')
  b.box(0,6.889,-4.21,width,6.563,8.317,tint,'masonry')
  b.box(0,9.091,-4.088,width+.049,2.757,8.412,cream,'plaster')
  for(const [y,depth,h] of [[3.97,.251,.188],[7.37,.39,.266],[10.481,.89,.186]]){
    b.box(0,y,-4.027,width+.094,h,8.296+depth,cream,'plaster')
    outline(b,[-width/2,y-.055,.146+depth/2],[width/2,y-.055,.146+depth/2],.056)
  }
  for(const s of [-1,1]){
    b.quad([-width*.51,10.62,-4.1+s*4.726],[width*.51,10.62,-4.1+s*4.726],[width*.51,12.438,-4.1],[-width*.51,12.438,-4.1],'#607185','tileRoof',[0,0,width/3.61,0,width/3.61,1.39,0,1.39])
    b.tri([s*width/2,10.417,.138],[s*width/2,10.417,-8.31],[s*width/2,12.469,-4.101],cream,'plaster')
    b.box(s*width*.49,6.95,.171,.109,7.181,.258,cream,'plaster')
    outline(b,[s*width*.49,3.777,.306],[s*width*.49,10.42,.306],.047)
  }
  b.box(0,10.43,.427,width+.562,.181,.553,'#d0c1a1','plaster')
  b.box(0,12.47,-4.13,width+.29,.136,.165,'#3e4651','metalRoof')
  for(const [i,name] of names.entries()){
    const dx=(i-(names.length-1)/2)*5.236
    b.at(dx,0,0,0,()=>{
      for(const s of [-1,1]){
        b.box(s*2.141,1.916,-.087,.984,3.786,.549,tint,'masonry')
        b.box(s*1.651,1.837,.072,.079,3.659,.184,iron,'steel')
      }
      b.box(0,3.668,-.109,5.231,.428,.688,tint,'masonry')
      if(open){
        shopInterior(zone,name,i)
        shopPortal(zone,0,.126,2.197,3.421,i!==0)
        for(const s of [-1,1]){
          b.box(s*1.386,1.704,.141,.475,3.368,.031,'#89c5da','glazing')
          b.box(s*1.367,2.323,.177,.468,.055,.091,iron,'steel')
          if(i===0)b.box(s*1.212,.412,-.439,.688,.821,.796,'#d29855','timber')
        }
      }else{
        const p=b.point(0,0,-3.95)
        zone.nav.wall(p.x,p.z,5.2,8.41,yaw)
        b.box(0,1.686,-.992,3.79,3.701,.128,'#bec8ba','glass')
        b.box(0,.397,-.51,3.34,.771,.764,wood,'timber')
        b.box(0,.812,-.51,3.37,.056,.79,cream)
        for(let k=-3;k<=3;k++){
          const col=r.pick(['#537276','#ad6c37','#e3ddd2','#435842'])
          vessel(b,k*.381,.853,-.436,r.range(.078,.129),r.range(.164,.299),col,k%2===0?1:3,false,8)
        }
        windows(b,0,2.437,-.316,3.28,1.812,4)
        b.box(0,1.2,.093,3.26,2.471,.036,'#789994','glazing')
        b.box(0,2.983,.52,3.894,.12,1.596,'#364a40','timber')
        for(const s of [-1,1])b.stick([s*1.6,2.996,1.189],[s*1.6,3.648,.098],.013,.013,iron,'steel',5)
        b.light(0,1.671,.441,1.066)
      }
      sign(zone,name,0,3.771,.344,2.681,.644,{face:'modern',badge:'青花街',ink:'#ffeed7',ground:'#432921',weight:500,border:'#af825b'})
      for(const s of [-1,1])b.box(1.782*s,3.755,.321,.78,.34,.082,'#ffd494','displayCase')
      windows(b,0,5.682,.118,3.94,1.898,4,'#8499b1')
      windows(b,.396,8.896,.149,3.419,1.087,4,'#8294a7')
      if(i%2===0){
        parapet(zone,0,4.371,1.184,4.302)
        if(open)airUnit(zone,-1.947,8.72,.585)
      }
      const x=2.397
      for(const s of [-1,1]){
        b.box(x+s*.119,5.846,.131,.089,1.81,.129,brick,'masonry')
        for(let j=0;j<6;j++)b.box(x+s*.119,5.06+j*.311,.206,.076,.089,.112,'#381e17')
      }
      if(open||i%2===0)vine(zone,-2.332,.109,.292,open&&i===1?7.03:4.475,.754)
      if(open){
        table(zone,1.763,.826,1.529,.771,.819,i===1)
        for(let j=0;j<3;j++)for(let k=0;k<4;k++){
          vessel(b,1.276+k*.317,.826,.6+j*.213,.078+(j%2)*.016,i===2?.168:.096+.114*(j===0?1:0),i===0?'#f1e9df':'#e4e4d7',j,i>0)
        }
        const pos=b.point(1.729,0,.838)
        zone.nav.wall(pos.x,pos.z,1.56,.83,yaw)
      }
    })
  }
  const p=b.point(0,0,-6.6)
  zone.nav.wall(p.x,p.z,width,3.86,yaw)
}

// The two faces meet at the near corner. The lane bends past the shop on the left.
function laneCorner(zone:Zone){
  const b=zone.b,w=12.6,d=8.35,eaves=9.89,ridge=11.94,tint='#b16543'
  b.at(-54.02,0,-1.32,pi/2-.476,()=>{
    b.box(-w/2,eaves/2,-d/2,w,eaves,d,tint,'masonry')
    for(const s of [-1,1]){
      const edge=(s-1)*w/2
      b.quad([edge+s*.38,eaves,-d-.31],[edge+s*.38,eaves,.32],[-w/2,ridge,.32],[-w/2,ridge,-d-.31],'#5d6570','tileRoof',[0,0,2.45,0,2.45,1.89,0,1.89])
      b.tri([-w,eaves,s===1?0:-d],[0,eaves,s===1?0:-d],[-w/2,ridge,s===1?0:-d],cream,'plaster')
      b.beam([edge+s*.38,eaves,.28],[-w/2,ridge,.28],.147,.168,cream,'plaster')
      outline(b,[edge+s*.38,eaves,.39],[-w/2,ridge,.39],.089)
    }
    for(let i=-4;i<=4;i++){
      const h=1.03-.207*Math.abs(i)
      b.box(-w/2+i*.33,10.24+h/2,.03,.173,h,.062,'#825131','timber')
    }
    for(const side of [false,true])b.at(0,0,0,side?pi/2:0,()=>{
      const length=side?d:w,dir=side?1:-1
      for(const y of [3.49,6.66,9.85]){
        b.box(dir*length/2,y,.065,length+.31,.158,.257,cream,'plaster')
        outline(b,[0,y-.043,.224],[dir*length,y-.043,.224],.071)
      }
      outline(b,[0,.11,.073],[0,eaves,.073],.058)
      for(let j=0;j<(side?2:3);j++){
        const x=dir*(j+.5)*4.18
        if(side&&j===0){airUnit(zone,x,4.64,.312);airUnit(zone,x+1.04,4.64,.312)}
        else for(const y of [5.03,8.21])windows(b,x,y,.048,2.93,1.78,4,'#688497')
        b.box(x,1.577,.033,3.524,3.154,.104,iron,'steel')
        b.box(x,1.56,.109,3.284,2.895,.074,'#e6d7b7','displayCase')
        b.box(x,.32,.252,3.35,.619,.336,wood,'timber')
        for(let k=0;k<3;k++){
          b.box(x,.669+k*.555,.241,3.287,.054,.34,wood,'timber')
          b.box(x,.628+k*.555,.373,3.211,.03,.035,'#ffe5ac','ceilingLamp')
          for(let m=-2;m<=2;m++)vessel(b,x+m*.565,.702+k*.555,.273,.127,.269+((m+2+k)%3)*.05,k===1?'#43665d':'#f7efda',(m+2+j)%4,k===2,8)
        }
        b.box(x,1.55,.438,3.34,2.96,.023,'#8fcbd2','glazing')
        for(const m of [-1.696,-.57,.57,1.696])b.box(x+m,1.568,.461,.068,3.081,.069,iron,'steel')
        b.box(x,2.446,.47,3.46,.062,.07,iron,'steel')
        b.box(x,3.17,.204,3.721,.112,.748,iron,'steel')
        b.box(x,3.097,.546,3.616,.034,.065,'#ffe0ab','ceilingLamp')
      }
    })
    const center=b.point(-w*.5,0,-d*.5+.212)
    zone.nav.wall(center.x,center.z,w+1.01,d+.58,laneYaw+pi/2-.476)
  })
  // A recessed wing behind the turn continues the shop windows into the distance.
  b.at(-59,0,5.93,pi/2,()=>{
    b.box(0,4.31,-2.04,15.8,8.62,4.13,'#9d5539','masonry')
    for(let i=-2;i<=2;i++)for(const y of [1.69,4.57,7.28])windows(b,i*3.08,y,.061,2.44,1.73,3,'#6b828d')
    for(const y of [3.06,5.96,8.62])outline(b,[-7.91,y,.21],[7.91,y,.21],.072)
  })
}

export function shops(zone:Zone,lamps:LampGrid){
  const b=zone.b
  const houses:[number,number,string[],boolean][]=[
    [-47.3,-5.31,['玉溪窑青花艺术馆','玉青烧','陶艺馆'],false],
    [-27.46,-4.923,['云山陶','玉之陶','七彩象'],true],
    [-10.77,-5.12,['滇瓦紫砂','陶艺工作室','陶瓷生活馆'],false],
    [-44.26,4.937,['手作陶瓷','陶器铺','陶泥工坊','青花茶舍'],false],
    [-13.58,5.334,['花间茶室','生活陶','小器物','铜艺坊'],false],
    [8.7,-15.97,['釉色','云南手作','工艺美术馆','玉溪青花'],false]
  ]
  b.at(0,floor,-17,laneYaw,()=>{
    for(const [x,z,names,open] of houses)b.at(x,0,z,z<0?0:pi,()=>front(zone,names,open,laneYaw))
    for(const side of [-1,1]){
      b.box(-29,.007,side*4.248,52.75,.013,.281,'#554437','steel')
      for(let i=0;i<148;i++)b.box(i*.348-54.561,.019,4.238*side,.037,.019,.248,'#968069','steel')
      b.box(-28,.007,3.68*side,54,.03,.084,'#afa58f')
    }
    // Two fine curtains of warm rice lights and a canopy of woven paper lanterns.
    for(let i=0;i<72;i++){
      const u=-52+i*.484
      const height=9.43-.68*Math.sin(pi*(i%24)/23)
      lamps.wire([u,height,-5],[u,height-.014,5.21],zone.low?17:29,1.006+.11*sin(i),i,true)
    }
    for(let i=0;i<14;i++){
      const u=-16.8+i*.848
      lamps.wire([u,6.846,-5.37],[u,6.73,5.93],15,.84,-i-1)
    }
    for(const x of [-.983,-18.461,-36.33,-54.16]){
      for(const z of [-4.17,4.17]){
        b.cyl(x,.12,z,.037,3.881,iron,'steel',8)
        b.cyl(x,0,z,.13,.453,iron,'steel',8)
        b.oval(x,3.62,z,.131,.223,.131,'#ffdb96','ceilingLamp',8,6)
        b.light(x,3.43,z,.867)
        if(z>0||x> -4)rose(zone,x,.046,z,1.08,'#e95e89')
        const q=b.point(x,0,z)
        zone.nav.disk(q.x,q.z,z>0||x> -4?1.421:.565)
      }
    }
    laneCorner(zone)
    for(const [x,z] of [[-46,2.331],[-39.842,2.331],[-23.92,2.331]]){
      table(zone,x,z,2.81,.825,.808,true)
      const p=b.point(x,0,z)
      zone.nav.wall(p.x,p.z,2.85,.94,laneYaw)
      for(let i=0;i<7;i++)for(let j=0;j<2;j++){
        vessel(b,x+(i-3)*.381,.831,z+j*.312-.13,.114,j?.216:.127,'#f9ecdc',i%4,i%2===0,9)
      }
    }
    for(const [x,z] of [[-14.43,3.24],[-4.78,-3.5]]){
      const p=pointOnLane(x,.138,z)
      bench(zone,p[0],p[2],laneYaw+(z>0?pi:0),.154,2.49)
    }
    // Rear rows retain low, staggered pale gables and courtyards in the aerial view.
    for(let i=0;i<10;i++){
      const x=i*8.94-51.31,z=-25.874+cos(i*1.925)
      b.box(x,5.5,z,7.846,11,8.466,clayColor(i),'masonry')
      b.box(x,9.214,z,7.876,3.524,8.577,'#f0e4cd','plaster')
      for(const s of [-1,1]){
        b.quad([x-4.314,11.1,z+s*4.86],[x+4.314,11.1,z+s*4.86],[x+4.314,12.897,z],[x-4.314,12.897,z],'#54616b','tileRoof',[0,0,2.37,0,2.37,1.43,0,1.43])
        windows(b,x+s*1.99,9.394,z+4.3,2.997,1.57,3)
      }
      const p=b.point(x,0,z)
      zone.nav.wall(p.x,p.z,7.917,8.59,laneYaw)
    }
  })
  const stop=pointOnLane(-56.79,0,0)
  zone.nav.wall(stop[0],stop[2],5,29,laneYaw)
}
function clayColor(i:number){return i%2?'#ac6648':'#c67956'}

export function laneLife(zone:Zone){
  const positions:[number,number,number,number][]=[
    [28,-33,-2.216,pi],[991,-30,-2.81,pi],[76,-26,-2.59,pi],[283,-25.48,-1.94,2.41],
    [803,-20.13,2.437,.28],[117,-15.82,2.811,-.13],[971,-7.63,-2.782,2.89],[105,-8.532,-2.376,1.43],
    [415,-36.24,-2.96,pi],[167,-47.63,1.18,.37],[361,-17.41,2.423,-2.17]
  ]
  for(const [seed,x,z,yaw] of positions){
    const p=pointOnLane(x,floor,z)
    if(zone.nav.open(p[0],p[2]))visitor(zone,seed,p,yaw+laneYaw,seed%3===0?'shopper':'chat')
  }
  const path:XZ[]=[]
  for(const [x,z] of [[-48,-1.18],[-37,-.41],[-26,-.576],[-11,-.8],[-6.2,.36],[-22.1,.81],[-36,.37],[-45,.611]]){
    const p=pointOnLane(x,0,z)
    path.push([p[0],p[2]])
  }
  for(let j=0;j<5;j++)pedestrian(zone,511+j*137,path,(j+.513)/5,1.164)
}
