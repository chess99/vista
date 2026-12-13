import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { arch, sign } from '../../world/shopfront'
import { ceramic } from '../../world/outdoors'
import { awning, marquee, petals, planter } from './details'

export const crimson='#ba4037'
export const wine='#994044'
export const milk='#f7eddb'
const greyTile='#595955'
const clayTile='#cd7651'
const green='#235b51'
const timber='#3c3231'
const black='#28292b'
const brass='#b89359'
const sill='#d3c0a3'

type Style='red'|'wine'|'half'|'mart'|'twin'|'cafe'|'compact'
export type House={x:number;z:number;y:number;yaw:number;w:number;d:number;style:Style;tower?:number;title?:string}

function windowPanel(b:Builder,x:number,y:number,z:number,w:number,h:number,frame:string,curved=false,door=false){
  b.at(x,y,z,0,()=>{
    const lower=curved?h-w/2:h
    b.box(0,lower*.5,0,w+.088,lower,.061,frame)
    b.box(0,lower*.5,.047,w-.073,lower-.079,.056,'#527589','glass')
    for(const s of [-1,1]){
      b.box(s*w*.5,lower*.5,.091,.082,lower+.047,.139,frame,'timber')
      if(door)b.box(.087*s,1.066,.183,.019,.38,.045,'#c6b995','steel')
    }
    if(w>1.106||door)b.box(0,lower*.5,.097,.057,lower,.073,frame,'timber')
    b.box(0,0,.09,w+.213,.107,.201,frame,'timber')
    b.box(0,lower,.074,w+.104,.086,.107,frame)
    if(curved){
      arch(b,0,lower,.151,w/2,w/2,.069,.108,frame,'timber',12)
      for(let i=0;i<12;i++){
        const p=(k:number):Point=>[w*.51*cos(k*pi/12),lower+w*.51*sin(k*pi/12),.062]
        b.tri([0,lower,.061],p(i),p(i+1),'#4b6d7b','glass')
      }
    }else{
      b.box(0,lower+.071,.083,w+.238,.121,.157,frame,'timber')
      b.box(0,lower*.777,.096,w,.037,.061,frame)
    }
    if(door){
      b.box(0,.157,.122,w,.247,.062,frame,'timber')
      b.box(0,.011,.187,w+.22,.093,.271,sill,'flagstone')
    }
  })
}

/** Closely spaced horizontal tile courses and projecting bargeboards. */
function roof(b:Builder,w:number,d:number,base:number,apex:number,col:string,trim:string,wall:string,detail=true){
  const u=w*.5,v=d*.5
  for(const s of [-1,1]){
    const end:Point=[s*(u+.294),base-.184,v+.31]
    const peak:Point=[0,base+apex,v+.31]
    b.quad(end,peak,[0,base+apex,-v-.31],[s*(u+.294),base-.184,-v-.31],col,'tileRoof',
      [0,0,1,0,1,d/2.73,0,d/2.73])
    b.tri([-u,base-.064,s*v],[0,base+apex,s*v],[u,base-.064,s*v],wall,'plaster')
    for(const j of [-1,1]){
      const a:Point=[s*(u+.318),base-.206,j*(v+.305)],c:Point=[0,base+apex+.009,j*(v+.305)]
      b.beam(a,c,.217,.217,trim,'timber')
      b.beam([a[0],a[1]-.131,a[2]],[0,c[1]-.17,c[2]],.148,.041,'#c4b49e')
      if(detail&&j===1){
        b.beam([a[0],a[1]-.223,a[2]-.098],[0,c[1]-.272,c[2]-.097],.033,.026,'#ffc885','edgeLight')
        b.cyl(a[0],base-.677,a[2],.06,.739,trim,'timber',7)
        b.cyl(a[0],base+.023,a[2],.084,.092,trim,'timber',7,.029)
      }
    }
    b.box(s*(u+.231),base-.213,0,.219,.208,d+.627,trim,'timber')
    const n=Math.ceil((apex+.167)/.193)
    for(let j=1;j<n;j++){
      const t=j/n
      b.box((1-t)*end[0],end[1]*(1-t)+peak[1]*t+.027,0,.071,.036,d+.574,shade(col,.754))
    }
    b.cyl(0,base+apex-.032,s*(v+.302),.056,.371,trim,'timber',8,.046)
    b.oval(0,base+apex+.354,s*(v+.302),.054,.084,.054,trim,'plain',7,4)
  }
  b.box(0,base+apex+.031,0,.179,.161,d+.719,trim,'timber')
}

function chimney(b:Builder,x:number,y:number,z:number,wall:string,angle:number){
  b.at(x,y,z,angle,()=>{
    b.box(0,-.74,0,.514,1.78,.534,wall,'masonry')
    b.box(0,.181,0,.633,.134,.631,wall)
    b.box(0,.297,0,.741,.101,.729,wall)
    b.box(0,.541,0,.573,.398,.574,milk,'plaster')
    b.box(0,.764,0,.652,.071,.654,black)
  })
}

/** One glazed leaf opens onto a shallow, illuminated shop display. */
function shopWindow(zone:Zone,w:number,title?:string){
  const b=zone.b
  const u=-w*.243,d=w*.449
  b.at(u,.221,.269,0,()=>{
    b.box(0,1.035,0,d,2.073,.066,'#573d32','timber')
    for(const s of [-1,1])b.box(s*d*.491,1.021,.109,.041,2.061,.281,'#372a26','timber')
    for(let j=0;j<3;j++){
      const y=.363+.531*j
      b.box(0,y,.131,d-.013,.036,.258,'#a16f43','timber')
      if(title==='花房'||title==='鲜花'){
        for(let k=0;k<3;k++){
          const x=(k-1)*d*.291
          b.cyl(x,y+.022,.13,.061,.134,'#c57a51','plain',9,.109)
          petals(zone,x,y+.14,.157,.252,['#dc656b','#ebc569','#e2a3b1'][(k+j)%3])
        }
      }else if(title==='书屋'||title==='便利店'){
        for(let k=0;k<7;k++){
          const x=(k-3)*d*.12,h=.182+.053*sin(k*2.43+j)
          b.box(x,y+.016+h*.5,.123,d*.109,h,.117,['#bd5759','#5d8e83','#b99a69','#cc8951'][(j+k)%4])
          b.box(x,y+.088,.191,d*.091,.021,.014,'#eed4a6')
        }
      }else{
        for(let k=-1;k<=1;k++)ceramic(b,k*d*.263,y+.023,.124,.082,.141,
          k%2?'#b77747':'#cdd1b8',j%2?'cup':'jar')
      }
    }
    b.box(0,1.919,.167,d-.076,.03,.093,'#ffe3ad','ceilingLamp')
    b.quad([-d*.471,0,.268],[d*.471,0,.268],[d*.471,2.012,.268],[-d*.471,2.012,.268],'#b3c3c8','glazing')
    b.box(0,.12,.276,d,.223,.028,timber,'timber')
  })
  b.box(w*.111,1.171,.338,.024,.328,.051,'#d1b885','steel')
  if(title)sign(zone,title,w*.249,1.866,.345,w*.341,.224,{face:'song',ink:'#f8ead3',ground:'#5b392d',border:'#c9a576'})
}

function gable(zone:Zone,x:number,z:number,w:number,h:number,apex:number,depth:number,style:Style,title?:string){
  const b=zone.b,half=style==='half'||style==='twin',pale=style==='mart'||style==='twin'||style==='compact'
  const front=style==='half'?crimson:style==='wine'?wine:pale?milk:crimson
  const trim=style==='mart'||style==='compact'?green:half?black:timber
  const roofTile=pale?clayTile:greyTile
  b.at(x,0,z,0,()=>{
    b.box(0,h*.5,-depth*.5,w,h,depth,front,'plaster')
    b.at(0,0,-depth*.5,0,()=>roof(b,w,depth,h,apex,roofTile,trim,half?milk:front))
    if(half){
      b.box(0,h+.024,.072,w,.137,.147,black,'timber')
      const n=style==='twin'?2:Math.floor(w/.72)
      for(let j=-n;j<=n;j++){
        const u=j/(n+1)*w*.5,length=apex*(1-Math.abs(u/w)*2)
        b.box(u,h+length*.481,.071,.109,length*.979,.148,black,'timber')
      }
      b.box(0,h+apex*.458,.081,w*.539,.083,.146,black)
    }
    b.box(0,.122,.123,w+.071,.231,.193,'#a7957a','slate')
    if(pale){
      for(const s of [-1,1])b.box(s*w*.479,h*.5,.059,.166,h,.153,trim,'timber')
      if(h>5){
        const vw=w*.736,vh=h-3.037
        windowPanel(b,0,3.147,.143,vw,vh,trim)
        if(style==='mart'){
          b.tri([-vw*.5,h,.194],[0,h+apex*.681,.194],[vw*.5,h,.194],'#517786','glass')
          for(const s of [-1,1])b.beam([s*vw*.5,h,.242],[0,h+apex*.694,.242],.134,.126,trim,'timber')
          arch(b,0,h-.167,.297,vw*.29,.828,.049,.052,timber,'timber',14)
          for(const s of [-1,1])b.box(s*vw*.29,(h+3.127)/2,.29,.068,h-3.147,.061,timber,'timber')
        }
        b.box(0,3.064,.131,w,.173,.193,trim,'timber')
        if(style==='twin'){
          for(const k of [-1,1])b.box(k*vw*.391,4.611,.294,.063,2.919,.059,trim)
          b.box(0,3.819,.307,vw+.132,.063,.061,trim)
          b.box(0,3.223,.444,vw+.201,.101,.588,'#443632','timber')
          for(let k=-6;k<=6;k++)b.box(k*vw/12,3.52,.657,.031,.618,.039,black,'steel')
          b.box(0,3.838,.657,vw+.112,.063,.061,black,'steel')
        }
      }
      windowPanel(b,0,.101,.143,Math.min(w*.674,2.357),2.611,timber,false,true)
    }else{
      if(!half)windowPanel(b,0,h+.16,.066,.546,apex*.411,timber)
      windowPanel(b,0,.123,.106,w*.719,2.411,timber,false,true)
    }
    if(title)shopWindow(zone,pale?Math.min(w*.674,2.357):w*.719,title)
    awning(b,0,2.841,.154,Math.min(w-.206,3.11),style==='mart'?green:'#932635')
    if(title)sign(zone,title,0,2.421,.964,Math.min(w*.5,1.711),.134,{ink:'#f8e7d2',weight:500,transparent:true})
    if(title)b.light(0,1.575,1.115,.756)
  })
}

function ivy(zone:Zone,x:number,z:number,h:number,seed:number){
  const b=zone.b
  for(let i=0;i<34;i++){
    const k=i/33,u=x+.191*sin(k*13.721+seed),y=.34+k*h
    const t=k*4.28+seed
    for(let j=0;j<4;j++){
      const a=j*1.627+t
      const xx=u+.263*cos(a),yy=y+.241*sin(a)
      b.oval(xx,yy,z+.334+.073*cos(t),.041,.048,.037,i%2?'#d54a78':'#e09ab2','plain',6,4)
    }
    petals(zone,u+.121*cos(t),y,z+.061*sin(t),.394+.182*sin(k*2.416),i%3?'#bb436b':'#e88e9a')
    b.stick([u,y-.19,z],[x+.196*sin((k+.032)*13.721+seed),y+.177,z],.022,.023,'#684a39','timber',4,false)
    if(k>.745&&i%2===1)petals(zone,x+1.311*(k-.74)*3,y-.174,z+.033,.458,'#d86c91')
  }
}

/** Eight-sided corner bay, with a tall glazed arcade and a continuous flower trough at the joint. */
export function turret(zone:Zone,x:number,z:number,pale:boolean,red=true,scale=1){
  const b=zone.b,trim=pale?green:timber,col=pale?milk:red?crimson:wine
  const radius=1.596,projection=radius*cos(pi/8)
  b.at(x,0,z,0,()=>{
    b.cyl(0,.046,0,radius,7.181,col,'plaster',8)
    for(const [h,r,t,c] of [[.061,1.657,.162,trim],[3.093,1.661,.193,trim],[3.564,1.738,.164,pale?green:milk],
      [3.748,1.676,.071,trim],[7.067,1.694,.226,trim],[7.251,1.995,.118,trim]] as const){
      b.cyl(0,h,0,r,t,c,'plain',8)
    }
    for(let j=0;j<8;j++){
      const a=(j+.5)*pi/4
      b.at(0,0,0,a,()=>{
        windowPanel(b,0,.245,projection+.029,.674,2.672,trim)
        windowPanel(b,0,3.832,projection+.034,.764,3.088,trim,true)
        for(const s of [-1,1]){
          b.beam([s*.579,6.713,projection],[s*.652,7.237,projection+.351],.112,.111,trim,'timber')
          b.box(s*.59,6.987,projection+.031,.091,.547,.132,trim,'timber')
          if(!red)b.beam([0,3.702,projection+.106],[s*.53,3.31,projection+.106],.075,.084,milk)
        }
        for(let i=0;i<6;i++){
          const u=i*.204-.512
          petals(zone,u,3.197+.117*cos(j+i),projection+.253,.566,i%2?'#e8b0ad':'#c34e69')
          b.oval(u,3.411+.043*sin(i+j),projection+.548,.044,.043,.038,i%3?'#ffc2ab':'#df5d7a','plain',6,4)
          if(i%2===1)petals(zone,u,2.964+.146*sin(j+i),projection+.332,.422,'#d76e81')
        }
      })
      const p=(k:number,t:number):Point=>{
        const u=k*pi/4
        return [2.021*(1-t)*sin(u),7.319+1.372*t,2.021*(1-t)*cos(u)]
      }
      for(let k=0;k<8;k++){
        const low=k/8,hi=(k+1)/8,slate=pale?'#ca7752':'#5b5c5c'
        b.quad(p(j,low),p(j+1,low),p(j+1,hi),p(j,hi),shade(slate,.91+.082*cos(j*1.21)),'tileRoof')
        b.beam(p(j,low),p(j+1,low),.076,.044,shade(slate,.781))
      }
      b.beam(p(j,0),p(j,1),.087,.119,trim,'timber')
    }
    b.cyl(0,8.679,0,.081,.393,trim,'steel',9,.039)
    b.oval(0,9.069,0,.042,.109,.042,brass,'plain',8,4)
    b.light(0,3.08,1.697,1.084)
  },scale)
  const q=b.point(x,0,z)
  zone.nav.disk(q.x,q.z,1.822*scale)
}
function counter(zone:Zone,w:number,d:number,h:number){
  const b=zone.b
  const side=(w-3.321)*.5
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      b.box((w*.5-side*.5)*s,h*.5,d*.5*k,side,h,.243,milk,'plaster')
      b.at((w*.5-side*.5)*s,0,(d*.5+.16)*k,k<0?pi:0,()=>windowPanel(b,0,.677,0,side-.344,1.787,timber))
      b.box(s*1.716,h*.491,k*d*.5,.164,h,.136,black,'timber')
    }
    b.box((w*.5-.083)*s,h*.5,0,.214,h,d,milk,'plaster')
    b.box(0,h-.289,s*d*.5,3.632,.672,.317,milk,'plaster')
    b.box(0,2.905,s*d*.5,.171+w,.201,.398,black,'timber')
    b.box(0,3.052,s*1.921,w,.188,.167,'#925634','timber')
    b.box(0,2.971,s*1.921,3.086,.047,.059,'#ffddaa','ceilingLamp')
  }
  b.box(0,3.252,0,w,.138,d,'#7c4b3a','timber')
  b.box(0,.032,0,w,.117,d,'#b29771','timber')
  b.box(-2.032,.523,0,.654,1.054,3.71,'#764634','timber')
  b.box(-2.013,1.071,0,.766,.071,3.838,'#ceb995','slate')
  for(let j=0;j<6;j++){
    const z=.52*(j-2.5)
    ceramic(b,-1.935,1.136,z,.095,.134,j%3?'#c48c58':'#e9d6bc','bowl')
    b.oval(-1.931,1.243,z,.084,.023,.09,'#c48247','glaze',9,5)
  }
  b.at(-w*.5+.246,0,0,pi/2,()=>{
    b.box(0,1.812,0,3.427,1.077,.091,'#373a32','timber')
    sign(zone,'澄江藕粉',0,1.862,.052,2.844,.761,{face:'brush',ink:'#efd1a9',ground:'#35372d',border:'#c69d63'})
  })
  for(let j=-1;j<=1;j++){
    for(const s of [-1,1]){
      b.box(s*(w*.5-.347),2.292,j*1.293,.037,.842,1.107,'#60402a','timber')
      b.box(s*(w*.5-.306),2.292,j*1.293,.033,.746,1.023,'#b99976','plaster')
      b.oval(s*(w*.5-.272),2.307,j*1.293,.033,.259,.257,'#674733','straw',12,6)
    }
  }
  b.box(w*.359,.854,0,.846,1.481,3.877,'#80513b','timber')
  for(let j=-3;j<=3;j++)ceramic(b,w*.354,1.611,j*.538,.119,.263,'#ba6c43','jar')
  awning(b,0,2.989,d*.5+.182,3.719,'#9f3540')
  sign(zone,'澄江藕粉',0,2.564,d*.5+.981,2.067,.183,{ink:'#fff5d9',face:'brush',transparent:true})
  for(let j=-1;j<=1;j++){
    b.cyl(.03,2.428,j*1.677,.013,.689,'#39332a','steel',6)
    b.cyl(.03,2.349,j*1.677,.191,.156,'#684e35','timber',12,.059)
    b.oval(.03,2.334,j*1.677,.137,.034,.131,'#ffdc9f','ceilingLamp')
  }
  b.light(.01,1.961,.391,1.359)
}

export function cottage(zone:Zone,spec:House){
  const {b,nav}=zone
  const {x,y,z,yaw,w,d,style,tower,title}=spec
  const pale=style==='mart'||style==='twin'||style==='compact'
  const wall=pale?milk:style==='wine'?wine:crimson
  const trim=style==='mart'||style==='compact'?green:style==='half'?black:timber
  const tile=pale?clayTile:greyTile
  const h=pale&&style!=='compact'?5.971:3.163,f=d/2
  b.at(x,y,z,yaw,()=>{
    const obstacle=(u:number,v:number,width:number,depth:number)=>{
      const p=b.point(u,0,v)
      nav.wall(p.x,p.z,width,depth,yaw)
    }
    b.box(0,-.397,0,w+.167,.814,d+.188,'#a39079','flagstone')
    if(style==='cafe'){
      counter(zone,w,d,h+.008)
      for(const s of [-1,1])obstacle((w*.5-1.531)*s,0,w*.5-1.57,d+.388)
      nav.platform(x,z,y+.071,w,d+.511,yaw)
    }else{
      b.box(0,h*.5,0,w,h,d,wall,'plaster')
      b.box(0,.157,0,w+.058,.311,d+.061,'#aa9077','slate')
      obstacle(0,0,w+.167,d+.236)
    }
    b.at(0,0,0,pi/2,()=>roof(b,d,w,h,d*.362,tile,trim,pale||style==='half'?milk:wall,false))
    chimney(b,-w*.274,h+d*.334,.533,wall,.0)
    if(w>9.577)chimney(b,w*.214,h+d*.287,-.827,wall,0)
    for(const s of [-1,1]){
      b.at(s*w*.5,0,0,s*pi/2,()=>{
        b.box(0,h,.063,d,.141,.167,trim,'timber')
        if(pale||style==='half'){
          for(let j=-3;j<=3;j++){
            const u=j*d*.111,height=d*.361*(1-Math.abs(u)*2/d)
            b.box(u,h+.46*height,.06,.109,height*.926,.131,trim,'timber')
          }
          b.box(0,h+d*.143,.07,.596*d,.089,.124,trim)
        }
        for(const k of [-1,1]){
          windowPanel(b,d*.231*k,.797,.055,1.026,1.667,trim)
          planter(zone,d*.231*k,.593,.294,1.294,0,k>0?'#b54246':'#f0a35c',true)
          if(pale&&h>5)windowPanel(b,d*.231*k,3.603,.027,1.129,1.931,trim)
        }
      })
    }
    if(style==='cafe')return
    b.at(0,0,-f,pi,()=>{
      for(let j=-1;j<=1;j++)windowPanel(b,j*w*.291,.793,.042,1.154,1.57,trim)
      if(pale&&h>5)for(const s of [-1,1])windowPanel(b,w*.286*s,3.374,.021,1.027,1.849,trim)
    })
    if(tower!==undefined)turret(zone,tower,f+.216,pale,style!=='wine',pale?1.016:1)
    if(style==='mart'){
      gable(zone,0,f+.832,4.731,h,2.302,1.81,'mart',title)
      gable(zone,w*.346,f+.331,2.929,h,1.611,1.32,'twin')
      gable(zone,-w*.397,f+1.317,4.12,3.286,1.692,3.77,'mart')
      marquee(b,'MART',-.397*w-1.302,.067,f+1.711,.784,true)
      ivy(zone,-2.61,f+.879,5.761,4.118)
      obstacle(-w*.397,f+.674,4.142,1.529)
      obstacle(0,f+.462,4.721,.933)
      obstacle(w*.346,f+.184,2.906,.376)
      awning(b,-w*.216,2.691,f+.113,1.613,green)
    }else if(style==='twin'){
      for(const s of [-1,1]){
        gable(zone,s*w*.263,f+.481,w*.361,h,w*.17,1.77,'twin',s===1?title:undefined)
        obstacle(s*w*.263,f+.217,w*.361,.683)
      }
      for(const hh of [.634,3.717])windowPanel(b,0,hh,f+.06,w*.146,1.591,timber)
    }else{
      const u=tower===undefined?0:(tower<0?1:-1)*w*.233
      const face=Math.min(4.229,w*.447)
      gable(zone,u,f+.512,face,h,2.04,1.813,style,title)
      obstacle(u,f+.276,face,.601)
      if(tower===undefined)for(const s of [-1,1]){
        windowPanel(b,w*.361*s,.783,f+.018,1.161,1.671,trim)
        planter(zone,w*.361*s,.591,f+.25,1.292,0,'#d8555c',true)
      }
    }
  })
}
