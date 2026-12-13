import { BufferGeometry, CanvasTexture, Mesh, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import geo from '../world/geo.json'
import { clamp, mix, type XZ } from '../world/math'
import type { Destination } from '../world/types'

export const url=(path:string)=>new URL(import.meta.env.BASE_URL+path,document.baseURI).href
const loader=new TextureLoader(),gltf=new GLTFLoader()
const texCache=new Map<string,Promise<Texture>>()
const models=new Map<string,Promise<BufferGeometry>>()
const loaded=new Map<string,Texture>()
const geometry=new Map<string,BufferGeometry>()
const materials=['rock','cedar','sand','meadow','bark','plaster','wood','earth','tiles','pavers','brick','slate','walls','gravel','straw']

const squares:Record<string,Promise<void>>=Object.create(null)
const high=new Uint16Array(geo.width*geo.height)

async function readFile(path:string,expectedSize?:number){
  const response=await fetch(url(path))
  if(!response.ok)throw new Error('资源未能加载 '+path)
  const raw=await response.arrayBuffer(),header=new Uint8Array(raw,0,Math.min(3,raw.byteLength))
  const compressed=header[0]===31&&header[1]===139&&header[2]===8
  const bytes=compressed&&expectedSize!==raw.byteLength
    ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw
  if(expectedSize!==undefined&&bytes.byteLength!==expectedSize)throw new Error('高程数据不完整 '+path)
  return bytes
}
function pixel(lon:number,lat:number):XZ{
  const n=2**geo.zoom
  return [clamp(((lon+180)/360*n-geo.x)*256-.5,0,geo.width-1.01),
    clamp(((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2-geo.y)*256-.5,0,geo.height-1.01)]
}
async function tile(x:number,y:number){
  const path='geo/h'+x+'-'+y+'.bin'
  const bytes=new Uint8Array(await readFile(path,131072))
  for(let j=0;j<256;j++){
    let value=0
    const start=(y*256+j)*geo.width+x*256
    for(let i=0;i<256;i++){
      const q=j*256+i
      value=(value+bytes[q]+(bytes[q+65536]<<8))&65535
      high[start+i]=value
    }
  }
}
export function nearTerrain([lon,lat]:XZ){
  const [x,y]=pixel(lon,lat)
  const extent=196
  const tasks:Promise<void>[]=[]
  const left=Math.max(0,Math.floor((x-extent)/256)),top=Math.max(0,Math.floor((y-extent)/256))
  for(let i=left;i<=Math.min(geo.width/256-1,Math.floor((x+extent)/256));i++){
    for(let j=top;j<=Math.min(geo.height/256-1,Math.floor((y+extent)/256));j++){
      // A disc matching the farthest horizon ring, with padding for bilinear interpolation.
      const dx=x-clamp(x,i*256,i*256+255),dy=y-clamp(y,j*256,j*256+255)
      if(Math.hypot(dx,dy)>extent)continue
      const name=i+'-'+j
      tasks.push(squares[name]??=tile(i,j).catch(error=>{delete squares[name];throw error}))
    }
  }
  return tasks
}
export function heightAt(lon:number,lat:number){
  const [x,y]=pixel(lon,lat)
  const j=Math.floor(x),k=Math.floor(y),i=k*geo.width+j,r=geo.width
  return mix(mix(high[i],high[i+1],x-j),mix(high[i+r],high[i+r+1],x-j),y-k)
}
export function getTexture(name:string){
  const t=loaded.get(name)
  if(!t)throw new Error('Missing surface '+name)
  return t
}
export function loadTexture(name:string){
  if(!texCache.has(name))texCache.set(name,loader.loadAsync(url('materials/'+name+'.webp')).then(tex=>{
    tex.colorSpace=SRGBColorSpace
    tex.wrapS=RepeatWrapping
    if(materials.includes(name)){
      tex.wrapT=RepeatWrapping
      tex.anisotropy=8
    }
    loaded.set(name,tex)
    return tex
  }).catch(e=>{texCache.delete(name);throw e}))
  return texCache.get(name)!
}
export function paintTexture(width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  paint(c.getContext('2d')!)
  const t=new CanvasTexture(c)
  t.colorSpace=SRGBColorSpace
  t.anisotropy=4
  return t
}
export function model(name:string){
  const g=geometry.get(name)
  if(!g)throw new Error('Missing GLB '+name)
  return g
}
async function fetchModel(name:string){
  const buffer=await readFile('models/'+name+'.glb.gz')
  const result=await gltf.parseAsync(buffer,'')
  const obj=result.scene.children[0] as Mesh
  const g=obj.geometry
  g.userData.shared=true
  geometry.set(name,g)
  return g
}
export async function preload(dest:Destination,progress?:(t:number)=>void){
  const tasks:Promise<unknown>[]=[...nearTerrain(dest.coord),
     ...[...materials,'blue'].map(loadTexture),...(dest.assets??[]).map(name=>{
       if(!models.has(name))models.set(name,fetchModel(name).catch(e=>{models.delete(name);throw e}))
       return models.get(name)!
     })]
  let n=0
  await Promise.all(tasks.map(task=>task.then(()=>progress?.(++n/tasks.length))))
  await document.fonts.load('400 32px YuxiBrush').catch(()=>{})
}
