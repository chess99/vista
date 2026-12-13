import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { resolve } from 'node:path'

const exe = process.env.BLENDER || [
  'D:/Programs/Blender Foundation/Blender 5.3/blender.exe',
  'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe',
  '/Applications/Blender.app/Contents/MacOS/Blender',
].find(existsSync) || 'blender'
mkdirSync('.local/models', { recursive:true })
const result = spawnSync(exe,['--background','--factory-startup','--python-exit-code','1','--python',resolve('scripts/landmarks.py')],{stdio:'inherit'})
if(result.error) throw result.error
if(result.status) process.exit(result.status)
mkdirSync('public/models', {recursive:true})
mkdirSync('outputs/Blender', {recursive:true})
copyFileSync('.local/workshop.blend','outputs/Blender/模型库.blend')
for(const file of readdirSync('.local/models').filter(f=>f.endsWith('.glb'))) {
  const data = readFileSync('.local/models/'+file)
  const packed = gzipSync(data,{level:9})
  writeFileSync('public/models/'+file+'.gz',packed)
  console.log(file, (data.length/1024).toFixed(1), '→', (packed.length/1024).toFixed(1),'KiB')
}
