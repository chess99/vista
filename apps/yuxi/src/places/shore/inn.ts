import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'

const frame='#35454a',curb='#dcded9'

/** Full-depth reveals keep the rounded windows legible from the lane as well as the lake. */
function archedWindow(b:Builder,w:number,h:number,paint:string,glass:string,detail:boolean){
  const radius=w/2,neck=h-radius
  const n=detail?13:8
  const arc=(j:number,d:number,r=radius):Point=>[r*cos(j*pi/n),neck+r*sin(j*pi/n),d]
  b.box(0,neck*.5,.027,w,neck,.034,glass,'glass')
  for(let j=0;j<n;j++){
    const p=arc(j,.029),q=arc(j+1,.029)
    b.tri([0,neck,.031],p,q,glass,'glass')
    b.quad(p,q,arc(j+1,.31),arc(j,.31),shade(paint,.81),'plaster')
    b.quad(arc(j,.309),arc(j+1,.309),[q[0],h+.128,.309],[p[0],h+.128,.309],paint,'plaster')
    b.beam(arc(j,.071,radius-.036),arc(j+1,.071,radius-.036),.062,.064,frame)
  }
  for(const side of [-1,1]){
    b.box(side*(radius-.028),neck*.5,.072,.058,neck,.061,frame)
    b.box(side*radius,neck*.5,.152,.021,neck,.321,shade(paint,.904),'plaster')
  }
  b.box(0,neck,.084,w,.056,.055,frame)
  b.box(0,neck*.5,.088,.047,neck,.044,frame)
  b.box(0,.033,.083,w,.066,.063,frame)
  if(detail)b.box(0,-.031,.244,w+.118,.064,.371,curb,'plaster')
}

function squareWindow(b:Builder,w:number,h:number,glass:string,detail:boolean){
  b.box(0,h*.5,.019,w+.097,h+.091,.159,frame)
  b.box(0,h*.5,.122,w,h,.077,glass,'glass')
  b.box(0,h*.5,.181,.048,h,.046,frame)
  if(detail){
    b.box(0,h*.756,.19,w,.039,.051,frame)
    b.box(0,-.072,.169,w+.163,.104,.414,curb,'plaster')
  }
}
function balcony(b:Builder,x:number,y:number,z:number,w:number,paint:string){
  b.at(x,y,z,0,()=>{
    b.box(0,-.067,.517,w,.187,1.416,paint,'plaster')
    b.box(0,.533,1.168,w-.086,1.045,.047,'#8faebc','glazing')
    b.box(0,1.077,1.171,w+.021,.051,.061,frame,'steel')
    for(const s of [-1,1]){
      b.box(s*(w*.5-.041),.56,1.171,.044,1.104,.054,frame,'steel')
      b.box(s*(w*.5-.041),.523,.619,.042,1.066,1.139,'#a4bac3','glazing')
      b.box(s*(w*.5-.041),1.077,.619,.051,.061,1.156,frame,'steel')
    }
    const n=Math.ceil(w/1.627)
    for(let i=1;i<n;i++)b.box((i/n-.5)*w,.54,1.173,.036,1.078,.054,'#607177','steel')
  })
}

function rooftop(b:Builder,width:number,depth:number,h:number,style:number,paint:string,detail:boolean){
  b.box(0,h+.081,0,width+.482,.229,depth+.586,paint,'plaster')
  for(const s of [-1,1]){
    b.box(0,h+.419,s*(depth*.5+.111),width+.274,.551,.143,paint,'plaster')
    b.box(s*(width*.5+.086),h+.418,0,.159,.555,depth+.217,paint,'plaster')
  }
  if(style%3===0||style%5===0){
    const x=(style%2?.211:-.24)*width
    b.box(x,h+1.527,-1.121,width*.42,2.952,4.119,paint,'plaster')
    b.box(x,h+3.087,-1.121,width*.446,.193,4.452,curb,'plaster')
    b.box(x,h+1.584,.956,width*.374,2.304,.103,'#52747c','glass')
    b.box(x,h+1.523,1.021,.056,2.327,.083,frame)
  }
  if(style%3===1){
    const u=width*.241
    b.cyl(u,h+.202,-1.671,.624,1.44,'#a3adb0','steel',13)
    b.cyl(u,h+1.617,-1.671,.649,.116,'#cbd3d2','steel',13)
    for(const k of [-1,1]){
      const x=-u+k*.881
      b.quad([x-.783,h+.237,1.27],[x+.783,h+.237,1.27],[x+.783,h+.975,-.697],[x-.783,h+.975,-.697],'#264758','glass')
      b.stick([x-.754,h+1.013,-.693],[x+.753,h+1.013,-.693],.162,.164,'#b7c5c6','steel',9)
      if(detail)for(let i=0;i<6;i++)b.beam([x-.686+i*.277,h+.254,1.271],[x-.686+i*.277,h+.986,-.694],.02,.018,'#93aeb6')
    }
  }
  if(style%3===2){
    const left=-width*.422,right=width*.231
    for(const x of [left,right])for(const z of [-1.93,2.143])b.box(x,h+1.376,z,.096,2.517,.098,frame,'steel')
    b.box((left+right)*.5,h+2.697,.086,right-left+.59,.157,4.584,'#99a2a1','metalRoof')
    b.box(0,h+.973,-depth*.448,width*.79,1.461,.097,'#cbd3d0','glazing')
  }
}

export function inn(zone:Zone,x:number,z:number,y:number,width:number,depth:number,floors:number,style:number,angle=0,detail=true){
  const {b,nav}=zone
  const paint=['#f4f3ed','#ecece7','#fcfaf0','#edeee9','#f6f3ee','#dbdcd5'][style%6]
  const glass=['#4f7080','#385260','#557381','#2c4350','#415960'][style%5]
  const face=depth*.5,story=3.127,roof=story*floors
  const bays=Math.max(3,Math.round(width/(style%2===0?2.588:3.206)))
  const span=width/bays
  b.at(x,y,z,pi+angle,()=>{
    b.box(0,-1.541,0,width+.017,3.371,depth+.061,'#a3785d','brick')
    b.box(0,roof*.5,0,width,roof,depth,paint,'plaster')
    b.box(0,.143,face+.188,width+.033,.326,.536,curb,'flagstone')
    for(let j=0;j<floors;j++){
      const base=j*story
      const round=style%3===0||style%5===1&&j===floors-1
      const glassWall=style%3===1&&j>0
      for(let k=0;k<bays;k++){
        const px=span*(k-(bays-1)*.5)
        const windowW=span*(round?.762:glassWall?.944:.764)
        const sill=(!j&&k===1)?.193:round?.337:glassWall?.25:.414
        const height=round?2.468:story-sill-.367
        b.at(px,base+sill,face,0,()=>{
          if(round){
            archedWindow(b,windowW,height,paint,glass,detail)
            for(const s of [-1,1])b.box(s*(span+windowW)*.25,story*.5-sill,.146,(span-windowW)*.502,story,.329,paint,'plaster')
            b.box(0,height+.157,.183,windowW,.125,.239,paint,'plaster')
            b.box(0,-sill*.5,.138,windowW,sill,.351,paint,'plaster')
          }else{
            squareWindow(b,windowW,height,glass,detail)
          }
          if(!j&&k===1&&detail){
            b.box(.097,1.107,.262,.037,.367,.048,'#ccbc96','steel')
            b.box(0,2.612,.627,windowW+.484,.092,1.336,round?paint:'#7b7061','plaster')
            b.light(.047,2.419,.937,.876)
          }
        })
        if(j>0&&style%4===2&&k%2===0)balcony(b,px,base+.114,face,span-.114,paint)
        if(detail||k%2===1){
          b.box(px,base+1.64,-face-.047,span*.463,1.76,.128,frame)
          b.box(px,base+1.648,-face-.133,span*.438,1.643,.058,glass,'glass')
          if(detail)b.box(px,base+1.638,-face-.19,.056,1.677,.043,curb)
        }
      }
      if(j>0&&style%4===1)balcony(b,0,base+.104,face,width+.284,paint)
      if(round||glassWall)b.box(0,base+story-.114,face+.189,width+.138,.243,.531,paint,'plaster')
      for(const s of [-1,1]){
        for(let k=0;k<3;k++){
          const zz=(k-1)*depth*.31
          b.at(s*(width*.5+.021),base+.711,zz,s*pi*.5,()=>{
            if(round&&k===1)archedWindow(b,1.372,1.868,paint,glass,false)
            else squareWindow(b,k===1?1.791:1.174,1.69,glass,false)
          })
        }
        if(detail&&j>0){
          const xx=s*(width*.5+.269)
          b.box(xx,base+.476,-2.413,.446,.569,.778,'#d7d5c8','steel')
          b.stick([xx+s*.219,base+.476,-2.258],[xx+s*.256,base+.476,-2.258],.211,.211,'#7b8483','steel',12)
        }
      }
    }
    rooftop(b,width,depth,roof,style,paint,detail)
    if(detail){
      for(const s of [-1,1]){
        b.cyl(s*(width*.5-.178),0,-face-.164,.054,roof+.183,'#b8b5ac','steel',7)
        b.box(s*width*.233,roof-.467,face+.391,.481,.137,.17,'#b4b9b6','steel')
        b.light(s*width*.226,roof-.533,face+.435,.574)
      }
    }
  })
  nav.wall(x,z,width+.083,depth+.633,pi+angle)
}

export function bougainvillea(zone:Zone,x:number,z:number,y:number,height:number,yaw:number,flowers='#cf3478'){
  const {b,grove:g}=zone
  const r=zone.rng
  b.at(x,y,z,yaw,()=>{
    for(let k=0;k<4;k++){
      const sx=(k-1.5)*.186
      const pt=(t:number):Point=>[sx+.181*sin(t*6+k)+t**1.571*(k-1.5)*.776,t*height,.116+.127*cos(t*5+k*1.616)]
      for(let j=0;j<9;j++){
        b.stick(pt(j/9),pt((j+1)/9),.042-j*.004,.041-j*.004,'#72513a','bark',7)
        const p=b.point(...pt((j+.47)/9))
        const span=r.range(.447,1.143)
        g.shrub(p.x,p.z,span,r.pick(['#3b642e','#516f31','#4c7e38']),j>0&&j%5!==0?flowers:undefined,p.y-.284)
      }
    }
  })
}
