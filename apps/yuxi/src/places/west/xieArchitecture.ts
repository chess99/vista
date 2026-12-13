import { cos, pi, sin, tau, type Point } from '../../world/math'
import type { Builder } from '../../world/mesh'
import type { Zone } from '../../world/zone'
import { balustrade, bracket, cypress, deck, frieze, ochre, pillar, plaque, scrollRail, signs, stairs, stone, xieshan } from '../heritage/technique'

export const floor=.481,entrance=27.713,towerZ=-39.477,wallX=57.284,wallZ=-9.113
const blue='#245477',red='#a32927',wood='#70332b',tile='#545758'

/** 夜景沿瓦口、翼角和垂脊勾线。嶍峨城内的店屋用较冷的白色。 */
export function eaves(b:Builder,w:number,d:number,y:number,lift:number,hotel=false){
  const color=hotel?'#ffe7bc':'#ffad46'
  for(const s of signs){
    const a=(u:number):Point=>[u*w*.5,y+.013+lift*u**4,s*(d*.5+.068)]
    const c=(u:number):Point=>[s*(w*.5+.067),y+.013+lift*(.25+.75*u**4),u*d*.5]
    for(let i=0;i<16;i++){
      const u=i/8-1,v=u+.125
      b.beam(a(u),a(v),.049,.066,color,'edgeLight')
      b.beam(c(u),c(v),.046,.063,color,'edgeLight')
    }
  }
}

function stacked(zone:Zone,x:number,y:number,z:number,w:number,count:number,rows:number,step:number,fine=true){
  const {b}=zone
  b.at(x,y,z,0,()=>{
    for(let j=0;j<count;j++){
      const xx=w*(j/(count-1)-.5)
      bracket(b,xx,0,0,rows,step,false,fine)
    }
    for(let i=0;i<rows;i++){
      b.box(0,(.147+.32*i)*step,(.075+i*.309)*step,w+.521+.145*i,.081,.098,i%2?blue:'#346359','timber')
    }
  })
}

function fascia(zone:Zone,x:number,y:number,w:number,middle:boolean){
  const {b}=zone
  frieze(zone,x,y+.218,0,w,.444,.551)
  frieze(zone,x,y+1.626,0,w,.417,.598)
  b.box(x,y+.861,0,w,1.099,.475,blue,'timber')
  for(const s of signs){
    b.at(x,y,0,s===1?0:pi,()=>{
      if(middle)plaque(zone,'來薰门',0,.928,.307,3.424,1.213,'#a82327','#ffda7a')
      else{
        frieze(zone,0,.948,.224,w-.066,.734,.12,'#add7db')
        b.box(0,.973,.329,w*.632,.512,.066,'#386778','timber')
      }
      for(const k of signs){
        const body=middle?2.211:1.109
        b.box(body*k,.929,.26,middle?.854:.61,middle?1.064:.651,.111,middle?'#602e23':'#3d816d','timber')
        for(let j=0;j<10;j++){
          const a=tau*j/10
          const x=body*k+cos(a)*(middle?.252:.146),h=.93+sin(a)*(middle?.361:.191)
          b.oval(x,h,.346,.079,.107,.053,j%2?ochre:'#e4ab46','glaze',6,4,0,-a)
        }
        b.beam([k*(w*.5-.061),-.174,.123],[k*(w*.5-.632),.033,.134],.208,.182,blue,'timber')
      }
      b.box(0,-.044,.21,w*.45,.229,.118,'#d1c4a5','xiuStone')
    })
  }
}

/** 五座高低错落的瓦顶。中间的两根红垂柱悬空，下方为完整的通行洞口。 */
export function laiXun(zone:Zone){
  const {b,nav}=zone
  b.at(0,floor,entrance,0,()=>{
    for(const s of signs){
      for(const outer of [false,true]){
        const x=s*(outer?11.416:6.887),h=outer?5.359:8.259
        b.box(x,.621,0,1.927,1.242,2.783,stone,'xiuStone')
        b.box(x,.141,0,2.044,.281,2.899,'#cdbfab','flagstone')
        b.box(x,1.179,0,2.021,.172,2.871,stone,'xiuStone')
        b.box(x,(h+1.23)*.5,0,.814,h-1.146,1.081,red,'timber')
        for(const k of signs){
          b.box(x,1.643,.897*k,.604,.782,.623,'#e5decf','xiuStone')
          b.beam([x,1.637,1.124*k],[x,3.591,.561*k],.523,.378,stone,'xiuStone')
          for(let j=0;j<3;j++)b.oval(x,1.731+j*.602,(1.113-j*.176)*k,.317,.398,.222,stone,'xiuStone',9,6)
          b.quad([x-.824,.389,k*1.399],[x+.824,.389,k*1.399],[x+.824,1.04,k*1.399],[x-.824,1.04,k*1.399],'#fffdf8','xiuRelief',[0,0,1,0,1,1,0,1])
        }
        nav.wall(x,entrance,2.081,2.922)
      }
      // 夹层末端的悬柱与鎏金垂莲。
      const x=s*2.837
      b.box(x,7.827,0,.428,5.908,.626,'#8c2b2b','timber')
      for(const [h,w,d] of [[4.739,.416,.084],[4.878,.569,.146],[5.026,.499,.139]]){
        b.box(x,h,0,w,d,w+.152,ochre,'glaze')
      }
      b.oval(x,4.649,0,.219,.152,.286,'#cc9859','glaze',10,5)
      // 外间不是另一个门洞，尽端接灰色砖垛。
      b.box(12.264*s,2.432,0,1.159,4.869,3.186,'#a29e91','masonry')
      b.box(12.264*s,4.844,0,1.419,.212,3.422,tile,'tileRoof')
      nav.wall(12.264*s,entrance,1.231,3.231)
    }
    for(const i of [-2,-1,0,1,2]){
      const j=Math.abs(i),s=Math.sign(i),x=j===2?s*9.35:j===1?s*4.974:0
      const width=j===0?5.591:j===1?4.039:4.37
      const start=[7.192,5.417,3.47][j]
      const height=[11.276,9.161,7.068][j]
      const w=[10.326,6.673,6.004][j],d=[5.494,4.831,4.127][j],lift=[1.061,.964,.778][j]
      fascia(zone,x,start,width,j===0)
      for(const f of signs){
        const count=[9,6,6][j],steps=[7,6,5][j]
        b.at(x,start+1.887,.33*f,f===1?0:pi,()=>{
          stacked(zone,0,0,0,width-.226,count,steps,(height-start-1.981)/(.32*steps),f===1)
        })
      }
      b.at(x,0,0,0,()=>{
        xieshan(b,w,d,height,1.127+.263*(2-j),{tile,edge:'#4d5153',flare:lift,soffit:'#42342d'})
        eaves(b,w,d,height,lift)
        b.light(0,start+.876,1.021,j===0?1.681:1.029)
        for(const f of signs)for(const k of signs){
          const xx=(w*.5-.716)*k
          b.oval(xx,height+.242,f*(d*.5-.372),.129,.132,.22,ochre,'glaze',8,5)
          if(j<2&&s===k){
            b.cyl(xx,height-1.776,f*(d*.5-.472),.048,2.091,ochre,'glaze',8)
            for(let l=0;l<4;l++)b.cyl(xx,height-l*.411,f*(d*.5-.472),.096,.123,'#b58638','glaze',8)
          }
        }
      })
    }
  })
}

function grille(b:Builder,x:number,w:number,z:number,h:number){
  b.box(x,h*.5,z,w,h,.128,'#48261f','timber')
  const n=Math.max(2,Math.round(w/.578))
  for(let j=0;j<n;j++){
    const px=x+w*((j+.5)/n-.5)
    b.box(px,h*.42,z+.091,w/n-.052,h*.811,.074,'#853c28','timber')
    b.box(px,h*.594,z+.137,w/n-.132,h*.411,.041,'#3c3027','timber')
    for(const k of signs)b.box(px+w/n*.242*k,h*.594,z+.174,.033,h*.411,.049,'#a65a3c','timber')
    b.box(px,h*.51,z+.174,w/n-.094,.044,.046,'#a85d3b','timber')
    b.box(px,h*.277,z+.137,w/n-.134,.402,.072,'#683124','timber')
  }
}

function timberFloor(zone:Zone,width:number,depth:number,h:number,full:boolean,upper:boolean){
  const {b}=zone
  const w=width-3.593,d=depth-3.664
  b.box(0,h*.483,0,w-1.814,h*.961,d-1.821,wood,'timber')
  b.box(0,h-.524,0,w-.019,.374,d-.06,cypress,'timber')
  const n=width>17?5:3
  for(let i=0;i<4;i++){
    b.at(0,0,0,i*pi*.5,()=>{
      const a=i%2?d:w,c=(i%2?w:d)*.5
      if(i===0||full)grille(b,0,a-1.724,c-.91,h-1.334)
      for(let j=0;j<=n;j++){
        const x=a*(j/n-.5)
        if(j<n)pillar(b,x,0,c,h-1.055,.172,red)
        if(upper&&j<n)scrollRail(b,x+a/(2*n),0,c,a/n,wood,5)
        if(j===n)continue
        b.beam([x,2.49,c],[x+.563,2.797,c],.203,.157,blue,'timber')
        b.beam([x+a/n,2.49,c],[x+a/n-.561,2.797,c],.203,.157,blue,'timber')
      }
      frieze(zone,0,h-1.479,c,a+.138,.394,.419)
      frieze(zone,0,h-1.055,c,a+.323,.272,.348,'#d4e3ff')
      if(i===0||full){
        stacked(zone,0,h-.87,c,a-.191,Math.round(a/.809),3,.881,i===0)
      }
      b.box(0,h-.193,c+.834,a+.47,.114,.154,'#604530','timber')
      b.box(0,h-.32,c+.878,a+.06,.032,.023,'#ffb355','edgeLight')
    })
  }
}

/** 魁星阁各层收进，最上一层可从山面看到三角山花。 */
export function starPavilion(zone:Zone){
  const {b,nav,grove:v}=zone
  const base=floor+1.513,width=18.483,depth=16.422
  deck(zone,0,towerZ,width,depth,base,1.685,'#c6b69c')
  stairs(zone,0,floor,towerZ+11.421,3.933,9,1.513/9,.359,true,'#b2a99c')
  for(const s of signs){
    balustrade(zone,[s*2.023,towerZ+7.917],[s*8.987,towerZ+7.917],base)
    balustrade(zone,[s*8.991,towerZ+7.921],[s*8.991,towerZ-7.909],base)
    nav.wall(s*7.594,towerZ,.453,13.835)
    for(let i=0;i<8;i++)v.shrub(s*(2.671+i*.935),towerZ+8.688,.766,'#537033',i%4===2?'#e19786':undefined,floor)
  }
  nav.wall(0,towerZ,13.956,11.431)
  for(const s of signs)for(let j=0;j<5;j++)nav.disk((j/4-.5)*14.875,towerZ+s*6.607,.326)
  for(let level=0;level<3;level++){
    const w=[18.691,15.671,12.317][level],d=[16.833,13.968,10.598][level],h=[4.422,4.367,4.116][level],y=base+[0,5.333,10.498][level]
    const lift=level===2?1.023:.812
    b.at(0,y,towerZ,0,()=>{
      timberFloor(zone,w,d,h,level===0,level>0)
      xieshan(b,w,d,h,level===2?2.689:1.891,{tile,flare:lift,edge:'#555859',soffit:'#493a31'})
      eaves(b,w,d,h,lift)
      if(level!==0){
        b.box(0,.022,0,w-2.748,.283,d-2.923,'#693222','timber')
        plaque(zone,level===2?'魁星閣':'樓運文',0,h-.866,d*.5-.576,2.188,.876,'#742722','#ffcf71')
      }
      for(const s of signs)b.light(w*.239*s,h-1.427,d*.5-1.221,1.349)
      b.light(0,h-.854,d*.5-.924,1.178)
    })
  }
}

function tunnel(b:Builder){
  const radius=2.014,h=3.12,q=radius+.563
  const p=(u:number,r:number,z:number):Point=>[r*cos(u*pi),h+r*sin(u*pi),z]
  for(const s of signs){
    b.box(s*8.881,3.758,0,12.777,7.516,9.398,'#96999a','flagstone')
    b.box(s*(radius+q)*.5,h*.5,0,q-radius,h,9.805,'#c8c9c4','flagstone')
    b.box(s*7.693,7.496,0,15.484,.241,9.669,'#afb2b0','flagstone')
    for(let i=0;i<22;i++){
      const a=i/22,c=(i+1)/22
      b.quad(p(a,radius,4.913*s),p(c,radius,4.913*s),p(c,q,4.913*s),p(a,q,4.913*s),'#d0ccc1','flagstone')
      const t=(u:number):Point=>[q*cos(u*pi),7.525,s*4.712]
      b.quad(p(a,q,4.712*s),p(c,q,4.712*s),t(c),t(a),'#939796','flagstone')
      if(s>0){
        b.quad(p(a,radius,-4.916),p(c,radius,-4.916),p(c,radius,4.916),p(a,radius,4.916),'#adaca1','flagstone')
        b.quad(p(a,q,4.916),p(c,q,4.916),p(c,q,-4.916),p(a,q,-4.916),'#b8b9af','flagstone')
      }
    }
    for(let i=-10;i<=10;i++)b.box(i*1.453,7.849,4.566*s,.919,.538,.439,'#94979a','flagstone')
  }
  b.box(0,7.509,0,30.632,.194,9.713,'#b1aba1','flagstone')
}

/** 独立灰砖城楼与门前灯柱。门洞贯通，城楼上为两层攒檐。 */
export function cityTower(zone:Zone){
  const {b,nav}=zone
  b.at(wallX,floor,wallZ,-pi*.5,()=>{
    tunnel(b)
    plaque(zone,'嶍峨城',0,6.504,4.739,2.951,.854,'#8b8c87','#dfbf66','#858783')
    for(let level=0;level<2;level++){
      const h=level===0?4.082:3.908,w=level===0?20.117:17.611,d=level===0?11.184:9.678
      b.at(0,7.558+level*4.824,0,0,()=>{
        timberFloor(zone,w,d,h,false,false)
        xieshan(b,w,d,h,level===0?1.417:2.372,{tile:'#696963',flare:.783})
        eaves(b,w,d,h,.783)
        for(const s of signs)b.light(s*4.466,2.297,d*.5-1.216,1.667)
      })
    }
    for(const s of signs){
      b.box(s*22.35,3.129,0,14.607,6.258,5.234,'#8c9093','flagstone')
      b.box(s*22.353,6.263,0,14.755,.247,5.556,'#696a6b','flagstone')
      for(let j=0;j<10;j++)b.box(s*(15.615+j*1.448),6.673,2.357,.918,.644,.553,'#94979a','flagstone')
      nav.wall(wallX,wallZ+s*8.686,9.463,13.471)
      nav.wall(wallX,wallZ+s*22.354,5.337,14.611)
    }
    b.light(0,5.972,5.224,1.644)
  })
}
