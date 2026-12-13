import { previewPath } from '../../../../shared/navigation'
import type { TimeOfDay } from '../../../../shared/records'
import { integrated } from './vista'
import { url } from '../render/assets'
import { destinations } from '../places'
import { routes } from '../routes'
import type { Destination } from '../world/types'
import { $, icon } from './icons'
import type { Journal } from './memory'
import { drawAtlas, matchedSpot } from './atlas'

export function viewURL(d: Destination, i: number, light?: TimeOfDay) {
  if (integrated && light)
    return new URL('../' + previewPath({ site: d.id, index: i, light }), document.baseURI).href
  return url('photos/' + d.id + (i ? '-' + i : '') + '.webp')
}
export function poster(d: Destination, index = 0) {
  return `<img class="thumbnail" loading="lazy" src="${viewURL(d, index)}" alt="">`
}
export function atlasHTML() {
  return `<div class="atlas">
    <section class="indexColumn">
      <div class="atlasHeading"><h2>玉溪地图</h2><button data-action="map-view" class="switchView">${icon('Map', 17)}看地图</button></div>
      <div class="atlasTabs"><button data-tab="places" aria-pressed="true">${icon('MapPin', 17)}目的地 <span>${destinations.length}</span></button><button data-tab="trails" aria-pressed="false">${icon('Route', 17)}精选路线 <span>${routes.length}</span></button></div>
      <label class="search">${icon('Search', 19)}<input type="search" autocomplete="off" placeholder="搜索景点、区县、风物" aria-label="搜索景点、区县、风物"></label>
      <div class="filters">${['全部', '湖泊', '山野', '古镇', '人文'].map((k, i) => `<button data-theme="${k}" aria-pressed="${i === 0}">${k === '古镇' ? '街巷' : k}</button>`).join('')}</div>
      <div class="placeList"></div>
    </section>
    <section class="atlasMap">
      <div class="paperMap"><div id="labels"></div></div>
      <button data-action="map-view" class="switchView">${icon('List', 18)}看列表</button>
      <div class="mapLegend"><span>${icon('Navigation2', 19)}北</span><small>游览示意图 · 高程取自 Mapzen</small></div>
      <div class="compactList"></div>
    </section></div>`
}
export function mountAtlas(container: HTMLElement, current: Destination, journal: Journal) {
  const panel = $('.atlas', container),
    list = $('.placeList', panel),
    holder = $('.paperMap', panel)
  const compact = $('.compactList', panel),
    input = $<HTMLInputElement>('input', panel)
  let group = '全部',
    county = current.district
  let subset = destinations
  let trail = -1
  const query = () => (trail >= 0 ? '' : input.value.trim().toLowerCase())
  function marks() {
    drawAtlas(holder, subset, current, trail >= 0, query())
  }
  function cards(places: Destination[], q: string) {
    return (
      places
        .map((d) => {
          const spot = matchedSpot(d, q)
          return `<button class="destination ${current === d ? 'here' : ''}" data-place="${d.id}" data-spot="${Math.max(0, spot)}">${poster(d, Math.max(0, spot))}
        <span><strong>${d.name}</strong><small>${d.district} · ${spot >= 0 ? d.spots[spot].title : d.area}</small></span>
        ${current === d ? '<i>当前</i>' : journal.seen(d) ? icon('Check', 17) : ''}</button>`
        })
        .join('') || '<p class="noResults">没有找到匹配地点，试试其他地名。</p>'
    )
  }
  function bottom() {
    if (trail >= 0) {
      compact.innerHTML =
        `<div class="selectedCounty">${routes[trail].name}<button class="primary" data-route="${trail}">${icon('Play', 15)}整线漫游</button></div>` +
        cards(subset, '')
    } else if (subset.length > 8) {
      if (!subset.some((v) => v.district === county)) county = subset[0].district
      const countyList = subset.filter((d) => d.district === county)
      compact.innerHTML =
        `<div class="selectedCounty">${county}<small>${countyList.length} 个目的地</small></div>` +
        cards(countyList, query())
    } else compact.innerHTML = cards(subset, query())
    panel
      .querySelectorAll<HTMLElement>('.mapLabel[data-county]')
      .forEach((el) => el.classList.toggle('here', el.dataset.county === county))
    compact.scrollTop = 0
  }
  function update() {
    panel.classList.toggle('trails', trail >= 0)
    panel
      .querySelectorAll('[data-tab]')
      .forEach((el) =>
        el.setAttribute(
          'aria-pressed',
          String(el.getAttribute('data-tab') === (trail >= 0 ? 'trails' : 'places')),
        ),
      )
    if (trail >= 0) {
      subset = routes[trail].stops
      list.innerHTML = routes
        .map(
          (r, i) => `<article class="trail ${i === trail ? 'chosen' : ''}">
        <button data-trail="${i}" aria-expanded="${i === trail}">${poster(r.stops[0])}<span><strong>${r.name}</strong><small>${r.stops.length} 站 · ${r.stops.reduce((n, d) => n + d.spots.length, 0)} 个景点</small></span>${icon('ChevronDown', 17)}</button>
        ${i === trail ? `<section><p>${r.message}</p><div class="itinerary">${r.stops.map((d, j) => `<button data-place="${d.id}"><i>${j + 1}</i>${d.name}</button>`).join('')}</div><button class="primary" data-route="${i}">${icon('Play', 16)}整线漫游</button></section>` : ''}
      </article>`,
        )
        .join('')
    } else {
      const q = query()
      subset = destinations.filter(
        (d) =>
          (group === '全部' || group === d.theme) &&
          [d.name, d.district, d.area, d.summary, d.taste[0], d.id, ...d.spots.map((s) => s.title)].some(
            (name) => name.toLowerCase().includes(q),
          ),
      )
      list.innerHTML = cards(subset, q)
    }
    marks()
    bottom()
  }
  input.addEventListener('input', () => {
    update()
    list.scrollTop = 0
  })
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && subset.length)
      list.querySelector<HTMLButtonElement>('.destination')?.click()
  }
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-theme]')) {
    button.onclick = () => {
      group = button.dataset.theme!
      panel
        .querySelectorAll('[data-theme]')
        .forEach((el) => el.setAttribute('aria-pressed', String(el === button)))
      list.scrollTop = 0
      update()
    }
  }
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-tab]')) {
    button.onclick = () => {
      trail = button.dataset.tab === 'trails' ? Math.max(0, trail) : -1
      list.scrollTop = 0
      update()
    }
  }
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-action="map-view"]')) {
    button.onclick = () => {
      panel.classList.toggle('mapOnly')
      marks()
      bottom()
    }
  }
  panel.addEventListener('click', (e) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!item) return
    if (item.dataset.county) {
      county = item.dataset.county
      bottom()
      if (!compact.clientWidth) {
        input.value = county
        update()
        panel.classList.remove('mapOnly')
      }
    }
    if (item.dataset.trail !== undefined) {
      trail = Number(item.dataset.trail)
      update()
      $('.trail.chosen', list).scrollIntoView({ block: 'nearest' })
      $('.trail.chosen button', list).focus({ preventScroll: true })
    }
  })
  function hover(e: Event) {
    const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-place]')
    for (const item of panel.querySelectorAll<HTMLElement>('[data-place]'))
      item.classList.toggle('highlight', !!hit && hit.dataset.place === item.dataset.place)
  }
  panel.addEventListener('pointerover', hover)
  panel.addEventListener('focusin', hover)
  update()
  const observer = new ResizeObserver(() => {
    marks()
    bottom()
  })
  observer.observe(holder)
  return () => observer.disconnect()
}
