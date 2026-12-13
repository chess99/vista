import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const args=process.argv.slice(2),lite=args.includes('--lite'),wanted=args.filter(a=>!a.startsWith('--'))
const reports=[],errors=[]
try{
  const page=await browser.newPage({viewport:lite?{width:393,height:852}:{width:1346,height:800},isMobile:lite,hasTouch:lite})
  page.on('pageerror',m=>errors.push(m.message))
  await page.goto('http://127.0.0.1:5196/#'+(wanted[0]??'qinghua'),{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.app?.frames>1)
  const ids=wanted.length?wanted:await page.evaluate(()=>destinations.map(d=>d.id))
  for(const key of ids){
    const report=await page.evaluate(async key=>{
      app.frozen=true
      const d=destinations.find(d=>d.id===key)
      if(app.zone.dest!==d)await app.visit(d)
      travel.change=undefined;travel.say=()=>{}
      const z=app.zone,users=z.group.children.filter(o=>o.children.some(c=>c.isSkinnedMesh))
      if(!users.length)return
      const dt=1/30,eye=app.camera.position.clone()
      const num=x=>+x.toFixed(3)
      const offsets=[0,4.32,10.61,16.08,24.517,36.311]
      let min=10000,minFront=10000,n=0,hidden=0,blocked=0,snaps=0,peak=0
      const worst={},episodes=[],clip=[]
      for(const [i] of d.spots.entries())for(const offset of offsets){
        travel.reset(i);travel.startTour()
        const last=users.map(()=>null)
        for(let j=1;travel.tour&&(j===1||travel.target!==null)&&j<3300;j++){
          travel.tick(dt)
          const p=app.pose,t=j*dt+offset
          eye.set(p.x,p.y,p.z);z.passing.observe(eye,t)
          for(const a of z.animate)a(t,dt)
          for(const [k,user] of users.entries()){
            const q=user.position
            if(!user.visible){hidden++;continue}
            const x=q.x-p.x,v=q.z-p.z
            const dist=Math.hypot(x,v),near=Math.abs(q.y+1.65-p.y)<.582
            const pose=[i,num(j*dt),offset,k,num(q.x),num(q.z)]
            if(near&&dist<min){min=dist;worst.near=pose}
            if(near&&dist<minFront&&x*Math.sin(p.yaw)-v*Math.cos(p.yaw)>.89*dist){minFront=dist;worst.front=pose}
            if(near&&dist<.608&&clip.length<9)clip.push([...pose,num(dist)])
            const actor=last[k]
            if(actor){
              const speed=Math.hypot(actor.x-q.x,actor.z-q.z)/dt
              if(speed>peak){peak=speed;worst.fast=pose}
              if(speed>5.76){
                snaps++;if(episodes.length<9)episodes.push([...pose,num(speed)])
              }
            }
            if(!z.nav.open(q.x,q.z,.013))blocked++
            last[k]={x:q.x,z:q.z};n++
          }
        }
        travel.cancel()
      }
      return {key,n,walkers:users.length,min:num(min),minFront:num(minFront),hidden,blocked,snaps,peak:num(peak),worst,episodes,clip}
    },key)
    if(report){
      reports.push(report)
      const {key,min,minFront,hidden,blocked,snaps,peak,n}=report
      console.log(key,n,'nearest',min,'look',minFront,'hidden',hidden,'blocked',blocked,'jumps',snaps,peak)
    }
  }
  mkdirSync('.local/qa',{recursive:true})
  writeFileSync('.local/qa/passing'+(lite?'-lite':'')+'.json',JSON.stringify(reports,null,2))
  assert.deepEqual(errors,[])
  if(args.includes('--strict'))for(const result of reports){
    assert.equal(result.clip.length+result.hidden+result.blocked+result.snaps,0,result.key)
  }
}finally{await browser.close()}
