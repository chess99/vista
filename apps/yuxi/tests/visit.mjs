import { chromium } from 'playwright'
import { mkdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const args=process.argv.slice(2)
const lite=args.includes('--lite'),quick=args.includes('--quick'),gold=args.includes('--dusk'),night=args.includes('--night')
const requested=args.filter(p=>!p.startsWith('--'))
const prefix=lite?'mobile':night?'night':gold?'sunset':'tour'
const dir='.local/qa/'+prefix
mkdirSync(dir,{recursive:true})
const results=[],errors=[]
const page=await browser.newPage({viewport:lite?{width:393,height:852}:{width:1336,height:792},hasTouch:lite,isMobile:lite})
page.on('pageerror',e=>errors.push(String(e)))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1070))})
page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
try{
  await page.goto('http://127.0.0.1:5196/'+(requested.length?'#'+requested[0]:''),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1,undefined,{timeout:40000})
  const ids=requested.length?requested:await page.evaluate(()=>destinations.map(d=>d.id))
  for(const id of ids){
    const report=await page.evaluate(async({id,lite,quick,night,gold})=>{
      app.frozen=true
      const dest=destinations.find(d=>d.id===id)
      if(!dest)throw new Error('Unknown scene: '+id)
      if(app.zone.dest!==dest)await app.visit(dest)
      await app.sky.change(night?'night':gold?'dusk':'day',true)
      const {nav}=app.zone
      const scenes=[],problems=[],times=[]
      const c=document.createElement('canvas'),ctx=c.getContext('2d')
      c.width=lite?393:960;c.height=lite?852:568
      const original=travel.say
      travel.say=()=>{}
      for(const [i,s] of dest.spots.entries()){
        const next=(i+1)%dest.spots.length
        travel.reset(i)
        if(!nav.open(...s.pos))problems.push([i,'blocked',s.title,nav.height(...s.pos).toFixed(2),nav.nearest(s.pos)])
        if(!quick||i===0){
          app.draw(.04,true)
          ctx.drawImage(app.canvas,0,0,c.width,c.height)
          const data=ctx.getImageData(0,0,c.width,c.height).data
          let sum=0,count=0,sq=0
          for(let j=0;j<data.length;j+=4*47){
            const l=(data[j]+data[j+1]+data[j+2])/3
            sum+=l;sq+=l*l;count++
          }
          if(Math.sqrt(sq/count-(sum/count)**2)<6)problems.push([i,'flat'])
          scenes.push(c.toDataURL('image/jpeg',.88).split(',')[1])
        }
        if(!night&&!gold){
          travel.startTour()
          const fps=lite?26:53
          let frames=0
          while(travel.tour&&(!frames||travel.target!==null)&&frames<fps*90){
            travel.tick(1/fps)
            frames++
          }
          const [x,z]=dest.spots[next].pos
          if(!travel.tour||Math.hypot(x-app.pose.x,z-app.pose.z)>.15){
            problems.push([i,'walk',next,s.title,dest.spots[next].title,[+app.pose.x.toFixed(2),+app.pose.z.toFixed(2)],frames])
          }
          times.push(Math.round(frames/fps))
          travel.cancel()
        }
      }
      travel.say=original
      const stats=app.stats()
      return {id,problems,times,stats,scenes}
    },{id,lite,quick,night,gold})
    const {scenes,...data}=report
    scenes.forEach((img,j)=>writeFileSync(resolve(dir,id+j+'.jpg'),Buffer.from(img,'base64')))
    results.push(data)
    console.log(id,data.times.join('/'),data.stats.triangles,data.stats.calls,'draws',Math.round(data.stats.timings.prepare)+'ms',data.problems.length?'FAILED '+JSON.stringify(data.problems):'ok')
    if(data.problems.length)process.exitCode=1
  }
}finally{
  await browser.close()
  writeFileSync(dir+'/report.json',JSON.stringify({errors,results},null,2))
  if(errors.length){console.error(errors);process.exitCode=1}
}
