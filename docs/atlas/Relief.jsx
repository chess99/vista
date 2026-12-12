import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Minus, Plus, LocateFixed, Mountain, MapPin, Compass } from 'lucide-react'
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

function geometry(safe, place) {
  const { area } = place
  const ratio = area.ratio || 1
  const coords = [...area.nodes.map((n) => [n.x, n.y]), ...area.lines.flatMap((l) => l.points)]
  const xs = coords.map((v) => v[0]),
    ys = coords.map((v) => v[1])
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...ys),
    b = Math.max(...ys)
  const rect = safe.getBoundingClientRect()
  const width = Math.min((rect.width * 0.79) / (r - l), (rect.height * 0.78 * ratio) / (b - t))
  return {
    width,
    height: width / ratio,
    x: rect.x + rect.width / 2 - ((l + r) / 2) * width,
    y: rect.y + rect.height / 2 - (((t + b) / 2) * width) / ratio,
  }
}

export function Relief({ place, state, preview, onSource, change }) {
  const safe = useRef(null)
  const [view, setView] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState([0, 0])
  const [selected, setSelected] = useState(null)
  const pointers = useRef(new Map())
  const area = place.area
  function reset() {
    setZoom(1)
    setPan([0, 0])
    setSelected(null)
  }
  useLayoutEffect(() => {
    const fit = () => {
      setView(geometry(safe.current, place))
      reset()
    }
    const observer = new ResizeObserver(fit)
    observer.observe(safe.current)
    fit()
    return () => observer.disconnect()
  }, [place, preview])
  useEffect(() => setSelected(null), [state.layer])
  const adjust = (f) => setZoom((z) => clamp(z * f, 0.79, 3.5))
  const layer = place.layers[state.layer]
  const vx =
    view &&
    view.x +
      pan[0] +
      (1 - zoom) * (safe.current.getBoundingClientRect().left + safe.current.clientWidth / 2 - view.x)
  const vy =
    view &&
    view.y +
      pan[1] +
      (1 - zoom) * (safe.current.getBoundingClientRect().top + safe.current.clientHeight / 2 - view.y)
  const paths = area.lines.map((line, i) => {
    const active = layer.ways ? layer.ways.includes(line.osm) : layer.type === line.type
    const d =
      'M' + line.points.map(([x, y]) => (1000 * x).toFixed(2) + ',' + (1000 * y).toFixed(2)).join('L')
    return (
      <g key={i} className={line.type + ' ' + (active ? 'primary-line' : 'ghost-line')}>
        <path d={d} className="road-outline" />
        <path d={d} />
      </g>
    )
  })
  const move = (e) => {
    const all = pointers.current,
      prev = all.get(e.pointerId)
    if (!prev) return
    const x = e.clientX,
      y = e.clientY
    all.set(e.pointerId, [x, y])
    if (all.size === 2) {
      const [a, b] = [...all].find(([k]) => k !== e.pointerId)[1]
      adjust(Math.hypot(a - x, b - y) / Math.max(10, Math.hypot(a - prev[0], b - prev[1])))
    } else
      setPan(([a, b]) => [
        clamp(a + x - prev[0], -view.width * zoom * 0.33, view.width * zoom * 0.33),
        clamp(b + y - prev[1], -view.height * zoom * 0.33, view.height * zoom * 0.33),
      ])
  }
  const label = selected === null ? null : area.nodes[selected]
  const origin = area.nodes[layer.base]
  const peak = area.nodes[0]
  const metres = view
    ? [50, 100, 200, 500, 1000, 2000, 5000].find((n) => (n * view.width * zoom) / area.width >= 39) ||
      5000
    : 0
  return (
    <section className="map-view">
      <img className="underlay" src={place.map} alt="" />
      <div className="map-pad" ref={safe} />
      <div
        className="map-grab"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pointers.current.set(e.pointerId, [e.clientX, e.clientY])
          setSelected(null)
        }}
        onPointerMove={move}
        onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
        onWheel={(e) => adjust(Math.exp(-e.deltaY * 0.0018))}
        onDoubleClick={reset}
      >
        {view && (
          <div
            className="map-plane"
            style={{ left: vx, top: vy, width: view.width * zoom, height: view.height * zoom }}
          >
            <img
              className="hills"
              src={place.map}
              alt={place.title + '等高线地形图'}
              draggable="false"
            />
            <svg className="network" viewBox="0 0 1000 1000" preserveAspectRatio="none">
              {paths}
              {layer.type === 'bearing' && (
                <line
                  x1={origin.x * 1000}
                  x2={peak.x * 1000}
                  y1={origin.y * 1000}
                  y2={peak.y * 1000}
                  vectorEffect="non-scaling-stroke"
                  stroke="#fff2b2"
                  strokeWidth="2.6"
                  strokeDasharray="6 6"
                />
              )}
            </svg>
            {area.nodes.map((p, i) => {
              const isPeak = ['卡瓦格博', '冈仁波齐', '孔雀山'].includes(p.label)
              return (
                <button
                  className={
                    'map-label node-' +
                    i +
                    (isPeak ? ' summit' : '') +
                    (i === selected || i === layer.base ? ' marked' : '')
                  }
                  key={p.label}
                  style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    const idx = place.layers.findIndex((l) => l.base === i)
                    if (idx >= 0 && idx !== state.layer) change({ layer: idx })
                    else setSelected((v) => (v === i ? null : i))
                  }}
                >
                  <i>{isPeak ? <Mountain size={15} /> : <MapPin size={14} />}</i>
                  <span>{p.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
      <div className="map-tools">
        <span>
          <Compass size={21} />
          <b>N</b>
        </span>
        <button aria-label="放大地图" onClick={() => adjust(1.3)}>
          <Plus />
        </button>
        <button aria-label="缩小地图" onClick={() => adjust(1 / 1.3)}>
          <Minus />
        </button>
        <button aria-label="地图复位" onClick={reset}>
          <LocateFixed />
        </button>
      </div>
      {label && (
        <button className="coordinate" onClick={() => setSelected(null)}>
          {label.label}　{label.lat.toFixed(4)}° N　{label.lon.toFixed(4)}° E
        </button>
      )}
      <button className="map-data" onClick={onSource}>
        {view && (
          <span
            className="map-ruler"
            style={{ width: Math.round((metres * view.width * zoom) / area.width) }}
          >
            {metres >= 1000 ? metres / 1000 + ' km' : metres + ' m'}
          </span>
        )}
        {place.id === 'lake' ? '©swisstopo' : '地形 USGS · Mapzen'}　© OpenStreetMap
      </button>
    </section>
  )
}
