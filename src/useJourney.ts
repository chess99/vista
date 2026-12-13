import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  sceneInfo,
  trails,
  seasonDates,
  type Season,
  type CampId,
  type SpotId,
  type Trip,
} from './data/place.ts'
import {
  addPhoto,
  creditJpeg,
  download,
  getPlans,
  localKeys,
  photoName,
  readPhotos,
  type AlbumPhoto,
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
  illumination,
  peakDay,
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
import { destinations } from './data/catalog.ts'
import { snapshot, type Snapshot } from './personal.ts'
import { useWorld } from './world.ts'
import { Ambience } from './engine/ambience.ts'
import { lensFrame, focalLength } from './engine/framing.ts'

export type Panel = 'shoot' | 'trails' | 'camps' | 'spots' | 'plans' | 'info' | 'album' | null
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

export function useJourney(entry: Snapshot) {
  const world = useWorld()
  const area = destinations[entry.trip.destination]
  const [trip, changeTrip] = useState<Trip>(entry.trip)
  const [plans, setPlans] = useState<Plan[]>(getPlans)
  const [mode, setMode] = useState<Mode>(entry.mode)
  const [panel, setPanel] = useState<Panel>(null)
  const [popup, setPopup] = useState<Popup>(null)
  const [landmark, setLandmark] = useState<string | null>(null)
  const [size, setSize] = useState(viewport)
  const [frame, setFrame] = useState<Frame>(entry.frame)
  const [playing, setPlaying] = useState(false)
  const [dawn, changeDawn] = useState(false)
  function setDawn(on: boolean) {
    changeDawn(on)
    setPlaying(on)
  }
  const [labels, setLabels] = useState(true)
  const [quiet, setQuiet] = useState(false)
  const [audio, setAudio] = useState(false)
  const [full, setFull] = useState(false)
  const [ratio, setRatio] = useState<Ratio>(entry.ratio)
  const [exposure, setExposure] = useState(entry.exposure)
  const [grid, setGrid] = useState(true)
  const [original, setOriginal] = useState(false)
  const [flash, setFlash] = useState(false)
  const [gallery, setGallery] = useState<AlbumPhoto[]>([])
  const [opened, setOpened] = useState<Picture | null>(null)
  const [ready, markReady] = useState<SpotId | null>(null)
  const [toast, setToast] = useState('')
  const [mapHeading, setMapHeading] = useState(0)
  const [mapFocus, setMapFocus] = useState<string | null>(null)
  const [mapFallback, setMapFallback] = useState(false)
  const [flat, setFlat] = useState(false)
  const [overGap, passGap] = useState(false)
  const [walk, setWalk] = useState<number | null>(null)
  const [walking, setWalking] = useState(false)
  const [pace, setPace] = useState(1)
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
    () => illumination(trip.date, trip.minute, trip.spot),
    [trip.date, trip.minute, trip.spot],
  )
  const peak = useMemo(() => peakDay(trip.date, trip.spot), [trip.date, trip.spot])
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
      peakAlt: light.peakAlt,
      slopes: light.slopes,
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
      return { ...next, minute: realMinute(next.date, next.minute, area.timeZone) }
    })
    setPlaying(false)
    setOriginal(false)
    if (patch.trail) {
      passGap(false)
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
    if (mobile && panel && p !== 'layers') setPanel(null)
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
      if (p === 'trails' || p === 'camps' || p === 'shoot') {
        setMapFocus(null)
        setMode('terrain')
        setPlaying(false)
        if (p === 'trails') setMapRoute(true)
        if (p === 'camps') setMapCamps(true)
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
    changeDawn(false)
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
  }
  function openLens(id: SpotId, mm: number | null, preview = false) {
    const shotAspect = size.width / size.height
    let target = id
    if (mm && focalLength(id, home(id), size.width, size.height, '自由') > mm && area.id === 'meili') {
      target = mm * shotAspect > 80 ? 'feilai' : 'panoramic'
    }
    const selected = home(target)
    const framed = mm ? lensFrame(target, selected, size.width, size.height, '自由', mm) : selected
    if (target === 'tele') {
      const c = cropFor(target, framed, shotAspect)
      framed.y = bound(0.248 + c.height * 0.15, c.height / 2, 1 - c.height / 2)
      framed.x = bound(0.523, c.width / 2, 1 - c.width / 2)
    }
    const v = peak?.first ?? sun.rise
    update({ spot: target, ...(preview ? { minute: v - 18 } : {}) })
    setFrame(framed)
    setRatio('自由')
    setExposure(0)
    go('camera')
    if (preview) setDawn(true)
  }
  function selectSpot(spot: SpotId, stay = false) {
    changeDawn(false)
    update({ spot })
    setFrame(home(spot))
    setOriginal(false)
    clearOverlays()
    if (!stay) {
      go(mode === 'camera' ? 'camera' : 'scenic')
    }
  }
  function toggleNight(id: CampId) {
    const nights = trip.nights ?? []
    const next = nights.includes(id) ? nights.filter((item) => item !== id) : [...nights, id]
    update({ nights: next, camp: next[0] ?? null })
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
    if (dawn && !panel && !popup) {
      setDawn(false)
      return
    }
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
  const shot = useMemo<Snapshot>(
    () => ({ trip, frame, mode, ratio, exposure }),
    [trip, frame, mode, ratio, exposure],
  )
  function addPlan(name: string) {
    const current: Plan = {
      trip,
      frame,
      ratio,
      exposure,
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
    if (p.trip.destination !== area.id) {
      void world.enter(
        snapshot(p.trip, {
          frame: p.frame,
          mode: 'image' in p ? 'camera' : 'scenic',
          ratio: p.ratio ?? '自由',
          exposure: p.exposure ?? 0,
        }),
      )
      return
    }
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
      const a = new Ambience(area.id)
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

    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('fullscreenchange', fullscreen)
      clearTimeout(timeout.current)
      clearTimeout(timer.current)
      ambiance.current?.dispose()
    }
  }, [])
  useEffect(() => {
    let live = true
    readPhotos()
      .then((pics) => {
        if (live) setGallery(pics)
      })
      .catch(() => {
        if (live) setUnavailable(true)
      })
    return () => {
      live = false
    }
  }, [world.albumVersion])
  useEffect(() => {
    if (playing) return
    world.remember(shot)
  }, [shot, playing, world.remember])
  useEffect(() => {
    if (world.blocked) {
      setWalking(false)
      setPlaying(false)
    }
  }, [world.blocked])
  useEffect(() => {
    ambiance.current?.set(trip.weather, light.altitude > 0)
  }, [trip.weather, light.altitude, audio])
  useEffect(() => {
    if (!playing) return
    const end = (peak?.first ?? sun.rise) + 48
    const timer = window.setInterval(
      () => {
        if (!document.hidden)
          changeTrip((t) => ({
            ...t,
            minute: dawn
              ? Math.min(end, t.minute + 1)
              : realMinute(t.date, (t.minute + 2) % 1440, area.timeZone),
          }))
      },
      dawn ? 380 : 80,
    )
    return () => window.clearInterval(timer)
  }, [playing, dawn, peak, sun.rise, area.timeZone])
  useEffect(() => {
    if (dawn && trip.minute >= (peak?.first ?? sun.rise) + 48) setPlaying(false)
  }, [dawn, peak, trip.minute, sun.rise])
  useEffect(() => {
    if (!walking) return
    const seconds = bound(trails[trip.trail].length / 390, 32, 115)
    const id = window.setInterval(() => {
      if (!document.hidden) setWalk((p) => Math.min(1, (p ?? 0) + pace / seconds / 20))
    }, 50)
    return () => clearInterval(id)
  }, [walking, pace, trip.trail])
  useEffect(() => {
    const gap = trails[trip.trail].gaps?.[0]
    if (gap && walk !== null && walk >= gap.at / trails[trip.trail].length && !overGap && walking) {
      setWalking(false)
      setWalk(gap.at / trails[trip.trail].length)
      passGap(true)
      toastNow('公开路线在这里中断，继续预演将跳到下一段')
    }
    if (walk === 1) setWalking(false)
    if (walk === null || walk === 0 || (gap && walk < gap.at / trails[trip.trail].length - 0.002))
      passGap(false)
  }, [walk, trip.trail, overGap, walking, toastNow])
  useEffect(() => {
    if (world.blocked) return
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (e.key === 'Escape') {
        dismiss()
        return
      }
      if (inputFocused() || opened || ['plans', 'album', 'info'].includes(panel ?? '')) return
      if (e.key === '/' && mode !== 'camera') {
        e.preventDefault()
        world.open()
        return
      }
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
          const ids = area.spots
          selectSpot(ids[(ids.indexOf(trip.spot) + dir + ids.length) % ids.length])
        } else setMinute((trip.minute + 1440 + dir * 10) % 1440)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return {
    trip,
    area,
    world,
    shot,
    peak,
    overGap,
    toggleNight,
    dawn,
    setDawn,
    openLens,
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
    pace,
    setPace,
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
