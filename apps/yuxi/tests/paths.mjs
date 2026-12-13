import { chromium } from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))})
try{
  await page.goto('http://127.0.0.1:5196/'+(process.argv[2]||''),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  const report=await page.evaluate(async ()=>{
    const s=app.stats(),t=performance.now(),f=app.frames
    await new Promise(r=>setTimeout(r,1600))
    const fps=(app.frames-f)*1000/(performance.now()-t)
    app.frozen=true
    const loop=[]
    const {nav,dest}=app.zone
    for(const [i,pos] of dest.spots.entries()){
      const next=(i+1)%dest.spots.length
      travel.reset(i)
      travel.startTour()
      const start=performance.now()
      let count=0
      while(travel.tour&&(!count||travel.target!==null)&&count<4500){
        travel.tick(1/45)
        count++
      }
      const {x,z}=app.pose,[tx,tz]=dest.spots[next].pos
      loop.push([i,nav.open(...pos.pos),Math.round(count/45*10)/10,Math.round(Math.hypot(tx-x,tz-z)*100)/100,Math.round(performance.now()-start)])
    }
    return {id:dest.id,s,fps,loop}
  })
  console.log(JSON.stringify(report,null,1))
  console.log('errors',errors)
}finally{await browser.close()}
