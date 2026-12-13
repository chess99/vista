import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
if(existsSync('.local/browsers'))process.env.PLAYWRIGHT_BROWSERS_PATH??=resolve('.local/browsers')
const {chromium,firefox,webkit}=await import('playwright')
import assert from 'node:assert/strict'
const dir='.local/qa'
mkdirSync(dir,{recursive:true})
const errors=[]
function enginePath(engine){return existsSync(engine.executablePath())?engine.executablePath():undefined}
const runs=[['fallback',chromium],['recovery',chromium],['firefox',firefox],['webkit',webkit]]
const chosen=process.argv.slice(2)
for(const [label,engine] of runs){
  if(chosen.length&&!chosen.includes(label))continue
  const entry=engine===chromium?{channel:'chrome',args:label==='fallback'?['--disable-webgl']:['--enable-gpu']}:{executablePath:enginePath(engine)}
  if(engine!==chromium&&!entry.executablePath){console.log(label,'not installed');continue}
  let browser
  try{
    browser=await engine.launch({headless:true,...entry,timeout:18000})
    const page=await browser.newPage({viewport:{width:1280,height:790}})
    page.setDefaultTimeout(11000)
    page.on('pageerror',e=>errors.push([label,e.message.slice(0,390)]))
    page.on('console',m=>{if(m.type()==='error')errors.push([label,m.text().slice(0,390)])})
    await page.goto('http://127.0.0.1:5196/#fuxian',{waitUntil:'domcontentloaded'})
    await page.waitForSelector('#curtain.gone,.stillAtlas',{state:'attached',timeout:42000})
    const gallery=!!await page.locator('.stillAtlas').count()
    console.log(label,'active mode',gallery?'gallery':'3D')
    if(label==='fallback')assert(gallery)
    if(label==='recovery')assert(!gallery)
    if(gallery){
      assert(await page.locator('[data-site]').count()>=33)
      assert.equal(await page.locator('[data-site=caravan]').count(),1)
      await page.locator('input').fill('哀牢山')
      await page.locator('[data-site=ailao]').click()
      await page.locator('[data-action=after]').click()
      await page.locator('#stillPhoto').evaluate(img=>img.decode())
      assert.equal(await page.locator('.caption strong').textContent(),'林间石径')
    }else{
      await page.locator('[data-action=map]').click()
      await page.locator('.placeList [data-place=ailao]').click()
      await page.waitForSelector('#curtain.gone',{state:'attached'})
      await page.waitForFunction(()=>location.hash==='#ailao')
      if(label==='recovery'){
        const ext=await page.evaluate(()=>{
          const gl=document.querySelector('canvas').getContext('webgl2')
          window.ext=gl.getExtension('WEBGL_lose_context')
          if(window.ext)window.ext.loseContext()
          return !!window.ext
        })
        if(ext){
          await page.waitForFunction(()=>app.frozen)
          await page.waitForTimeout(200)
          await page.evaluate(()=>window.ext.restoreContext())
          await page.waitForFunction(()=>!app.frozen,undefined,{timeout:16000})
        }
      }
    }
    await page.waitForTimeout(800)
    await page.screenshot({path:dir+'/'+label+'-desktop.jpg',quality:86})
    await page.setViewportSize({width:380,height:793})
    await page.waitForTimeout(480)
    await page.screenshot({path:dir+'/'+label+'-mobile.jpg',quality:86})
    await page.close()
  }catch(e){errors.push([label,e.message.slice(0,580)])}
  finally{if(browser)await browser.close()}
}
console.log('errors',errors.slice(0,8))
assert.equal(errors.length,0)
