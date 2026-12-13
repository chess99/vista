import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const mobile=process.argv.includes('--lite'),errors=[],report=[]
const keys=process.argv.slice(2).filter(k=>!k.startsWith('--'))
const width=mobile?393:1344,height=mobile?852:823
const dir='.local/qa/'+(mobile?'airPortrait':'airShots')
mkdirSync(dir,{recursive:true})
try{
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,760))})
  await page.goto('http://127.0.0.1:5196/#'+(keys[0]??'fuxian'),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  const data=await page.evaluate(()=>destinations.map(d=>d.id))
  for(const [idx,id] of data.entries()){
    if(keys.length&&!keys.includes(id))continue
    const row=await page.evaluate(async([id,idx,mobile])=>{
      app.frozen=true
      const dest=destinations.find(d=>d.id===id)
      if(app.zone.dest!==dest)await app.visit(dest)
      travel.change=undefined;travel.say=()=>{}
      travel.reset(0)
      const view={...app.pose}
      travel.fly()
      for(let i=0;i<25;i++)travel.tick(1/30)
      app.draw(.016,true)
      const pose={...app.pose}
      const clearance=app.pose.y-app.zone.nav.height(app.pose.x,app.pose.z)
      const c=document.createElement('canvas'),g=c.getContext('2d')
      c.width=mobile?290:640;c.height=mobile?628:392
      g.drawImage(app.canvas,0,0,c.width,c.height)
      g.font='bold 21px sans-serif';g.fillStyle='#000b';g.fillRect(4,5,179,31)
      g.fillStyle='#fff';g.fillText((idx+1)+' '+dest.name,10,28)
      const shot=c.toDataURL('image/jpeg',.934).split(',')[1]
      app.pose.yaw+=.24;app.pose.x+=1.3
      travel.fly()
      const distance=Math.hypot(...['x','y','z','yaw','pitch'].map(k=>view[k]-app.pose[k]))
      const issues=[],parts=[]
      if(!pose.air||distance>1e-5||clearance<5.95)issues.push(['return',distance,clearance])
      for(const [i,s] of dest.spots.entries()){
        travel.reset(i)
        travel.startTour()
        let yaw=0,pitch=0,elapsed=0
        const next=(i+1)%dest.spots.length
        const dt=1/30
        while(travel.tour&&(!elapsed||travel.target!==null)&&elapsed<110){
          const y=app.pose.yaw,p=app.pose.pitch
          travel.tick(dt);elapsed+=dt
          const dy=app.pose.yaw-y
          yaw=Math.max(yaw,Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)))*180/Math.PI/dt)
          pitch=Math.max(pitch,Math.abs(app.pose.pitch-p)*180/Math.PI/dt)
        }
        if(travel.guide!==null||travel.spot!==next||yaw>106||pitch>65||!travel.tour)issues.push(['turn',i,yaw,pitch,elapsed])
        parts.push({name:s.title,seconds:+elapsed.toFixed(2),yaw:+yaw.toFixed(2),pitch:+pitch.toFixed(2)})
        travel.cancel()
      }
      return {id,pose,clearance,parts,shot,issues}
    },[id,idx,mobile])
    writeFileSync(dir+'/'+idx+'.jpg',Buffer.from(row.shot,'base64'))
    delete row.shot;report.push(row)
    console.log(id,Math.max(...row.parts.map(v=>v.yaw)),Math.max(...row.parts.map(v=>v.pitch)),Math.max(...row.parts.map(v=>v.seconds))+'s',JSON.stringify(row.issues))
  }
  writeFileSync(dir+'/timing.json',JSON.stringify(report,null,2))
  assert.deepEqual(errors,[])
  assert.deepEqual(report.flatMap(r=>r.issues),[])
}finally{await browser.close()}
