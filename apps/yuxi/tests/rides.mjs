import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome',headless:true})
const errs=[]
try{
  const p=await b.newPage({viewport:{width:1350,height:838}})
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,480))})
  await p.goto('http://127.0.0.1:5196/#fuxian',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#curtain.gone',{state:'attached'})
  for(const id of ['fuxian','park','mingxing']){
    await p.evaluate(async id=>{
      if(app.zone.dest.id!==id)await hud.goto(destinations.find(d=>d.id===id),0)
      app.frozen=true
    },id)
    const pose=await p.evaluate(()=>({...app.pose}))
    await p.locator('#ride').click()
    const report=await p.evaluate(()=>{
      const frames=[],c=document.createElement('canvas')
      c.width=726;c.height=452
      const ctx=c.getContext('2d')
      let low=1e3,max=-100
      for(let j=0;j<=240;j++){
        travel.tick(.25)
        const {x,z,y}=app.pose
        low=Math.min(low,y-app.zone.h(x,z));max=Math.max(max,y)
        if([0,18,57,117,174,220].includes(j)){
          app.draw(.25,true)
          ctx.drawImage(app.canvas,0,0,c.width,c.height)
          frames.push(c.toDataURL('image/jpeg',.905).split(',')[1])
        }else{
          app.sky.tick(app.camera.position,.25)
          app.zone.animate.forEach(fn=>fn(app.sky.shared.clock.value,.25))
        }
      }
      return {frames,low,max,on:travel.riding}
    })
    report.frames.forEach((f,i)=>writeFileSync('.local/qa/'+id+'Ride'+i+'.jpg',Buffer.from(f,'base64')))
    console.log(id,report.on,report.low,report.max)
    assert(report.low>0)
    assert(report.on)
    await p.keyboard.press('KeyE')
    const off=await p.evaluate(()=>[travel.riding,{...app.pose}])
    assert(!off[0]);assert.deepEqual(off[1],pose)
  }
  assert.deepEqual(errs,[])
}finally{await b.close()}
