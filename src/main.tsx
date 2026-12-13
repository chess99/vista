import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect } from 'react'
import { ArrowLeft, Eye, LoaderCircle } from 'lucide-react'
import { WorldProvider } from './components/World'
import type { Snapshot } from './personal'
import { Context, useJourney } from './useJourney'
import { Scenery } from './components/Scenery'
import { Header, Markers, MiniMap, PlaceTitle, Tools } from './components/Interface'
import { Dock } from './components/Dock'
import { Panels } from './components/Panels'
import { CameraMode } from './components/CameraMode'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import './styles.css'
import './terrain.css'
import './camera.css'
import './panels.css'
import './responsive.css'
import './atlas.css'
import './experiences.css'
import './library.css'
import './walks.css'

const Terrain = lazy(() => import('./components/Terrain'))
function App({ entry }: { entry: Snapshot }) {
  const a = useJourney(entry)
  const isMap = a.mode === 'terrain',
    camera = a.mode === 'camera'
  const centered = a.panel === 'plans' || a.panel === 'info' || a.panel === 'album'
  useEffect(() => {
    if (!a.popup && !a.landmark) return
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-pop], .pin-hit, .layer-tool')) a.clearOverlays()
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [a.popup, a.landmark, a.clearOverlays])
  return (
    <Context.Provider value={a}>
      <main
        className={[
          'stage',
          a.mode,
          'in-' + a.area.id,
          a.panel ? 'has-panel panel-' + a.panel : '',
          a.quiet ? 'is-quiet' : '',
        ].join(' ')}
      >
        <Scenery
          shutter={a.shutter}
          state={a.visual}
          frame={a.frame}
          setFrame={a.setFrame}
          active={!isMap}
          ready={a.markReady}
          hideControls={a.clearOverlays}
          onTap={() => {
            if (a.quiet) a.setQuiet(false)
          }}
        />
        {isMap && (
          <Suspense
            fallback={
              <div className="loading-map">
                <LoaderCircle className="spin" />
                载入地形
              </div>
            }
          >
            <Terrain />
          </Suspense>
        )}
        {!camera && <div className="vignette" />}
        {!a.quiet && !camera && (
          <>
            <Header />
            {!isMap && !a.panel && (
              <>
                <PlaceTitle />
                {a.labels && <Markers />}
                <MiniMap />
              </>
            )}
            {isMap && (
              <button className="return-view glass" onClick={() => a.go('scenic')}>
                <ArrowLeft size={16} />
                返回漫游
              </button>
            )}
            {!centered && <Tools />}
            <Dock />
          </>
        )}
        {camera && <CameraMode />}
        {a.panel && <Panels />}
        {a.quiet && (
          <button className="quiet-exit glass" onClick={() => a.setQuiet(false)}>
            <Eye size={16} />
            显示界面
          </button>
        )}
        {a.toast && (
          <div className="toast glass" role="status">
            {a.toast}
          </div>
        )}
      </main>
    </Context.Provider>
  )
}
if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () => void navigator.serviceWorker.register('./offline-sw.js').catch(() => {}),
  )
}
createRoot(document.getElementById('root')!).render(
  <WorldProvider render={(s, n) => <App key={n} entry={s} />} />,
)
