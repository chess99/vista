import { chromium } from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1270,height:790}})
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1200))})
try{
await page.goto('http://127.0.0.1:5196/'+(process.argv[2]||''),{waitUntil:'domcontentloaded'})
await page.waitForFunction(()=>window.app?.frames>1)
console.log(await page.evaluate(()=>{
  const {nav,dest}=app.zone
  const report=dest.spots.map(({title,pos},i)=>{
    const a=nav.nearest(pos),b=nav.nearest(dest.spots[(i+1)%dest.spots.length].pos)
    const t=performance.now(),route=a&&b&&nav.route(a,b)
    return {title,pos,valid:nav.open(...pos),floor:+nav.height(...pos).toFixed(2),n:route?.length??null,ms:Math.round(performance.now()-t)}
  })
  return report
}))
for(const [i,pose] of [[0,[0,92,48,[0,0,0]]],[1,[0,10,82,[0,3,0]]],[2,[-1,3,23,[0,1,-10]]],[3,[0,3.3,22,[-3,2,-10]]]]){
  await page.evaluate(([x,y,z,p])=>{app.place([x,z],p,y,true);app.draw(.03,true)},pose)
  await page.waitForTimeout(140)
  await page.screenshot({path:'.local/qa/nav'+i+'.jpg',quality:90})
}
}finally{await browser.close()}
