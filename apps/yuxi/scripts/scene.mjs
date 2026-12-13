import { createServer } from 'vite'
import { chromium } from 'playwright'
import { existsSync, mkdirSync, writeFileSync, appendFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const exe=process.env.BLENDER||[
  'D:/Programs/Blender Foundation/Blender 5.3/blender.exe',
  'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe',
  '/Applications/Blender.app/Contents/MacOS/Blender'
].find(existsSync)||'blender'
const keys=process.argv.slice(2).filter(p=>!p.startsWith('--'))
if(!keys.length)keys.push('fuxian')
if(keys.some(k=>!/^[a-z0-9]+$/.test(k)))throw new Error('请指定地图编号')
mkdirSync('.local/scenes',{recursive:true})
mkdirSync('outputs/Blender',{recursive:true})
if(process.argv.includes('--all')&&process.argv.includes('--reuse')){
  const ids=readdirSync('.local/scenes').filter(k=>/^[a-z0-9]+\.json$/.test(k)).map(f=>f.slice(0,-5))
  if(!ids.length)throw new Error('请先生成场景缓存')
  keys.splice(0,keys.length,...ids)
}
if(!process.argv.includes('--reuse')){
  const server=await createServer({
    configFile:false,cacheDir:'.local/scene-vite',logLevel:'warn',
    optimizeDeps:{include:['three','three/addons/exporters/GLTFExporter.js','three/addons/loaders/GLTFLoader.js','lucide']},
    server:{host:'127.0.0.1',port:5248,hmr:false}
  })
  await server.listen()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']})
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}})
    p.on('pageerror',m=>console.error(m.message))
    p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
    let file
    await p.exposeFunction('sendGLB',chunk=>appendFileSync(file,Buffer.from(chunk,'base64')))
    await p.goto(server.resolvedUrls.local[0]+'#'+keys[0],{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>window.app?.frames>0,undefined,{timeout:45000})
    if(process.argv.includes('--all')){
      const ids=await p.evaluate(()=>window.destinations.map(d=>d.id))
      keys.splice(0,keys.length,...ids)
    }
    for(const id of keys){
      const output=resolve('.local/scenes',id)
      file=output+'.glb'
      writeFileSync(file,Buffer.alloc(0))
      const metadata=await p.evaluate(async key=>{
        const {extract}=await import('/scripts/extract-scene.js')
        return await extract(window.app,window.destinations,key)
      },id)
      writeFileSync(output+'.json',JSON.stringify(metadata,null,2))
      console.log(id,metadata.name,metadata.cameras.length,'cameras,',(statSync(file).size/1e6).toFixed(1),'MB GLB')
    }
  }finally{
    await browser.close()
    await server.close()
  }
}
if(!process.argv.includes('--glb-only'))for(const id of keys){
  const result=spawnSync(exe,['--background','--factory-startup','--python-exit-code','1','--python',resolve('scripts/scene.py'),'--',id,...process.argv.filter(a=>['--render','--verify','--draft','--stage'].includes(a))],{stdio:'inherit',windowsHide:true})
  if(result.error)throw result.error
  if(result.status)process.exit(result.status)
}
