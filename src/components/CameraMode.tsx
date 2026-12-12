import {
  ArrowLeft,
  ChevronDown,
  Grid3X3,
  Images,
  MapPin,
  Ratio as RatioIcon,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useApp } from '../useJourney'
import { fieldOfView, ratios, viewportRatio, zoomFrame } from '../engine/framing'
import { keys, sceneInfo } from '../data/place'
import { ClockButton } from './Dock'
import { DawnBar } from './LocalExperiences'
import { IconButton, LocalImage } from './Interface'

export function CameraMode() {
  const a = useApp()
  const rect = viewportRatio(a.size.width, a.size.height, a.ratio)
  const az = Math.round(a.bearing)
  const hfov = fieldOfView(a.trip.spot, {
    ...a.visual.crop,
    width: (a.visual.crop.width * rect.width) / a.size.width,
    left: a.visual.crop.left + (rect.x / a.size.width) * a.visual.crop.width,
  })
  const eq = Math.round(18 / Math.tan((hfov * Math.PI) / 360))
  const img = a.gallery[0]
  const isChanging = a.panel === 'spots'
  return (
    <>
      <div
        className="cam-guide"
        style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
      >
        {a.grid && (
          <div className="thirds">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <div className="cam-corners">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="cam-shade" />
      {!isChanging && (
        <>
          <div className="cam-top">
            <button className="back glass" onClick={() => a.go('scenic')} aria-label="退出取景">
              <ArrowLeft size={18} />
              <span>退出取景</span>
            </button>
            <button className="cam-spot glass" onClick={() => a.showPanel('spots')}>
              <MapPin size={16} />
              {sceneInfo[a.trip.spot].name}
              <ChevronDown size={13} />
            </button>
            <div className="cam-tools glass">
              <IconButton
                active={a.grid}
                aria-pressed={a.grid}
                label="构图网格"
                onClick={() => a.setGrid(!a.grid)}
              >
                <Grid3X3 />
              </IconButton>
              <div data-pop className="cam-choice">
                <button
                  aria-label="画幅比例"
                  onClick={() => a.togglePopup('ratio')}
                  className={'ratio-button' + (a.ratio !== '自由' ? ' is-active' : '')}
                >
                  <RatioIcon size={18} />
                  {a.ratio}
                </button>
                {a.popup === 'ratio' && (
                  <section className="pop ratio-pop glass">
                    {keys(ratios).map((r) => (
                      <button
                        className="line-choice"
                        key={r}
                        aria-pressed={r === a.ratio}
                        onClick={() => {
                          a.setRatio(r)
                          a.clearOverlays()
                        }}
                      >
                        {r}
                        <span
                          className="ratio-box"
                          style={{ aspectRatio: ratios[r] || a.size.width / a.size.height }}
                        />
                      </button>
                    ))}
                  </section>
                )}
              </div>
              <div data-pop className="cam-choice">
                <IconButton
                  active={a.exposure !== 0}
                  label="曝光补偿"
                  onClick={() => a.togglePopup('ev')}
                >
                  <SlidersHorizontal />
                </IconButton>
                {a.popup === 'ev' && (
                  <section className="pop ev-pop glass">
                    <div className="pop-heading">
                      <strong>曝光补偿</strong>
                      <IconButton label="关闭曝光" onClick={a.clearOverlays}>
                        <X />
                      </IconButton>
                    </div>
                    <div className="exposure">
                      <IconButton label="重置曝光" onClick={() => a.setExposure(0)}>
                        <RotateCcw />
                      </IconButton>
                      <input
                        type="range"
                        aria-label="曝光值"
                        min={-2}
                        max={2}
                        step={0.1}
                        value={a.exposure}
                        onChange={(e) => a.setExposure(+e.target.value)}
                      />
                      <span>
                        {a.exposure > 0 ? '+' : ''}
                        {a.exposure.toFixed(1)} EV
                      </span>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
          {a.dawn && <DawnBar />}
          <div className="camera-hud">
            <span>{az}°</span>
            <i />
            <span>≈ {eq} mm</span>
            <i />
            <span>
              {a.exposure > 0 ? '+' : ''}
              {a.exposure.toFixed(1)} EV
            </span>
          </div>
          <div className="camera-bottom">
            <div className="cam-left">
              <button className="album-thumb" onClick={() => a.showPanel('album')} aria-label="打开相册">
                {img ? <LocalImage blob={img.image} alt="最近的照片" /> : <Images size={22} />}
              </button>
              {!a.dawn && <ClockButton />}
            </div>
            <button
              className="take"
              disabled={a.ready !== a.trip.spot}
              onClick={() => void a.capture()}
              title="拍摄（空格）"
              aria-label="拍摄"
            >
              <i />
            </button>
            <div className="lens-list glass">
              {a.area.id === 'meili' && ['feilai', 'tele', 'panoramic'].includes(a.trip.spot) && (
                <button
                  className="tele-key"
                  aria-label="200 mm"
                  aria-pressed={eq === 200}
                  onClick={() => a.openLens('tele', 200)}
                >
                  200<small>mm</small>
                </button>
              )}
              {[1, 1.5, 2, 3].map((k) => (
                <button
                  key={k}
                  aria-pressed={Math.abs(a.frame.zoom - k) < 0.02}
                  onClick={() => {
                    if (k === 1) a.resetView()
                    else
                      a.setFrame(
                        zoomFrame(a.trip.spot, a.frame, a.size.width / a.size.height, k / a.frame.zoom),
                      )
                  }}
                >
                  {k}×
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      {a.flash && <div className="shutter-flash" />}
    </>
  )
}
