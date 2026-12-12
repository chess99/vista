import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { createRenderer, type ScenicRenderer, type VisualState } from '../engine/render'
import { captureRegion, home, moveFrame, zoomFrame, type Frame, type Shutter } from '../engine/framing'
import { sceneFile, type SpotId } from '../data/place'
import { bound } from '../sun'

type Props = {
  state: VisualState
  frame: Frame
  setFrame: (f: Frame) => void
  shutter: React.RefObject<Shutter | null>
  ready: (id: SpotId | null) => void
  hideControls: () => void
  onTap: () => void
  active: boolean
}
export function Scenery({ state, frame, setFrame, shutter, ready, hideControls, onTap, active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loaded, setLoaded] = useState<string | null>(null)
  const file = sceneFile(state.spot, state.season)
  const fadeRef = useRef<HTMLCanvasElement>(null)
  const uploaded = useRef('')
  const sourceSize = useRef({ width: 0, height: 0 })
  const [failed, fail] = useState(false)
  const [revision, retry] = useState(0)
  const [software, setSoftware] = useState(false)
  const renderer = useRef<ScenicRenderer | null>(null)
  const latest = useRef(state)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const origin = useRef({ x: 0, y: 0, at: 0, moved: false })
  const repaint = useRef<() => void>(() => {})
  latest.current = state

  useEffect(() => {
    const canvas = canvasRef.current!
    let ctx: ScenicRenderer
    try {
      ctx = createRenderer(canvas, software)
    } catch {
      if (!software) setSoftware(true)
      else fail(true)
      return
    }
    // 后端重建时旧画布的纹理不可复用。先关掉重绘，再等新图片解码成功。
    uploaded.current = ''
    renderer.current = ctx
    let drawn = false,
      raf = 0,
      paused = false,
      last = 0
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function draw() {
      if (
        !drawn ||
        !canvas.isConnected ||
        !canvas.offsetWidth ||
        sceneFile(latest.current.spot, latest.current.season) !== uploaded.current
      )
        return
      ctx.draw(latest.current, performance.now() / 1000)
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4200000 / (w * h)))
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      draw()
    }
    function loop(now: number) {
      if (paused) return
      const s = latest.current
      const wet = s.weather === 'rain' || s.weather === 'snow'
      const fps = software ? (wet ? 10 : 0) : wet ? 30 : 14
      if (!s.original && !reduced.matches && !document.hidden && now - last > 1000 / fps) {
        if (canvas.offsetWidth) draw()
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    shutter.current = async (ratio) => {
      const { width: w, height: h } = canvas
      const imageSize = sourceSize.current
      const rect = captureRegion(latest.current.crop, w, h, ratio, imageSize.width, imageSize.height)
      const seconds = performance.now() / 1000
      try {
        canvas.width = rect.width
        canvas.height = rect.height
        ctx.draw({ ...latest.current, crop: rect.crop }, seconds)
        // toBlob 在调用时拍下当前缓冲区，编码在线程外完成。
        return new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('jpeg'))), 'image/jpeg', 0.96),
        )
      } finally {
        canvas.width = w
        canvas.height = h
        ctx.draw(latest.current, seconds)
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    repaint.current = () => {
      drawn = true
      draw()
    }
    raf = requestAnimationFrame(loop)
    const loss = (e: Event) => {
      e.preventDefault()
      ready(null)
      setLoaded(null)
      setSoftware(true)
    }
    canvas.addEventListener('webglcontextlost', loss)
    return () => {
      paused = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', loss)
      ctx.dispose()
      renderer.current = null
      shutter.current = null
    }
  }, [shutter, revision, software, ready])
  useEffect(() => {
    const img = new Image()
    const id = state.spot
    let cancelled = false
    fail(false)
    ready(null)
    img.src = file
    img
      .decode()
      .then(() => {
        if (cancelled || !renderer.current) return
        const fade = fadeRef.current,
          canvas = canvasRef.current
        if (
          uploaded.current &&
          fade &&
          canvas &&
          canvas.clientWidth &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          fade.width = canvas.width
          fade.height = canvas.height
          fade.getContext('2d')?.drawImage(canvas, 0, 0)
          fade.animate({ opacity: [1, 0] }, { duration: 430, easing: 'ease-out' })
        }
        sourceSize.current = { width: img.naturalWidth, height: img.naturalHeight }
        renderer.current.load(id, img)
        uploaded.current = file
        repaint.current()
        setLoaded(file)
        ready(id)
      })
      .catch(() => {
        if (!cancelled) fail(true)
      })
    return () => {
      cancelled = true
    }
  }, [file, ready, state.spot, canvasRef, revision, software])
  useEffect(() => {
    if (loaded === file && active) repaint.current()
  }, [state, file, loaded, active])
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return
    hideControls()
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    origin.current = {
      x: e.clientX,
      y: e.clientY,
      at: performance.now(),
      moved: pointers.current.size > 1,
    }
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const all = pointers.current
    const previous = all.get(e.pointerId)
    if (!previous) return
    const w = e.currentTarget.clientWidth,
      h = e.currentTarget.clientHeight
    const { x, y } = previous
    all.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (Math.hypot(origin.current.x - e.clientX, origin.current.y - e.clientY) > 4)
      origin.current.moved = true
    if (all.size === 2) {
      const other = [...all.values()].find((p) => p !== all.get(e.pointerId))!
      const start = Math.hypot(other.x - x, other.y - y)
      const end = Math.hypot(other.x - e.clientX, other.y - e.clientY)
      if (start > 5)
        setFrame(
          zoomFrame(state.spot, frame, w / h, end / start, (other.x + x) / 2 / w, (other.y + y) / 2 / h),
        )
    } else if (all.size === 1 && origin.current.moved) {
      const canMove = state.crop.width < 0.997 || state.crop.height < 0.997
      const f = canMove ? frame : zoomFrame(state.spot, frame, w / h, 1.12)
      setFrame(moveFrame(state.spot, f, w / h, (e.clientX - x) / w, (e.clientY - y) / h))
    }
  }
  function up(e: PointerEvent<HTMLCanvasElement>) {
    const tracked = pointers.current.delete(e.pointerId)
    if (
      tracked &&
      !origin.current.moved &&
      e.type === 'pointerup' &&
      performance.now() - origin.current.at < 450
    )
      onTap()
  }
  function wheel(e: WheelEvent<HTMLCanvasElement>) {
    const { clientWidth: w, clientHeight: h } = e.currentTarget
    const scale = bound(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016), -0.64, 0.64)
    setFrame(zoomFrame(state.spot, frame, w / h, Math.exp(scale), e.clientX / w, e.clientY / h))
  }
  return (
    <div
      className={'scenery' + (active ? '' : ' is-hidden')}
      style={{ backgroundImage: 'url(' + sceneFile(state.spot, state.season, true) + ')' }}
    >
      <canvas
        key={String(software) + revision}
        ref={canvasRef}
        className={loaded && !failed ? 'visible' : ''}
        aria-label="景观画面，可拖动或缩放"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onLostPointerCapture={up}
        onPointerCancel={up}
        onWheel={wheel}
        onDoubleClick={(e) => {
          const { clientWidth: w, clientHeight: h } = e.currentTarget
          setFrame(
            frame.zoom > 1.1
              ? home(state.spot)
              : zoomFrame(state.spot, frame, w / h, 1.7, e.clientX / w, e.clientY / h),
          )
        }}
      />
      <canvas ref={fadeRef} className="changeover" aria-hidden />
      {failed ? (
        <button className="reload" onClick={() => retry((v) => v + 1)}>
          画面载入失败，重新载入
        </button>
      ) : (
        !loaded && <LoaderCircle className="loading spin" aria-label="正在载入风景" />
      )}
    </div>
  )
}
