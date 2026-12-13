import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const lite=process.argv.includes('--lite')
const args=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const ids=args.length?args:['qinghua','fuxian','ailao','fossils','nanuo']
const viewport=lite?{width:393,height:852}:{width:1536,height:923}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[],report=[]
try{
  const page=await browser.newPage({viewport,isMobile:lite,hasTouch:lite,deviceScaleFactor:lite?2.5:1})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,420))})
  await page.goto('http://127.0.0.1:5196/#'+ids[0],{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>2,undefined,{timeout:65000})
  for(const id of ids){
    const data=await page.evaluate(async id=>{
      app.frozen=true
      const dest=destinations.find(d=>d.id===id)
      if(app.zone.dest!==dest)await app.visit(dest)
      const gl=app.renderer.getContext()
      const context=gl.getExtension('WEBGL_debug_renderer_info')
      const gpu=context&&gl.getParameter(context.UNMASKED_RENDERER_WEBGL)
      const buf=new Uint8Array(4)
      const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      const frames=36
      const unique=new Set(),triangles={},sizes={}
      let geometry=0,vertices=0
      app.zone.group.traverse(o=>{
        const g=o.geometry
        if(!g||unique.has(g)||!o.isMesh)return
        unique.add(g)
        const n=g.attributes.position.count
        let bytes=(g.index?.array.byteLength??0)+(o.instanceMatrix?.array.byteLength??0)+(o.instanceColor?.array.byteLength??0)
        for(let a of Object.values(g.attributes))bytes+=a.array.byteLength
        vertices+=n;geometry+=bytes
        triangles[o.name]=(triangles[o.name]??0)+(g.index?.count??n)/3*(o.isInstancedMesh?o.count:1)
        sizes[o.name]=(sizes[o.name]??0)+bytes
      })
      const draws=[]
      for(const i of new Set([0,Math.floor(dest.spots.length*.5),dest.spots.length-1])){
        app.goto(i)
        app.draw(.016,true);app.draw(.016);sync()
        const t=performance.now()
        const initial=app.pose.yaw
        let calls=0,tris=0
        for(let j=0;j<frames;j++){
          app.pose.yaw=initial+Math.sin(j*.11)*.373
          app.draw(1/60)
          const stat=app.stats()
          tris+=stat.triangles;calls+=stat.calls
        }
        sync()
        draws.push({i,ms:+((performance.now()-t)/frames).toFixed(2),tris:Math.round(tris/frames),calls:Math.round(calls/frames)})
      }
      const bySize=t=>Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,11)
      return {id,gpu,pixels:[gl.drawingBufferWidth,gl.drawingBufferHeight],initial:app.timings,draws,vertices,
        programs:app.stats().programs,geometry:+(geometry/1048576).toFixed(2),largest:bySize(sizes),triangles:bySize(triangles)}
    },id)
    report.push(data)
    console.log(id,data.geometry+' MiB',data.vertices,'vertices',data.draws.map(d=>d.ms+'ms').join(' / '),data.programs,'programs')
    assert(data.draws.every(d=>Number.isFinite(d.ms)&&d.tris>800))
  }
  mkdirSync('.local/qa',{recursive:true})
  writeFileSync('.local/qa/budget-'+(lite?'mobile':'desktop')+'.json',JSON.stringify(report,null,2))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
