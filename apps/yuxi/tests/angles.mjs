// Local art direction QA: node tests/angles.mjs fuxian "[[x,z,aimX,aimY,aimZ,eyeHeight],...]"
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [name,angles,mode='day']=process.argv.slice(2)
const b=await chromium.launch({channel:'chrome',headless:true})
const page=await b.newPage({viewport:{width:1230,height:750}})
try{
  await page.goto('http://127.0.0.1:5196/#'+name,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  const views=await page.evaluate(async([positions,mode])=>{
    app.frozen=true
    await app.sky.change(mode,true)
    const c=document.createElement('canvas'),ctx=c.getContext('2d')
    c.width=700;c.height=426
    return positions.map(([x,z,a,y,b,h=1.65])=>{
      app.place([x,z],[a,y,b],h)
      app.draw(.05,true)
      ctx.drawImage(app.canvas,0,0,c.width,c.height)
      return c.toDataURL('image/jpeg',.9).split(',')[1]
    })
  },[JSON.parse(angles),mode])
  views.forEach((v,i)=>writeFileSync('.local/qa/'+name+'Angle'+i+'.jpg',Buffer.from(v,'base64')))
}finally{await b.close()}
