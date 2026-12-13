import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
  for(const [width,height] of [[1440,900],[393,852]]){
    const page=await b.newPage({viewport:{width,height},isMobile:width<700,hasTouch:width<700})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,700))})
    page.on('response',res=>{if(res.status()>=400)errors.push(res.url()+': '+res.status())})
    const act=name=>page.locator('[data-action="'+name+'"]:visible').first().click({timeout:3800})
    const snap=async i=>{await page.waitForTimeout(240);await page.screenshot({path:'.local/qa/trail'+width+'-'+i+'.jpg',quality:90})}
    await page.goto('http://127.0.0.1:5196/',{waitUntil:'domcontentloaded'})
    await page.waitForSelector('#curtain.gone',{state:'attached'})
    const migration=await page.evaluate(async()=>{
      const {Journal}=await import('/src/ui/memory.ts')
      const key='yuxi-visits-v1',previous=localStorage.getItem(key)
      try{
        localStorage.setItem(key,JSON.stringify({visits:{qinghua:[1,2,3,4],ailao:[0,2,3],shimen:[1,2],nanen:[1,3],fuxian:[2,3],mingxing:[0,2],nieer:[2],fossils:[0,2],zhega:[1],lijiashan:[0],xiushan:[2],qilu:[1],wanyao:[2],gushan:[2,4],park:[1]},favorites:['qinghua']}))
        const log=new Journal()
        log.mark(destinations.find(d=>d.id==='qinghua'),5)
        const saved=new Journal()
        return [saved.visits,[...saved.favorites]]
      }finally{
        if(previous===null)localStorage.removeItem(key)
        else localStorage.setItem(key,previous)
      }
    })
    assert.deepEqual(migration,[{qinghua:[4,3,2,6,5],ailao:[1],caravan:[1,4],shimen:[3,6],nanen:[4,2],fuxian:[3,2],mingxing:[2,0],nieer:[3],fossils:[4,3],zhega:[3],lijiashan:[3],xiushan:[0],qilu:[2],wanyao:[1],gushan:[1,2],park:[1]},['qinghua']])
    await act('map');await snap(0)
    if(width<700){
      await act('map-view')
      await page.locator('[data-county="江川区"]').click({timeout:2500})
      await snap(1)
      await act('map-view')
    }
    await page.fill('input[type=search]','彩灯广场')
    assert.equal(await page.locator('.placeList [data-place=qinghua]').getAttribute('data-spot'),'5')
    if(width<700)await act('map-view')
    await page.locator('.mapLabel[data-place=qinghua][data-spot="5"]').click({timeout:4000})
    await page.waitForFunction(()=>!hud.changing&&app.zone.dest.id==='qinghua'&&travel.current===5)
    assert.equal(new URL(page.url()).hash,'#qinghua/6')
    const steady=await page.evaluate(async()=>{
      app.frozen=true
      const onChange=travel.change,result=[]
      try{
        for(const [id,x,z] of [['mingxing',-5.4134,23.2682],['lijiashan',-1.6905,-1.163]]){
          await app.visit(destinations.find(d=>d.id===id));hud.bindPlace(0)
          Object.assign(app.pose,{x,z})
          const log=[]
          travel.change=e=>{if(e.type==='visit')log.push(e.index)}
          for(let i=0;i<15;i++)travel.tick(1/60)
          result.push([app.zone.nav.open(x,z),log.length,travel.current])
          travel.change=onChange
        }
      }finally{travel.change=onChange;app.frozen=false}
      return result
    })
    assert(steady.every(([open,n,i])=>open&&n===1&&(i===1||i===2)),JSON.stringify(steady))
    await act('map')
    await page.fill('input[type=search]','花腰')
    assert(await page.locator('.placeList .destination').count()>0)
    await page.fill('input[type=search]','')
    await page.locator('[data-tab="trails"]').click()
    await snap(2)
    if(width<700){await act('map-view');await snap(3);await act('map-view')}
    await page.locator('.placeList [data-route="0"]').click()
    await page.waitForSelector('#modeTip.run')
    await snap(4)
    await act('pauseRoute')
    assert(await page.evaluate(()=>travel.paused))
    await act('nextStop')
    await page.waitForFunction(()=>!hud.changing&&app.zone.dest.id==='nieer')
    await snap(5)
    await act('backStop')
    await page.waitForFunction(()=>!hud.changing&&app.zone.dest.id==='fuxian')
    const plan=await page.evaluate(async()=>{
      const {routes}=await import('/src/routes.ts')
      return {
        trails:routes.map(r=>r.stops.map(d=>d.id)),
        ids:destinations.map(d=>d.id),
        n:destinations.reduce((n,d)=>n+d.spots.length,0)
      }
    })
    assert(plan.ids.length>=33&&plan.trails.length>=8&&plan.n>=157)
    const count=process.argv.includes('--all')?plan.trails.length:1
    const coverage=new Set()
    for(let route=0;route<count;route++){
      if(route){
        await act('map')
        await page.locator('[data-tab="trails"]').click()
        await page.locator('[data-trail="'+route+'"]').click()
        await page.locator('.placeList [data-route="'+route+'"]').click()
        await page.waitForFunction(()=>!hud.changing&&travel.tour)
      }
      const result=await page.evaluate(async expected=>{
        app.frozen=true
        const visited=[]
        for(let j=0;j<expected;j++){
          const {dest}=app.zone
          let k=0
          while(!hud.changing&&travel.tour&&k++<8000){
            travel.tick(1/32)
          }
          visited.push([dest.id,hud.log.count(dest),dest.spots.length,k])
          const deadline=performance.now()+10000
          while(hud.changing&&performance.now()<deadline)await new Promise(r=>setTimeout(r,31))
        }
        app.frozen=false
        return {visited,done:!travel.tour&&!hud.journey,stats:app.stats()}
      },plan.trails[route].length)
      console.log(width,'route',route+1,result.done,result.visited.map(([id])=>id).join(' / '),result.stats.textures,'textures')
      assert(result.done&&result.visited.every(p=>p[1]===p[2]))
      assert.deepEqual(result.visited.map(s=>s[0]),plan.trails[route])
      for(const [id] of result.visited)coverage.add(id)
    }
    if(count===plan.trails.length){
      assert.deepEqual([...coverage].sort(),[...plan.ids].sort())
      const visits=await page.evaluate(()=>destinations.reduce((n,d)=>n+hud.log.count(d),0))
      console.log(width,'total visits',visits)
      assert.equal(visits,plan.n)
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{console.log(errors);await b.close()}
