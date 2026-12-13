import { createContext, useContext } from 'react'
import type { AreaId } from './data/catalog'
import type { Walk } from './walks'
import type { Journal } from '../shared/records'
import type { Library, Journeys, Snapshot, TravelView } from './personal'
export type Overlay = 'journal' | 'offline' | 'album' | 'visits' | 'liked' | null
export type Access = 'remember' | 'same-date' | 'dawn'
export interface World {
  library: Library
  journeys: Journeys
  available: AreaId[]
  current: Snapshot | null
  busy: AreaId | null
  error: string
  warn: string
  blocked: boolean
  browsing: boolean
  overlay: Overlay
  open: () => void
  close: () => void
  enter: (s: Snapshot, access?: Access) => Promise<void>
  remember: (s: Snapshot) => void
  favorite: (id: AreaId | 'yuxi') => void
  walk: Walk | null
  journal: Journal
  likeSite: (id: string) => void
  syncJournal: () => void
  map: (walk: Walk) => void
  refreshAlbum: () => void
  albumVersion: number
  show: (p: Overlay) => void
  add: (s: TravelView) => void
  save: (j: Journeys) => boolean
  cancel: () => void
}
export const WorldContext = createContext<World | null>(null)
export function useWorld() {
  return useContext(WorldContext)!
}
