import { paintTexture } from '../../render/assets'
import { visitor } from '../../world/people'
import { cos, pi, shade, sin, tau, type Point } from '../../world/math'
import type { Zone } from '../../world/zone'
import { balustrade, cypress, deck, frieze, ochre, plaque, signs, stone, xieshan } from '../heritage/technique'
import { eaves, floor, wallX, wallZ } from './xieArchitecture'

const gray='#aaa8a0',dark='#57392d',timber='#754331',white='#e7dfcf'
const stream=17.289,half=3.426
export const pond=(x:number,z:number)=>Math.abs(x)<15.427&&Math.abs(z-stream)<half

/** 门后两座小拱桥跨过浅池，中央轴线仍可透视魁星阁。 */
export function pools(zone:Zone){
  const {b,nav,grove:v,rng:r}=zone
  deck(zone,0,(stream+half+61)*.5,77.216,61-stream-half+.015,floor,.679,'#d6c8ab')
  deck(zone,0,(stream-half-65)*.5,148.33,65+stream-half+.01,floor,.678,'#cabda4')
  for(const s of signs){
    deck(zone,s*27.044,stream,23.289,2*half+.017,floor,.674,'#ccbea4')
    b.box(0,-.187,stream+half*s,30.734,1.163,.287,'#999387','flagstone')
    b.box(s*15.422,-.186,stream,.233,1.171,6.717,gray,'flagstone')
    const x=s*8.017,w=3.323,h=floor+1.474
    for(const end of signs){
      const z=stream+end*5.62
      for(let j=0;j<9;j++){
        const top=floor+(j+1)*1.474/9,p=z-end*(j+.5)*.364
        b.box(x,(top-.169)*.5,p,w,top+.169,.368,'#b7ac98','xiuStone')
        b.box(x,top-.026,p+.182*end,w,.052,.034,'#d3c9b8','xiuStone')
        nav.platform(x,p,top,w,.369)
      }
      for(const k of signs){
        const dx=x+k*w*.5,stop=stream+end*2.344
        b.beam([dx,floor+.682,z],[dx,h+.696,stop],.148,.168,stone,'xiuStone')
        b.beam([dx,floor+.213,z],[dx,h+.22,stop],.123,.425,stone,'xiuStone')
        for(let j=0;j<4;j++)b.box(dx,floor+.468+1.474*j/3,z-end*j*1.092,.177,.936,.166,stone,'xiuStone')
        nav.wall(dx,(z+stop)*.5,.181,3.317)
      }
    }
    deck(zone,x,stream,w,4.744,h,.246,'#c3bba8')
    const point=(a:number,s:number):Point=>[x+s*w*.5,.071+1.57*sin(a*pi),stream+2.322*cos(a*pi)]
    for(const k of signs){
      const xx=x+k*w*.5
      balustrade(zone,[xx,stream-2.381],[xx,stream+2.381],h,1.317,stone)
      for(let j=0;j<18;j++){
        const a=point(j/18,k),c=point((j+1)/18,k)
        b.quad(a,c,[xx,h-.084,c[2]],[xx,h-.084,a[2]],gray,'flagstone')
        if(k===1)b.quad(a,c,point((j+1)/18,-1),point(j/18,-1),'#807b72','flagstone')
      }
    }
    for(let i=0;i<45;i++){
      const x=r.range(-15.193,15.224)
      if(Math.abs(Math.abs(x)-8.017)<2.447)continue
      const z=stream+s*r.range(3.122,3.673)
      zone.rock(x,z,r.range(.263,.68),r.range(.196,.448),r.range(.244,.526),.329,r.pick(['#978677','#bda687','#968875']),false)
      if(i%3===0)v.tuft(x,z,.491,'#627336','fern',.392)
    }
    b.box(0,.337,stream+s*3.483,9.074,.293,.162,gray,'flagstone')
    for(const [x,w] of [[0,12.297],[-12.771,5.284],[12.771,5.284]])nav.wall(x,stream+s*3.377,w,.542)
    nav.wall(15.441*s,stream,.441,6.814)
    // 叠石与陶罐分布在桥和池岸之间，不压在通行踏步上。
    for(let j=0;j<19;j++){
      const a=tau*j/7,rad=1.424*(1-j/23)
      const px=4.581*s+rad*cos(a),pz=stream+rad*sin(a)
      const y=.457+j*.133,size=.44+r.unit()*.555
      zone.rock(px,pz,size,.368,size*.932,y,r.pick(['#a78767','#99816e','#976645']),false)
      if(j%2!==0)continue
      b.turn(px,y+.271,pz,[[.133,0],[.233,.242],[.179,.331],[.127,.377],[.154,.423],[.132,.439],[.096,.387]],'#b96f42','plaster',12)
      v.tuft(px,pz,.591,'#679444','fern',y+.683)
      if(j%3===0)v.shrub(px+.21,pz,.731,'#567730','#df6889',y+.389)
    }
  }
}

function motifs(zone:Zone){
  const t=paintTexture(1024,1024,c=>{
    c.fillStyle='#161d32';c.fillRect(0,0,1024,1024)
    const band=(y:number)=>{
      for(let j=0;j<8;j++){
        c.fillStyle=['#f6c261','#cc213d','#176f67','#dc416d','#f5bb49','#377ab6','#d03d6c','#ededcf'][j]
        c.fillRect(0,y+j*4,1024,4)
      }
      for(let i=0;i<20;i++){
        const x=i*51.2
        c.strokeStyle='#ebc669';c.lineWidth=4
        c.beginPath();c.moveTo(x+2,y+42);c.lineTo(x+25,y+68);c.lineTo(x+48,y+42);c.stroke()
        c.fillStyle='#e94667';c.beginPath();c.arc(x+25,y+49,7,0,tau);c.fill()
      }
    }
    const flower=(x:number,y:number,r:number)=>{
      c.save();c.translate(x,y)
      for(let i=0;i<8;i++){
        c.rotate(pi*.25)
        for(let j=0;j<14;j++){
          c.lineWidth=3.3;c.strokeStyle=j%2?'#9e173e':'#ef5580'
          c.beginPath();c.moveTo(0,-r*.13);c.quadraticCurveTo((j-6)*r*.099,-r*.679,0,-r);c.stroke()
        }
      }
      c.fillStyle='#ffb53b';c.beginPath();c.arc(0,0,r*.164,0,tau);c.fill();c.restore()
    }
    for(let j=0;j<4;j++){
      band(j*256)
      for(let i=0;i<4;i++){
        c.save();c.translate(i*256+119,j*256+167)
        for(const s of signs){
          c.strokeStyle='#449260';c.lineWidth=6
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*113,s*109,s*125,0);c.stroke()
          for(let k=0;k<3;k++){
            c.fillStyle=k%2?'#46b63e':'#14906a'
            c.beginPath();c.ellipse(s*(60+20*k),s*27,11,39,s*(.93+k),0,tau);c.fill()
          }
        }
        flower(0,0,82);c.restore()
      }
    }
  })
  zone.textures.add(t)
  zone.surface('yiNeedle',zone.sky.lambert('yiNeedle',t))
  const panels=paintTexture(1536,1024,c=>{
    const thread=(x:number,y:number,r:number,count:number,petal:string)=>{
      c.save();c.translate(x,y)
      for(let i=0;i<count;i++){
        c.rotate(tau/count)
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(-.41*r,-.38*r,-.42*r,-.941*r,0,-r)
        c.bezierCurveTo(.47*r,-.974*r,.443*r,-.527*r,0,0)
        c.fillStyle=petal;c.fill();c.strokeStyle='#f1c97e';c.lineWidth=4;c.stroke()
        for(let j=0;j<9;j++){
          c.strokeStyle=j%2?'#ffbd6977':'#74114296';c.lineWidth=3
          c.beginPath();c.moveTo(0,-.21*r);c.quadraticCurveTo((j-4)*r*.109,-.516*r,0,-.91*r);c.stroke()
        }
      }
      c.fillStyle='#fbbb36';c.beginPath();c.arc(0,0,r*.172,0,tau);c.fill()
      c.restore()
    }
    for(let i=0;i<3;i++){
      c.save();c.translate(i*512,0)
      c.fillStyle=['#181928','#751a34','#112e30'][i];c.fillRect(0,0,512,1024)
      for(let j=0;j<5;j++){
        c.strokeStyle=['#f1c485','#27735d','#ed4366','#eca745','#69a386'][j]
        const k=8+j*6
        c.lineWidth=4;c.strokeRect(k,k,512-k*2,1024-k*2)
      }
      c.drawImage(t.image,0,0,1024,249,26,53,460,114)
      c.drawImage(t.image,0,0,1024,249,26,851,460,114)
      if(i===0){
        for(const y of [344,678]){
          c.save();c.translate(256,y);c.rotate(pi/4)
          for(let k=0;k<4;k++){
            const w=117-k*9
            c.lineWidth=6;c.strokeStyle=k%2?'#f5ac45':'#b22951'
            c.strokeRect(-w,-w,w*2,w*2)
          }
          c.restore();thread(256,y,79,6,'#2d9296')
        }
      }else if(i===1){
        for(let j=0;j<6;j++){
          const angle=tau*j/6
          thread(256+164*cos(angle),508+241*sin(angle),58,5,'#2d7c5c')
        }
        thread(256,510,156,8,'#d93668')
      }else{
        for(const s of signs){
          c.save();c.translate(256,523);c.scale(s,s)
          c.strokeStyle='#78c37a';c.lineWidth=11
          c.beginPath();c.moveTo(-102,291);c.bezierCurveTo(161,206,-57,-182,128,-242);c.stroke()
          for(let j=0;j<5;j++){
            c.fillStyle='#52a65d';c.beginPath();c.ellipse(41+j*13,-138+j*59,12,45,.937-j*.432,0,tau);c.fill()
          }
          thread(88,-193,83,5,'#f24858')
          c.restore()
        }
        thread(256,516,74,6,'#e2346b')
      }
      c.restore()
    }
  })
  zone.textures.add(panels)
  zone.surface('yiPanels',zone.sky.lambert('yiPanels',panels))
}

function shopLamp(zone:Zone,x:number,z:number,y:number){
  const {b}=zone
  b.cyl(x,floor,z,.083,y,'#913e31','timber',8)
  b.box(x,y+.186,z,1.831,.092,.11,'#794333','timber')
  for(const s of signs){
    const xx=x+s*.781
    b.cyl(xx,y-.126,z,.018,.283,'#77482c','timber',5)
    b.oval(xx,y-.381,z,.174,.224,.166,'#d73a2c','lantern',11,6)
    b.cyl(xx,y-.711,z,.021,.12,'#e29e46','plain',6)
  }
  b.light(x,y-.47,z,.89)
  zone.nav.disk(x,z,.276)
}

/** 花腰彝人街临街绣品陈列，服饰以峨山花鼓舞和当地彝绣展演配色为参照。 */
export function embroidery(zone:Zone){
  motifs(zone)
  const {b,nav}=zone,x=-24.741,z=-3.894
  b.at(x,floor,z,pi*.5,()=>{
    b.box(0,2.143,-1.621,8.237,4.331,2.498,gray,'masonry')
    b.box(0,1.969,.081,7.923,3.862,.933,'#583324','timber')
    b.box(0,3.729,1.306,8.48,.213,3.573,cypress,'timber')
    b.box(0,6.118,-.141,10.779,4.32,5.839,'#d7cfc2','plaster')
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.817
      b.box(x,5.978,2.829,.753,1.868,.137,'#294353','glass')
      b.box(x-.396,5.977,2.908,.071,1.947,.054,dark,'timber')
      b.box(x,5.254,3.521,.052,1.094,.076,dark,'timber')
    }
    b.box(0,5.787,3.521,10.79,.083,.103,dark,'timber')
    b.box(0,4.752,3.281,10.79,.173,1.132,white,'plaster')
    xieshan(b,11.868,7.793,8.242,1.891,{tile:'#686864',plain:true})
    b.at(0,0,2.658,0,()=>xieshan(b,8.973,3.036,3.877,.816,{plain:true,flat:true,flare:.252}))
    b.box(0,3.698,2.071,5.793,.071,.135,'#ffe5bc','ceilingLamp')
    for(const s of signs){
      b.box(s*3.96,1.963,2.587,.194,3.798,.197,timber,'timber')
      b.box(s*3.941,1.835,1.492,.251,3.657,2.512,'#b8ab9c','masonry')
      b.box(s*3.617,1.581,.659,.553,2.741,.189,'#44271f','timber')
    }
    frieze(zone,0,3.719,2.751,8.357,.348,.33)
    plaque(zone,'彝绣',0,3.286,2.784,1.987,.653,'#722b25')
    for(let j=-2;j<=2;j++){
      const u=j*1.262,y=1.942
      b.box(u,y,.618,1.121,1.992,.088,'#c67d42','timber')
      const start=[0,2,1,2,0][j+2]/3,q=start+.333
      b.quad([u-.49,y-.912,.679],[u+.49,y-.912,.679],[u+.49,y+.912,.679],[u-.49,y+.912,.679],'#ffffff','yiPanels',[start,0,q,0,q,1,start,1])
    }
    b.box(0,.799,2.463,6.379,.101,.904,'#905935','timber')
    for(const s of signs)b.box(s*2.772,.396,2.463,.181,.813,.801,timber,'timber')
    for(let j=-2;j<=2;j++){
      const u=j*1.202
      b.quad([u-.493,.864,2.121],[u+.493,.864,2.121],[u+.493,.864,2.917],[u-.493,.864,2.917],'#ffffff','yiNeedle',[0,0,.587,0,.587,.469,0,.469])
      b.quad([u-.493,.864,2.917],[u+.493,.864,2.917],[u+.493,.492,2.922],[u-.493,.492,2.922],'#ffffff','yiNeedle',[0,.51,.587,.51,.587,.258,0,.258])
      if(j===0)continue
      if(j===-2||j===1){
        for(let i=0;i<3;i++){
          const col=['#3e3c5f','#b22b57','#376846'][i]
          const z=2.58-i*.196
          b.stick([u-.329,.951,z],[u+.332,.951,z],.093,.091,col,'timber',15)
          for(const s of signs)b.stick([u+.237*s,.951,z],[u+.26*s,.951,z],.096,.096,ochre,'plain',15)
        }
        continue
      }
      b.box(u,.996,2.419,.43,.293,.167,j%2?'#283548':'#652831','timber')
      b.quad([u-.209,.886,2.507],[u+.209,.886,2.507],[u+.209,1.132,2.507],[u-.209,1.132,2.507],'#ffffff','yiNeedle',[0,0,.406,0,.406,.25,0,.25])
      const handle:Point[]=[]
      for(let i=0;i<=12;i++)handle.push([u+.112*cos(i*pi/12),1.143+.113*sin(i*pi/12),2.425])
      b.line(handle,.018,dark,'timber',6)
    }
    for(let j=0;j<4;j++){
      const xx=-.694+.137*j
      b.cyl(xx,.871,2.42,.043,.136,['#ab3351','#2969a2','#ce7225','#4c9884'][j],'plain',12)
      b.cyl(xx,1.007,2.42,.052,.012,'#bd9257','timber',9)
    }
    b.light(0,2.331,2.87,1.193)
    for(const s of signs)b.light(s*2.63,2.034,1.872,.876)
  })
  nav.wall(x+2.461,z,.983,6.372)
  nav.wall(x+.466,z,.521,8.371)
  for(const s of signs)nav.wall(x+1.692,z+s*3.933,2.793,.325)
  visitor(zone,268,[x+1.749,floor,z],pi*.5,'chat',true,{
    coat:'#c42b35',pants:'#422745',hair:'#20191c',feminine:true,cap:false,sleeves:true,style:1,
    accessories:(g,_pose,hip,head)=>{
      g.cyl(0,head+.093,.012,.138,.098,'#821830','timber',15,.151)
      g.cyl(0,head+.126,.012,.154,.027,'#eac041','plain',16)
      for(let k=0;k<4;k++)g.oval(.104,head+.139+.032*sin(k*pi*.5),-.024+.031*cos(k*pi*.5),.047,.043,.046,'#ea415e','plain',7,4)
      g.quad([-.144,hip+.062,.174],[.144,hip+.062,.174],[.144,hip+.446,.16],[-.144,hip+.446,.16],'#ffffff','yiNeedle',[.061,0,.321,0,.321,.436,.061,.436])
      for(const s of signs){
        g.beam([s*.155,hip+.482,.129],[s*.05,hip+.266,.182],.014,.052,'#538f45')
        g.oval(.119*s,head-.067,.029,.013,.037,.017,stone,'plain',8,5)
      }
    }
  })
  for(const s of signs)shopLamp(zone,-20.779,z+5.679*s,3.618)
}

export function houseFront(zone:Zone,x:number,z:number,yaw:number,w:number,levels:number,fine=true){
  const {b,nav,rng:r}=zone
  const roof=levels*3.417+.113,d=7.339
  b.at(x,floor,z,yaw,()=>{
    const warmth=r.pick(['#ddd5c7','#d9d4c8','#cbcac0','#d6cbc0'])
    b.box(0,roof*.5,-.437,w,roof,d-.874,warmth,'plaster')
    for(const s of signs){
      b.box(s*(w*.5-.149),roof*.5,2.918,.276,roof,.52,gray,'masonry')
      b.box(s*(w*.5-.153),roof-.198,0,.353,.224,d,shade(white,.8),'timber')
    }
    const n=Math.round(w/3.278)
    for(let k=0;k<levels;k++){
      const y=k*3.417,cell=w/n
      for(let i=0;i<n;i++){
        const xx=(i+.5)*cell-w*.5
        b.box(xx,y+1.666,2.868,cell-.515,k===0?2.681:1.914,.112,dark,'timber')
        b.box(xx,y+1.668,2.943,cell-.609,k===0?2.551:1.804,.059,k===0?'#445056':'#4d5758','glass')
        for(let j=-1;j<=1;j++)b.box(xx+j*cell*.212,y+1.701,2.996,.054,k===0?2.553:1.846,.047,timber,'timber')
        b.box(xx,y+2.11,3.008,cell-.552,.074,.083,timber,'timber')
        b.box(xx-cell*.5+.118,y+1.66,3.519,.213,3.341,.268,gray,'masonry')
      }
      b.box(0,y+3.254,3.099,w+.163,.294,1.617,gray,'masonry')
      b.box(0,y+3.398,3.832,w+.225,.058,.075,'#ffe4b1','edgeLight')
      if(k>0){
        b.box(0,y+.874,3.699,w,.076,.076,dark,'timber')
        for(let j=0;j<w*4;j++)b.box(j*.244-w*.49,y+.438,3.699,.029,.877,.028,timber,'timber')
      }
    }
    xieshan(b,w+.967,d+2.026,roof,1.644,{flare:.492,plain:true,tile:'#666765'})
    eaves(b,w+.967,d+2.026,roof,.492,true)
    if(fine){
      for(const s of signs){
        b.light(s*w*.311,2.591,3.941,.777)
        for(let k=0;k<3;k++)b.oval(s*w*.419,2.961-.362*k,3.921,.131,.154,.127,'#ea382d','lantern',8,5)
      }
    }
  })
  nav.wall(x,z,w,7.951,yaw)
}

export function lamps(zone:Zone){
  const {b,nav}=zone
  for(let i=0;i<3;i++){
    const x=wallX-10.128-i*6.187
    for(const s of signs){
      const z=wallZ+6.79*s
      b.at(x,floor,z,-pi*.5,()=>{
        b.box(0,.261,0,.608,.522,.608,stone,'xiuStone')
        b.box(0,2.288,0,.261,3.577,.263,'#562331','timber')
        b.box(0,4.085,0,1.643,.115,.228,'#62283a','timber')
        b.quad([-.116,.822,.147],[.116,.822,.147],[.116,3.846,.147],[-.116,3.846,.147],'#ffefe7','yiNeedle',[0,0,.17,0,.17,1,0,1])
        for(const k of signs){
          b.beam([k*.809,4.074,0],[k*1.117,4.199,0],.164,.099,'#633039','timber')
          b.box(k*.697,3.961,0,.332,.13,.313,'#f1c177','ceilingLamp')
        }
        b.light(0,3.71,0,.897)
      })
      nav.disk(x,z,.64)
    }
    b.at(x,floor+.017,wallZ,0,()=>{
      const l=2.531
      for(const k of signs){
        b.box(k*l,0,0,.112,.021,l*2,'#63605a','xiuStone')
        b.box(0,0,k*l,l*2,.023,.112,'#635e58','xiuStone')
      }
      for(let k=0;k<16;k++){
        const a=tau*k/16
        b.at(0,0,0,a,()=>{
          b.box(0,.003,1.734,.677,.023,.095,'#6f6458')
          b.box(0,.002,1.187,.319,.022,.327,'#665e56','plain',pi*.25)
          b.box(0,.006,.68,.118,.024,.527,'#706a5e')
        })
      }
    })
  }
}
