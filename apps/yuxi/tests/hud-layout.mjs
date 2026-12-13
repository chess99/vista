import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[],issues=[]
const sizes=[[320,568],[321,624],[390,844],[645,359],[812,375],[870,1112],[1100,692],[1440,900]]
const tags=process.argv.slice(2)
let tests=0
const folder='.local/qa/hud'
mkdirSync(folder,{recursive:true})
try{
  const page=await browser.newPage({viewport:{width:321,height:624}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,440))})
  await page.goto('http://127.0.0.1:5196/#mopan',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  await page.waitForTimeout(1000)
  await page.screenshot({path:folder+'/arrival.png'})
  const button=name=>page.locator('[data-action="'+name+'"]').first()
  await button('flight').click()
  await page.waitForTimeout(360)
  await page.screenshot({path:folder+'/air.png'})
  const y=await page.evaluate(()=>app.pose.y)
  const arrow=await button('climb').boundingBox()
  await page.mouse.move(arrow.x+arrow.width*.5,arrow.y+arrow.height*.5)
  await page.mouse.down();await page.waitForTimeout(410);await page.mouse.up()
  await page.waitForTimeout(530)
  const higher=await page.evaluate(()=>app.pose.y)
  await button('descend').click();await page.waitForTimeout(590)
  const lower=await page.evaluate(()=>app.pose.y)
  console.log('Height',y,higher,lower)
  assert(higher>y+1.1&&lower<higher-.5)
  await button('flight').click()
  const keys=await page.evaluate(()=>{app.frozen=true;return destinations.map(d=>d.id)})
  for(const id of tags.length?tags:keys){
    await page.evaluate(async id=>{
      const d=destinations.find(v=>v.id===id)
      travel.cancel()
      if(app.zone.dest!==d)await app.visit(d)
      hud.bindPlace(0)
    },id)
    let count=0
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height})
      const report=await page.evaluate(()=>{
        app.resize()
        const collisions=[],keys=['.brand','.tools','.location','.dock','#dial','.joy','#ride','#altitude','#modeTip']
        const dest=app.zone.dest
        let n=0
        const check=(mode,i)=>{
          hud.needsLayout=true
          app.sync();hud.frame()
          if(mode==='walk'&&!hud.points[i].hidden)collisions.push([innerWidth,mode,i,'active pin'])
          const ui=keys.map(k=>[k,document.querySelector(k).getBoundingClientRect()]).filter(([,r])=>r.width>1)
          const pins=Array.from(document.querySelectorAll('.pin:not([hidden]) span')).map(k=>['pin',k.getBoundingClientRect()])
          const list=ui.concat(pins)
          for(const [j,[key,r]] of list.entries()){
            if(r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)collisions.push([innerWidth,mode,i,'offscreen',key,Math.round(r.right)])
            for(const [other,s] of list.slice(j+1)){
              const w=Math.min(r.right,s.right)-Math.max(r.left,s.left)
              const h=Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)
              if(w>1&&h>1)collisions.push([innerWidth,mode,i,key,other,Math.round(w),Math.round(h)])
            }
          }
          n++
        }
        for(let i=0;i<dest.spots.length;i++){
          travel.reset(i);check('walk',i)
          if(i===0){
            travel.fly();check('air',i);travel.fly()
          }
          travel.startTour();check('auto',i);travel.cancel()
        }
        return {collisions,n}
      })
      tests+=report.n
      if(report.collisions.length){
        if(count<4)console.log('overlap',id,JSON.stringify(report.collisions[0]))
        issues.push([id,report.collisions]);count++
      }
    }
  }
  console.log(tests,'layouts',issues.length,'problem groups',errors.slice(0,3))
  writeFileSync(folder+'/report.json',JSON.stringify({tests,issues,errors},null,2))
  assert.equal(issues.length+errors.length,0)
}finally{await browser.close()}
