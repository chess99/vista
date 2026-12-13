import { cos, mix, pi, shade, sin, type Paint, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import type { Builder } from '../../world/mesh'
import { letters } from '../../world/lettering'
import { paintedEaves, innerCourt, curbside } from './gates'
import { parkedCar } from '../../world/vehicles'
import { sign } from '../../world/shopfront'
import { ceramic } from '../../world/outdoors'

const amber='#ffa245',iron='#353337',clay='#dc936f',brick='#c78364'
const floor=.135
const face=43.8
const span=4.07
const count=11
const end=-5.54
const start=end-count*span

/** Brick screen facing the street. Split the parapet into solids so the crosses really let light through. */
function screen(g:Builder,w:number,h:number,y:number,z:number,n:number,depth:number,tint:Paint,small=false){
  const wide=small?.062:.164
  const spacing=w/n
  const recess=small?.083:.239
  const slit=small?.046:.084
  const y0=y+h*.5-recess,y1=y+h*.5+recess
  for(const [a,b] of [[y,y0],[y1,y+h]]){
    if(b>a+.003)g.box(0,(a+b)/2,z,w,b-a,depth,tint,'masonry')
  }
  for(let i=0;i<n;i++){
    const cx=(i+.5-n*.5)*spacing
    // Warm but unlit jambs are visible when looking obliquely through the brick bond.
    const front=z+depth*.5-.001,back=z-depth*.5
    const cut=[[-.36,-1],[.36,-1],[.36,-.37],[1,-.37],[1,.37],[.36,.37],[.36,1],[-.36,1],[-.36,.37],[-1,.37],[-1,-.37],[-.36,-.37]]
    const point=(j:number,v:number):Point=>[cx+cut[j%12][0]*wide*.985,y+h*.5+recess*.988*cut[j%12][1],v]
    for(let j=0;j<12;j++)g.quad(point(j,back),point(j,front),point(j+1,front),point(j+1,back),j%3?'#4b2e24':'#56322a')
    for(const s of [-1,1]){
      const ww=spacing*.5-wide
      g.box(cx+s*(wide+ww*.5),y+h*.5,z,ww,2*recess,depth,tint,'masonry')
      for(const j of [-1,1]){
        const hh=recess-slit
        g.box(cx+s*wide*.68,y+h*.5+j*(slit+hh*.5),z,wide*.64,hh,depth,tint,'masonry')
      }
    }
  }
}

function arcadeUnit(zone:Zone,index:number,detail:boolean){
  const {b,rng:r}=zone
  const w=span,half=w/2,voidR=1.638
  for(let f=0;f<3;f++){
    const y=f===0?0:f===1?3.83:7.18
    const h=f===0?3.83:f===1?3.35:3.51
    const spring=y+(f===0?1.93:1.67),rise=f===0?1.543:1.37
    const pier=half-voidR
    const rimColor=shade(clay,.89+r.unit()*.22)
    // The gallery is 2.20 m deep. Windows and secondary doors sit behind the plane of the arcades.
    b.box(0,y+.009,-1.512,w,.134,2.717,f?'#614839':'#92735d','flagstone')
    b.box(0,y+h-.076,-1.348,w,.096,2.239,'#573b2e','plaster')
    if(f)b.box(0,y+.535,-1.155,w,1.12,.112,'#3a261d','timber')
    b.box(0,y+h*.5,-2.457,span,h,.2,f?'#735644':'#b29c88','plaster')
    const entry=f===0&&index!==0
    const ww=entry?2.9:1.41,wy=entry?2.77:1.52
    const mx=entry?.01:index%2?.69:-.69
    const my=y+wy*.5+(entry?.078:.914)
    if(f||entry){
      b.box(mx,my,-2.334,ww+.133,wy+.145,.116,'#62534b','steel')
      b.box(mx,my,-2.262,ww,wy,.086,entry?'#53392e':'#232323',entry?'glass':'plain')
      b.box(mx,my,-2.212,.048,wy,.068,iron)
      b.box(mx,my+wy*.27,-2.186,ww,.049,.068,iron)
      if(f&&index%3===1)for(let k=-4;k<=4;k++)b.box(mx+k*.134,my,-2.17,.016,wy,.021,iron)
      if(f&&index%3===0){
        b.box(-mx*1.8,y+1.264,-2.278,.982,2.42,.15,'#624837','timber')
        b.box(-mx*1.8,y+1.227,-2.159,.849,2.21,.089,'#45352a','timber')
      }
    }
    if(!f)b.cyl(0,spring+rise-.47,-.943,.012,.509,iron,'plain',4)
    if(f){
      if(detail)screen(b,voidR*2,1.005,y+.033,-.193,5,.325,rimColor)
      else b.box(0,y+.53,-.193,voidR*2,1.064,.325,clay,'masonry')
      b.box(0,y+1.044,-.191,voidR*2+.078,.082,.51,clay,'masonry')
      for(let i=0;i<19;i++){
        b.box((i-9)*.172,y+.949,.067,.081,.132,.127,rimColor)
        b.box((i-9)*.172,y+.881,.045,.081,.013,.103,'#7e4639')
      }
    }
    for(const s of [-1,1]){
      b.box(s*(voidR+pier*.5),y+(spring-y)*.5,-.154,pier,spring-y,.626,clay,'masonry')
      b.box(s*(half-.138),y+(spring-y)*.5,-.032,.276,spring-y,.489,rimColor,'masonry')
      b.box(s*(half-.033),y+.733,.217,.067,1.247,.019,'#653c32')
      b.box(s*(half-.169),y+.741,.228,.205,1.304,.035,rimColor,'masonry')
      b.box(s*(half-.272),y+.741,.234,.019,1.314,.042,shade(clay,.66))
      if(!f)for(const n of [0,1,2])b.box(s*(half-.229),.053+.082*n,.014,.448-n*.011,.081,.652-n*.024,clay,'masonry')
      for(const [j,projection] of [[0,.18],[1,.113],[2,.05]]){
        b.box(s*(half-.237),spring-.053-j*.089,projection,.477,.081,.264,rimColor,'masonry')
      }
      for(let j=0;j<5;j++)b.box(s*(half-.048-j*.096),spring-.134,.201,.057,.108,.242,rimColor)
      if(f>0&&index>=0&&detail){
        b.box(s*(half-.149),y+h-.441,-.212,.298,.912,.418,clay,'masonry')
      }
    }
    // The continuous spandrel is cut by a shallow segmental arch.
    const slabs=detail?35:17
    const curve=(i:number,d:number,z:number):Point=>{
      const a=i*pi/slabs
      return [(voidR+d)*cos(a),spring+(rise+d)*sin(a),z]
    }
    for(let k=0;k<slabs;k++){
      const c0=curve(k,0,0),c1=curve(k+1,0,0),yt=y+h+.038
      const uv=[c1[0]/3.84,c1[1]/3.84,c0[0]/3.84,c0[1]/3.84,c0[0]/3.84,yt/3.84,c1[0]/3.84,yt/3.84]
      b.quad(c1,c0,[c0[0],yt,0],[c1[0],yt,0],clay,'masonry',uv)
      b.quad(curve(k,0,-.42),curve(k+1,0,-.42),[c1[0],yt,-.42],[c0[0],yt,-.42],brick,'masonry',uv)
      b.quad(c0,c1,curve(k+1,0,-.42),curve(k,0,-.42),'#6b3b2c','masonry')
      const unit=shade('#c18464',r.range(.782,1.247))
      const l=k+.044,u=k+.956
      b.quad(curve(l,-.026,.081),curve(l,.174,.081),curve(u,.174,.081),curve(u,-.026,.081),unit)
      b.quad(curve(l,-.026,.081),curve(u,-.026,.081),curve(u,-.026,0),curve(l,-.026,0),shade(unit,.63))
      b.quad(curve(l,.174,.081),curve(l,.174,0),curve(u,.174,0),curve(u,.174,.081),shade(unit,1.22))
      if(detail){
        b.quad(curve(l,-.081,-.126),curve(l,.049,-.126),curve(u,.049,-.126),curve(u,-.081,-.126),shade(unit,.57))
        b.quad(curve(l,-.081,-.126),curve(u,-.081,-.126),curve(u,-.081,-.338),curve(l,-.081,-.338),shade(unit,.26))
        b.quad(curve(l,-.115,-.364),curve(l,.043,-.364),curve(u,.043,-.364),curve(u,-.115,-.364),shade(unit,.41))
      }
    }
    for(const s of [-1,1]){
      b.box(s*(voidR+pier*.5),spring+(y+h-spring)/2,-.213,pier,y+h-spring,.426,clay,'masonry')
      if(detail){
        for(const yy of [y+h-.371,y+h-.627]){
          const bx=s*(voidR-.121)
          b.box(bx,yy,.012,.161,.073,.03,'#412c24')
          b.box(bx,yy,.021,.076,.187,.03,'#382721')
        }
      }
    }
    b.box(0,y+h-.03,-.161,w,.081,.432,brick,'masonry')
    if(f){
      const cream=index%2!==0
      const tint=cream?'#eee2b2':'#e38032'
      for(const [x,dy] of [[-.591,.627],[0,.379],[0,1.014],[.591,.627]]){
        const z=-.836
        const yy=y+h-dy-.529
        b.cyl(x,yy-.216,z,.149,.413,tint,'lantern',10)
        for(const s of [-1,1]){
          b.oval(x,yy+s*.195,z,.147,.082,.147,tint,'lantern',8,4)
          b.cyl(x,yy+s*.259-.014,z,.067,.031,'#875230','plain',7)
        }
        b.cyl(x,yy+.21,z,.006,y+h-yy-.193,iron,'plain',4)
        if(index<4)sign(zone,'青花街',x,yy,z+.152,.095,.278,{vertical:true,transparent:true,ink:cream?'#564034':'#a13f23',face:'brush'})
      }
    }else b.oval(0,spring+rise-.442,-.94,.054,.108,.054,'#ffedc9','ceilingLamp')
    if((index+f)%2===0)b.light(0,y+h-1.09,-.69,.684)
  }
  b.box(0,10.674,-1.433,w,.121,3.206,'#645141','timber')
  for(let i=0;i<21;i++){
    const u=(i-10)*span/21
    b.stick([u,10.741,.266],[u,10.801,-.178],.074,.081,i%3?'#857e70':'#79766e','plain',7)
    b.stick([u,10.742,.274],[u,10.742,.284],.046,.046,'#433f3d','plain',7)
  }
  b.at(half,0,0,0,()=>{
    for(const y of [3.91,7.26,10.597]){
      b.box(0,y,.038,.241,.145,.173,'#4c423c','steel')
      b.box(0,y+.103,.073,.268,.025,.193,amber,'edgeLight')
      b.light(0,y+.361,.389,.755)
    }
  })
}

function arcade(zone:Zone){
  const {b,nav}=zone
  const length=span*count
  b.at(end,floor,face,0,()=>{
    b.box(-length*.5,5.289,-5.616,length,10.59,6.322,'#efe6d8','plaster')
    for(let i=0;i<count;i++){
      b.at(-span*(i+.5),0,0,0,()=>arcadeUnit(zone,i,i<8||!zone.low))
      const x=end-i*span
      nav.wall(x,face-.11,.827,.739)
    }
    b.box(-length*.5,10.653,-4.396,length+.244,.13,8.817,'#48403b','timber')
    for(const s of [-1,1]){
      b.quad([-length-.276,10.729,-4.38+4.61*s],[.26,10.729,-4.38+4.61*s],[.26,11.263,-4.38],[-length-.276,11.263,-4.38],'#617078','tileRoof',[0,0,12,0,12,1.7,0,1.7])
    }
    b.stick([.26,11.289,-4.38],[-length-.26,11.289,-4.38],.113,.113,'#4b4b46','plain',8)
    b.tri([.175,10.4,.12],[.175,11.25,-4.386],[.175,10.4,-8.863],'#ebdcc6','plaster')
    // Side wall with the blue kiln landscape and lozenge band.
    b.at(.037,0,-4.626,pi/2,()=>{
      b.box(0,5.24,0,8.18,10.46,.094,'#e7ddc9','plaster')
      sign(zone,'青花街',-1.912,9.201,.071,2.84,1.055,{transparent:true,ink:'#263f62',sub:'QINGHUA STREET'})
      for(let i=0;i<8;i++){
        const x=(i-3.5)*.98
        for(let j=0;j<4;j++){
          const pts:Point[]=[[x-.397,1.02,.072],[x,1.438,.072],[x+.398,1.02,.072],[x,.594,.072]]
          b.beam(pts[j],pts[(j+1)%4],.019,.098,'#a26944')
        }
      }
      for(let layer=0;layer<3;layer++)for(let j=0;j<29;j++){
        const px=j*.269-3.9
        const top=(x:number)=>6.18-layer*1.145+.365*sin(x*2.14+layer)+.338*cos(x+layer)+.141*sin(11*x)
        const z=.092+.004*layer
        b.quad([px,1.916,z],[px+.272,1.916,z],[px+.272,top(px+.27),z],[px,top(px),z],['#cfdbda','#b9cccd','#9db8bf'][layer])
      }
      sign(zone,'融青花',-1.46,7.186,.135,2.524,.873,{transparent:true,ink:'#3e5774',face:'song'})
      sign(zone,'团结共绘',-2.517,6.444,.14,2.691,.725,{transparent:true,ink:'#526a7c',face:'song'})
    })
    const left=-span*1.989
    sign(zone,'昭通小肉串',left+.55,4.287,.262,4.984,1.031,{ground:'#a22822',ink:'#ffdb62'})
    sign(zone,'九零后',left-2.863,4.287,.263,2.036,1.031,{ground:'#a22822',ink:'#fffaf2',face:'brush'})
    sign(zone,'玉溪店',left+3.383,4.287,.265,.594,1.031,{vertical:true,ground:'#a22822',ink:'#fff7e7'})
    const signs=['特色烧烤','豆花米线','牛肉馆','玉溪风味','陶艺体验']
    for(const [i,title] of signs.entries()){
      const x=-span*(3.67+i*1.479)
      sign(zone,title,x,4.27,.269,3.983,.816,{ground:['#67362c','#225571','#932727','#97693c','#412e28'][i]})
    }
    for(let i=0;i<3;i++){
      const x=-3.41-i*2.488
      const z=-.689
      letters(zone,'街花青'[i],[end+x,12.338+floor,face+z],1.52,2.286,0,'#fffdf8',.092,'roof')
      for(const side of [-1,1]){
        b.beam([x+side*.484,10.8,z-.13],[x+side*.484,13.224,z-.11],.021,.025,iron,'steel')
        b.beam([x+side*.484,10.93,z-1.12],[x+side*.484,13.145,z-.13],.031,.036,iron,'steel')
      }
      for(const y of [11.488,12.989])b.box(x,y,z-.132,1.78,.041,.069,iron)
    }
  })
  nav.wall(end-length*.5,face-5.69,length,6.873)
  nav.wall(end-.012,face-4.36,.18,8.63)
  // The arcade turns the corner at the far end of the parking apron.
  b.at(start,floor,face,pi/2,()=>{
    for(let i=0;i<3;i++)b.at(-(i+.5)*span,0,0,0,()=>arcadeUnit(zone,10+i,false))
    b.box(-6.103,5.246,-5.612,12.231,10.52,6.62,clay,'masonry')
    b.box(-6.103,10.63,-4.46,12.78,.246,9.36,'#4d565e','tileRoof')
  })
  nav.wall(start-4.114,face+5.68,9.263,12.74)
}
function streetMarker(zone:Zone,x:number,z:number){
  const g=zone.b
  g.at(x,.25,z,-.103,()=>{
    for(let i=0;i<4;i++)g.box(0,.081+i*.153,0,1.617-i*.143,.152,1.617-i*.143,i%2?'#cf8658':'#bc6842','masonry')
    const pigment=['#b45732','#ca7245','#b4643d','#ce825c','#be6034','#d18e67','#a84e2b']
    for(let i=0;i<57;i++){
      g.at(0,.633+i*.071,0,pi*.5*i/20,()=>{
        g.box(0,0,0,.927,.07,.927,'#5b4e45')
        for(const s of [-1,1]){
          for(let j=0;j<4;j++)g.box(-.382+j*.255,.002,s*.466,.249,.067,.096,pigment[(j+3*i+(s+1)*2)%7])
          for(let j=0;j<4;j++)g.box(s*.466,.002,-.305+j*.204,.098,.067,.199,pigment[(3*j+2*i+s+2)%7])
        }
      })
    }
    for(const [i,c] of Array.from('青花街').entries()){
      const y=4.042-i*1.211
      for(const s of [-1,1])g.box(s*.236,y,.624,.067,.093,.512,'#514336','steel')
      const p=g.point(0,y,.865)
      letters(zone,c,[p.x,p.y,p.z],.817,1.182,-.103,'#eff8ff',.103,true)
    }
    g.light(0,2.44,.92,1.92)
  })
  zone.nav.disk(x,z,1.067)
}
function steelArch(zone:Zone){
  const {b,nav}=zone,z=44.19
  for(const s of [-1,1]){
    const x=s*5.184
    for(const q of [-1,1])b.cyl(x+.084*q,.12,z,.062,4.731,'#565954','steel',8)
    b.cyl(x,.11,z,.241,.434,'#54463a','steel',10)
    nav.disk(x,z,.42)
    for(let j=0;j<12;j++)b.beam([x-.103,.4+j*.325,z],[x+.109,.694+j*.325,z],.033,.033,'#62605d','steel')
  }
  for(const s of [-1,1])for(const k of [-1,1])b.box(0,4.452+k*.268,z+.192*s,10.638,.058,.067,'#46423e','steel')
  for(let j=0;j<25;j++){
    const x=-5.245+j*.418
    b.beam([x,4.182,z+.172],[x+.411,4.718,z+.172],.039,.023,'#50483e','steel')
    b.beam([x,4.182,z-.194],[x+.411,4.718,z-.194],.027,.027,'#483f38','steel')
    b.beam([x,4.691,z-.192],[x,4.691,z+.192],.028,.028,'#4c4640','steel')
  }
  b.box(0,4.451,z+.213,10.604,.347,.032,'#713a31','steel')
  b.box(0,4.182,z+.242,10.683,.053,.08,'#dba25d','edgeLight')
  letters(zone,'青花街',[.17,5.227,z+.012],3.26,1.239,0,'#fffefa',.105,true)
  letters(zone,'玉溪市红塔区',[-3.352,4.949,z+.027],3.247,.559,0,'#fffbec',.076,true)
  letters(zone,'创业街区',[3.364,4.997,z+.027],2.56,.581,0,'#fffbec',.073,true)
  b.box(0,4.819,z-.099,10.27,.033,.033,'#373533')
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*5.184+k*.153
    b.box(x,2.362,z+.146,.057,4.281,.047,'#79493a','steel')
  }
  for(let i=0;i<14;i++)b.cyl(.715*(i-6.5),4.56,z-.111,.013,.668,'#454342','plain',5)
  for(let i=0;i<9;i++){
    const pts:Point[]=[]
    for(let j=0;j<=17;j++){
      const t=j/17
      pts.push([mix(-5.46,24.92,t),10.817-4.719*t-(2.407+i*.183)*sin(pi*t),43.418-.045*i-.921*t])
    }
    b.line(pts,.0078,'#423834','plain',4)
  }
  innerCourt(zone)
  // The single low shop with a blue painted fascia is a separate structure beside the entrance.
  b.at(14.71,floor,41.18,0,()=>{
    b.box(0,2.067,-2.287,17.08,4.146,6.49,clay,'masonry')
    b.box(0,1.631,1.041,16.63,2.964,.19,'#718387','glass')
    for(let j=-9;j<=9;j++)b.box(j*.877,1.622,1.177,.053,2.96,.074,'#32413d','steel')
    for(let j=-3;j<=3;j++){
      const x=j*2.661
      b.cyl(x,0,1.894,.143,4.372,'#ad392c','plain',14)
      b.cyl(x,.035,1.894,.211,.412,'#98816b','rock')
      for(let k=0;k<4;k++)b.box(x,3.741+k*.164,1.91,.96+k*.275,.143,.58+k*.176,k%2?'#2d7373':'#335476')
    }
    paintedEaves(zone)
  })
  nav.wall(14.71,39.295,17.286,7.448)
  for(let i=0;i<22;i++){
    const x=i*.648+6.5,z=44.66+.14*sin(i*.39)
    ceramic(b,x,.125,z,.293,.537,i%3?'#d89839':'#ad6d2c')
    zone.grove.shrub(x,z,.59,'#6e7938',i%3?'#ffb125':'#c75751',.493)
  }
  nav.wall(13.4,44.62,14.17,.616)
}

function scooter(zone:Zone,x:number,z:number,angle:number,tint:string){
  const g=zone.b
  g.at(x,.145,z,angle,()=>{
    for(const u of [-.58,.57]){
      g.stick([u,.207,-.091],[u,.207,.091],.217,.217,'#262725','plain',14)
      g.stick([u,.207,-.098],[u,.207,.098],.138,.138,'#b3afa4','steel',13)
      g.stick([u,.207,-.111],[u,.207,.111],.058,.058,'#4b4d4e','steel',8)
    }
    g.box(0,.313,0,1.021,.119,.424,'#363538','steel')
    g.oval(-.408,.508,0,.462,.238,.211,tint,'glaze',13,7)
    g.oval(-.412,.742,0,.429,.081,.213,'#2a2725','plain',14,7)
    g.stick([.571,.23,0],[.432,1.024,0],.059,.047,'#8d8680','steel')
    g.oval(.459,.658,0,.147,.32,.243,tint,'glaze',12,7,0,.17)
    g.stick([.432,1.009,-.326],[.432,1.009,.327],.033,.033,'#202324')
    g.oval(.511,.937,0,.117,.099,.148,'#d2d8cc','glass')
    for(const s of [-1,1]){
      g.stick([.439,1,s*.219],[.52,1.216,s*.288],.014,.009,'#434647')
      g.oval(.52,1.213,s*.291,.034,.067,.082,'#28282a')
    }
  })
  zone.nav.wall(x,z,1.61,.49,angle)
  zone.grove.shadow(x,.151,z,2.121,1.42)
}

export function entrance(zone:Zone){
  const {b,nav}=zone
  arcade(zone);steelArch(zone);curbside(zone)
  b.box(0,.061,65.2,129,.139,9.161,'#696a68','gravel')
  for(const [x,w] of [[-23.218,52.56],[29.053,40.878]]){
    b.box(x,.184,58.976,w,.177,1.981,'#795538','earth')
    nav.wall(x,58.98,w,2.052)
    for(const s of [-1,1])b.box(x,.221,58.98+s*.966,w,.17,.131,'#b0a89d','flagstone')
  }
  for(let j=0;j<139;j++){
    const x=-49+j*.71
    if(x>2.87&&x<8.42)continue
    zone.grove.shrub(x,58.71+.237*cos(j),.79,j%5?'#879348':'#a46739',undefined,.219)
    zone.grove.shrub(x+.18,59.424,.674,j%4?'#798037':'#a59437',undefined,.218)
  }
  b.box(5.62,.11,58.997,5.79,.096,2.27,'#ad825a','terracotta')
  b.box(0,.137,54.445,91,.026,.57,'#dcc287','plain')
  for(let j=0;j<5;j++)b.box(0,.154,54.214+j*.108,91,.017,.045,'#c89e57')
  for(let j=0;j<13;j++){
    const x=-45.63+2.671*j
    b.box(x,.139,51.44,.073,.009,5.06,'#e4bd62')
    b.box(x+1.334,.14,53.91,2.737,.009,.074,'#e4bd62')
    b.box(x+1.337,.139,52.77,.114,.012,1.462,'#dcb864')
    b.tri([x+1.337,.15,51.536],[x+1.644,.15,52.222],[x+1.031,.15,52.222],'#dcb864')
    if([2,3,6,8,9].includes(j))parkedCar(zone,x+1.337,51.319,pi+sin(j*3)*.072,{kind:j===3||j===8?'suv':'sedan',color:['#eae2d4','#5a6264','#252e38','#797b74'][j%4]})
  }
  for(let j=0;j<3;j++)scooter(zone,-7.291-1.064*j,46.289+.327*sin(j),.677+j*.291,['#99958c','#417663','#383d46','#dedbcf'][j])
  for(let i=0;i<14;i++){
    const x=7.976+i*.654,z=53.236+.084*cos(i*1.219)
    const h=.637+.183*sin(1.311*i)
    const tint=['#bf792f','#d3913c','#c88636','#d69846'][i%4]
    b.turn(x,.137,z,[[.12,0],[.186,h*.239],[.279,h*.742],[.26,h*.94],[.264,h],[.224,h],[.206,h*.91]],tint,'glaze',14)
    zone.grove.shrub(x,z,.367+.068*sin(i),i%4?'#92763a':'#706238',i%3?'#e6a044':'#e0836e',h+.093)
    nav.disk(x,z,.366)
  }
  for(let i=0;i<169;i++){
    const x=-24+i*.318
    if(x>3.029&&x<8.589)continue
    b.quad([x,.145,60.269],[x+.311,.145,60.269],[x+.311,.284,59.862],[x,.284,59.862],i%2?'#c88b6b':'#b98067','masonry')
  }
  for(let j=0;j<3;j++)scooter(zone,5.45+j*1.02,47.24,-1.003+j*.27,['#913936','#eee8d9','#55728b'][j])
  streetMarker(zone,11.657,58.78)
  for(const x of [-30,-19,-6.81,19.45,28.81])zone.grove.tree(x,58.944,8.21,'broad',{base:.149})
  b.box(0,.143,45.504,96,.035,.28,'#4e4b40','steel')
  for(let j=0;j<251;j++)b.box(-26.63+j*.176,.171,45.504,.041,.055,.245,'#736d5e','steel')
  for(const j of [-32,-24,-19,-5.87,26,39]){
    const z=46.343
    ceramic(b,j,.146,z,.436,.842,'#a35532')
    zone.grove.shrub(j,z,.873,'#75953d','#e77033',.834)
    nav.disk(j,z,.571)
  }
}
