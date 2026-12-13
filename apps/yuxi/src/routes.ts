import { destinations } from './places'
import { trails } from '../../../shared/routes'
import type { Destination } from './world/types'

export interface Itinerary {
  name: string
  message: string
  stops: Destination[]
}
const byId = new Map(destinations.map((d) => [d.id, d]))
export const routes: Itinerary[] = trails.map((t) => ({
  ...t,
  stops: t.stops.map((id) => byId.get(id)!),
}))
