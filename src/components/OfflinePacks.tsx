import { useEffect, useRef, useState } from 'react'
import { Check, CloudDownload, Download, FolderDown, LoaderCircle, Trash2 } from 'lucide-react'
import { useWorld } from '../world'
import { coverPath, destinations, type AreaId } from '../data/catalog'
import { asset } from '../assets'
import {
  cacheArea,
  canStore,
  clearArea,
  exportPack,
  inventory,
  type CacheId,
  cityPack,
  localPacks,
  megabytes,
  standalone,
} from '../offline'
import { CollectionModal } from './CollectionModal'
import { download } from '../storage'

export function OfflinePacks() {
  const w = useWorld()
  const j = w.journeys.list.find((item) => item.id === w.journeys.selected)!
  const hasWalk = j.stops.some((v) => 'walk' in v)
  const stops = Array.from(new Set(j.stops.flatMap((v) => ('trip' in v ? [v.trip.destination] : []))))
  const [chosen, setChosen] = useState<AreaId[]>(
    stops.length
      ? stops.filter((id) => w.available.includes(id))
      : w.current
        ? [w.current.trip.destination]
        : w.available,
  )
  const [include, attach] = useState(false)
  const [local, stored] = useState<CacheId[]>([])
  const [citySize, setCitySize] = useState(0)
  const [progress, show] = useState('')
  const [error, fail] = useState('')
  const [success, done] = useState('')
  const [remove, confirm] = useState<CacheId | null>(null)
  const controller = useRef<AbortController | null>(null)
  const canAttach = !hasWalk && stops.length > 0 && stops.every((id) => chosen.includes(id))
  const total = chosen.reduce((s, id) => s + inventory[id].size, 0)
  useEffect(() => {
    if (canStore())
      cityPack()
        .then((pack) => setCitySize(pack.size))
        .catch(() => {})
    localPacks()
      .then(stored)
      .catch(() => fail('无法访问缓存，仍可下载单文件版。'))
    return () => controller.current?.abort()
  }, [])
  async function action(job: 'store' | 'remove' | 'export', id?: CacheId) {
    if (controller.current) return
    const c = new AbortController()
    controller.current = c
    const title = job === 'export' ? '正在打包' : job === 'store' ? '正在缓存' : '正在移除缓存'
    const status = (n: number, total: number) =>
      show(title + ' · ' + Math.round((n / total) * 100) + '%')
    show(title)
    fail('')
    done('')
    try {
      if (job === 'export') {
        const blob = await exportPack(chosen, canAttach && include ? j : null, status, c.signal)
        const title =
          include && canAttach
            ? j.name
            : chosen.length === 1
              ? destinations[chosen[0]].title
              : '旅行模拟器'
        download(blob, '远境-' + title.replace(/[\\/:*?"<>|]/g, '-') + '.html')
        done('已生成离线文件 · ' + megabytes(blob.size))
      } else if (id) {
        if (job === 'store') await cacheArea(id, status, c.signal)
        else await clearArea(id)
        stored(await localPacks())
        done(job === 'store' ? '地点已缓存，可断网访问。' : '已移除地点缓存，行程和照片仍保留。')
      }
    } catch (e) {
      if (!c.signal.aborted) fail((e as Error).message || '文件操作失败')
    } finally {
      controller.current = null
      show('')
      confirm(null)
    }
  }
  return (
    <CollectionModal label="离线地图" icon={<CloudDownload />}>
      <div className="sheet-scroll downloads">
        <p className="copy">
          {standalone()
            ? '本文件内的地点都可离线使用。可勾选地点，另存一份更轻的离线版。'
            : canStore()
              ? '可按地点缓存到当前浏览器，也可以将选择的地点打包成可直接打开的 HTML 文件。'
              : '勾选需要的目的地，下载可在浏览器中直接打开的单文件版。'}
        </p>
        <div className="download-head">
          <button
            disabled={!!progress}
            onClick={() => setChosen(chosen.length === w.available.length ? [] : w.available)}
          >
            {chosen.length === w.available.length ? '取消全选' : '全部选择'}
          </button>
          {stops.length > 0 && (
            <button
              disabled={!!progress}
              onClick={() => setChosen(stops.filter((id) => w.available.includes(id)))}
            >
              按当前旅程选择
            </button>
          )}
        </div>
        {w.available.map((id) => {
          const area = destinations[id],
            has = local.includes(id),
            active = chosen.includes(id)
          return (
            <div className="download-row" key={id}>
              <button
                disabled={!!progress}
                className="pack-toggle"
                aria-label={'选择' + area.title}
                aria-pressed={active}
                onClick={() =>
                  setChosen(active ? chosen.filter((item) => item !== id) : [...chosen, id])
                }
              >
                <i>{active && <Check size={14} />}</i>
                <img alt="" src={asset(coverPath(id, '-sm'))} />
                <span>
                  <b>{area.title}</b>
                  <small>
                    {area.spots.length} 个视角 · {megabytes(inventory[id].size)}
                    {has ? ' · 已缓存' : ''}
                  </small>
                </span>
              </button>
              {canStore() &&
                (remove === id ? (
                  <button className="caution-text" onClick={() => action('remove', id)}>
                    确认移除
                  </button>
                ) : has ? (
                  <button
                    className="icon-button"
                    aria-label={'移除' + area.title + '缓存'}
                    disabled={!!progress}
                    onClick={() => confirm(id)}
                  >
                    <Trash2 size={15} />
                  </button>
                ) : (
                  <button
                    className="icon-button"
                    aria-label={'缓存' + area.title}
                    disabled={!!progress}
                    onClick={() => action('store', id)}
                  >
                    <Download size={16} />
                  </button>
                ))}
            </div>
          )
        })}
        {canStore() && (
          <div className="download-row walk-cache">
            <div className="pack-toggle">
              <img alt="" src="./covers/yuxi-sm.webp" />
              <span>
                <b>云南玉溪</b>
                <small>
                  浏览器离线漫游{citySize ? ' · ' + megabytes(citySize) : ''}
                  {local.includes('yuxi') ? ' · 已缓存' : ''}
                </small>
              </span>
            </div>
            {remove === 'yuxi' ? (
              <button className="caution-text" onClick={() => action('remove', 'yuxi')}>
                确认移除
              </button>
            ) : local.includes('yuxi') ? (
              <button
                className="icon-button"
                aria-label="移除云南玉溪缓存"
                disabled={!!progress}
                onClick={() => confirm('yuxi')}
              >
                <Trash2 size={15} />
              </button>
            ) : (
              <button
                className="icon-button"
                aria-label="缓存云南玉溪"
                disabled={!!progress}
                onClick={() => action('store', 'yuxi')}
              >
                <Download size={16} />
              </button>
            )}
          </div>
        )}
        {hasWalk && (
          <p className="fine">
            玉溪的区域地形和三维漫游可缓存在此浏览器。单文件版仅包含勾选的摄影目的地，含玉溪的旅程可在「我的旅程」导出完整行程单。
          </p>
        )}
        {!hasWalk && stops.length > 0 && (
          <label className="incl-plan">
            <input
              type="checkbox"
              disabled={!canAttach || !!progress}
              checked={include && canAttach}
              onChange={(e) => attach(e.target.checked)}
            />
            附上旅程「{j.name}」
          </label>
        )}
        <p className="fine">
          {canAttach && include
            ? '文件会包含该旅程的日期、机位、备注和交通安排。不会包含相册或其他旅程。'
            : '离线文件默认不含个人行程和照片。文件封装后会比地图资源略大。'}
        </p>
        {error && (
          <div role="alert" className="warning">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="stored-notice">
            {success}
          </div>
        )}
      </div>
      <div className="sheet-footer">
        {progress ? (
          <button className="secondary" onClick={() => controller.current?.abort()}>
            取消
          </button>
        ) : (
          <span className="fine">
            {chosen.length} 处 · {megabytes(total)}
          </span>
        )}
        <button
          className="primary"
          disabled={!chosen.length || !!progress}
          onClick={() => void action('export')}
        >
          {progress ? (
            <>
              <LoaderCircle className="spin" size={17} />
              {progress}
            </>
          ) : (
            <>
              <FolderDown size={16} />
              导出离线版
            </>
          )}
        </button>
      </div>
    </CollectionModal>
  )
}
