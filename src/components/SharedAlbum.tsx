import { useState, type ReactNode } from 'react'
import { ArrowLeft, Camera, Download, Footprints, Images, Trash2 } from 'lucide-react'
import { destinations, type AreaId } from '../data/catalog'
import { sceneInfo } from '../data/place'
import { download, photoName, removePhoto, type Picture, type AlbumPhoto } from '../storage'
import { formatTime } from '../sun'
import { periods, regionName, walkForPhoto, walkUrl } from '../walks'
import { useWorld } from '../world'
import { stageCamera } from '../../shared/view'
import { LocalImage } from './Interface'

type Photo = AlbumPhoto
const label = (p: Photo) => ('trip' in p ? sceneInfo[p.trip.spot].name : p.spot)
const area = (p: Photo) => ('trip' in p ? p.trip.destination : 'yuxi')
const when = (p: Photo) => ('trip' in p ? formatTime(p.trip.minute) : periods[p.time])
const name = (id: AreaId | 'yuxi') => (id === 'yuxi' ? regionName : destinations[id].title)

export function SharedAlbum({
  photos,
  openMountain,
  children,
}: {
  photos: Photo[]
  openMountain?: (p: Picture) => void
  children?: ReactNode
}) {
  const w = useWorld()
  const [warning, warn] = useState('')
  const [scope, choose] = useState('all')
  const [pic, select] = useState<Photo | null>(null)
  const [pending, confirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const ids = [...new Set(photos.map(area))]
  const filter = ids.some((id) => id === scope) ? scope : 'all'
  function back() {
    select(null)
    confirm(false)
    warn('')
  }
  async function remove(item: Photo) {
    if (!pending) {
      confirm(true)
      return
    }
    setSaving(true)
    try {
      await removePhoto(item.id)
      back()
      w.refreshAlbum()
    } catch {
      warn('照片未能删除，请检查浏览器存储权限。')
    } finally {
      setSaving(false)
    }
  }
  if (pic) {
    const walk = 'trip' in pic ? null : walkForPhoto(pic)
    const heading = 'trip' in pic ? name(area(pic)) : pic.place
    const file =
      'trip' in pic ? photoName(pic.trip) : '玉溪-' + pic.place + '-' + pic.spot + '-' + pic.id + '.jpg'
    return (
      <div className="sheet-scroll log-detail">
        <button className="text-link" onClick={back}>
          <ArrowLeft size={15} />
          返回相册
        </button>
        <LocalImage className="detail-image" blob={pic.image} alt={label(pic)} />
        <h3>
          {heading} · {label(pic)}
        </h3>
        <p className="fine">
          {new Date(pic.created).toLocaleDateString('zh-CN')}　·　{when(pic)}
          {'trip' in pic ? ' · ' + pic.frame.zoom.toFixed(1) + '×' : ' · 玉溪'}
        </p>
        {warning && <p className="warning">{warning}</p>}
        <div className="log-actions">
          <button
            className="secondary"
            disabled={saving}
            onClick={() => void remove(pic)}
            aria-label={pending ? '确认删除' : '删除照片'}
          >
            <Trash2 size={15} />
            {pending && '确认删除'}
          </button>
          {!pending &&
            ('trip' in pic ? (
              <button className="secondary" onClick={() => void w.enter({ ...pic, mode: 'camera' })}>
                <Camera size={16} />
                还原取景
              </button>
            ) : (
              walk && (
                <button
                  className="secondary"
                  onClick={() => {
                    stageCamera(walk, pic.view)
                    location.assign(walkUrl(walk))
                  }}
                >
                  {pic.view ? (
                    <>
                      <Camera size={16} />
                      还原取景
                    </>
                  ) : (
                    <>
                      <Footprints size={16} />
                      回到景点
                    </>
                  )}
                </button>
              )
            ))}
          {pending ? (
            <button className="secondary" onClick={() => confirm(false)}>
              取消
            </button>
          ) : (
            <button className="primary" onClick={() => download(pic.image, file)}>
              <Download size={15} />
              下载照片
            </button>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="sheet-scroll">
      {warning && <p className="warning">{warning}</p>}
      {ids.length > 1 && (
        <div className="album-filters">
          <button aria-pressed={filter === 'all'} onClick={() => choose('all')}>
            全部
          </button>
          {ids.map((id) => (
            <button key={id} aria-pressed={filter === id} onClick={() => choose(id)}>
              {name(id)}
            </button>
          ))}
        </div>
      )}
      {photos.length === 0 ? (
        <div className="empty">
          <Images />
          <h3>相册里还没有照片</h3>
          {children}
        </div>
      ) : (
        <div className="album-grid">
          {photos
            .filter((p) => filter === 'all' || area(p) === filter)
            .map((p) => (
              <button
                key={area(p) + '-' + p.id}
                aria-label={('trip' in p ? name(area(p)) : p.place) + ' · ' + label(p)}
                onClick={() => ('trip' in p && openMountain ? openMountain(p) : select(p))}
              >
                <LocalImage blob={p.image} alt={label(p)} />
                <span>
                  {label(p)}
                  <small>{when(p)}</small>
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
