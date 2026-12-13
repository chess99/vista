import { vistaQuery, type View } from '../../../../shared/navigation'
export { appendWalk as appendToJourney } from '../../../../shared/journeys'
import { isLight, preferredLight, rememberStop, type TimeOfDay } from '../../../../shared/records'
import type { Destination } from '../world/types'
import { icon } from './icons'

export const integrated = !!document.querySelector('meta[name="vista-region"]')
if (integrated) document.documentElement.setAttribute('data-vista', '')
function defaultLight() {
  const [site, value] = location.hash.slice(1).split('/')
  return integrated ? preferredLight(site, Math.max(0, (Number(value) || 1) - 1)) : 'day'
}
export function initialLight() {
  const light = new URLSearchParams(location.search).get('light')
  return isLight(light) ? light : defaultLight()
}
export function syncLight(light: TimeOfDay) {
  const page = new URL(location.href)
  if (light === defaultLight()) page.searchParams.delete('light')
  else page.searchParams.set('light', light)
  if (page.href !== location.href) history.replaceState(null, '', page)
}
export function updateVista(d: Destination, index: number, light: TimeOfDay, remember = true) {
  if (!integrated) return
  const stop = { site: d.id, index, light }
  if (remember) rememberStop('yuxi', stop)
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-vista-link]')) {
    a.href = '../' + vistaQuery(stop, a.dataset.vistaLink as View)
  }
}
export function terrainLink() {
  return integrated
    ? '<a data-vista-link="map" class="lift" aria-label="玉溪区域地形" title="玉溪区域地形">' +
        icon('Mountain', 18) +
        '<b>区域地形</b></a>'
    : ''
}
export function atlasBrand(original: string) {
  if (!integrated) return original
  return `<div class="brand sharedBrand">
    <a data-vista-link="atlas" class="vistaHome" aria-label="返回远境地图集" title="返回远境地图集">
      <svg viewBox="0 0 62 42" width="42" height="32" fill="none" aria-hidden="true">
        <circle cx="45.6" cy="9.4" r="5.35" fill="#FFD192"/>
        <path d="M2 35 22 5.5 34.8 24.6 41.4 15.4 59 38H48.7L41.2 27.6 34.8 36.4 21.9 17.4 9.1 35H2Z M15.8 35 22 25.7 28.5 35Z" fill="currentColor"/>
      </svg>
      <strong>远境</strong><b>VISTA</b>
      <span>漫游玉溪</span><em>云南</em>
    </a>
    ${terrainLink()}
  </div>`
}
