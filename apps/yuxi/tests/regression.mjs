import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({headless:true,channel:'chrome'})
const errors=[],all=[]
const widths=[[320,660],[375,812],[480,844],[744,1084],[875,1261],[1024,768],[1180,668],[1440,900],[1920,1080],[667,375],[812,375],[1024,450]]
try{
  mkdirSync('.local/qa',{recursive:true})
  const p=await browser.newPage({viewport:{width:1024,height:715}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  await p.goto('http://127.0.0.1:5196/',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.app?.frames>2)
  await p.evaluate(()=>{app.frozen=true})
  const selected=process.argv.slice(2)
  const ids=selected.length?selected:await p.evaluate(()=>destinations.map(d=>d.id))
  for(const id of ids){
    const result=await p.evaluate(async key=>{
      const d=destinations.find(v=>v.id===key)
      if(app.zone.dest!==d)await app.visit(d)
      const issues=[],frames=[15,24,30,60,90,120,0]
      const changed=travel.change
      travel.change=undefined
      travel.say=()=>{}
      for(const rate of frames){
        for(let i=0;i<d.spots.length;i++){
          travel.reset(i);travel.startTour()
          const next=d.spots[(i+1)%d.spots.length]
          let t=0,j=0
          while(travel.tour&&(!j||travel.target!==null)&&t<69){
            const dt=rate===0?[.008,.067,.016,.019,.027,.045][j%6]:1/rate
            travel.tick(dt);t+=dt;j++
          }
          const {x,z}=app.pose
          if(!travel.tour||Math.hypot(x-next.pos[0],z-next.pos[1])>.15)issues.push({id:key,rate,i,name:d.spots[i].title,x,z,t})
          travel.cancel()
        }
      }
      travel.change=changed
      return {issues,n:frames.length*d.spots.length}
    },id)
    if(result.issues.length)console.log('path',id,JSON.stringify(result.issues.slice(0,3)))
    all.push(result)
  }
  console.log('Path tests',all.reduce((n,v)=>n+v.n,0),'collisions',all.flatMap(v=>v.issues).length)
  const sizes=[]
  await p.evaluate(async()=>{await app.visit(destinations[0]);hud.bindPlace(0)})
  for(const [w,h] of widths){
    await p.setViewportSize({width:w,height:h})
    const issues=await p.evaluate(()=>{
      const selectors=['.brand','.tools','.location','.dock','#dial','.joy','#ride']
      const list=selectors.map(q=>[q,document.querySelector(q).getBoundingClientRect()]).filter(([q,r])=>r.width>0)
      const bad=[]
      list.forEach(([a,x],i)=>{
        if(x.x<-.1||x.y<-.1||x.right>innerWidth+.1||x.bottom>innerHeight+.1)bad.push(['out',a])
        for(const [b,y] of list.slice(i+1)){
          const dx=Math.min(x.right,y.right)-Math.max(x.left,y.left),dy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)
          if(dx>1&&dy>1)bad.push([a,b,dx.toFixed(1),dy.toFixed(1)])
        }
      })
      return bad
    })
    if(issues.length)sizes.push([w,h,issues])
  }
  console.log('Layout',JSON.stringify(sizes))
  console.log('Browser errors',errors)
  writeFileSync('.local/qa/regression.json',JSON.stringify({all,sizes,errors},null,2))
  assert.equal(all.flatMap(v=>v.issues).length+sizes.length+errors.length,0)
}finally{await browser.close()}
