import { preferredLight, posterLight, type Stop } from './records.ts'

export type View = 'map' | 'atlas' | 'journey' | 'album' | 'visits' | 'liked'
export const yuxiPath = 'yuxi/'
export function vistaQuery(stop: Stop, view: View) {
  const q = new URLSearchParams({
    place: 'yuxi',
    site: stop.site,
    spot: String(stop.index + 1),
    light: stop.light,
  })
  if (view !== 'atlas' && view !== 'map') q.set('panel', view)
  return '?' + (view === 'map' ? '' : 'atlas&') + q.toString()
}
export function walkHash(site: string, index: number) {
  return '#' + site + (index ? '/' + (index + 1) : '')
}
export function walkUrl(w: Stop) {
  const q = w.light === preferredLight(w.site, w.index) ? '' : '?light=' + w.light
  return './' + yuxiPath + q + walkHash(w.site, w.index)
}
export function previewPath(w: Stop) {
  if (posterLight(w.site, w.index) !== w.light)
    return 'regions/yuxi/times/' + w.site + '-' + (w.index + 1) + '-' + w.light + '.webp'
  return yuxiPath + 'photos/' + w.site + (w.index ? '-' + w.index : '') + '.webp'
}
