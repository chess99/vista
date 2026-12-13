import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { areaIds, restoreId, destinations, type AreaId } from '../data/catalog'
import { loadRegion, sceneFile } from '../data/place'
import { seasonOf, sunDay, realMinute } from '../sun'
import {
  firstScene,
  getJourneys,
  getLibrary,
  journeyKey,
  insertStop,
  saveLibrary,
  validScene,
  type Library,
  type Journeys,
  type Snapshot,
  type TravelView,
} from '../personal'
import { WorldContext, type Overlay, type Access } from '../world'
import { localKeys, writeLocal } from '../storage'
import { Atlas } from './Atlas'
import { JourneyBook } from './JourneyBook'
import { OfflinePacks } from './OfflinePacks'
import { installedAreas } from '../assets'
import { fromQuery, onlineEdition, regionUrl, validWalk, type Walk } from '../walks'
import { Journal, journalKey, recentKey, recents, rememberStop } from '../../shared/records'
const WalkRegion = lazy(() => import('./WalkRegion'))
const TravelLog = lazy(() => import('./TravelLog'))
const params = () => new URLSearchParams(location.search)
function initialPanel(): Overlay {
  const panel = params().get('panel')
  if (!onlineEdition()) return null
  if (panel === 'journey') return 'journal'
  if (panel === 'album' || panel === 'visits' || panel === 'liked') return panel
  return null
}
function walkEntry() {
  const p = params()
  return onlineEdition() && p.get('place') === 'yuxi' ? fromQuery(p) : null
}
function replaceURL(url: string) {
  if (onlineEdition() && location.protocol.startsWith('http')) history.replaceState(null, '', url)
}

function startFor(library: Library, available: AreaId[]) {
  const params = new URLSearchParams(location.search)
  if (
    onlineEdition() &&
    (walkEntry() || initialPanel() || (!params.has('place') && validWalk(recents()[0])))
  )
    return null
  const entry = restoreId(params.get('place'))
  if (params.has('atlas') && available.length > 1) return null
  const id = entry ?? library.active
  const initial = id && available.includes(id) ? id : available.length === 1 ? available[0] : null
  if (!initial) return null
  const last = library.memory[initial] ?? firstScene(initial)
  // 重开应用时恢复构图，保留完整的漫游导航。手动从相册或旅程恢复仍可直接进入取景器。
  return last.mode === 'camera' ? { ...last, mode: 'scenic' as const } : last
}
export function WorldProvider({ render }: { render: (s: Snapshot, revision: number) => ReactNode }) {
  const [available] = useState(() => installedAreas(areaIds))
  const [library, setLibrary] = useState(getLibrary)
  const [journeys, setJourneys] = useState(getJourneys)
  const [entry, setEntry] = useState<{ snapshot: Snapshot; revision: number } | null>(null)
  const [start] = useState(() => startFor(library, available))
  const [walk, setWalk] = useState<Walk | null>(() => walkEntry())
  const [browsing, setBrowsing] = useState(!start && (!walk || params().has('atlas')))
  const [journal, setJournal] = useState(() => new Journal())
  const [albumVersion, setAlbumVersion] = useState(0)
  const syncJournal = useCallback(() => setJournal(new Journal()), [])
  const refreshAlbum = useCallback(() => setAlbumVersion((v) => v + 1), [])
  const [busy, setBusy] = useState<AreaId | null>(null)
  const [error, setError] = useState('')
  const [warn, setWarning] = useState('')
  const [overlay, setOverlay] = useState<Overlay>(initialPanel)
  const request = useRef<AbortController | null>(null)
  const live = useRef(library)
  const show = useCallback((p: Overlay) => {
    setOverlay(p)
    setError('')
    if (params().has('panel')) {
      const page = new URL(location.href)
      page.searchParams.delete('panel')
      replaceURL(page.href)
    }
  }, [])
  const store = useCallback((next: Library) => {
    live.current = next
    setLibrary(next)
    if (!saveLibrary(next)) setWarning('浏览器存储不可用，本次变更仅在当前页面保留。')
  }, [])
  const remember = useCallback(
    (s: Snapshot) => {
      const previous = live.current
      const id = s.trip.destination
      if (previous.active !== id) return
      store({ ...previous, memory: { ...previous.memory, [id]: s } })
    },
    [store],
  )
  const cancel = useCallback(() => {
    request.current?.abort()
    request.current = null
    setBusy(null)
    setError('')
  }, [])
  async function enter(raw: Snapshot, access: Access = 'remember') {
    const candidate = validScene(raw)
    if (!candidate) {
      setError('无法还原原机位，已保留现有场景。')
      return
    }
    const id = candidate.trip.destination
    if (!available.includes(id)) {
      setError('此离线文件未包含' + destinations[id].title + '，请使用完整版本。')
      return
    }
    cancel()
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    setBusy(id)
    try {
      await loadRegion(id, signal)
      signal.throwIfAborted()
      const current = live.current
      const previous = current.active && current.memory[current.active]
      const trip = { ...candidate.trip }
      if (previous && access !== 'remember') {
        trip.date = previous.trip.date
        trip.minute =
          access === 'dawn'
            ? sunDay(trip.date, trip.spot).rise - 20
            : realMinute(trip.date, previous.trip.minute, destinations[id].timeZone)
      }
      const shot = { ...candidate, trip }
      const image = new Image()
      image.src = sceneFile(trip.spot, seasonOf(trip.date))
      await image.decode()
      signal.throwIfAborted()
      const next = live.current
      store({
        ...next,
        active: id,
        memory: { ...next.memory, [id]: shot },
        recent: [id, ...next.recent.filter((k) => k !== id)].slice(0, 20),
      })
      setWalk(null)
      if (onlineEdition()) {
        rememberStop(id, { site: id, index: 0, light: 'day' })
        replaceURL('./?place=' + id)
      }
      setEntry((e) => ({ snapshot: shot, revision: (e?.revision ?? 0) + 1 }))
      setOverlay(null)
      setBrowsing(false)
      document.title = destinations[id].title + ' · 远境 Vista'
    } catch {
      if (!signal.aborted) {
        setError('未能载入' + destinations[id].title + '，请检查地点包后重试。')
        if (!entry) setBrowsing(true)
      }
    } finally {
      if (request.current === controller) {
        setBusy(null)
        request.current = null
      }
    }
  }
  useEffect(() => {
    if (start) void enter(start)
    return () => request.current?.abort()
  }, [])
  useEffect(() => {
    const restore = () => {
      const next = getLibrary()
      live.current = next
      setLibrary(next)
      setJourneys(getJourneys())
      syncJournal()
      refreshAlbum()
    }
    const storage = (e: StorageEvent) => {
      if (e.key === journalKey || e.key === recentKey) syncJournal()
      if (e.key === journeyKey()) setJourneys(getJourneys())
      if (e.key === localKeys.library) {
        const next = getLibrary()
        live.current = next
        setLibrary(next)
      }
    }
    const page = (e: PageTransitionEvent) => {
      if (e.persisted) restore()
    }
    window.addEventListener('storage', storage)
    window.addEventListener('pageshow', page)
    return () => {
      window.removeEventListener('storage', storage)
      window.removeEventListener('pageshow', page)
    }
  }, [refreshAlbum, syncJournal])
  const close = () => {
    if (busy) {
      cancel()
      if (!entry) setBrowsing(true)
      return
    }
    if (overlay) show(null)
    else if (walk) {
      setBrowsing(false)
      replaceURL(regionUrl(walk))
      document.title = '玉溪地形 · 远境 Vista'
    } else if (entry) {
      replaceURL('./?place=' + entry.snapshot.trip.destination)
      document.title = destinations[entry.snapshot.trip.destination].title + ' · 远境 Vista'
      setBrowsing(false)
      setError('')
    } else if (library.active && available.includes(library.active))
      void enter(library.memory[library.active] ?? firstScene(library.active))
  }
  function save(j: Journeys) {
    setJourneys(j)
    const written = writeLocal(journeyKey(), j)
    if (!written) setWarning('旅程暂时保留在内存中，请及时导出。')
    return written
  }
  const value = {
    library,
    journeys,
    walk,
    journal,
    syncJournal,
    refreshAlbum,
    albumVersion,
    likeSite: (id: string) => {
      journal.toggle(id)
      if (journal.saved) syncJournal()
      else {
        setJournal(Object.assign(new Journal(), journal))
        setWarning('浏览器存储不可用，本次收藏仅在当前页面保留。')
      }
    },
    map: (location: Walk) => {
      cancel()
      setEntry(null)
      setWalk(location)
      setOverlay(null)
      setBrowsing(false)
      replaceURL(regionUrl(location))
      document.title = '玉溪地形 · 远境 Vista'
    },
    available,
    current:
      !walk && library.active && available.includes(library.active)
        ? (library.memory[library.active] ?? null)
        : null,
    busy,
    error,
    warn,
    browsing,
    overlay,
    blocked: !!(overlay || browsing || busy),
    enter,
    cancel,
    remember,
    save,
    open: () => {
      cancel()
      replaceURL(walk ? regionUrl(walk, true) : './?atlas')
      document.title = '地图集 · 远境 Vista'
      setBrowsing(true)
      setOverlay(null)
    },
    close,
    show,
    add: (shot: TravelView) => {
      save(insertStop(journeys, shot))
      show('journal')
    },
    favorite: (id: AreaId | 'yuxi') => {
      const p = live.current
      store({
        ...p,
        hearts: p.hearts.includes(id) ? p.hearts.filter((k) => k !== id) : [id, ...p.hearts],
      })
    },
  }
  return (
    <WorldContext.Provider value={value}>
      {entry && (
        <div inert={value.blocked} className="runtime">
          {render(entry.snapshot, entry.revision)}
        </div>
      )}
      {walk && !browsing && (
        <Suspense
          fallback={
            <div className="loading-map">
              <LoaderCircle className="spin" />
              载入玉溪地形
            </div>
          }
        >
          <WalkRegion />
        </Suspense>
      )}
      {browsing && <Atlas />}
      {(overlay === 'visits' || overlay === 'liked' || overlay === 'album') && (
        <Suspense fallback={<div className="atlas-notice">打开旅行手记</div>}>
          <TravelLog />
        </Suspense>
      )}
      {overlay === 'journal' && <JourneyBook />}
      {overlay === 'offline' && <OfflinePacks />}
      {busy && (
        <div className="atlas-notice" role="status">
          <LoaderCircle className="spin" size={17} />
          载入{destinations[busy].title}
          <button aria-label="取消载入" onClick={close}>
            <X size={16} />
          </button>
        </div>
      )}
      {!busy && (error || warn) && (
        <div className="atlas-notice" role="status">
          {error || warn}
          <button
            aria-label="关闭提示"
            onClick={() => {
              setError('')
              setWarning('')
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </WorldContext.Provider>
  )
}
