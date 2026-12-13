import { useEffect, useState } from 'react'
import {
  BookOpen,
  Bookmark,
  ChevronDown,
  Footprints,
  Heart,
  Images,
  MapPin,
  ArrowUpRight,
} from 'lucide-react'
import { destinations, coverPath, restoreId, type AreaId } from '../data/catalog'
import { sceneInfo } from '../data/place'
import { recents } from '../../shared/records'
import { firstScene } from '../personal'
import { readPhotos, type AlbumPhoto } from '../storage'
import { siteOf, sites, walkAt, walkStill, walkUrl, latestWalk, validWalk, type Walk } from '../walks'
import { useWorld } from '../world'
import { SharedAlbum } from './SharedAlbum'
import { CollectionModal } from './CollectionModal'

function Stamps({ liked }: { liked: boolean }) {
  const w = useWorld()
  const [expanded, toggle] = useState('')
  const items = new Map<string, AreaId | Walk | 'yuxi'>()
  if (!liked)
    for (const r of recents()) {
      const id = restoreId(r.region),
        walk = validWalk(r)
      if (id && w.available.includes(id) && w.library.memory[id]) items.set(id, id)
      if (walk && w.journal.seen(siteOf(walk))) items.set(walk.site, walk)
    }
  for (const id of liked ? w.library.hearts : w.library.recent) {
    if (id === 'yuxi' || w.available.includes(id)) items.set(id, id)
  }
  for (const d of sites)
    if (!items.has(d.id) && (liked ? w.journal.favorites.has(d.id) : w.journal.seen(d))) {
      items.set(d.id, latestWalk(d.id) ?? walkAt(d.id, w.journal.visits[d.id]?.at(-1) ?? 0))
    }
  return (
    <div className="sheet-scroll log-stamps">
      {items.size === 0 && (
        <div className="empty">
          {liked ? <Heart /> : <Footprints />}
          <h3>{liked ? '还没有收藏的地点' : '还没有留下足迹'}</h3>
          <button className="secondary" onClick={w.open}>
            浏览地图集
            <ArrowUpRight size={15} />
          </button>
        </div>
      )}
      {Array.from(items, ([id, target]) => {
        const city =
          typeof target === 'object'
            ? target
            : target === 'yuxi'
              ? (latestWalk() ?? walkAt('fuxian'))
              : null
        const site = city ? siteOf(city) : null
        const region = target === 'yuxi'
        const area = typeof target === 'string' && target !== 'yuxi' ? destinations[target] : null
        const title = region ? '云南玉溪' : (site?.name ?? area!.title)
        const thumb = city ? walkStill(city) : './' + coverPath(area!.id, '-sm')
        const desc = area
          ? sceneInfo[(w.library.memory[area.id] ?? firstScene(area.id)).trip.spot].name
          : region
            ? sites.length + ' 站 · 区域地形'
            : '玉溪 · ' +
              site!.district +
              ' · ' +
              w.journal.count(site!) +
              ' / ' +
              site!.spots.length +
              ' 景'
        const starred =
          typeof target === 'string' ? w.library.hearts.includes(target) : w.journal.favorites.has(id)
        return (
          <div className="log-stamp" key={id}>
            <button
              className="visit-body"
              onClick={() => {
                if (region) w.map(city!)
                else if (city) location.assign(walkUrl(city))
                else if (area) void w.enter(w.library.memory[area.id] ?? firstScene(area.id))
              }}
            >
              <img alt="" src={thumb} />
              <span>
                <b>{title}</b>
                <small>{desc}</small>
              </span>
            </button>
            {site && !region && w.journal.seen(site) && (
              <button
                className="icon-button"
                aria-label={title + '的足迹'}
                aria-expanded={expanded === id}
                onClick={() => toggle(expanded === id ? '' : id)}
              >
                <ChevronDown size={16} />
              </button>
            )}
            <button
              className="atlas-heart"
              aria-label={'收藏' + title}
              aria-pressed={starred}
              onClick={() => (typeof target === 'string' ? w.favorite(target) : w.likeSite(id))}
            >
              <Heart size={17} fill={starred ? 'currentColor' : 'none'} />
            </button>
            {site && expanded === id && (
              <div className="log-points">
                {site.spots.map(
                  (s, i) =>
                    w.journal.seen(site, i) && (
                      <button
                        key={i}
                        onClick={() =>
                          location.assign(walkUrl(city!.index === i ? city! : walkAt(id, i)))
                        }
                      >
                        {s.title}
                      </button>
                    ),
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
export default function TravelLog() {
  const w = useWorld()
  const [photos, setPhotos] = useState<AlbumPhoto[]>([])
  const [warn, fail] = useState(false)
  useEffect(() => {
    if (w.overlay !== 'album') return
    let live = true
    readPhotos()
      .then((rows) => {
        if (live) setPhotos(rows)
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
    }
  }, [w.overlay, w.albumVersion])
  return (
    <CollectionModal label="旅行手记" icon={<BookOpen />}>
      <>
        <div className="book-tabs log-tabs">
          {(
            [
              ['visits', '足迹', MapPin],
              ['liked', '收藏', Heart],
              ['album', '相册', Images],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              className={w.overlay === id ? 'active' : ''}
              aria-pressed={w.overlay === id}
              onClick={() => w.show(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        {warn && <p className="warning">浏览器暂时无法读取摄影相册。</p>}
        {w.overlay === 'album' ? (
          <SharedAlbum photos={photos} />
        ) : (
          <Stamps key={w.overlay} liked={w.overlay === 'liked'} />
        )}
        <div className="sheet-footer log-footer">
          <span className="fine">保存在此浏览器</span>
          <button className="secondary" onClick={() => w.show('journal')}>
            <Bookmark size={16} />
            我的旅程
          </button>
        </div>
      </>
    </CollectionModal>
  )
}
