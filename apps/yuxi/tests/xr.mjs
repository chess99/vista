import {readFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const sim=['node_modules/iwer/build/iwer.min.js','.local/xr/node_modules/iwer/build/iwer.min.js'].find(existsSync)
if(!sim)throw new Error('安装测试工具 npm install --prefix .local/xr iwer@2.9.2')
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[]
try{
  const page=await b.newPage({viewport:{width:1420,height:854}})
  page.setDefaultTimeout(9000)
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,990));if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,800))})
  page.on('pageerror',m=>{console.log('pageerror',m.message);errors.push(m.message)})
  await page.addInitScript({content:readFileSync(sim,'utf-8')+`
    document.addEventListener('DOMContentLoaded',()=>{
      const device=window.device=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true})
      device.installRuntime({forceInstall:true})
      device.position.set(0,1.65,0)
      device.controllers.right.position.set(.27,1.28,-.31)
      device.controllers.right.quaternion.set(-.21,0,0,.9777)
    })
  `})
  await page.goto('http://127.0.0.1:5196/?lite#fuxian',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>!!window.hud?.flyingVR,undefined,{timeout:26000})
  await page.locator('[data-action=help]').click()
  await page.locator('[data-action=vr]').click()
  await page.waitForFunction(()=>app.renderer.xr.isPresenting)
  await page.waitForTimeout(700)
  await page.screenshot({path:'.local/qa/vr.jpg',quality:87})
  const before=await page.evaluate(()=>({eyes:app.renderer.xr.getCamera().cameras.length,p:{...app.pose},frames:app.frames}))
  console.log('Session',before)
  assert.equal(before.eyes,2)
  async function button(key){
    await page.evaluate(key=>device.controllers.right.updateButtonValue(key,1),key)
    await page.waitForTimeout(250)
    await page.evaluate(key=>device.controllers.right.updateButtonValue(key,0),key)
    await page.waitForTimeout(375)
  }
  // The first view at Jinshatan faces water. A trigger over the lake is invalid.
  const water=await page.evaluate(()=>app.scene.children.filter(o=>o.geometry?.type==='RingGeometry'&&o.visible).length)
  assert.equal(water,0)
  await button('trigger')
  assert.deepEqual(await page.evaluate(()=>({...app.pose})),before.p)
  // Point back towards dry ground, then wait for the destination ring.
  await page.evaluate(()=>{
    const yaw=.9/2,tilt=-.33/2
    device.controllers.right.quaternion.set(Math.cos(yaw)*Math.sin(tilt),Math.sin(yaw)*Math.cos(tilt),
      -Math.sin(yaw)*Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt))
  })
  await page.waitForFunction(()=>app.scene.children.some(o=>o.geometry?.type==='RingGeometry'&&o.visible))
  const ring=await page.evaluate(()=>{
    const m=app.scene.children.find(o=>o.geometry?.type==='RingGeometry'&&o.visible)
    return [m.position.x,m.position.z]
  })
  await button('trigger')
  const stepped=await page.evaluate(()=>({...app.pose}))
  console.log('Select',stepped)
  assert(Math.hypot(stepped.x-before.p.x,stepped.z-before.p.z)>.2)
  assert(Math.hypot(stepped.x-ring[0],stepped.z-ring[1])<.003)
  await button('squeeze')
  const spot=await page.evaluate(()=>[travel.current,app.pose.x,app.pose.z])
  console.log('Squeeze',spot);assert.equal(spot[0],1)
  const yaw0=await page.evaluate(()=>{device.controllers.right.updateAxes('thumbstick',1,0);return app.pose.yaw})
  await page.waitForTimeout(370)
  const yaw1=await page.evaluate(()=>{device.controllers.right.updateAxes('thumbstick',0,0);return app.pose.yaw})
  assert(Math.abs(Math.abs(yaw1-yaw0)-Math.PI/6)<.002)
  await page.evaluate(()=>app.renderer.xr.getSession().end())
  await page.waitForFunction(()=>!app.renderer.xr.isPresenting&&travel.enabled)
  await page.waitForTimeout(350)
  const state=await page.evaluate(()=>[app.frames>10,app.camera.parent===app.scene,Math.abs(app.camera.aspect-innerWidth/innerHeight)<.005,app.zone.nav.open(app.pose.x,app.pose.z)])
  console.log('Returned',state)
  assert(state.every(Boolean))
  assert.deepEqual(errors,[])
}finally{await b.close()}
