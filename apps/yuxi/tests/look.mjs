import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('.local/qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling']})
const [name='view',w='1500',h='920',hash='',steps='0',mode='day']=process.argv.slice(2)
const page=await browser.newPage({viewport:{width:+w,height:+h}})
page.on('pageerror',e=>console.log('ERROR',e))
page.on('console',m=>{if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,2700))})
await page.goto('http://127.0.0.1:5196/'+hash,{waitUntil:'domcontentloaded'})
try{
  await page.waitForFunction(()=>window.app?.frames>1,{},{timeout:40000})
  await page.evaluate(async t=>{await app.sky.change(t,true);app.draw(.05,true)},mode)
  await page.waitForTimeout(570)
  const status=await page.evaluate(()=>{const gl=app.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');return [ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'',app.pose,app.stats()]})
  console.log(JSON.stringify(status))
  for(const i of steps.split(',')){
    await page.evaluate(n=>{app.goto(+n);app.draw(.016,true)},i)
    await page.waitForTimeout(150)
    await page.screenshot({path:'.local/qa/'+name+i+'.jpg',quality:93})
  }
}finally{
  await browser.close()
}
