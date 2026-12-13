import { appendToJourney, atlasBrand, initialLight, integrated, syncLight, updateVista } from './vista'
import { walkHash } from '../../../../shared/navigation'
import { Journal, isLight } from '../../../../shared/records'
import { destinations } from '../places'
import type { Destination } from '../world/types'
import { $, brand, btn, icon } from './icons'
import { viewURL } from './map'

/** Use genuine stills from the walkable scenes when 3D is unavailable. */
export function gallery(initial: Destination, spot: number, reason: string) {
  const root = $('#world')
  root.innerHTML = `<main class="stillAtlas">
    <article class="still">
      <img id="stillPhoto" alt="">
      <header>${atlasBrand(brand)}${
        integrated
          ? `<div class="still-light" role="group" aria-label="选择时光">
      <button data-light="day" aria-label="晴昼" title="晴昼">${icon('Sun', 17)}</button>
      <button data-light="dusk" aria-label="黄昏" title="黄昏">${icon('Sunset', 17)}</button>
      <button data-light="night" aria-label="星夜" title="星夜">${icon('MoonStar', 17)}</button>
    </div>`
          : `<span>${icon('Images', 17)}风景图册</span>`
      }</header>
      <div class="caption"></div>
    </article>
    <aside class="scenicIndex">
      <div class="scenicHeading"><label>${icon('Search', 17)}<input type="search" aria-label="搜索玉溪景点" placeholder="景点或区县"></label>
      <button id="retrial">${icon('Redo2', 16)}重试三维模式</button></div>
      <small>${reason}</small>
      <div class="scenicCards"></div>
    </aside></main>`
  let dest = initial,
    index = spot,
    light = initialLight()
  const journal = new Journal()
  const list = $('.scenicCards')
  const query = $<HTMLInputElement>('.scenicIndex input')
  function paint() {
    const s = dest.spots[index]
    const img = $<HTMLImageElement>('#stillPhoto')
    img.src = viewURL(dest, index, light)
    img.alt = dest.name + ' · ' + s.title
    $('.caption').innerHTML = `<span>${icon('MapPin', 16)}${dest.district} · ${dest.area}</span>
      <h1>${dest.name}</h1>
      <section>${btn('before', 'ChevronLeft', '上一景', 'step', 19)}<strong>${s.title}</strong>${btn('after', 'ChevronRight', '下一景', 'step', 19)}</section>
      <p>${s.note}</p>
      ${integrated ? `<div class="vistaExtra"><button data-action="like" aria-pressed="${journal.favorites.has(dest.id)}">${icon('Heart', 15)}${journal.favorites.has(dest.id) ? '已收藏' : '想去'}</button><button data-action="addVista">${icon('Plus', 15)}加入旅程</button><a data-vista-link="journey">我的旅程</a></div>` : ''}`
    if (integrated) {
      journal.mark(dest, index)
      updateVista(dest, index, light)
    }
    document.title = dest.name + ' · 玉溪风景图册'
    const hash = walkHash(dest.id, index)
    if (location.hash !== hash) history.replaceState(null, '', hash)
    if (integrated) {
      syncLight(light)
      for (const b of root.querySelectorAll<HTMLElement>('[data-light]'))
        b.setAttribute('aria-pressed', String(b.dataset.light === light))
    }
    list
      .querySelectorAll<HTMLElement>('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.site === dest.id)))
  }
  function fill() {
    const q = query.value.trim()
    list.innerHTML =
      destinations
        .filter((d) =>
          [d.district, d.name, d.area, ...d.spots.map((s) => s.title)].some((v) => v.includes(q)),
        )
        .map(
          (d) =>
            `<button data-site="${d.id}" aria-pressed="${d === dest}">
         <img loading="lazy" src="${viewURL(d, 0)}" alt=""><span>${d.name}<small>${d.district} · ${d.spots.length} 景</small></span></button>`,
        )
        .join('') || '<p>没有找到匹配地点。</p>'
  }
  function turn(delta: number) {
    index = (index + delta + dest.spots.length) % dest.spots.length
    paint()
  }
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if (b.id === 'retrial') {
      location.reload()
      return
    }
    if (isLight(b.dataset.light)) {
      light = b.dataset.light
      paint()
      return
    }
    if (b.dataset.action === 'like') {
      journal.toggle(dest.id)
      paint()
      return
    }
    if (b.dataset.action === 'addVista') {
      try {
        appendToJourney({ site: dest.id, index, light })
        b.textContent = '已加入旅程'
        b.disabled = true
      } catch {
        b.textContent = '点此重试'
      }
      return
    }
    if (b.dataset.site) {
      dest = destinations.find((d) => d.id === b.dataset.site)!
      index = Math.max(
        0,
        dest.spots.findIndex((s) => s.title.includes(query.value.trim())),
      )
      paint()
    } else turn(b.dataset.action === 'before' ? -1 : 1)
  })
  window.addEventListener('hashchange', () => {
    const [id, part] = location.hash.slice(1).split('/')
    const place = destinations.find((d) => d.id === id)
    if (!place) return
    dest = place
    index = place.spots[Number(part) - 1] ? Number(part) - 1 : 0
    light = initialLight()
    paint()
  })
  query.oninput = fill
  window.addEventListener('keydown', (e) => {
    if (e.target === query) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') turn(e.key === 'ArrowLeft' ? -1 : 1)
  })
  fill()
  paint()
}
