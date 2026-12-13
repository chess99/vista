import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.local/qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
let errors=[]
try {
 for(const [width,height] of [[1440,900],[395,854]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<800,isMobile:width<800})
  page.setDefaultTimeout(6200)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())})
  const use=sel=>page.locator(sel).first().click()
  const act=id=>use('[data-action="'+id+'"]')
  const photo=async i=>{await page.waitForTimeout(390); await page.screenshot({path:'.local/qa/ui'+width+'-'+i+'.jpg',quality:88})}
  await page.goto('http://127.0.0.1:5196/',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#curtain.gone',{state:'attached',timeout:20000})
  await page.waitForTimeout(520)
  await photo(0)
  await act('guide');await photo(1)
  await act('fav');await act('close')
  await act('map');await photo(2)
  if(width<800){await act('map-view');await photo(3)}
  await act('close')
  await act('book');await photo(4);await use('[data-book="liked"]')
  assert.equal(await page.locator('.memoryList button').count(),1)
  await act('close')
  await act('help');await photo(5);await act('close')
  await act('camera');await page.waitForSelector('.photograph img');await photo(6);await act('close')
  await act('book');await use('[data-book="album"]');await page.waitForSelector('.albumTiles button');await act('close')
  await act('flight');await photo(7);await act('flight')
  await act('time');await use('[data-time=dusk]');await page.waitForTimeout(1400);await photo(8)
  await act('sound');await act('sound')
  await act('next');await photo(9);await act('prev')
  await act('tour');await page.waitForTimeout(625);await act('tour')
  console.log(width,await page.evaluate(()=>[app.stats(),travel.tour,app.pose]))
  await page.close()
 }
}finally{
 await browser.close()
 console.log('errors',errors)
 if(errors.length)process.exitCode=1
}
