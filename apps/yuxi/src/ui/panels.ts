import { integrated } from './vista'
import { destinations } from '../places'
import type { Destination } from '../world/types'
import { icon } from './icons'
import { poster } from './map'
import type { Journal, Shot } from './memory'
export const periods = { day: '晴昼', dusk: '黄昏', night: '星夜' } as const

export function guideHTML(d: Destination, index: number, journal: Journal) {
  const fav = journal.favorites.has(d.id)
  return `<div class="guide">
    <div class="guideCover">${poster(d, index)}<div>
      <span>${icon('MapPin', 15)} ${d.district} · ${d.area}</span>
      <h2>${d.name}</h2></div>
      <button data-action="fav" class="round fav" title="${fav ? '取消收藏' : '收藏地点'}" aria-label="${fav ? '取消收藏' : '收藏地点'}" aria-pressed="${fav}">${icon('Heart')}</button>
    </div>
    <div class="guideInner">
      <p class="summary">${d.summary}</p>
      ${
        integrated
          ? `<div class="vistaPanelLinks">
        <button data-action="addVista">${icon('Plus', 16)}加入旅程</button>
        <a class="vistaJourney" data-vista-link="journey">${icon('Bookmark', 16)}我的旅程</a>
      </div>`
          : ''
      }
      <div class="sectionTitle"><h3>沿途风景</h3><small>已到访 ${journal.count(d)} / ${d.spots.length}</small></div>
      <div class="waypoints">
      ${d.spots
        .map(
          (
            s,
            i,
          ) => `<article class="entry ${i === index ? 'selected' : ''} ${journal.seen(d, i) ? 'seen' : ''}">
        <button class="entryTop" data-reveal="${i}" aria-expanded="${i === index}">
        <i>${journal.seen(d, i) ? icon('Check', 13, 2.7) : ''}</i><strong>${s.title}</strong>${i === index ? '<small>所在景点</small>' : ''}${icon('ChevronDown', 16)}</button>
        <div class="entryBody"><p>${s.note}</p><div class="entryActions">
          <button data-jump="${i}">${icon('Focus', 17)}${index === i ? '回到观景位' : '直接抵达'}</button>
          <button class="primary" data-walk="${i}">${icon('Footprints', 17)}步行前往</button></div></div>
      </article>`,
        )
        .join('')}</div>
      <section class="taste"><h3>${icon('Utensils', 17)}${d.taste[0]}</h3><p>${d.taste[1]}</p></section>
    </div>
  </div>`
}
type BookView = 'visited' | 'liked' | 'album'
export function journalHTML(
  journal: Journal,
  page: BookView,
  album: Shot[],
  makeURL: (b: Blob) => string,
) {
  const visited = destinations.filter((d) => journal.seen(d)),
    list = page === 'visited' ? visited : destinations.filter((d) => journal.favorites.has(d.id))
  const count = visited.reduce((sum, d) => sum + journal.count(d), 0)
  return `<div class="book">
    <header><h2>旅行手记</h2>
    <p>走过 ${visited.length} 处目的地，留下 ${count} 个足迹。</p></header>
    <div class="tabs">
      <button data-book="visited" aria-pressed="${page === 'visited'}">${icon('MapPinned', 18)}足迹</button>
      <button data-book="liked" aria-pressed="${page === 'liked'}">${icon('Heart', 18)}收藏</button>
      <button data-book="album" aria-pressed="${page === 'album'}">${icon('Images', 18)}相册</button>
    </div>
    <div class="bookScroll">
    ${
      page === 'album'
        ? album.length
          ? `<div class="albumTiles">${album.map((s) => `<button data-shot="${s.id}"><img src="${makeURL(s.image)}" alt="${s.spot}"><span>${s.place} · ${s.spot}</span></button>`).join('')}</div>`
          : '<div class="emptyState">' +
            icon('Camera', 34) +
            '<p>在旅途中按下快门，收藏喜欢的风景。</p><button class="primary" data-action="close">继续漫游</button></div>'
        : list.length
          ? `<div class="memoryList">${list
              .map(
                (
                  d,
                ) => `<button data-place="${d.id}">${poster(d)}<span><strong>${d.name}</strong><small>${d.district} · ${journal.count(d)} / ${d.spots.length} 景</small></span>
        <i class="chop">${Array.from(d.name).slice(0, 4).join('')}</i>
      </button>`,
              )
              .join('')}</div>`
          : '<div class="emptyState">' +
            icon('Heart', 34) +
            '<p>打开景点介绍，点爱心收藏想再来的地方。</p><button class="primary" data-action="guide">查看当前地点</button></div>'
    }
    </div>
    <footer class="${integrated ? 'sharedFoot' : ''}">
      ${integrated ? `<a class="vistaBook" data-vista-link="${page === 'liked' ? 'liked' : page === 'album' ? 'album' : 'visits'}">${icon('Compass', 16)}${page === 'liked' ? '全部收藏' : page === 'album' ? '全部照片' : '全部足迹'}</a>` : ''}
      <small>${journal.saved ? '保存在此浏览器中' : '当前浏览器无法长期保留足迹'}</small>
      ${integrated ? `<a class="vistaJourney vistaRecords" data-vista-link="journey">${icon('Bookmark', 16)}我的旅程</a>` : ''}
    </footer></div>`
}
export function shotHTML(s: Shot, link: string, saved: boolean) {
  const date = new Date(s.created)
  const caption = [s.place, s.spot, periods[s.time]].join(' · ')
  return `<div class="photograph">
    <img src="${link}" alt="${caption}">
    <div class="printFoot">
      <div><strong>${s.place} · ${s.spot}</strong>
      <small>${periods[s.time]} &nbsp; ${date.toLocaleDateString('zh-CN')} &nbsp; ${saved ? '已存入旅行手记' : '可直接下载照片'}</small></div>
      <div class="photoActions">
        ${saved ? '<button class="remove" data-action="remove">删除</button>' : ''}
        <a class="primary" href="${link}" download="玉溪-${s.place}-${s.spot}-${s.id}.jpg">${icon('Download', 18)}下载照片</a>
      </div>
    </div></div>`
}
export const helpHTML = (xr: boolean) => `<section class="manual">
  <h2>漫游指南</h2>
  <div class="steps">
    <div>${icon('Mouse', 23)}<section><h3>环顾四周</h3><p>按住画面拖动转身，滚轮或双指捏合调整视野。</p></section></div>
    <div>${icon('Footprints', 23)}<section><h3>自由行走</h3><p>点地面行走，用 WASD 或左下摇杆控制方向。按住 Shift 加快脚步。</p></section></div>
    <div>${icon('Map', 23)}<section><h3>换个地方</h3><p>地图里的精选路线可以连续游览多站。点左下角地名查看沿途景点，自动漫游会沿本站路线行走。</p></section></div>
    <div>${icon('Bird', 23)}<section><h3>从空中看</h3><p>用上下箭头或 Q、E 调节高度。轻点地面降落，点「步行」回到起飞点。</p></section></div>
  </div>
  <div class="shortcuts">${[
    ['M', '地图'],
    ['G', '漫游'],
    ['F', '鸟瞰'],
    ['P', '快门'],
    ['J', '手记'],
    ['H', '隐去界面'],
  ]
    .map(([k, l]) => `<span><kbd>${k}</kbd>${l}</span>`)
    .join('')}</div>
  ${xr ? '<p class="vrHelp">手柄指向地面，扣扳机传送。左右握键切换景点，横拨摇杆转身。</p><button class="primary" data-action="vr">' + icon('Glasses', 18) + '进入 VR 漫游</button>' : ''}
  <p class="fineprint">依据玉溪地貌与地方文化创作的三维场景，步道和建筑按游览尺度重建。地形参考 Mapzen Terrain Tiles，环境纹理来自 Poly Haven。</p>
  <button data-action="credits" class="vistaRecords">${icon('Download', 16)}资料来源与许可</button>
</section>`
