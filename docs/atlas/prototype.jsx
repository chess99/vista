import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ArrowLeft,
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  Heart,
  Info,
  Map,
  MapPin,
  MapPinned,
  MountainSnow,
  Plus,
  Route,
  Search,
  Sunrise,
  Sunset,
  Trash2,
  X,
} from 'lucide-react'
import { baseAt, bearingBetween, defaults, light, lookup, places, selection, sourceUrl } from './catalog'
import { Relief } from './Relief'
import './atlas.css'

const key = 'vista.atlas.design.1'
function encodeView(p, s) {
  return {
    date: s.date,
    mode: s.map ? 'terrain' : 'photo',
    photoKey: p.photos[s.scene]?.file,
    layerKey: p.layers[s.layer].key || p.layers[s.layer].type,
  }
}
function decodeView(p, item) {
  const d = defaults(p)
  if (!item) return d
  const scene = p.photos.findIndex((v) => v.file === item.photoKey)
  const layer = p.layers.findIndex((v) => (v.key || v.type) === item.layerKey)
  const validDate = /^20\d\d-\d\d-\d\d$/.test(item.date) && Number.isFinite(Date.parse(item.date))
  return {
    map: !p.photos.length || item.mode === 'terrain',
    date: validDate ? item.date : d.date,
    scene: Math.max(0, scene),
    layer: Math.max(0, layer),
  }
}
function persist(data) {
  const memory = Object.fromEntries(
    Object.entries(data.memory).map(([id, s]) => [id, encodeView(lookup[id], s)]),
  )
  const stops = data.stops.map((s) => ({ ...s, settings: encodeView(lookup[s.id], s.settings) }))
  localStorage.setItem(key, JSON.stringify({ ...data, memory, stops }))
}
function restore() {
  const start = { active: null, heart: [], recent: [], memory: {}, stops: [] }
  try {
    const value = JSON.parse(localStorage.getItem(key))
    if (
      !value ||
      !Array.isArray(value.stops) ||
      !Array.isArray(value.heart) ||
      !Array.isArray(value.recent) ||
      !value.memory
    )
      return start
    const memory = Object.fromEntries(
      Object.entries(value.memory)
        .filter(([id]) => Object.hasOwn(lookup, id))
        .map(([id, s]) => [id, decodeView(lookup[id], s)]),
    )
    const stops = value.stops
      .filter((s) => Object.hasOwn(lookup, s.id))
      .map((s) => ({ ...s, settings: decodeView(lookup[s.id], s.settings) }))
    return {
      ...start,
      ...value,
      memory,
      active: Object.hasOwn(lookup, value.active) ? value.active : null,
      stops,
    }
  } catch {
    return start
  }
}
const topicIcons = { meili: Sunrise, kongque: Route, kailash: MountainSnow, lake: MapPin }
const activeClass = (value) => (value ? ' active' : '')
const searchable = (term) =>
  term
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·-]+/g, '')
const external = (link, text) => (
  <a href={link} target="_blank" rel="noreferrer">
    {text} <ArrowUpRight size={12} />
  </a>
)

function Brand() {
  return (
    <div className="brand">
      <svg viewBox="0 0 62 42" fill="none" aria-hidden="true">
        <circle cx="45.6" cy="9.4" r="5.35" fill="#FFD192" />
        <path
          d="M2 35 22 5.5 34.8 24.6 41.4 15.4 59 38H48.7L41.2 27.6 34.8 36.4 21.9 17.4 9.1 35H2Z"
          fill="currentColor"
        />
        <path d="M15.8 35 22 25.7 28.5 35Z" fill="currentColor" />
      </svg>
      <strong>远境</strong>
      <span>VISTA</span>
    </div>
  )
}
function Atlas({ data, selected, choose, toggle, close, inputRef }) {
  const [query, search] = useState('')
  const [filter, selectFilter] = useState(0)
  let list =
    filter === 0
      ? places
      : (filter === 1 ? data.heart : data.recent).map((id) => lookup[id]).filter(Boolean)
  const matches = list.filter((p) =>
    searchable(
      [p.title, p.local, p.region, p.tag, p.sub, p.keywords, ...p.area.nodes.map((n) => n.label)].join(
        ' ',
      ),
    ).includes(searchable(query)),
  )
  return (
    <aside className="directory glass">
      <div className="panel-head">
        <h2>目的地</h2>
        <button className="round" aria-label="收起目的地" onClick={close}>
          <X />
        </button>
      </div>
      <div className="find">
        <Search size={18} />
        <input
          ref={inputRef}
          aria-label="搜索目的地"
          placeholder="搜索山峰、地区或机位"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) choose(matches[0].id)
          }}
        />
        {query ? (
          <button
            aria-label="清空搜索"
            onClick={() => {
              search('')
              inputRef.current.focus()
            }}
          >
            <X size={16} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </div>
      <div className="tabs">
        {['全部', '想去', '最近'].map((name, i) => (
          <button
            key={name}
            className={activeClass(filter === i)}
            aria-pressed={filter === i}
            onClick={() => selectFilter(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="results" key={filter + '-' + query}>
        {matches.map((p) => (
          <div key={p.id} className={'destination' + activeClass(selected === p.id)}>
            <button
              className="row-body"
              aria-label={'预览' + p.title}
              aria-pressed={selected === p.id}
              onClick={() => choose(p.id)}
            >
              <img src={p.photos[0]?.src || p.map} alt="" />
              <span className="loc-name">
                <strong>
                  {p.title}
                  {data.active === p.id && <i className="current-dot" title="当前位置" />}
                </strong>
                <small>{p.region}</small>
              </span>
            </button>
            <button
              className={'heart' + activeClass(data.heart.includes(p.id))}
              aria-pressed={data.heart.includes(p.id)}
              aria-label={'想去' + p.title}
              onClick={() => toggle(p.id)}
            >
              <Heart size={17} fill={data.heart.includes(p.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        ))}
        {!matches.length && (
          <div className="empty">
            {query ? <Search /> : filter === 1 ? <Heart /> : <Compass />}
            <span>
              {query ? '没有找到相关地点' : filter === 1 ? '收藏想去的目的地' : '还没有漫游记录'}
            </span>
            <button
              onClick={() => {
                search('')
                selectFilter(0)
              }}
            >
              浏览全部
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
function Solar({ place, state, change }) {
  const times = light(place, state.date, state)
  return (
    <div className="light">
      <label title="预览日期">
        <CalendarDays size={16} />
        <span>{state.date.replaceAll('-', '.')}</span>
        <ChevronDown size={13} />
        <input
          type="date"
          aria-label="预览日期"
          min="2000-01-01"
          max="2099-12-31"
          value={state.date}
          onChange={(e) => {
            if (e.currentTarget.validity.valid && /^20\d\d-\d\d-\d\d$/.test(e.target.value))
              change({ date: e.target.value })
          }}
        />
      </label>
      <i />
      <span>
        <Sunrise size={18} />
        日出 <b>{times.rise}</b>
      </span>
      <span>
        <Sunset size={18} />
        日落 <b>{times.set}</b>
      </span>
      <small>{times.label} · 当地时间</small>
    </div>
  )
}
function ScenePicker({ place, state, change }) {
  return (
    <div className="picks">
      {place.photos.map((p, i) => (
        <button
          key={p.name}
          className={'shot' + activeClass(!state.map && state.scene === i)}
          aria-label={p.name}
          aria-pressed={!state.map && state.scene === i}
          onClick={() => change({ map: false, scene: i })}
        >
          <img src={p.src} alt="" />
          <span>{p.name}</span>
        </button>
      ))}
      <button className="shot" aria-label="区域地形" onClick={() => change({ map: true })}>
        <img src={place.map} alt="" />
        <span>
          <Map size={14} />
          区域地形
        </span>
      </button>
    </div>
  )
}
function Dialog({ title, children, close, type }) {
  const ref = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    const box = ref.current
    const handle = (e) => {
      if (e.key !== 'Tab') return
      const all = [...box.querySelectorAll('button:not(:disabled),a,input')].filter(
        (el) => el.offsetWidth,
      )
      if (e.shiftKey && (document.activeElement === all[0] || document.activeElement === box)) {
        e.preventDefault()
        all.at(-1)?.focus()
      } else if (!e.shiftKey && document.activeElement === all.at(-1)) {
        e.preventDefault()
        all[0]?.focus()
      }
    }
    box.focus()
    box.addEventListener('keydown', handle)
    return () => {
      box.removeEventListener('keydown', handle)
      previous?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <div
      className="scrim"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={'modal glass ' + type}
      >
        <div className="panel-head">
          <h2>{title}</h2>
          <button className="round" onClick={close} aria-label="关闭弹窗">
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
function Journal({ stops, add, save, visit, close, selected }) {
  function move(i, d) {
    const result = [...stops]
    result.splice(i + d, 0, ...result.splice(i, 1))
    save(result)
  }
  const [pending, confirm] = useState(null)
  const canAdd = !stops.some((row) => row.id === selected.id)
  return (
    <Dialog type="journal" title="我的旅程" close={close}>
      <div className="stops">
        {!stops.length ? (
          <div className="empty">
            <Route />
            <h3>还没有安排目的地</h3>
          </div>
        ) : (
          stops.map((item, i) => {
            const p = lookup[item.id],
              s = item.settings
            return (
              <React.Fragment key={item.id}>
                {i > 0 && (
                  <div className="transfer">
                    <i />
                    {lookup[stops[i - 1].id].region.split(' · ')[0] !== p.region.split(' · ')[0]
                      ? '跨地区 · 交通待安排'
                      : '交通待安排'}
                  </div>
                )}
                <div className="stop">
                  <div className="index">{String(i + 1).padStart(2, '0')}</div>
                  <button
                    className="stop-body"
                    onClick={() => visit(item)}
                    aria-label={'前往' + p.title}
                  >
                    <img src={s.map ? p.map : p.photos[s.scene].src} alt="" />
                    <span>
                      <strong>{p.title}</strong>
                      <small>{selection(p, s)}</small>
                    </span>
                  </button>
                  <div className="order">
                    <button disabled={i === 0} aria-label={'上移' + p.title} onClick={() => move(i, -1)}>
                      <ArrowUp size={15} />
                    </button>
                    <button
                      disabled={i + 1 === stops.length}
                      aria-label={'下移' + p.title}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                  <div className="stop-bottom">
                    <label>
                      <CalendarDays size={14} />
                      <span>{item.day || '设置到访日期'}</span>
                      <input
                        type="date"
                        min="2000-01-01"
                        max="2099-12-31"
                        aria-label={p.title + '到访日期'}
                        value={item.day || ''}
                        onChange={(e) => {
                          if (e.target.validity.valid)
                            save(stops.map((v, j) => (i === j ? { ...v, day: e.target.value } : v)))
                        }}
                      />
                    </label>
                    {pending === item.id ? (
                      <div className="remove">
                        <button
                          onClick={() => {
                            save(stops.filter((_, j) => j !== i))
                            confirm(null)
                          }}
                        >
                          确认移除
                        </button>
                        <button onClick={() => confirm(null)}>取消</button>
                      </div>
                    ) : (
                      <button
                        className="trash"
                        aria-label={'移除' + p.title}
                        onClick={() => confirm(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  {item.day && stops.slice(0, i).some((r) => r.day && r.day > item.day) && (
                    <small className="conflict">到访日期早于前一站</small>
                  )}
                </div>
              </React.Fragment>
            )
          })
        )}
      </div>
      <div className="journal-footer">
        <button className="action accent" onClick={canAdd ? add : close}>
          {canAdd ? (
            <>
              <Plus size={17} />
              加入{selected.title}
            </>
          ) : (
            <>
              继续探索
              <ArrowUpRight size={16} />
            </>
          )}
        </button>
      </div>
    </Dialog>
  )
}
function Credits({ place, state, close }) {
  return (
    <Dialog type="credits" title="影像与地图" close={close}>
      <div className="credits-inner">
        <h3>{place.title}</h3>
        {place.photos.map((p) => (
          <div className="credit-line" key={p.file}>
            <span>{p.name}</span>
            {external(sourceUrl(p), p.by)}
            {external(
              'https://creativecommons.org/licenses/by-sa/' + p.license + '/',
              'CC BY-SA ' + p.license,
            )}
          </div>
        ))}
        {place.photos.length > 0 && (
          <p>
            实拍资料来自 Wikimedia
            Commons，经缩放、转码和取景裁切。所选日期用于计算当地日出日落，照片保留拍摄时的景观。
          </p>
        )}
        <h3>地理数据</h3>
        <p>
          {place.id === 'lake'
            ? external(
                'https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices',
                '©swisstopo',
              )
            : external(
                'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
                'Mapzen Terrain Tiles · USGS SRTM / GMTED2010',
              )}
        </p>
        <p>
          {external(
            'https://www.openstreetmap.org/copyright',
            '© OpenStreetMap contributors · ODbL 1.0',
          )}
        </p>
        <p>
          地形图按北向上绘制，比例尺为近似值。图示地形、地标与路线仅供辨识方位。出行前需确认当地开放、交通及通行规定。
        </p>
        <p>
          日照参考点为{baseAt(place, state).label}，时区为 {place.timeZone}
          。日出、日落按天文地平线计算，未计山体遮挡与实际天气。
        </p>
        <p>旅程和收藏保存在当前浏览器。</p>
      </div>
    </Dialog>
  )
}
function App() {
  const [data, setData] = useState(restore)
  const [browsing, browse] = useState(!data.active)
  const [candidate, setCandidate] = useState(data.active || 'meili')
  const [draft, setDraft] = useState(() => data.memory[candidate] || defaults(lookup[candidate]))
  const [dialog, show] = useState(null)
  const [storageError, warn] = useState(false)
  const inputRef = useRef(null)
  const id = browsing ? candidate : data.active || 'meili'
  const place = lookup[id]
  const state = browsing ? draft : data.memory[id] || defaults(place)
  const photo = place.photos[state.scene]
  const layer = place.layers[state.layer]
  const sight =
    layer.type === 'bearing' ? bearingBetween(baseAt(place, state), place.area.nodes[0]) : null
  const previous = data.stops.find((s) => s.id === id)
  const changed = previous && selection(place, previous.settings) !== selection(place, state)
  const addLabel = !previous ? (
    <>
      <Plus size={16} />
      加入旅程
    </>
  ) : changed ? (
    <>
      <Bookmark size={16} />
      更新此站
    </>
  ) : (
    <>
      <Check size={16} />
      已加入旅程
    </>
  )
  const Icon = topicIcons[id]
  const set = (patch) => setData((old) => ({ ...old, ...patch }))
  function change(patch) {
    if (browsing) setDraft((v) => ({ ...v, ...patch }))
    else set({ memory: { ...data.memory, [id]: { ...state, ...patch } } })
  }
  function choose(next) {
    if (!lookup[next]) return
    setCandidate(next)
    setDraft(data.memory[next] || defaults(lookup[next]))
  }
  function enter(next = id, settings = state) {
    set({
      active: next,
      memory: { ...data.memory, [next]: settings },
      recent: [next, ...data.recent.filter((p) => p !== next)].slice(0, 12),
    })
    browse(false)
    setCandidate(next)
    show(null)
  }
  function switcher() {
    if (browsing) {
      if (data.active) {
        setCandidate(data.active)
        browse(false)
      } else enter()
    } else {
      choose(data.active)
      browse(true)
    }
  }
  function toggle(next) {
    set({
      heart: data.heart.includes(next) ? data.heart.filter((h) => h !== next) : [next, ...data.heart],
    })
  }
  function add() {
    if (!previous) set({ stops: [...data.stops, { id, settings: state, day: '' }] })
    else if (changed)
      set({ stops: data.stops.map((s) => (s.id === id ? { ...s, settings: state } : s)) })
    show('trip')
  }
  useEffect(() => {
    try {
      persist(data)
    } catch {
      warn(true)
    }
  }, [data])
  useEffect(() => {
    const handle = (e) => {
      if (e.key === 'Escape') {
        if (dialog) show(null)
        else if (browsing) switcher()
        else if (state.map && photo) change({ map: false })
        else switcher()
        return
      }
      if (
        dialog ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.isComposing ||
        document.activeElement?.tagName === 'INPUT'
      )
        return
      if (e.key === '/') {
        e.preventDefault()
        if (!browsing) switcher()
        requestAnimationFrame(() => inputRef.current?.focus())
      }
      if (!browsing && photo && !state.map && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        change({
          scene:
            (state.scene + place.photos.length + (e.key === 'ArrowLeft' ? -1 : 1)) % place.photos.length,
        })
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  return (
    <main
      className={
        'experience ' + id + (browsing ? ' browsing' : ' inside') + (state.map ? ' terrain' : ' scenic')
      }
    >
      {state.map ? (
        <Relief
          key={'map-' + id}
          place={place}
          state={state}
          change={change}
          preview={browsing}
          onSource={() => show('info')}
        />
      ) : (
        <div className="backdrop">
          <img key={photo.name} src={photo.src} alt={place.title + ' · ' + photo.name} />
        </div>
      )}
      <div className="fade" />
      <header>
        <div className="left-group">
          <Brand />
          <i />
          <button
            className="location"
            aria-label={browsing ? '关闭目的地地图集' : '切换目的地'}
            aria-expanded={browsing}
            onClick={switcher}
          >
            <Globe2 size={17} />
            <span>{browsing ? '地图集' : place.title}</span>
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="header-end">
          {!browsing && (
            <button
              className={'glass favorite' + activeClass(data.heart.includes(id))}
              aria-label="想去"
              aria-pressed={data.heart.includes(id)}
              onClick={() => toggle(id)}
            >
              <Heart size={18} fill={data.heart.includes(id) ? 'currentColor' : 'none'} />
            </button>
          )}
          <button className="glass journal-button" onClick={() => show('trip')} aria-label="我的旅程">
            <Bookmark size={17} />
            我的旅程{data.stops.length > 0 && <span>{data.stops.length}</span>}
          </button>
        </div>
      </header>
      {browsing && (
        <Atlas
          data={data}
          selected={candidate}
          choose={choose}
          inputRef={inputRef}
          close={switcher}
          toggle={toggle}
        />
      )}
      {state.map && !browsing ? (
        <div className="map-card glass">
          <button className="back" onClick={() => (photo ? change({ map: false }) : switcher())}>
            <ArrowLeft size={16} />
            {photo ? '返回风景' : '目的地'}
          </button>
          <h2>{place.title}</h2>
          <div className="map-options">
            {place.layers.length === 1 ? (
              <span className="single-legend">
                <i />
                {layer.name}
              </span>
            ) : (
              place.layers.map((l, i) => (
                <button
                  className={activeClass(i === state.layer)}
                  key={l.name}
                  onClick={() => change({ layer: i })}
                  aria-pressed={i === state.layer}
                >
                  <i className={l.type} />
                  {l.name}
                </button>
              ))
            )}
          </div>
          {sight && (
            <div className="bearing-stats">
              卡瓦格博<b>方位 {sight.az}°</b>
              <b>直线 {sight.km} km</b>
            </div>
          )}
          <p>{layer.caption}</p>
          <Solar place={place} state={state} change={change} />
          <button className="action accent" onClick={add}>
            {addLabel}
          </button>
        </div>
      ) : (
        <section className="hero" key={'hero-' + id}>
          <div className="eyebrow">
            <MapPin size={15} />
            {place.region}
            <i />
            <Icon size={15} />
            {place.tag}
          </div>
          <h1>{place.title}</h1>
          <div className="local">{place.local}</div>
          {browsing ? (
            <>
              <div className="summary">
                <span>{data.memory[id] ? '上次停留 · ' + selection(place, state) : place.sub}</span>
              </div>
              <div className="buttons">
                <button className="action accent" onClick={() => enter()}>
                  {state.map ? '查看地形' : data.memory[id] ? '继续漫游' : '进入漫游'}{' '}
                  <ArrowUpRight size={17} />
                </button>
                <button className="action add glass" onClick={add}>
                  {addLabel}
                </button>
              </div>
            </>
          ) : (
            <>
              <Solar place={place} state={state} change={change} />
              <div className="buttons">
                <button className="action accent" onClick={add}>
                  {addLabel}
                </button>
                <button className="action glass" onClick={() => change({ map: true })}>
                  <MapPinned size={16} />
                  {place.mapAction || place.layers[0].name}
                </button>
              </div>
            </>
          )}
        </section>
      )}
      {!state.map && browsing && (
        <button
          className="peek-map glass"
          aria-label="查看区域地形图"
          onClick={() => enter(id, { ...state, map: true })}
        >
          <img src={place.map} alt="" />
          <div>
            <Map size={15} />
            区域地形 <ArrowUpRight size={15} />
          </div>
        </button>
      )}
      {!state.map && !browsing && <ScenePicker place={place} state={state} change={change} />}
      {!state.map && (
        <button className="source" onClick={() => show('info')}>
          <Info size={13} /> {photo.by}　·　CC BY-SA {photo.license}
        </button>
      )}
      {storageError && (
        <div role="status" className="failure">
          浏览器无法保存，下次打开时设置会重置。
        </div>
      )}
      {dialog === 'trip' && (
        <Journal
          selected={place}
          stops={data.stops}
          add={add}
          save={(stops) => set({ stops })}
          visit={(s) => enter(s.id, { ...s.settings, date: s.day || s.settings.date })}
          close={() => show(null)}
        />
      )}
      {dialog === 'info' && <Credits place={place} state={state} close={() => show(null)} />}
    </main>
  )
}
createRoot(document.getElementById('atlas')).render(<App />)
