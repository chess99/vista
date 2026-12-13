import { letters } from '../../world/lettering'
import { cos, pi, shade, sin, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { bracket, cypress, deck, frieze, ochre, plaque, signs, xieshan } from './technique'
import { saggar, tones, tray, ware, wheel, workbench } from './ware'

const lane=.493,gateZ=24.718,red='#c44f42',tile='#dd6932',edge='#bf5024'
const dark='#473a35',brick='#b6784d'

function finial(zone:Zone,x:number,h:number,s:number){
  const {b}=zone
  let previous:Point=[x,h,0]
  for(let i=1;i<=24;i++){
    const t=i/24
    const p:Point=[x+s*t*2.443,h+.22+.136*sin(t*4*pi)+.17*t,.084*cos(t*2*pi)]
    b.stick(previous,p,.074,.081,'#bc542b','glaze',7)
    if(i%2===0)b.stick(p,[p[0]-.072*s,p[1]+.143,p[2]-.026],.05,.006,'#cd6e38','glaze',6)
    previous=p
  }
  b.oval(previous[0],previous[1]+.037,0,.176,.128,.157,'#cb6632','glaze',9,6)
}

function pendant(zone:Zone,x:number,y:number,z:number,r:number){
  const {b}=zone
  b.stick([x,y,z],[x,y-r*.737,z],r*.023,r*.02,dark)
  b.oval(x,y-r*1.304,z,r,r*.647,r,'#d93a21','lantern',17,8)
  for(const s of signs)b.cyl(x,y-r*(1.374+s*.601),z,r*.277,r*.113,ochre,'plain',11)
  b.cyl(x,y-r*2.414,z,r*.074,r*.448,ochre,'plain',8)
  b.light(x,y-r*1.526,z,Math.min(1.257,r*2.4))
}

/** 碗窑村入口。红方柱承中央大檐和两座低侧檐，村名另立在陶罐矮墙后。 */
export function villageGate(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  b.at(0,lane,gateZ,0,()=>{
    for(const s of signs){
      const x=4.393*s
      b.box(x,.298,0,1.927,.596,2.296,'#d3af7b','flagstone')
      b.box(x,.618,0,2.051,.152,2.427,'#e1c596','xiuStone')
      b.box(x,3.034,0,1.202,4.704,1.169,red,'plaster')
      b.box(x,4.851,0,1.253,.564,1.218,'#c17252','timber')
      b.box(x,5.214,0,1.33,.103,1.317,ochre,'timber')
      nav.wall(x,gateZ,2.01,2.346)
      for(const end of signs){
        b.box(x,1.048,s===1?end*.823:end*.814,.521,.722,.535,'#e3c8a3','xiuStone')
        b.stick([x,.712,end*1.018],[x,2.348,end*.594],.284,.116,'#d6b688','xiuStone',10)
        b.stick([x,1.221,end*.913],[x,1.221,end*1.137],.306,.308,'#e7c99f','xiuStone',16)
        b.box(x,3.239,end*.604,.307,2.371,.088,'#bf8448','timber')
        b.beam([x,3.902,end*.334],[x-s*.812,4.471,end*.334],.352,.211,'#305456','timber')
        b.beam([x,4.097,end*.372],[x-s*1.306,4.501,end*.372],.207,.167,'#548878','timber')
        if(end>0)b.beam([x,5.549,0],[x+s*1.916,5.747,0],.06,.07,'#512e27','steel')
      }
      pendant(zone,x+s*1.776,5.702,.05,.608)
      b.box(s*2.621,5.836,0,.482,2.138,1.041,'#944734','timber')
      frieze(zone,x,4.902,0,1.358,.639,1.273)
      for(const f of signs)b.at(x,5.313,f*.473,f>0?0:pi,()=>{
        for(let j=-2;j<=2;j++)bracket(b,j*.547,.021,0,4,.891,false)
      })
      b.at(x,0,0,0,()=>xieshan(b,3.743,4.411,6.452,.835,{tile,edge,flare:.852,soffit:'#88391e'}))
    }
    b.box(0,5.724,0,4.997,1.664,.837,'#23485e','timber')
    frieze(zone,0,4.844,0,8.793,.573,1.188)
    frieze(zone,0,6.366,0,5.126,.394,1.072)
    for(const s of signs){
      b.at(0,0,0,s>0?0:pi,()=>{
        plaque(zone,s>0?'陶冶千秋':'流光溢彩',0,5.71,.48,4.751,1.142,'#245565','#ffda86','#c59c57')
        b.box(0,4.858,.611,2.778,.419,.027,'#dd9946','plaster')
        for(const end of signs){
          b.box(end*1.561,4.86,.619,.246,.463,.071,'#477d71','timber')
          for(let k=0;k<6;k++){
            const x=end*(.225+.18*k)
            b.beam([x,4.779+.061*sin(k*1.38),.643],[x+end*.184,4.779+.061*sin((k+1)*1.38),.643],.019,.041,'#537368','timber')
            b.oval(x,4.82+.057*sin(k*1.38),.653,.071,.071,.021,'#b64926','glaze',7,4)
          }
        }
        b.oval(0,4.914,.649,.384,.159,.058,'#eee1c5','glaze',16,7)
        b.oval(0,4.894,.677,.269,.114,.047,'#3c7e83','glaze',16,7)
      })
      b.at(0,6.596,s*.471,s>0?0:pi,()=>{
        for(let j=-4;j<=4;j++)bracket(b,j*.635,0,0,5,.922)
        for(let k=0;k<5;k++)b.box(0,.161+k*.287,.188+k*.289,5.648+k*.204,.083,.157,k%2?'#336764':'#434464','timber')
      })
    }
    xieshan(b,9.568,4.973,8.132,1.294,{tile,edge,flare:1.079,soffit:'#803627'})
    for(const s of signs)finial(zone,s*.202,9.799,s)
    b.cyl(0,9.562,0,.124,.602,'#b4562a','glaze',10,.091)
    b.oval(0,10.189,0,.166,.252,.166,tile,'glaze',9,6)
    b.light(0,5.672,.942,1.549)
  })
  for(const s of signs){
    const x=s*7.581
    b.box(x,.881,gateZ,4.94,.813,.422,'#a97453','masonry')
    nav.wall(x,gateZ,4.94,.563)
    for(let j=0;j<7;j++)for(let k=0;k<12;k++){
      saggar(b,x+(k-5.5)*.416+(j%2)*.202,1.219+j*.13,gateZ,.205,j%2?'#94502e':'#ac6540')
    }
    v.tree(s*10.229,gateZ-2.691,5.118,'broad',{base:lane,hue:'#4b743c',far:true})
  }
  const marker=7.595
  for(let i=0;i<9;i++)b.box(marker,2.229+i*.168,gateZ+.489,4.766,.121,.174,'#ba845a','timber')
  for(const s of signs)b.box(marker+s*1.617,2.403,gateZ+.353,.136,2.53,.124,cypress,'timber')
  letters(zone,'碗窑村',[marker,2.947,gateZ+.668],3.84,1.08,0,'#c32c29',.112)
  for(let i=0;i<27;i++){
    const x=r.range(5.263,10.242),z=gateZ+r.range(.456,1.261)
    zone.rock(x,z,r.range(.309,.861),r.range(.337,.736),.637,lane+r.range(.173,.731),'#9c7551')
    if(i%2===0)v.shrub(x,z+.346,.911,'#536632',undefined,lane+.246)
  }
  b.light(marker,2.454,gateZ+.717,1.214)
  for(const s of signs){
    for(let i=0;i<4;i++)v.tree(s*(7.648+i*.628),16.732+i*.583,3.642+i*.286,'palm',{base:lane,far:true})
  }
}

/** 陶博物馆弧形外墙。圆弧转角之后有真实侧墙，低层让出一个内凹门厅。 */
export function museum(zone:Zone){
  const {b,nav,grove:v}=zone
  const x=11.76,z=-3.189
  b.at(x,lane,z,-pi*.5,()=>{
    const point=(u:number,y:number,d=0):Point=>{
      const a=(Math.abs(u)-.81)/.19*pi*.5,sgn=Math.sign(u)
      const edge=Math.abs(u)>.81
      return [edge?sgn*(8.1+sin(a)*1.923):u*10,y+.721*(y/11.977)*cos((u+.88)*pi*.586),edge?1.923*(cos(a)-1)+.25*cos(u*3.421)+d:.25*cos(u*3.421)+d]
    }
    const n=50
    for(let i=0;i<n;i++){
      const u=i*2/n-1,q=(i+1)*2/n-1
      for(const [index,[bottom,top]] of [[0,3.983],[4.099,8.081],[8.198,11.936]].entries()){
        if(index===0&&i>=12&&i<31)continue
        const fill=shade('#f1ba6e',1+.022*cos(i*1.429+index*.943))
        b.quad(point(u,bottom),point(q,bottom),point(q,top),point(u,top),fill,'plaster',[i*.133,bottom*.273,(i+1)*.133,bottom*.273,(i+1)*.133,top*.273,i*.133,top*.273])
        if(i%2===0)b.beam(point(u,bottom,.006),point(u,top,.006),.016,.017,'#a8753c')
        b.beam(point(u,top+.042,-.021),point(q,top+.042,-.021),.082,.122,'#533e30','steel')
      }
    }
    b.box(0,5.938,-6.572,17.763,11.813,9.294,'#d7a462','plaster')
    for(const s of signs){
      b.box(9.955*s,5.863,-6.662,.171,11.726,9.292,'#db9f5d','plaster')
      for(let i=0;i<2;i++)b.box(s*9.951,3.97+i*4.17,-6.662,.206,.097,9.319,'#594131','steel')
      b.box(-1.403+s*3.796,2.015,-1.014,.169,4.051,2.392,'#d89f5d','plaster')
    }
    b.box(-1.402,3.987,-.826,7.761,.172,2.242,'#e6b172','plaster')
    b.box(-1.401,1.449,-1.836,3.074,2.898,.21,'#532c22','timber')
    b.box(-1.401,.097,-.786,7.681,.194,2.618,'#ba6e3f','terracotta')
    for(let j=-5;j<=5;j++)b.box(j*.269-1.401,1.438,-1.72,.022,2.636,.023,'#371e1c')
    for(const s of signs){
      b.box(-1.401+s*.102,1.457,-1.677,.024,.616,.052,ochre,'steel')
      b.box(-1.4+1.569*s,3.862,-.73,1.439,.031,.171,'#eacda4','ceilingLamp')
    }
    b.light(-1.402,3.296,-.61,1.343)
    b.light(2.208,9.569,1.126,1.644)
  })
  // 顺着墙面逐字定位，让较大的转角在斜视时仍贴合立面。
  for(const [i,ch] of [...'华宁陶博物馆'].entries()){
    const u=(i*1.048-.75)/10
    letters(zone,ch,[x-.25*cos(u*3.421)-.108,lane+10.071+.541*cos((u+.88)*pi*.586),z+u*10],.928,1.039,-pi*.5,'#f8f0da',.117)
  }
  nav.wall(x+5.43,z,10.696,19.974)
  for(const s of signs){
    for(let i=0;i<8;i++){
      const p=z+(s===1?3.068:-5.73)+i*.613*s
      v.shrub(x-.327,p,.768,'#497032',undefined,lane)
    }
    v.tree(x-.843,z+s*7.283,5.167,'broad',{base:lane})
  }
  for(const s of signs)nav.wall(x-.337,z+6.772*s,1.02,5.29)
}

function parasol(zone:Zone,x:number,z:number,r:number){
  const {b,nav}=zone
  const y=lane+2.663
  b.cyl(x,lane,z,.041,2.714,'#705030','timber',9)
  nav.disk(x,z,.231)
  for(let i=0;i<8;i++){
    const edge=(i:number,k:number):Point=>[x+r*cos(i*pi*.25),y-.568-k,z+r*sin(i*pi*.25)]
    b.tri([x,y,z],edge(i,0),edge(i+1,0),i%2?'#ca6529':'#df762d','plaster')
    b.quad(edge(i,0),edge(i+1,0),edge(i+1,.106),edge(i,.106),'#c55b25','timber')
    b.beam([x,y-.052,z],edge(i,.021),.027,.028,'#90592e','timber')
  }
}

export function ateliers(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  // 连续的工业锯齿山墙与深色竖向钢格架，底层为开放式陶作间。
  const x=-10.768,w=10.668,d=8.886,z0=13.217
  for(let k=0;k<3;k++){
    const z=z0-k*d
    b.at(x,lane,z,0,()=>{
      const h=7.629-.382*k
      b.box(-3.761,h*.5,0,3.116,h,d-.082,brick,'masonry')
      b.box(0,h*.5,d*.5-.115,w,h,.211,'#c48148','plaster')
      b.box(0,h*.5,-d*.5+.115,w,h,.21,brick,'masonry')
      b.box(0,3.994,0,w,.247,d,'#72594a','timber')
      b.box(.772,(4.1+h)*.5,0,w-1.694,h-4.113,d-.289,'#b67846','plaster')
      for(const s of signs){
        b.quad([s*5.73,h,d*.547],[s*5.73,h,-d*.547],[0,h+2.487,-d*.547],[0,h+2.487,d*.547],'#87877d','metalRoof',[0,0,3.174,0,3.174,2.092,0,2.092])
        b.tri([-w*.5,h,d*.5*s],[w*.5,h,d*.5*s],[0,h+2.442,d*.5*s],'#af7445','masonry')
        b.beam([s*5.73,h,d*.547],[0,h+2.487,d*.547],.369,.253,'#c9c9bc','steel')
        b.box(s*5.535,h,0,.279,.197,d*1.089,'#b6b4ad','steel')
      }
      b.box(5.378,5.721,0,.18,1.642,d-.593,'#35454a','glass')
      for(let j=0;j<11;j++){
        const zz=(j-5)*d*.096
        const blocked=k===1&&zz>-1.728&&zz<2.066
        b.box(5.612,blocked?(h+3.744)*.5:h*.5,zz,.267,blocked?h-3.744:h,.086,dark,'steel')
        b.box(5.578,5.71,zz,.053,1.661,.084,'#282e30','steel')
        if(k===0){
          const xx=(j-5)*w*.094
          const top=h+2.348*(1-Math.abs(xx)/(w*.5))
          b.box(xx,top*.5,d*.5+.247,.116,top,.397,dark,'steel')
        }
      }
      if(k===0){
        b.box(0,5.28,d*.5+.035,w-.601,1.226,.169,'#395364','glass')
        b.box(0,1.657,d*.5+.041,w-.622,2.991,.196,'#59433a','glass')
      }
      b.box(5.634,3.734,0,.259,.227,d+.372,dark,'steel')
      b.box(5.678,4.382,0,.228,.141,d+.341,dark,'steel')
      if(k!==1){
        b.box(4.796,1.815,0,.292,3.636,d-.361,'#364049','glass')
        b.box(4.93,.482,0,.261,.964,d-.274,brick,'masonry')
      }
      for(const s of signs){
        b.box(4.424,3.631,s*1.79,2.441,.054,.157,'#ffdb97','ceilingLamp')
        b.light(4.319,3.081,s*1.79,1.061)
      }
    })
    nav.wall(x,z,w,d)
    if(k!==1)parasol(zone,-4.837,z+.552,1.471)
  }
  wheel(zone,-3.676,4.652,lane)
  workbench(zone,-3.753,lane,7.962,'glaze')
  workbench(zone,-3.817,lane,.815,'raw')
  nav.wall(-4.928,4.526,.674,9.362)
  for(let k=0;k<3;k++){
    const y=lane+.287+k*.832
    b.box(-4.986,y,7.858,.654,.077,3.161,'#945c36','timber')
    for(let j=0;j<6;j++){
      const z=6.511+j*.538
      ware(b,-4.937,y+.038,z,.17,r.range(.254,.614),r.pick(tones),r.pick(['jar','bottle','pear','flask']),false,17)
    }
  }
  for(const z of [6.311,9.417])b.box(-5.004,lane+1.042,z,.539,2.085,.091,'#664530','timber')
  b.box(-4.067,lane+.318,3.246,1.221,.637,.684,brick,'masonry')
  tray(b,-4.038,lane+.649,3.237)
  // 作坊深处的阴干架与靠墙码放的素胎、窑具。
  for(const s of signs){
    b.box(-8.672,lane+1.263,4.632+2.632*s,.216,2.553,.142,'#633822','timber')
    b.box(-9.667,lane+1.309,4.632+2.632*s,1.931,.131,.178,'#7b533d','timber')
  }
  for(let j=0;j<4;j++){
    const h=lane+.247+j*.675
    b.box(-8.672,h,4.632,.692,.083,5.387,'#9a714f','timber')
    for(let k=0;k<8;k++)ware(b,-8.616,h+.046,k*.612+2.449,.163,r.range(.229,.413),r.pick(['#c38a5f','#bf8156','#e4bd91']),r.pick(['pear','jar','flask']),true,11)
  }
  for(let i=0;i<5;i++)for(let k=0;k<5-i;k++)saggar(b,-6.748,lane+.186*k,1.175+i*.667,.311,i%2?'#794934':'#a46041')
  b.box(-9.366,lane+1.71,3.883,.127,3.703,8.032,'#a85d38','masonry')
  b.box(-9.222,lane+2.68,4.433,.172,1.209,4.24,'#54767a','glass')
  for(let i=0;i<8;i++)b.box(-9.116,lane+2.68,2.391+i*.581,.058,1.22,.067,'#64452d','timber')
  nav.wall(-4.067,3.246,1.254,.72)
  b.light(-3.174,1.902,6.28,1.273)
  v.shrub(-4.879,10.327,1.387,'#55793a','#da5183',lane)
  deck(zone,-5.014,3.783,3.046,10.971,lane-.018,.303,'#b7906d','terracotta')
}
