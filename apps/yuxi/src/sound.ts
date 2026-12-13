import type { Destination, TimeOfDay } from './world/types'
import { Random, tau } from './world/math'

interface Layer { gain:GainNode; filter:BiquadFilterNode }
export class Ambience {
  private ctx?:AudioContext
  private mix?:GainNode
  private rng=new Random(83466)
  private layers:Layer[]=[]
  private night=false
  private water=false
  private town=false
  private timer=0
  enabled=false
  constructor(){
    document.addEventListener('visibilitychange',()=>{
      if(!this.ctx)return
      if(document.hidden)void this.ctx.suspend()
      else if(this.enabled)void this.ctx.resume()
    })
  }
  private build(){
    const ctx=this.ctx=new AudioContext()
    const mix=this.mix=ctx.createGain()
    mix.gain.value=0;mix.connect(ctx.destination)
    const len=ctx.sampleRate*15
    const buffer=ctx.createBuffer(2,len,ctx.sampleRate)
    for(let ch=0;ch<2;ch++){
      const samples=buffer.getChannelData(ch)
      let prev=0,slow=0
      for(let i=0;i<len;i++){
        const next=this.rng.range(-1,1)
        prev=.934*prev+.066*next
        slow=.988*slow+.012*next
        samples[i]=prev*.64+slow*.79+next*.13
      }
    }
    for(let i=0;i<3;i++){
      const source=ctx.createBufferSource()
      source.loop=true;source.buffer=buffer;source.playbackRate.value=.68+i*.26
      const filter=ctx.createBiquadFilter()
      filter.type=i===0?'lowpass':'bandpass';filter.Q.value=i===1?.42:.36
      const gain=ctx.createGain();gain.gain.value=0
      const surf=ctx.createOscillator()
      surf.frequency.value=[.071,.143,.221][i]
      const amp=ctx.createGain()
      amp.gain.value=[.012,.036,.019][i]
      surf.connect(amp).connect(gain.gain);surf.start()
      source.connect(filter).connect(gain).connect(mix)
      source.start(0,i*3.7)
      this.layers.push({gain,filter})
    }
  }
  place(d:Destination,t:TimeOfDay){
    this.night=t==='night'
    this.water=d.theme==='湖泊'||['shimen','longquan','nanen','caravan'].includes(d.id)
    this.town=d.theme==='古镇'||d.theme==='人文'
    if(!this.ctx)return
    const freqs=[this.town?265:410,this.water?1350:700,this.night?4100:this.town?1800:3300]
    const gains=[.32,this.water?(d.id==='shimen'?.38:d.id==='nanen'?.58:.19):.055,this.water?.096:.041]
    this.layers.forEach(({gain,filter},i)=>{
      gain.gain.setTargetAtTime(gains[i],this.ctx!.currentTime,.38)
      filter.frequency.setTargetAtTime(freqs[i],this.ctx!.currentTime,.45)
    })
  }
  async toggle(d:Destination,t:TimeOfDay){
    if(!this.ctx)this.build()
    const ctx=this.ctx!
    await ctx.resume()
    this.enabled=!this.enabled
    this.place(d,t)
    this.mix!.gain.setTargetAtTime(this.enabled?.73:0,ctx.currentTime,.22)
    clearTimeout(this.timer)
    if(this.enabled)this.sing()
    else this.timer=window.setTimeout(()=>{if(!this.enabled)void ctx.suspend()},1440)
    return this.enabled
  }
  private nextDrum=0
  private rhythm=0
  note(index:number){
    if(!this.enabled||!this.ctx||!this.mix)return
    if(index<0){
      const t=this.ctx.currentTime
      if(t<this.nextDrum)return
      const beat=this.rhythm++%8
      this.nextDrum=t+([0,2,5].includes(beat)?.421:.211)
      const bass=[0,3,5].includes(beat)
      for(const [f,a] of [[bass?170:257,bass?.16:.071],[398,.031]]){
        const osc=this.ctx.createOscillator(),vol=this.ctx.createGain()
        osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.51,t+.093)
        vol.gain.setValueAtTime(a,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.34)
        osc.connect(vol).connect(this.mix);osc.start(t);osc.stop(t+.38)
      }
      return
    }
    const freq=261.625*Math.pow(2,Math.floor(index/7)+[0,2,4,5,7,9,11][index%7]/12)
    const t=this.ctx.currentTime
    for(const [k,power] of [[1,.17],[2,.056],[3,.022],[4,.019],[6,.009]]){
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain()
      osc.frequency.value=freq*k*(1+.00017*k)
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(power,t+.014)
      gain.gain.exponentialRampToValueAtTime(power*.41,t+.091)
      gain.gain.exponentialRampToValueAtTime(.00001,t+2.1/Math.sqrt(k))
      osc.connect(gain).connect(this.mix)
      osc.start(t);osc.stop(t+2.12)
    }
  }
  private sing=()=>{
    if(!this.ctx||!this.enabled)return
    const ctx=this.ctx,r=this.rng,panner=ctx.createStereoPanner()
    panner.pan.value=r.range(-.83,.83)
    panner.connect(this.mix!)
    const f=this.night?r.range(2910,3670):r.range(1510,2520)
    const count=Math.round(r.range(2,this.night?11:5))
    for(let j=0;j<count;j++){
      const t=ctx.currentTime+j*(this.night?.12:.219),length=this.night?.05:r.range(.089,.194)
      const tone=ctx.createOscillator(),vol=ctx.createGain()
      const bend=this.night?1.07:r.range(1.18,1.57)
      tone.frequency.setValueAtTime(f,t);tone.frequency.exponentialRampToValueAtTime(f*bend,t+length*.59)
      tone.frequency.exponentialRampToValueAtTime(f*(1+.16*Math.sin(j*tau/3.8)),t+length)
      vol.gain.setValueAtTime(.00001,t)
      vol.gain.exponentialRampToValueAtTime((this.night?.009:.016)*r.range(.5,1),t+.017)
      vol.gain.exponentialRampToValueAtTime(.00001,t+length)
      tone.connect(vol).connect(panner);tone.start(t);tone.stop(t+length+.01)
      if(j===count-1)tone.onended=()=>panner.disconnect()
    }
    this.timer=window.setTimeout(this.sing,this.night?r.range(1860,3400):r.range(4100,this.town?17400:10700))
  }
}
