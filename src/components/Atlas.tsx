import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  CloudDownload,
  Compass,
  Globe2,
  Heart,
  Info,
  Map,
  MapPin,
  MountainSnow,
  Plus,
  Route,
  Search,
  Sunrise,
  X,
} from 'lucide-react'
import { destinations, coverPath, type AreaId } from '../data/catalog'
import { sceneInfo, trailInfo } from '../data/place'
import { asset } from '../assets'
import { firstScene } from '../personal'
import { useWorld, type Access } from '../world'
import { formatTime } from '../sun'

const words = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·-]+/g, '')
export function Atlas() {
  const w = useWorld()
  const [query, search] = useState('')
  const [filter, selectFilter] = useState(0)
  const [when, setWhen] = useState<Access>('remember')
  const [selected, choose] = useState<AreaId>(w.current?.trip.destination ?? w.available[0])
  const [credit, showCredit] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const place = destinations[selected]
  const memory = w.library.memory[selected]
  const draft = memory ?? firstScene(selected)
  const source = sceneInfo[place.initial.spot]
  const list = (filter === 0 ? w.available : filter === 1 ? w.library.hearts : w.library.recent).filter(
    (id) => w.available.includes(id),
  )
  const matches = list.filter((id) => {
    const d = destinations[id]
    return words(
      [
        d.title,
        d.local,
        d.region,
        d.collection,
        d.theme,
        ...d.aliases,
        ...d.spots.map((s) => sceneInfo[s].name),
        ...d.trails.map((t) => trailInfo[t].name),
      ].join(' '),
    ).includes(words(query))
  })
  const Icon =
    selected === 'meili'
      ? Sunrise
      : place.activity === 'road'
        ? Route
        : place.activity === 'kora'
          ? MountainSnow
          : MapPin
  function pick(id: AreaId) {
    choose(id)
    showCredit(false)
    w.cancel()
  }
  function close() {
    if (w.current || w.busy) w.close()
    else void w.enter(draft)
  }
  useEffect(() => {
    if (w.overlay) return
    const hot = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (query) search('')
        else if (credit) showCredit(false)
        else if (w.current || w.busy) close()
      }
      if (
        document.activeElement === input.current ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing
      )
        return
      if (e.key === '/') {
        e.preventDefault()
        input.current?.focus()
      }
      if (
        matches.length &&
        ['ArrowUp', 'ArrowDown'].includes(e.key) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault()
        const n = matches.indexOf(selected)
        pick(matches[(n + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length])
      }
    }
    window.addEventListener('keydown', hot)
    return () => window.removeEventListener('keydown', hot)
  })
  const frame = w.current?.trip
  const count = w.journeys.list.find((j) => j.id === w.journeys.selected)?.stops.length ?? 0
  const link = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(source.file)
  const sub = memory
    ? '上次 · ' + sceneInfo[draft.trip.spot].name + '  ' + formatTime(draft.trip.minute)
    : place.description
  return (
    <div className="atlas-hub" inert={!!w.overlay}>
      <div className="atlas-cover">
        <img src={asset(coverPath(selected))} alt={place.title} key={selected} />
      </div>
      <div className="atlas-shade" />
      <header className="atlas-head">
        <button
          className="atlas-word"
          onClick={close}
          aria-label={w.current ? '返回当前目的地' : '进入所选目的地'}
        >
          <svg viewBox="0 0 62 42" fill="none" aria-hidden="true">
            <circle cx="45.6" cy="9.4" r="5.35" fill="#FFD192" />
            <path
              d="M2 35 22 5.5 34.8 24.6 41.4 15.4 59 38H48.7L41.2 27.6 34.8 36.4 21.9 17.4 9.1 35H2Z"
              fill="currentColor"
            />
            <path d="M15.8 35 22 25.7 28.5 35Z" fill="currentColor" />
          </svg>
          <strong>远境</strong>
          <b>VISTA</b>
          <i />
          <Globe2 size={17} />
          地图集
        </button>
        <div>
          <button
            className="glass atlas-offline"
            onClick={() => w.show('offline')}
            aria-label="离线地图"
          >
            <CloudDownload size={18} />
            <span>离线地图</span>
          </button>
          <button className="glass" onClick={() => w.show('journal')} aria-label="我的旅程">
            <Bookmark size={17} />
            我的旅程{count > 0 && <b>{count}</b>}
          </button>
        </div>
      </header>
      <aside className="atlas-list glass" aria-label="选择目的地">
        <div className="atlas-list-head">
          <h2>目的地</h2>
          {w.current && (
            <button aria-label="收起目的地" onClick={close}>
              <X size={19} />
            </button>
          )}
        </div>
        <div className="atlas-search">
          <Search size={18} />
          <input
            ref={input}
            aria-label="搜索目的地"
            placeholder="搜索山峰、地区或机位"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && matches[0]) {
                pick(matches[0])
                input.current?.blur()
              }
            }}
          />
          {query ? (
            <button
              aria-label="清空搜索"
              onClick={() => {
                search('')
                input.current?.focus()
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        <div className="atlas-tabs">
          {['全部', '想去', '最近'].map((name, i) => (
            <button key={name} aria-pressed={filter === i} onClick={() => selectFilter(i)}>
              {name}
            </button>
          ))}
        </div>
        <div className="atlas-cards" key={filter + '-' + query}>
          {matches.map((id) => {
            const p = destinations[id],
              liked = w.library.hearts.includes(id)
            return (
              <div key={id} className={'atlas-place' + (selected === id ? ' selected' : '')}>
                <button
                  className="atlas-pick"
                  aria-pressed={id === selected}
                  aria-label={'预览' + p.title}
                  onClick={() => pick(id)}
                >
                  <img alt="" src={asset(coverPath(id, '-sm'))} />
                  <span>
                    <strong>
                      {p.title}
                      {frame?.destination === id && <i title="当前位置" />}
                    </strong>
                    <small>{p.region}</small>
                  </span>
                </button>
                <button
                  className="atlas-heart"
                  aria-label={'想去' + p.title}
                  aria-pressed={liked}
                  onClick={() => w.favorite(id)}
                >
                  <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
                </button>
              </div>
            )
          })}
          {!matches.length && (
            <div className="atlas-none">
              {query ? <Search /> : filter === 1 ? <Heart /> : <Compass />}
              <span>
                {query ? '没有找到相关地点' : filter === 1 ? '还没有收藏的目的地' : '还没有漫游记录'}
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
      <section className="atlas-title" key={selected}>
        <div className="atlas-place-meta">
          <MapPin size={15} />
          {place.region}
          <i />
          <Icon size={16} />
          {place.theme}
        </div>
        <h1>{place.title}</h1>
        <em>{place.local}</em>
        <div className="atlas-caption">{sub}</div>
        <div className="atlas-actions">
          <button className="accent" onClick={() => void w.enter(draft, when)}>
            {memory ? '继续漫游' : '进入漫游'}
            <ArrowUpRight size={17} />
          </button>
          <button className="glass" onClick={() => w.add(draft)}>
            <Plus size={16} />
            加入旅程
          </button>
        </div>
        {frame && selected !== frame.destination && (
          <label className="atlas-sync">
            <select
              aria-label="切换时的时间"
              value={when}
              onChange={(e) => setWhen(e.target.value as Access)}
            >
              <option value="remember">保留各地时间</option>
              <option value="same-date">同日同时 · 当地</option>
              <option value="dawn">同日 · 日出前 20 分钟</option>
            </select>
            <ChevronDown size={14} />
          </label>
        )}
      </section>
      <button
        className="atlas-map glass"
        aria-label="打开区域地形图"
        onClick={() => void w.enter({ ...draft, mode: 'terrain' }, when)}
      >
        <img src={asset(coverPath(selected, '-map'))} alt="" />
        <span>
          <Map size={15} />
          三维地形 <ArrowUpRight size={16} />
        </span>
      </button>
      <div className="atlas-credit">
        {credit && (
          <div className="glass">
            {source.file ? (
              <a target="_blank" rel="noreferrer" href={link}>
                原片 · {source.author} <ArrowUpRight size={13} />
              </a>
            ) : (
              <span>ImageGen · 基于公开地形与卫星影像生成</span>
            )}
            {source.license && (
              <a target="_blank" rel="noreferrer" href={source.license}>
                授权与裁切说明 <ArrowUpRight size={13} />
              </a>
            )}
            <span>{selected === 'lake' ? '©swisstopo' : 'Contains modified Copernicus data'}</span>
          </div>
        )}
        <button aria-expanded={credit} onClick={() => showCredit(!credit)}>
          <Info size={13} />
          {source.file ? source.author : '模拟景观'}
          {!source.file && <Check size={11} />}
        </button>
      </div>
    </div>
  )
}
