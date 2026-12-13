import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Footprints,
  Layers,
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
import { destinations, coverPath, restoreId, type AreaId } from '../data/catalog'
import { sceneInfo, trailInfo } from '../data/place'
import { asset } from '../assets'
import { firstScene } from '../personal'
import { useWorld, type Access } from '../world'
import { formatTime } from '../sun'

import {
  latestWalk,
  normalize,
  onlineEdition,
  periods,
  regionName,
  searchWalks,
  siteOf,
  sites,
  validWalk,
  walkAt,
  walkCover,
  walkStill,
  walkUrl,
  type Walk,
} from '../walks'
import { recents } from '../../shared/records'
type Choice = AreaId | 'yuxi' | Walk
const feature = [walkAt('fuxian'), walkAt('qinghua', 5), walkAt('ailao', 1), walkAt('nanuo')]
const keyOf = (c: Choice) => (typeof c === 'string' ? c : c.site + '-' + c.index)

function mountainMatch(id: AreaId, q: string) {
  const d = destinations[id]
  return [
    d.title,
    d.local,
    d.region,
    d.collection,
    d.theme,
    ...d.aliases,
    ...d.spots.map((s) => sceneInfo[s].name),
    ...d.trails.map((t) => trailInfo[t].name),
  ].some((field) => normalize(field).includes(q))
}
function describe(c: Choice) {
  if (c === 'yuxi')
    return {
      name: regionName,
      sub: '三维步行 · ' + sites.length + ' 站',
      thumb: './covers/yuxi-sm.webp',
      label: regionName,
    }
  if (typeof c === 'string') {
    const d = destinations[c]
    return { name: d.title, sub: d.region, thumb: asset(coverPath(c, '-sm')), label: d.title }
  }
  const d = siteOf(c)
  return {
    name: d.name,
    sub: '玉溪 · ' + d.spots[c.index].title,
    thumb: walkStill(c),
    label: d.name + ' · ' + d.spots[c.index].title,
  }
}
export function Atlas() {
  const w = useWorld(),
    online = onlineEdition()
  const [query, search] = useState('')
  const [filter, selectFilter] = useState(0)
  const [selected, choose] = useState<Choice>(
    () =>
      w.walk ??
      (online && validWalk(recents()[0]) ? 'yuxi' : (w.current?.trip.destination ?? w.available[0])),
  )
  const [featureWalk, preview] = useState<Walk>(() => w.walk ?? latestWalk() ?? feature[0])
  const [when, setWhen] = useState<Access>('remember')
  const input = useRef<HTMLInputElement>(null)
  const all: Choice[] = [...w.available]
  if (online) all.splice(1, 0, 'yuxi')
  const recent: Choice[] = []
  if (online)
    for (const item of recents()) {
      const id = restoreId(item.region) ?? validWalk(item)
      if (id) recent.push(id)
    }
  for (const id of w.library.recent)
    if (!recent.includes(id) && w.available.includes(id)) recent.push(id)
  const hearts: Choice[] = w.library.hearts.filter((id) => all.includes(id))
  if (online)
    for (const d of sites)
      if (w.journal.favorites.has(d.id)) hearts.push(latestWalk(d.id) ?? walkAt(d.id))
  const list = filter === 0 ? all : filter === 1 ? hearts : recent
  const q = normalize(query)
  const city = normalize('云南玉溪 Yuxi 漫游玉溪 三维步行 沉浸漫游').includes(q)
  const results = online && q && !city ? searchWalks(q) : []
  const matches: Choice[] = q
    ? list.flatMap((id): Choice[] => {
        if (id === 'yuxi') return city ? [id] : []
        if (typeof id === 'string') return mountainMatch(id, q) ? [id] : []
        return city ? [id] : results.filter((r) => r.site === id.site)
      })
    : list
  if (filter === 0) matches.push(...results)
  const active =
    (filter || q) && matches.length && !matches.some((m) => keyOf(m) === keyOf(selected))
      ? matches[0]
      : selected
  const mountain = typeof active === 'string' && active !== 'yuxi' ? active : null
  const walk = typeof active === 'object' ? active : featureWalk
  const frame = w.current?.trip
  const count = w.journeys.list.find((j) => j.id === w.journeys.selected)?.stops.length ?? 0
  function pick(id: Choice) {
    choose(id)
    if (typeof id === 'object') preview(id)
    w.cancel()
  }
  function close() {
    if (w.current || w.walk || w.busy) w.close()
    else if (mountain) void w.enter(w.library.memory[mountain] ?? firstScene(mountain))
    else w.map(walk)
  }
  useEffect(() => {
    if (w.overlay) return
    const hot = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (query) search('')
        else if (w.current || w.walk || w.busy) close()
        return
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
        const n = matches.findIndex((id) => keyOf(id) === keyOf(active))
        pick(matches[(n + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length])
        requestAnimationFrame(() =>
          document.querySelector('.atlas-place.selected')?.scrollIntoView({ block: 'nearest' }),
        )
      }
    }
    window.addEventListener('keydown', hot)
    return () => window.removeEventListener('keydown', hot)
  })
  const hero = mountain ? asset(coverPath(mountain)) : walkCover(walk)
  return (
    <div className={'atlas-hub' + (mountain ? '' : ' in-yuxi')} inert={!!w.overlay}>
      <div className="atlas-cover">
        <img src={hero} alt={mountain ? destinations[mountain].title : siteOf(walk).name} key={hero} />
      </div>
      <div className="atlas-shade" />
      <header className="atlas-head">
        <button
          className="atlas-word"
          onClick={close}
          aria-label={w.current || w.walk ? '返回当前目的地' : '进入所选目的地'}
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
          {onlineEdition() && (
            <button className="glass atlas-log" onClick={() => w.show('visits')} aria-label="旅行手记">
              <BookOpen size={17} />
              <span>旅行手记</span>
            </button>
          )}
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
          <h2 data-count={matches.length}>目的地</h2>
          {(w.current || w.walk) && (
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
            placeholder="搜索地名、景点或机位"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && matches[0]) {
                const target = matches[0]
                if (typeof target === 'object') location.assign(walkUrl(target))
                else {
                  pick(target)
                  input.current?.blur()
                }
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
            const { name, sub, thumb, label } = describe(id)
            const liked =
              typeof id === 'string' ? w.library.hearts.includes(id) : w.journal.favorites.has(id.site)
            const on =
              keyOf(active) === keyOf(id) ||
              (id === 'yuxi' && typeof active === 'object' && !filter && !q)
            return (
              <div
                key={keyOf(id)}
                className={
                  'atlas-place' + (on ? ' selected' : '') + (id === 'yuxi' ? ' region-card' : '')
                }
              >
                <button
                  className="atlas-pick"
                  aria-pressed={on}
                  aria-label={'预览' + label}
                  onClick={() => pick(id)}
                >
                  <img alt="" src={thumb} loading={typeof id === 'object' ? 'lazy' : 'eager'} />
                  <span>
                    <strong>
                      {name}
                      {frame?.destination === id && <i title="当前位置" />}
                    </strong>
                    <small>
                      {id === 'yuxi' && <Footprints size={12} />}
                      {sub}
                    </small>
                  </span>
                </button>
                <button
                  className="atlas-heart"
                  aria-label={'想去' + label}
                  aria-pressed={liked}
                  onClick={() => (typeof id === 'string' ? w.favorite(id) : w.likeSite(id.site))}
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
      {mountain ? (
        <MountainPreview key={mountain} selected={mountain} when={when} setWhen={setWhen} />
      ) : (
        <WalkPreview
          walk={walk}
          region={active === 'yuxi'}
          pick={(p) => {
            preview(p)
            choose('yuxi')
          }}
        />
      )}
    </div>
  )
}
function WalkPreview({ walk, region, pick }: { walk: Walk; region: boolean; pick: (v: Walk) => void }) {
  const w = useWorld(),
    site = siteOf(walk)
  const [credit, showCredit] = useState(false)
  const last = latestWalk(walk.site)
  const resume = last && last.index === walk.index && last.light === walk.light
  return (
    <>
      <section className="atlas-title walk-title">
        <div className="atlas-place-meta">
          <MapPin size={15} />
          {region ? '云南 · 玉溪' : site.district + ' · ' + site.area}
          <i />
          <Footprints size={16} />
          三维步行
        </div>
        <h1 className={!region && site.name.length > 5 ? 'long-name' : ''}>
          {region ? regionName : site.name}
        </h1>
        {region && <em>Yuxi, Yunnan</em>}
        <div className="atlas-caption">
          {region && site.name + ' · '}
          {site.spots[walk.index].title} · {periods[walk.light]}
        </div>
        {region && (
          <div className="walk-features" aria-label="玉溪精选">
            {feature.map((item) => (
              <button
                key={item.site}
                aria-pressed={walk.site === item.site && walk.index === item.index}
                onClick={() => pick(item)}
              >
                <img alt="" src={walkStill(item)} />
                <span>{siteOf(item).name}</span>
              </button>
            ))}
          </div>
        )}
        <div className="atlas-actions">
          <button className="accent" onClick={() => location.assign(walkUrl(walk))}>
            {resume ? '继续漫游' : '进入漫游'}
            <ArrowUpRight size={17} />
          </button>
          <button className="glass region-small-map" onClick={() => w.map(walk)}>
            <Layers size={16} />
            区域地形
          </button>
          <button
            className="glass add-walk"
            aria-label={'加入旅程 · ' + site.name}
            onClick={() => w.add({ walk })}
          >
            <Plus size={16} />
            <span>加入旅程</span>
          </button>
        </div>
      </section>
      <button className="atlas-map glass" aria-label="打开玉溪区域地形图" onClick={() => w.map(walk)}>
        <img src="./covers/yuxi-map.webp" alt="" />
        <span>
          <Map size={15} />
          区域地形 · {sites.length} 站<ArrowUpRight size={16} />
        </span>
      </button>
      <div className="atlas-credit">
        {credit && (
          <div className="glass">
            <span>漫游玉溪 · 三维场景取景</span>
            <span>地形 · Mapzen Terrain Tiles</span>
            <span>卫星影像 · Copernicus Sentinel 2025</span>
          </div>
        )}
        <button aria-expanded={credit} onClick={() => showCredit(!credit)}>
          <Info size={13} />
          艺术化重建
        </button>
      </div>
    </>
  )
}
function MountainPreview({
  selected,
  when,
  setWhen,
}: {
  selected: AreaId
  when: Access
  setWhen: (v: Access) => void
}) {
  const w = useWorld()
  const place = destinations[selected],
    memory = w.library.memory[selected],
    draft = memory ?? firstScene(selected)
  const [credit, showCredit] = useState(false)
  const source = sceneInfo[place.initial.spot]
  const frame = w.current?.trip
  const Icon =
    selected === 'meili'
      ? Sunrise
      : place.activity === 'road'
        ? Route
        : place.activity === 'kora'
          ? MountainSnow
          : MapPin

  const link = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(source.file)
  const sub = memory
    ? '上次 · ' + sceneInfo[draft.trip.spot].name + '  ' + formatTime(draft.trip.minute)
    : place.description
  return (
    <>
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
    </>
  )
}
