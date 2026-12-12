import type { Weather } from '../data/place.ts'
import type { AreaId } from '../data/catalog.ts'

// 所有声部由本机合成。双层低通风声、岸边细浪、雨滴与少量白昼鸟鸣。
export class Ambience {
  private ctx = new AudioContext()
  private bus = this.ctx.createGain()
  private wind = this.ctx.createBiquadFilter()
  private rain = this.ctx.createGain()
  private birds = this.ctx.createGain()
  private timer = 0
  private disposed = false
  private place: AreaId
  constructor(id: AreaId) {
    this.place = id
    const ctx = this.ctx
    this.bus.gain.value = 0
    this.bus.connect(ctx.destination)
    const noise = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const channel = noise.getChannelData(ch)
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
    }
    const layer = (
      filter: BiquadFilterNode,
      gain: GainNode,
      rate: number,
      volume: number,
      amp: number,
    ) => {
      const src = ctx.createBufferSource()
      src.buffer = noise
      src.loop = true
      src.playbackRate.value = rate
      src.connect(filter).connect(gain).connect(this.bus)
      gain.gain.value = volume
      if (amp) {
        const lfo = ctx.createOscillator(),
          scale = ctx.createGain()
        scale.gain.value = amp
        lfo.frequency.value = rate * 0.092
        lfo.connect(scale).connect(gain.gain)
        lfo.start()
      }
      src.start()
    }
    this.wind.type = 'lowpass'
    this.wind.frequency.value = 410
    layer(this.wind, ctx.createGain(), 0.76, 0.46, 0.082)
    const surf = ctx.createBiquadFilter()
    surf.type = 'bandpass'
    surf.frequency.value = 1260
    surf.Q.value = 0.73
    layer(
      surf,
      ctx.createGain(),
      1.24,
      id === 'lake' ? 0.048 : id === 'meili' ? 0.026 : 0.014,
      id === 'lake' ? 0.018 : 0.009,
    )
    const rain = ctx.createBiquadFilter()
    rain.type = 'highpass'
    rain.frequency.value = 800
    layer(rain, this.rain, 1.48, 0, 0)
    this.birds.connect(this.bus)
    this.birds.gain.value = 0
    this.chirp()
  }
  private chirp = () => {
    if (this.disposed) return
    const ctx = this.ctx
    const f = 1750 + Math.random() * 1050
    for (let i = 0; i < 2 + Math.round(Math.random()); i++) {
      const o = ctx.createOscillator(),
        g = ctx.createGain()
      const t = ctx.currentTime + 0.7 + i * 0.166
      o.frequency.setValueAtTime(f * 0.9, t)
      o.frequency.exponentialRampToValueAtTime(f * 1.27, t + 0.056)
      o.frequency.exponentialRampToValueAtTime(f * (0.93 + i * 0.05), t + 0.125)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.013, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.144)
      o.connect(g).connect(this.birds)
      o.start(t)
      o.stop(t + 0.15)
    }
    this.timer = window.setTimeout(this.chirp, 5100 + Math.random() * 9000)
  }
  async play() {
    await this.ctx.resume()
    if (!this.disposed) this.bus.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.27)
  }
  set(weather: Weather, day: boolean) {
    const t = this.ctx.currentTime
    this.rain.gain.setTargetAtTime(weather === 'rain' ? 0.095 : 0, t, 0.5)
    this.wind.frequency.setTargetAtTime(
      weather === 'snow'
        ? 690
        : weather === 'rain'
          ? 510
          : this.place === 'kongque'
            ? 490
            : this.place === 'kailash'
              ? 565
              : 360,
      t,
      0.8,
    )
    this.birds.gain.setTargetAtTime(
      day && this.place !== 'kailash' && weather !== 'rain' && weather !== 'snow' ? 0.67 : 0,
      t,
      0.3,
    )
  }
  dispose() {
    this.disposed = true
    clearTimeout(this.timer)
    this.bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.068)
    setTimeout(() => void this.ctx.close(), 350)
  }
}
