import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  keys,
  sceneInfo,
  seasonDates,
  spots,
  type Season,
  type SpotId,
  type Trip,
} from './data/place.ts'
import {
  addPhoto,
  creditJpeg,
  download,
  getPlans,
  getTrip,
  localKeys,
  photoName,
  readPhotos,
  removePhoto,
  writeLocal,
  type Picture,
  type Plan,
} from './storage.ts'
import {
  bound,
  formatTime,
  realMinute,
  seasonOf,
  sunDay,
  sunlight,
  swissInstant,
  timeName,
} from './sun.ts'
import {
  home,
  cropFor,
  viewBearing,
  zoomFrame,
  type Frame,
  type Ratio,
  type Shutter,
} from './engine/framing.ts'
import { Ambience } from './engine/ambience.ts'

export type Panel = 'trails' | 'camps' | 'spots' | 'plans' | 'info' | 'album' | null
export type Popup = 'season' | 'weather' | 'clock' | 'ratio' | 'ev' | 'layers' | null
export type Mode = 'scenic' | 'terrain' | 'camera'
export interface MapCommands {
  zoom: (factor: number) => void
  north: () => void
  reset: () => void
  tilt: (flat: boolean) => void
  locate: (x: number, z: number, range?: number) => void
}
const viewport = () => ({ width: window.innerWidth, height: window.innerHeight })
const inputFocused = () =>
  ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '')

export function useJourney() {
  const [trip, changeTrip] = useState<Trip>(getTrip)
  const [plans, setPlans] = useState<Plan[]>(getPlans)
  const [mode, setMode] = useState<Mode>('scenic')
  const [panel, setPanel] = useState<Panel>(null)
  const [popup, setPopup] = useState<Popup>(null)
  const [landmark, setLandmark] = useState<string | null>(null)
  const [size, setSize] = useState(viewport)
  const [frame, setFrame] = useState<Frame>(() => home(trip.spot))
  const [playing, setPlaying] = useState(false)
  const [labels, setLabels] = useState(true)
  const [quiet, setQuiet] = useState(false)
  const [audio, setAudio] = useState(false)
  const [full, setFull] = useState(false)
  const [ratio, setRatio] = useState<Ratio>('自由')
  const [exposure, setExposure] = useState(0)
  const [grid, setGrid] = useState(true)
  const [original, setOriginal] = useState(false)
  const [flash, setFlash] = useState(false)
  const [gallery, setGallery] = useState<Picture[]>([])
  const [opened, setOpened] = useState<Picture | null>(null)
  const [ready, markReady] = useState<SpotId | null>(null)
  const [toast, setToast] = useState('')
  const [mapHeading, setMapHeading] = useState(0)
  const [mapFocus, setMapFocus] = useState<'waterfall' | 'bluemlisalp' | 'dolden' | null>(null)
  const [mapFallback, setMapFallback] = useState(false)
  const [flat, setFlat] = useState(false)
  const [walk, setWalk] = useState<number | null>(null)
  const [walking, setWalking] = useState(false)
  const [follow, setFollow] = useState(false)
  const [mapRoute, setMapRoute] = useState(true)
  const [mapSpots, setMapSpots] = useState(true)
  const [mapCamps, setMapCamps] = useState(true)
  const [unavailable, setUnavailable] = useState(false)
  const mapRef = useRef<MapCommands | null>(null)
  const shutter = useRef<Shutter | null>(null)
  const ambiance = useRef<Ambience | null>(null)
  const timeout = useRef(0)
  const timer = useRef(0)
  const shutterBusy = useRef(false)
  const toastNow = useCallback((msg: string) => {
    setToast(msg)
    clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setToast(''), 2800)
  }, [])
  const season = seasonOf(trip.date)
  const sun = useMemo(() => sunDay(trip.date, trip.spot), [trip.date, trip.spot])
  const light = useMemo(
    () => sunlight(swissInstant(trip.date, trip.minute), trip.spot),
    [trip.date, trip.minute, trip.spot],
  )
  const timeTitle = timeName(trip.minute, sun)
  const aspect = size.width / size.height
  const crop = useMemo(() => cropFor(trip.spot, frame, aspect), [trip.spot, frame, aspect])
  const bearing = viewBearing(trip.spot, crop)
  const mobile = size.width <= 760 || size.height < 540
  const visual = useMemo(
    () => ({
      season,
      crop,
      altitude: light.altitude,
      bearing: light.bearing,
      spot: trip.spot,
      exposure: mode === 'camera' ? exposure : 0,
      original,
      weather: trip.weather,
    }),
    [season, crop, light, trip.spot, mode, exposure, trip.weather, original],
  )
  const update = useCallback((patch: Partial<Trip>) => {
    changeTrip((t) => {
      const next = { ...t, ...patch }
      return { ...next, minute: realMinute(next.date, next.minute) }
    })
    setPlaying(false)
    setOriginal(false)
    if (patch.trail) {
      setWalk(null)
      setWalking(false)
      setFollow(false)
      setMapRoute(true)
    }
  }, [])
  const setMinute = (minute: number) => update({ minute: bound(Math.round(minute), 0, 1439) })
  function changeSeason(s: Season) {
    const date = trip.date.slice(0, 4) + '-' + seasonDates[s]
    const next = sunDay(date, trip.spot)
    const evening = Math.abs(trip.minute - sun.set) <= 65
    const morning = Math.abs(trip.minute - sun.rise) <= 65
    const minute = evening
      ? next.set + trip.minute - sun.set
      : morning
        ? next.rise + trip.minute - sun.rise
        : trip.minute
    update({ date, minute: bound(minute, 0, 1439) })
    setPopup(null)
  }
  function togglePopup(p: Popup) {
    setPopup(popup === p ? null : p)
    setLandmark(null)
    if (mobile && panel) setPanel(null)
  }
  const clearOverlays = useCallback(() => {
    setPopup(null)
    setLandmark(null)
  }, [])
  const showPanel = useCallback(
    (p: Panel) => {
      clearOverlays()
      setOriginal(false)
      setQuiet(false)
      setPanel(p)
      setWalking(false)
      if (p) setPlaying(false)
      if (p === 'trails' || p === 'camps') {
        setMapFocus(null)
        setMode('terrain')
        setPlaying(false)
        if (p === 'trails') setMapRoute(true)
        else setMapCamps(true)
      }
      if (p === 'spots') {
        setMode((m) => (m === 'camera' ? m : 'scenic'))
        setFlat(false)
        setWalk(null)
        setFollow(false)
      }
    },
    [clearOverlays],
  )
  function go(m: Mode) {
    showPanel(null)
    setMode(m)
    setMapFocus(null)
    setPlaying(false)
    setOpened(null)
    if (m !== 'terrain') {
      setWalk(null)
      setFollow(false)
      setFlat(false)
    }
    if (m === 'camera') setExposure(0)
  }
  function selectSpot(spot: SpotId, stay = false) {
    update({ spot })
    setFrame(home(spot))
    setOriginal(false)
    clearOverlays()
    if (!stay) {
      go(mode === 'camera' ? 'camera' : 'scenic')
    }
  }
  function zoom(factor: number) {
    if (mode === 'terrain') {
      mapRef.current?.zoom(factor)
      return
    }
    setFrame((f) => zoomFrame(trip.spot, f, aspect, factor))
    setLandmark(null)
  }
  function resetView() {
    if (mode === 'terrain') {
      setMapFocus(null)
      setFollow(false)
      mapRef.current?.reset()
    } else setFrame(home(trip.spot))
    clearOverlays()
  }
  function dismiss() {
    if (opened) {
      setOpened(null)
      return
    }
    if (popup || landmark) {
      clearOverlays()
      return
    }
    if (panel) {
      showPanel(null)
      return
    }
    if (quiet) {
      setQuiet(false)
      return
    }
    if (mode !== 'scenic') {
      go('scenic')
      return
    }
    if (playing) {
      setPlaying(false)
      return
    }
    resetView()
  }
  function addPlan(name: string) {
    const current: Plan = {
      trip,
      frame,
      id: crypto.randomUUID(),
      name: name.trim() || sceneInfo[trip.spot].name + ' · ' + trip.date,
    }
    const next = [current, ...plans]
    if (!writeLocal(localKeys.plans, next)) {
      toastNow('未能保存，请检查浏览器存储空间')
      return false
    }
    setPlans(next)
    toastNow('行程已保存在本机')
    return true
  }
  function deletePlan(id: string) {
    const next = plans.filter((item) => item.id !== id)
    if (!writeLocal(localKeys.plans, next)) {
      toastNow('未能删除行程')
      return
    }
    setPlans(next)
  }
  function restore(p: Plan | Picture) {
    update({ buffer: 15, ...p.trip })
    setFrame(p.frame)
    if ('image' in p) {
      go('camera')
      setExposure(p.exposure)
      setRatio(p.ratio)
    } else go('scenic')
    toastNow('已恢复 ' + sceneInfo[p.trip.spot].name + ' · ' + formatTime(p.trip.minute))
  }
  async function toggleSound() {
    if (ambiance.current) {
      ambiance.current.dispose()
      ambiance.current = null
      setAudio(false)
      return
    }
    try {
      const a = new Ambience()
      ambiance.current = a
      await a.play()
      if (ambiance.current === a) setAudio(true)
    } catch {
      ambiance.current?.dispose()
      ambiance.current = null
      toastNow('环境音暂不可用，请检查浏览器音频权限')
    }
  }
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen()
      else setQuiet(true)
    } catch {
      setQuiet(true)
    }
  }
  async function capture() {
    if (!shutter.current || ready !== trip.spot || shutterBusy.current) return
    shutterBusy.current = true
    clearOverlays()
    setPlaying(false)
    setFlash(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFlash(false), 240)
    try {
      const jpg = await shutter.current(ratio)
      const image = creditJpeg(jpg, trip)
      const pic: Picture = {
        id: crypto.randomUUID(),
        trip,
        frame,
        ratio,
        exposure,
        created: Date.now(),
        image,
      }
      try {
        await addPhoto(pic)
        setGallery((pics) => [pic, ...pics])
        toastNow('已存入相册')
      } catch {
        download(image, photoName(trip))
        toastNow('本机存储不可用，照片已下载')
      }
    } catch {
      toastNow('照片未能保存，请重新拍摄')
    } finally {
      shutterBusy.current = false
    }
  }
  async function deletePhoto(id: string) {
    try {
      await removePhoto(id)
      setGallery((g) => g.filter((p) => p.id !== id))
      setOpened(null)
    } catch {
      toastNow('照片未能删除')
    }
  }
  useEffect(() => {
    const resize = () => setSize(viewport())
    const fullscreen = () => setFull(!!document.fullscreenElement)
    window.addEventListener('resize', resize)
    document.addEventListener('fullscreenchange', fullscreen)
    readPhotos()
      .then(setGallery)
      .catch(() => setUnavailable(true))
    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('fullscreenchange', fullscreen)
      clearTimeout(timeout.current)
      clearTimeout(timer.current)
      ambiance.current?.dispose()
    }
  }, [])
  useEffect(() => {
    if (playing) return
    if (!writeLocal(localKeys.trip, trip)) setUnavailable(true)
  }, [trip, playing])
  useEffect(() => {
    ambiance.current?.set(trip.weather, light.altitude > 0)
  }, [trip.weather, light.altitude, audio])
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      if (!document.hidden)
        changeTrip((t) => ({ ...t, minute: realMinute(t.date, (t.minute + 2) % 1440) }))
    }, 80)
    return () => clearInterval(id)
  }, [playing])
  useEffect(() => {
    if (!walking) return
    const id = window.setInterval(() => {
      if (!document.hidden) setWalk((p) => Math.min(1, (p ?? 0) + 0.0015))
    }, 50)
    return () => clearInterval(id)
  }, [walking])
  useEffect(() => {
    if (walk === 1) setWalking(false)
  }, [walk])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (e.key === 'Escape') {
        dismiss()
        return
      }
      if (inputFocused() || opened || ['plans', 'album', 'info'].includes(panel ?? '')) return
      if (e.code === 'Space' && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault()
        if (mode === 'camera' && !panel) void capture()
        else setPlaying((p) => !p)
      }
      if (e.key === '+' || e.key === '=') zoom(1.25)
      if (e.key === '-') zoom(0.8)
      if (e.key === '0') resetView()
      if (e.key.toLowerCase() === 'h' && mode !== 'camera') {
        showPanel(null)
        setQuiet(!quiet)
      }
      if (e.key.toLowerCase() === 'm') go(mode === 'terrain' ? 'scenic' : 'terrain')
      if (e.key.toLowerCase() === 'c') go(mode === 'camera' ? 'scenic' : 'camera')
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const dir = e.key === 'ArrowLeft' ? -1 : 1
        if (mode === 'camera') {
          const ids = keys(spots)
          selectSpot(ids[(ids.indexOf(trip.spot) + dir + ids.length) % ids.length])
        } else setMinute((trip.minute + 1440 + dir * 10) % 1440)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return {
    trip,
    update,
    mode,
    go,
    panel,
    showPanel,
    popup,
    togglePopup,
    clearOverlays,
    landmark,
    setLandmark,
    mobile,
    playing,
    setPlaying,
    setMinute,
    season,
    sun,
    light,
    timeTitle,
    changeSeason,
    visual,
    bearing,
    frame,
    setFrame,
    zoom,
    resetView,
    labels,
    setLabels,
    quiet,
    setQuiet,
    audio,
    toggleSound,
    full,
    toggleFull,
    selectSpot,
    original,
    setOriginal,
    ready,
    markReady,
    shutter,
    mapRef,
    ratio,
    setRatio,
    exposure,
    setExposure,
    grid,
    setGrid,
    flash,
    capture,
    size,
    toast,
    toastNow,
    plans,
    addPlan,
    deletePlan,
    restore,
    gallery,
    opened,
    setOpened,
    deletePhoto,
    unavailable,
    dismiss,
    mapHeading,
    setMapHeading,
    mapFocus,
    setMapFocus,
    mapFallback,
    setMapFallback,
    flat,
    setFlat,
    walk,
    setWalk,
    walking,
    setWalking,
    follow,
    setFollow,
    mapRoute,
    setMapRoute,
    mapSpots,
    setMapSpots,
    mapCamps,
    setMapCamps,
  }
}
export type Journey = ReturnType<typeof useJourney>
export const Context = createContext<Journey | null>(null)
export function useApp() {
  return useContext(Context)!
}
