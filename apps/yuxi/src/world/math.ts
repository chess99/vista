import { Color, Vector3 } from 'three'

export type XZ = [x:number,z:number]
export type Point = [x:number,y:number,z:number]
export type Paint = string | Color
export const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos
export const mix=(a:number,b:number,u:number)=>a+(b-a)*u
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x))
export function ease(a:number,b:number,x:number){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
export const wrap=(a:number)=>Math.atan2(sin(a),cos(a))
export const vec=(...p:Point)=>new Vector3(...p)
export const color=(c:Paint)=>new Color(c)
export const shade=(c:Paint,b:number)=>color(c).multiplyScalar(b)
export const blend=(a:Paint,b:Paint,t:number)=>color(a).lerp(color(b),clamp(t))
export const dist=(a:XZ,b:XZ)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const midpoint=(a:XZ,b:XZ,t=.5):XZ=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
export const polar=(x:number,z:number,r:number,a:number):XZ=>[x+cos(a)*r,z+sin(a)*r]
export function along(a:XZ,b:XZ,u:number,side=0):XZ{
  const d=dist(a,b)||1
  return [mix(a[0],b[0],u)-(b[1]-a[1])*side/d,mix(a[1],b[1],u)+(b[0]-a[0])*side/d]
}
export function segment(x:number,z:number,a:XZ,b:XZ) {
  const dx=b[0]-a[0], dz=b[1]-a[1]
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
}
export function distanceTo(x:number,z:number,path:XZ[]){
  let d=Infinity
  for(let i=1;i<path.length;i++) d=Math.min(d,segment(x,z,path[i-1],path[i]))
  return d
}
export class Random {
  constructor(private s:number){}
  unit(){
    this.s=(Math.imul(1664525,this.s)+1013904223)>>>0
    return this.s/4294967296
  }
  range(a:number,b:number){return mix(a,b,this.unit())}
  pick<T>(list:T[]){return list[Math.floor(this.unit()*list.length)]}
  angle(){return this.unit()*tau}
}
function at(i:number,j:number){
  let h=Math.imul(63121,i)^Math.imul(1807583,j)
  h=Math.imul(h^(h>>>16),0x45d9f3b)
  h=Math.imul(h^(h>>>16),0x45d9f3b)
  return ((h^(h>>>16))>>>0)/2147483648-1
}
export function noise(x:number,z:number){
  const i=Math.floor(x),j=Math.floor(z),a=ease(0,1,x-i),b=ease(0,1,z-j)
  return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b)
}
export function hills(x:number,z:number){
  return noise(x,z)+.5*noise(x*2.1+121,z*2.1)+.25*noise(x*4.3,z*4.3)+.125*noise(x*8.9,z*8.9)
}
