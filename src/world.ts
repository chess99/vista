import { createContext, useContext } from 'react'
import type { AreaId } from './data/catalog'
import type { Library, Journeys, Snapshot } from './personal'
export type Overlay = 'journal' | 'offline' | 'backup' | null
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
  favorite: (id: AreaId) => void
  show: (p: Overlay) => void
  add: (s: Snapshot) => void
  save: (j: Journeys) => boolean
  cancel: () => void
}
export const WorldContext = createContext<World | null>(null)
export function useWorld() {
  return useContext(WorldContext)!
}
