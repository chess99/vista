import assert from 'node:assert/strict'
import { resolve, sep, extname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createServer } from 'node:http'
import { readFileSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const root=resolve(process.argv[2]||'dist')
const offline=pathToFileURL(resolve('outputs/漫游玉溪.html')).href
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
const server=createServer((req,res)=>{
  const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')))
  try{
    if(!file.startsWith(root+sep))throw new Error()
    const body=readFileSync(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':body.length})
    res.end(body)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const site='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[]
mkdirSync('.local/qa',{recursive:true})
try{
  for(const [tag,address,width,height] of [['online',site,1440,900],['offline',offline,875,1261]]){
    const page=await browser.newPage({viewport:{width,height}})
    page.setDefaultTimeout(8200)
    if(tag==='offline')await page.context().setOffline(true)
    page.on('pageerror',err=>{console.error(err.message);errors.push(err.message)})
    page.on('response',r=>{if(r.status()>=400)errors.push([r.url().slice(0,180),r.status()])})
    page.on('requestfailed',r=>{errors.push([r.url().slice(0,108),r.failure()?.errorText])})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,718));errors.push(m.text().slice(0,178))}})
    page.on('request',r=>{if(tag==='offline'&&/^https?:/.test(r.url()))errors.push('Network dependency: '+r.url().slice(0,107))})
    const act=name=>page.locator('[data-action="'+name+'"]:visible').first().click()
    const snap=async name=>{await page.waitForTimeout(360);await page.screenshot({path:'.local/qa/'+tag+name+'.jpg',quality:91})}
    await page.goto(address,{waitUntil:'domcontentloaded'})
    await page.waitForSelector('#curtain.gone',{state:'attached',timeout:26000})
    await page.waitForTimeout(540)
    await snap('0')
    const bg=await page.locator('#curtain').evaluate(node=>getComputedStyle(node,'::before').backgroundImage)
    assert(tag==='offline'?bg.includes('blob:'):bg.includes('/photos/fuxian.webp')&&!bg.includes('/assets/photos/'))
    console.log(tag,await page.evaluate(()=>({
      title:document.title,
      loadedMs:Math.round(performance.now()),
      stats:performance.getEntriesByType('resource').reduce((report,r)=>{
        const id=r.name.includes('/geo/')?'geo':r.name.includes('/materials/')?'textures':r.name.includes('/models/')?'meshes':'others'
        report[id]=(report[id]??0)+r.encodedBodySize
        return report
      },{})
    })))
    await act('map')
    const ids=await page.locator('.placeList .destination').evaluateAll(nodes=>nodes.map(n=>n.dataset.place))
    assert(ids.length>=33&&ids.includes('caravan')&&new Set(ids).size===ids.length)
    await snap('1')
    await act('close')
    for(const id of process.argv.includes('--all')?ids:['qinghua','shimen','lijiashan','nanuo','park','fuxian']){
      await act('map')
      await page.locator('.placeList [data-place="'+id+'"]').click()
      await page.waitForFunction(key=>location.hash==='#'+key&&document.querySelector('#curtain.gone'),id)
      if(id==='lijiashan'||id==='shimen')await snap(id)
    }
    await act('time')
    await page.locator('[data-time=night]').click()
    await page.waitForTimeout(1270)
    await snap('2')
    await act('camera')
    await page.waitForSelector('.photograph img')
    const download=page.waitForEvent('download')
    await page.locator('a[download]').click()
    const photo=await download
    assert((await photo.path())!==null)
    await act('close')
    await act('book')
    await page.locator('[data-book=album]').click()
    await page.waitForSelector('.albumTiles button')
    await act('close')
    console.log(tag,ids.length,'destinations. Download:',photo.suggestedFilename())
    await page.close()
  }
}finally{
  await browser.close();server.close()
  console.log('Errors',errors.slice(0,8))
}
assert.equal(errors.length,0)
