import { pi, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import { visitor } from '../../world/people'
import { sign } from '../../world/shopfront'
import type { Zone } from '../../world/zone'
import { green, grey, iron, pavement, plant, sash, seat, sides, white, wood } from './materials'

function pipe(b:Builder,x:number,h:number,c='#8b8065'){
  b.line([[x-.227,.176,.442],[x,.372,.264],[x,h-.486,.264],[x,h,.432]],.062,c,'lvOxide',8)
  for(let i=0;i<h-1;i+=1.551){
    b.cyl(x,.747+i,.264,.081,.057,iron,'steel',8)
    b.box(x,.783+i,.146,.056,.144,.262,iron,'steel')
  }
}

function cooler(b:Builder,x:number,y:number){
  b.box(x,y,.283,.846,.451,.387,'#e0ddd0','lvOxide')
  for(let j=0;j<8;j++)b.box(x-.289,y+(j-3.5)*.04,.485,.178,.014,.012,iron,'steel')
  b.stick([x+.151,y,.469],[x+.151,y,.502],.191,.191,'#746f60','steel',13)
  for(let i=0;i<9;i++)b.box(x+.151,y+(i-4)*.038,.519,.412,.016,.021,'#dcd5c8','steel')
  for(const s of sides)b.box(x+s*.33,y-.274,.251,.051,.082,.581,'#73503b','steel')
  b.line([[x-.426,y-.117,.331],[x-.633,y-.146,.162],[x-.708,y-.387,.152],[x-.695,y-.62,.006]],.021,iron,'steel',5)
}

function bicycle(zone:Zone,x:number,z:number,yaw:number,col:string){
  const {b,nav}=zone
  b.at(x,pavement,z,yaw,()=>{
    for(const s of sides){
      const x=.512*s
      const pt=(a:number):Point=>[x+.331*Math.cos(a),.343+.331*Math.sin(a),0]
      for(let i=0;i<20;i++){
        b.stick(pt(pi*i/10),pt(pi*(i+1)/10),.024,.024,'#2e302d','plain',5,false)
        b.stick([x,.343,0],pt(pi*i/10),.005,.005,grey,'steel',4,false)
      }
      b.stick([x,.343,-.057],[x,.343,.057],.046,.046,iron,'steel',7)
    }
    b.line([[-.512,.343,0],[-.193,.754,0],[.393,.714,0],[0,.312,0],[-.512,.343,0]],.026,col,'steel',6)
    b.stick([0,.312,0],[-.239,.863,0],.031,.021,iron,'steel',6)
    b.stick([.516,.342,0],[.327,1.024,0],.029,.021,col,'steel',6)
    b.box(.329,1.017,0,.046,.039,.497,'#565450','steel')
    b.oval(-.226,.897,0,.172,.054,.101,iron)
    b.stick([0,.314,-.063],[0,.314,.083],.106,.106,'#887c5e','steel',12)
    b.box(-.526,.753,0,.403,.046,.181,iron,'steel')
  })
  nav.wall(x,z,1.776,.511,yaw)
}

function familyBlock(zone:Zone){
  const {b}=zone
  for(const s of sides)b.at(30.346+10.976*s,pavement,.979,s*pi*.5,()=>{
    b.box(0,.467,.041,10.263,.943,.167,'#9a8f7c','flagstone')
    for(let j=0;j<4;j++){
      const y=1.924+j*3.022
      for(let k=0;k<3;k++){
        const u=(k-1)*3.081
        sash(b,u,y,.042,1.35,1.924,green,3,4,j===2&&k===1)
        b.box(u,y+1.062,.092,1.574,.133,.247,'#ba9f80','plaster')
      }
      b.box(0,y+1.233,.052,10.186,.127,.153,grey,'plaster')
    }
    for(const q of sides)pipe(b,q*4.449,12.253,q>0?'#718279':grey)
    cooler(b,1.547,6.921)
    cooler(b,-1.446,9.85)
    b.box(1.629,1.731,.172,.513,.673,.244,'#718477','lvOxide')
    b.box(1.646,1.839,.293,.342,.199,.039,'#354441','glass')
    b.line([[1.664,2.046,.221],[1.664,3.458,.221],[4.176,3.458,.222],[4.176,11.767,.214]],.022,iron,'steel',5)
  })
  b.at(30.346,pavement,-4.131,pi,()=>{
    for(let i=0;i<7;i++){
      const u=(i-3)*3.029
      for(let j=0;j<4;j++)sash(b,u,1.897+j*3.057,.024,1.586,1.908,green,3,4,i===2&&j===3)
      b.box(u+1.38,6.198,.019,.181,12.247,.241,grey,'plaster')
      if(i%3===2)pipe(b,u-1.223,12.361)
    }
  })
  bicycle(zone,18.877,1.128,-1.418,'#3c6657')
  for(let j=0;j<3;j++)plant(zone,18.786,5.668-j*.737,1.233)
  for(let j=0;j<3;j++)plant(zone,42.341,4.951-j*.641,1.189)
}

function dormitory(zone:Zone){
  const {b,nav,rng:r}=zone
  b.at(27.599,pavement,-14.84,-pi*.5,()=>{
    b.box(0,6.896,-4.393,15.728,13.791,8.786,'#ad9775','lvBrick')
    b.box(0,13.833,-4.014,16.812,.284,10.182,'#7d7565','flagstone')
    for(let j=0;j<4;j++){
      const y=3.404*j
      for(const s of sides){
        for(let i=0;i<2;i++){
          const x=(3.784+2.581*i)*s
          b.box(x,y+.812,.084,2.037,.984,.193,'#daa75e','plaster')
          sash(b,x,y+2.269,.091,1.868,1.687,wood,4,3,r.unit()<.21)
          b.box(x+.985,y+1.687,.061,.104,3.526,.193,'#b2a388','plaster')
        }
        b.box(s*2.313,y+1.708,.155,.366,3.416,.376,grey,'plaster')
      }
      sash(b,0,y+1.451,.126,3.857,2.712,'#704234',8,5,j===1)
      b.box(0,y+3.451,.771,4.993,.235,1.812,'#ae9e80','flagstone')
      b.box(0,y+3.958,1.547,4.817,.784,.156,'#decbb1','plaster')
      b.cyl(0,y+3.209,.94,.138,.11,'#fff3cb',j===0?'ceilingLamp':'displayCase',12)
      if(j)for(let i=-1;i<=1;i++)b.box(i*1.465,y+4.161,1.634,.739,.108,.081,'#83735c','lvOxide')
    }
    b.at(0,0,-8.826,pi,()=>{
      for(let j=0;j<4;j++)for(let i=0;i<5;i++){
        const x=(i-2)*2.936,y=1.946+j*3.412
        sash(b,x,y,.047,1.678,1.667,wood,4,4,(i+j*3)%11===0)
        b.box(x,y+1.014,.079,2.05,.212,.334,'#b7a692','plaster')
      }
      for(const s of sides)pipe(b,s*7.182,13.893)
      cooler(b,1.466,4.985);cooler(b,-4.416,8.509)
    })
    b.box(0,14.064,-4.329,14.344,.217,.453,'#7e715f','lvBrick')
    b.box(4.593,14.488,-1.946,3.446,1.263,2.564,'#b99a73','lvBrick')
    b.box(4.593,15.179,-1.946,3.884,.168,2.777,grey,'metalRoof')
    sign(zone,'单身9栋',0,3.974,1.656,3.89,.741,{face:'song',ink:'#4d3230',transparent:true})
    b.light(0,3.226,.941,.919)
    for(const s of sides){
      pipe(b,7.621*s,13.796)
      b.at(s*7.885,0,-4.254,pi*.5*s,()=>{
        for(let j=0;j<4;j++)for(const q of sides)sash(b,2.084*q,1.993+j*3.414,.026,1.762,1.819,wood,4,3)
        pipe(b,-3.859,13.806)
      })
    }
  })
  nav.wall(31.973,-14.813,8.832,15.813)
  for(const s of sides)plant(zone,26.488,-14.849+s*2.313,1.319)
  seat(zone,26.362,-19.536,-pi*.5,2.548,'#755434')
  bicycle(zone,26.711,-9.294,1.641,'#924037')
}

function museumSide(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  // 专家楼两端的侧墙补上带窗楣的木分格窗和沿檐落水管。
  b.at(-25.094,pavement,10.436,pi*.5,()=>{
    b.box(1.483,3.567,-.915,11.166,7.142,1.821,white,'plaster')
    b.box(-.007,7.318,-1.834,15.247,.277,4.226,'#635e4d','tileRoof')
    b.box(0,.298,.076,14.128,.589,.18,grey,'flagstone')
    for(let i=0;i<4;i++){
      const q=-5.222+3.408*i
      for(let j=0;j<2;j++){
        const y=1.961+j*3.294
        sash(b,q,y,.038,1.548,1.917,wood,4,3,j===1&&i===0)
        b.box(q,y+1.063,.037,1.829,.161,.317,white,'plaster')
      }
    }
    for(const s of sides)pipe(b,s*6.531,7.181,'#a8a396')
  })
  nav.wall(-26.168,10.436,2.781,14.211)
  b.at(-30.27,pavement,5.093,0,()=>{
    for(let j=0;j<3;j++)sash(b,(j-1)*2.766,8.691,.041,1.558,1.694,wood,3,3)
    pipe(b,3.765,10.571)
  })
  seat(zone,-23.947,12.213,pi*.5,2.176,'#439a92')
  for(let j=0;j<6;j++)plant(zone,-24.045,16.772-j*.543,r.range(.628,1.156))
  for(let i=0;i<18;i++)v.shrub(-24.773,5.157+r.unit()*11.745,r.range(.459,1.129),'#538040',i%2?'#bf4b89':undefined,pavement+6.413-r.unit()*.518)
  b.light(-24.073,pavement+2.419,11.115,.64)
}

function worksCourt(zone:Zone){
  const {b,nav,rng:r,grove:v}=zone
  b.at(-14.136,pavement,-15.516,pi*.5,()=>{
    b.box(0,.432,.031,9.296,.86,.151,'#907c62','flagstone')
    for(let j=0;j<3;j++){
      const x=(j-1)*2.838
      for(const y of [2.31,6.302])sash(b,x,y,.033,1.742,2.012,green,4,4,j===0&&y>3)
    }
    pipe(b,-3.937,8.878)
    b.box(0,4.291,.036,9.355,.163,.266,grey,'plaster')
  })
  for(let j=0;j<8;j++)v.shrub(-13.451,-18.395+j*.862,r.range(.617,.953),'#69763b',j%3===1?'#de8b39':undefined,pavement)
  nav.wall(-13.468,-15.411,.79,7.199)
  for(let j=0;j<3;j++){
    const x=.216+j*4.044
    plant(zone,x,-3.773,r.range(.813,1.381))
  }
  const tx=10.336,tz=-14.822
  b.cyl(tx,pavement,tz,1.426,.313,'#9a7655','lvBrick',18)
  b.cyl(tx,pavement+.317,tz,1.518,.13,'#cdb89c','flagstone',18)
  b.cyl(tx,pavement+.442,tz,1.368,.041,'#7e572d','earth',18)
  for(let j=0;j<8;j++)v.shrub(tx+Math.cos(j*.785),tz+Math.sin(j*.785),.539,'#54783f',j%3===1?'#cd503e':undefined,pavement+.471)
  v.tree(tx,tz,8.144,'willow',{base:pavement+.466,hue:'#658642'})
  nav.disk(tx,tz,1.808)
  b.light(tx,2.713,tz,.507)
  // 写生用的三脚木画架。
  for(let i=0;i<2;i++){
    const u=6.785+2.733*i,d=-20.169-.276*i
    b.at(u,pavement,d,.486+i*.255,()=>{
      for(const s of sides)b.stick([s*.388,0,.169],[0,1.684,-.068],.027,.023,'#ad814e','timber',6)
      b.stick([0,0,-.495],[0,1.516,.032],.031,.023,wood,'timber',6)
      b.box(0,1.084,.128,.738,.768,.047,'#e1d7b6','plaster')
      b.box(0,1.196,.154,.641,.394,.012,'#a9c4c2','plaster')
      b.box(0,.924,.154,.641,.264,.014,'#b58654','lvBrick')
      b.box(0,.704,.161,.888,.041,.118,wood,'timber')
      for(let j=0;j<3;j++)b.box((j-1)*.174,.932,.166,.101,.174,.011,'#456059','timber')
      for(let j=0;j<9;j++)b.oval(r.range(.051,.253),r.range(1.039,1.252),.171,.107,.057,.013,j%3?'#bc412a':'#5d6a32','meadow',7,4,.186)
    })
    nav.disk(u,d,.741)
    if(i===0){
      b.cyl(u+.281,pavement,d+.639,.182,.407,'#635341','timber',9)
      b.cyl(u+.281,pavement+.412,d+.639,.249,.051,'#956a43','timber',12)
      visitor(zone,185,[u+.281,pavement,d+.639],pi+.473,'seated',true,{coat:'#e5dec8',cap:true})
    }
  }
}

export function yards(zone:Zone){
  familyBlock(zone)
  dormitory(zone)
  museumSide(zone)
  worksCourt(zone)
}
