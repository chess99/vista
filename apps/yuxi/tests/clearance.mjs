import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,channel:'chrome'})
const data={},errors=[]
const lite=process.argv.includes('--lite')
try{
  const page=await browser.newPage({viewport:lite?{width:393,height:852}:{width:1192,height:732},isMobile:lite,hasTouch:lite})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,470))})
  const requested=process.argv.slice(2).filter(a=>!a.startsWith('--'))
  await page.goto('http://127.0.0.1:5196/#'+(requested[0]??'fuxian'),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  const ids=requested.length?requested:await page.evaluate(()=>destinations.map(d=>d.id))
  for(const id of ids){
    const record=await page.evaluate(async id=>{
      app.frozen=true
      if(app.zone.dest.id!==id)await app.visit(destinations.find(d=>d.id===id))
      const {scan}=await import('/tests/clearance-scan.js')
      return scan(app,travel)
    },id)
    console.log(id,record.samples,'near',record.problems.length,'step',record.footing.length,JSON.stringify(record.problems.slice(0,3)),JSON.stringify(record.footing.slice(0,2)))
    data[id]=record
    mkdirSync('.local/qa/clearance',{recursive:true})
    writeFileSync('.local/qa/clearance/'+id+(lite?'-lite':'')+'.json',JSON.stringify(record))
  }
  if(process.argv.includes('--strict'))for(const [id,result] of Object.entries(data)){
    assert.deepEqual(result.problems,[],id+' 镜头遮挡')
    assert.deepEqual(result.footing,[],id+' 落脚点')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
