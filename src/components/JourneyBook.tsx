import { useState, useRef } from 'react'
import {
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Calendar,
  Check,
  CloudDownload,
  FileDown,
  MapPin,
  NotebookPen,
  Plus,
  Route,
  Trash2,
  MoreHorizontal,
  X,
} from 'lucide-react'
import { useWorld } from '../world'
import { destinations, coverPath } from '../data/catalog'
import { sceneFile, sceneInfo, trailInfo, weatherLabels } from '../data/place'
import { journeySheet, atVisit } from '../tripSheet'
import { seasonOf, formatTime } from '../sun'
import { asset } from '../assets'
import { download, validDate } from '../storage'
import { newJourney, linkKey, itineraryConflict, type Visit, type JourneyPlan } from '../personal'
import { onlineEdition, siteOf, periods, walkUrl, walkStill, type Walk } from '../walks'
import { CollectionModal } from './CollectionModal'

export function JourneyBook() {
  const w = useWorld()
  const j = w.journeys.list.find((item) => item.id === w.journeys.selected)!
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState<'new' | 'rename' | null>(null)
  const [extra, setExtra] = useState(false)
  const [pending, confirm] = useState<string | null>(null)
  const [error, fail] = useState('')
  const [creating, print] = useState(false)
  const [open, expand] = useState<string | null>(null)
  const list = useRef<HTMLDivElement>(null)
  function save(patch: Partial<JourneyPlan>) {
    const next = { ...j, ...patch }
    w.save({ ...w.journeys, list: w.journeys.list.map((item) => (item.id === j.id ? next : item)) })
  }
  function move(i: number, delta: number) {
    if (i + delta < 0 || i + delta >= j.stops.length) return
    const stops = [...j.stops]
    stops.splice(i + delta, 0, ...stops.splice(i, 1))
    save({ stops })
  }
  function edit(id: string, patch: Partial<Visit>) {
    save({ stops: j.stops.map((s) => (s.id === id ? Object.assign({}, s, patch) : s)) })
  }
  function remove(id: string) {
    const transfers = Object.fromEntries(
      Object.entries(j.transfers).filter(([k]) => !k.split('--').includes(id)),
    )
    save({ transfers, stops: j.stops.filter((v) => v.id !== id) })
    confirm(null)
  }
  function reset() {
    setExtra(false)
    setEditing(null)
    setDraft('')
    confirm(null)
    fail('')
    expand(null)
    list.current?.scrollTo(0, 0)
  }
  function accept() {
    if (!draft.trim()) return
    if (editing === 'new') {
      const next = newJourney(draft.trim())
      w.save({ list: [...w.journeys.list, next], selected: next.id })
    } else save({ name: draft.trim() })
    reset()
  }
  function deleteBook() {
    const remaining = w.journeys.list.filter((o) => o.id !== j.id)
    if (!remaining.length) remaining.push(newJourney('我的旅程'))
    w.save({ list: remaining, selected: remaining[0].id })
    reset()
  }
  async function exportAll() {
    print(true)
    fail('')
    try {
      if (
        j.stops.some((v) => ('walk' in v ? !onlineEdition() : !w.available.includes(v.trip.destination)))
      )
        throw Error('所选离线包缺少部分目的地，请在完整版中导出。')
      const html = await journeySheet(j)
      download(
        new Blob([html], { type: 'text/html;charset=utf-8' }),
        '远境-' + j.name.replace(/[\\/:*?"<>|]/g, '-') + '.html',
      )
    } catch (e) {
      fail('未能导出。' + (e as Error).message)
    } finally {
      print(false)
    }
  }
  return (
    <CollectionModal label="多站旅程" icon={<Route />}>
      <div className="journey-toolbar">
        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              accept()
            }}
          >
            <input
              autoFocus
              maxLength={40}
              placeholder="旅程名称"
              aria-label="旅程名称"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button className="text-link" type="submit" disabled={!draft.trim()}>
              确定
            </button>
            <button aria-label="取消编辑" type="button" onClick={reset}>
              <X size={15} />
            </button>
          </form>
        ) : (
          <>
            <select
              value={j.id}
              aria-label="选择旅程"
              onChange={(e) => {
                w.save({ ...w.journeys, selected: e.target.value })
                reset()
              }}
            >
              {w.journeys.list.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.stops.length} 站
                </option>
              ))}
            </select>
            <button
              className="text-link"
              onClick={() => {
                reset()
                setEditing('new')
              }}
            >
              <Plus size={15} />
              新建
            </button>
            <button
              className="icon-button"
              aria-label="管理旅程"
              aria-expanded={extra}
              onClick={() => setExtra(!extra)}
            >
              <MoreHorizontal size={17} />
            </button>
          </>
        )}
      </div>
      {extra && (
        <div className="journey-options">
          <button
            className="text-link"
            onClick={() => {
              reset()
              setEditing('rename')
              setDraft(j.name)
            }}
          >
            重命名
          </button>
          {pending === 'book' ? (
            <>
              <button className="caution-text" onClick={deleteBook}>
                确认删除整个旅程
              </button>
              <button onClick={() => confirm(null)}>取消</button>
            </>
          ) : (
            <button onClick={() => confirm('book')}>删除旅程</button>
          )}
        </div>
      )}
      <div className="sheet-scroll visit-list" ref={list}>
        {!j.stops.length && (
          <div className="empty">
            <Route />
            <h3>还没有安排目的地</h3>
            <button className="secondary" onClick={w.open}>
              浏览地图集 <ArrowUpRight size={15} />
            </button>
          </div>
        )}
        {j.stops.map((v, i) => {
          const t = 'trip' in v ? atVisit(v) : null
          const walk = 'walk' in v ? v.walk : null
          const site = walk ? siteOf(walk) : null
          const title = site ? site.name : destinations[t!.destination].title
          const prev = j.stops[i - 1]
          const same =
            prev &&
            ('walk' in prev ? prev.walk.site === walk?.site : prev.trip.destination === t?.destination)
          const k = prev ? linkKey(prev, v) : ''
          const expanded = open === v.id
          return (
            <div className="stop-group" key={v.id}>
              {prev && (
                <div className="transit">
                  <i />
                  <input
                    aria-label={'第' + i + '段交通'}
                    maxLength={100}
                    value={j.transfers[k] ?? ''}
                    placeholder={same ? '站内转场待安排' : '站间交通待安排'}
                    onChange={(e) => save({ transfers: { ...j.transfers, [k]: e.target.value } })}
                  />
                  <NotebookPen size={12} />
                </div>
              )}
              <div className="visit-card">
                <div className="visit-num">{String(i + 1).padStart(2, '0')}</div>
                <button
                  className="visit-body"
                  onClick={() => {
                    if ('walk' in v) location.assign(walkUrl(v.walk))
                    else if (t) void w.enter({ ...v, trip: t })
                  }}
                  aria-label={'前往第' + (i + 1) + '站' + title}
                >
                  {walk && site && (
                    <>
                      <img src={walkStill(walk)} alt="" />
                      <span>
                        <b>{site.name}</b>
                        <small>
                          {site.spots[walk.index].title} · {periods[walk.light]}
                        </small>
                        <small>玉溪 · {site.district}</small>
                      </span>
                    </>
                  )}
                  {t && (
                    <>
                      <img
                        src={
                          w.available.includes(t.destination)
                            ? sceneFile(t.spot, seasonOf(t.date), true)
                            : asset(coverPath(t.destination, '-sm'))
                        }
                        alt=""
                      />
                      <span>
                        <b>{title}</b>
                        <small>
                          {sceneInfo[t.spot].name} · {weatherLabels[t.weather]}
                        </small>
                        <small>{trailInfo[t.trail].name}</small>
                      </span>
                    </>
                  )}
                </button>
                <div className="visit-order">
                  <button
                    disabled={!i}
                    aria-label={'上移第' + (i + 1) + '站'}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    disabled={i === j.stops.length - 1}
                    aria-label={'下移第' + (i + 1) + '站'}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>
                <div className="visit-meta">
                  <label>
                    <Calendar size={14} />
                    {v.day || '日期待定'}
                    <input
                      type="date"
                      min="2000-01-01"
                      max="2099-12-31"
                      aria-label={'第' + (i + 1) + '站到访日期'}
                      value={v.day}
                      onChange={(e) => {
                        if (!e.target.value || validDate(e.target.value))
                          edit(v.id, { day: e.target.value })
                      }}
                    />
                  </label>
                  <span>{t ? formatTime(t.minute) : periods[walk!.light]}</span>
                  <button className="text-link" onClick={() => expand(expanded ? null : v.id)}>
                    {expanded ? '收起' : '编辑'}
                  </button>
                  <button
                    className="trash-place"
                    aria-label={'移除第' + (i + 1) + '站'}
                    onClick={() => confirm(v.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {pending === v.id && (
                  <div className="visit-meta">
                    <button className="caution-text" onClick={() => remove(v.id)}>
                      确认移除
                    </button>
                    <button onClick={() => confirm(null)}>取消</button>
                  </div>
                )}
                {itineraryConflict(j.stops, i) && <div className="conflict">到访日期早于前一站</div>}
                {expanded && (
                  <div className="visit-editor">
                    {walk && site && (
                      <>
                        <div>
                          <span>沿途风景</span>
                          <select
                            aria-label="玉溪景点"
                            value={walk.index}
                            onChange={(e) =>
                              edit(v.id, { walk: { ...walk, index: Number(e.target.value) } })
                            }
                          >
                            {site.spots.map((s, n) => (
                              <option value={n} key={n}>
                                {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <span>漫游时光</span>
                          <select
                            aria-label="漫游时光"
                            value={walk.light}
                            onChange={(e) =>
                              edit(v.id, { walk: { ...walk, light: e.target.value as Walk['light'] } })
                            }
                          >
                            {Object.entries(periods).map(([k, name]) => (
                              <option value={k} key={k}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button className="text-link" onClick={() => w.map(walk)}>
                          <MapPin size={14} />
                          查看区域地形
                        </button>
                      </>
                    )}
                    {t && 'trip' in v && (
                      <div>
                        <span>
                          {destinations[t.destination].timeZone === 'Asia/Shanghai'
                            ? '北京时间'
                            : '瑞士时间'}
                        </span>
                        <input
                          type="time"
                          aria-label="到访时间"
                          value={formatTime(t.minute)}
                          onChange={(e) => {
                            const [h, m] = e.target.value.split(':').map(Number)
                            if (Number.isFinite(h + m))
                              edit(v.id, { trip: { ...v.trip, minute: h * 60 + m } })
                          }}
                        />
                      </div>
                    )}
                    <textarea
                      rows={2}
                      placeholder="添加本站备注"
                      aria-label="本站备注"
                      value={v.note}
                      maxLength={200}
                      onChange={(e) => edit(v.id, { note: e.target.value })}
                    />
                    {t && !v.day && (
                      <button className="text-link" onClick={() => edit(v.id, { day: t.date })}>
                        采用预演日期 {t.date}
                      </button>
                    )}
                    {t && w.current?.trip.destination === t.destination && (
                      <button
                        className="text-link"
                        onClick={() => {
                          edit(v.id, { ...w.current! })
                          expand(null)
                        }}
                      >
                        <Check size={14} />
                        使用当前构图和地点设置
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        {j.stops.length > 0 && (
          <button className="more-stop" onClick={w.open}>
            <Plus size={16} />
            选择下一站
          </button>
        )}
        {error && <div className="warning">{error}</div>}
      </div>
      <div className="sheet-footer travel-actions">
        {w.walk && (
          <button className="secondary" onClick={() => w.add({ walk: w.walk! })}>
            <MapPin size={15} />
            加入当前站
          </button>
        )}
        {w.current && (
          <button
            className="secondary"
            onClick={() => {
              w.add(w.current!)
              requestAnimationFrame(() => list.current?.scrollTo(0, list.current.scrollHeight))
            }}
          >
            <MapPin size={15} />
            加入当前站
          </button>
        )}
        <button
          className="secondary icon-button"
          aria-label="离线地图"
          onClick={() => w.show('offline')}
        >
          <CloudDownload />
        </button>
        <button
          className="primary"
          disabled={!j.stops.length || creating}
          onClick={() => void exportAll()}
        >
          <FileDown size={15} />
          {creating ? '正在生成' : '整程导出'}
        </button>
      </div>
    </CollectionModal>
  )
}
