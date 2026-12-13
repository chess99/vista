import './style.css'
import './ui/hud.css'
import './ui/vista.css'
import { initialLight } from './ui/vista'
import { loadTexture } from './render/assets'
import { Travel } from './travel'
import { Engine, prepareScene } from './engine'
import { destinations } from './places'
import { HUD, readURL } from './ui/hud'
import { gallery } from './ui/gallery'
import { viewURL } from './ui/map'

const curtain = document.querySelector<HTMLElement>('#curtain')!
const progress = curtain.querySelector('progress')!
const { dest, index } = readURL()
async function start() {
  const canvas = document.querySelector('canvas')!
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: 'high-performance',
  })
  if (!gl || !window.DecompressionStream) {
    gallery(dest, index, '三维漫游需要支持 WebGL 2 和数据解压的浏览器。')
    return
  }
  document.querySelector('#loadingPlace')!.textContent = dest.name
  curtain.style.setProperty('--backdrop', 'url("' + viewURL(dest, index, initialLight()) + '")')
  const light = initialLight()
  const advance = (n: number) => (progress.value = n)
  const [build] = await Promise.all([
    prepareScene(dest, advance),
    light === 'day' ? null : loadTexture(light === 'night' ? 'stars' : 'gold').catch(() => null),
  ])
  const app = new Engine(canvas)
  const travel = new Travel(app, () => {})
  if (initialLight() !== 'day')
    await app.sky.change(initialLight(), true).catch(() => app.sky.change('day', true))
  await app.visit(dest, index, advance, build)
  const hud = new HUD(app, travel, index)
  if (import.meta.env.DEV) Object.assign(window, { app, destinations, travel, hud })
  curtain.classList.add('gone')
  if (navigator.xr)
    void import('./xr').then(({ detectXR }) => detectXR(app, travel, hud)).catch(() => {})
  let lost = 0
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    app.frozen = true
    travel.release()
    hud.toast('正在恢复三维画面')
    lost = window.setTimeout(() => {
      const recovery = document.createElement('button')
      recovery.id = 'recovery'
      recovery.className = 'pill'
      recovery.textContent = '重新加载场景'
      recovery.onclick = () => location.reload()
      document.querySelector('#hud')?.appendChild(recovery)
    }, 4900)
  })
  canvas.addEventListener('webglcontextrestored', () => {
    clearTimeout(lost)
    document.querySelector('#recovery')?.remove()
    app.renderer.shadowMap.enabled = true
    app.renderer.shadowMap.autoUpdate = false
    app.renderer.shadowMap.needsUpdate = true
    app.resize()
    app.frozen = false
  })
}
start().catch((error) => {
  console.error(error)
  gallery(dest, index, '三维资源未能完整加载，当前可浏览各地风景。')
})
