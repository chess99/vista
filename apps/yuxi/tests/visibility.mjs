import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const data=[],errors=[]
try{
  const p=await browser.newPage({viewport:{width:940,height:586}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await p.goto('http://127.0.0.1:5196/',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.app?.frames>1)
  const keys=await p.evaluate(()=>destinations.map(d=>d.id))
  for(const key of keys){
    const result=await p.evaluate(async id=>{
      app.frozen=true
      const d=destinations.find(s=>s.id===id)
      if(app.zone.dest!==d)await app.visit(d)
      const gl=app.renderer.getContext()
      const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
      const a=new Uint8Array(W*H*4),b=new Uint8Array(W*H*4)
      const results=[]
      for(let i=0;i<=d.spots.length;i++){
        app.goto(i%d.spots.length)
        if(i===d.spots.length){app.pose.yaw+=2.1;app.pose.y+=7;app.pose.pitch=-.46}
        app.draw(0,true)
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a)
        const full=app.stats().triangles
        app.dirty=true
        app.draw(0,false)
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b)
        const culled=app.stats().triangles
        let mismatches=0,mae=0
        for(let k=0;k<a.length;k+=4){
          const dif=Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2])
          if(dif>12)mismatches++
          mae+=dif
        }
        const changed=mismatches/(W*H)
        results.push({full,culled,changed,mae:mae/(3*W*H)})
      }
      return results
    },key)
    console.log(key,result[0].full,result[0].culled,'max Δ%',(100*Math.max(...result.map(v=>v.changed))).toFixed(3))
    data.push({key,result})
  }
  const frames=data.flatMap(v=>v.result),sum=k=>frames.reduce((n,v)=>n+v[k],0)
  console.log(frames.length,'frames,',Math.round((1-sum('culled')/sum('full'))*100)+'% fewer triangles.')
  writeFileSync('.local/qa/visibility.json',JSON.stringify(data,null,2))
  assert.deepEqual(errors,[])
  assert(frames.every(v=>v.changed<.0007))
}finally{await browser.close()}
