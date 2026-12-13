import {
  coord,
  duration,
  getSource,
  highSpots,
  km,
  links,
  mapsUrl,
  notice,
  pois,
  ridgeRefs,
  sceneFile,
  sceneInfo,
  seasons,
  spots,
  trailDistance,
  trailInfo,
  trails,
  weatherLabels,
  campInfo,
  licenceName,
  aerialUrl,
  loadRegion,
  type Trip,
  type Trail,
} from './data/place'
import { destinations } from './data/catalog'
import { sunDay, peakDay, formatTime, seasonOf, direction, realMinute } from './sun'
import { departure } from './schedule'
import { gpx, itinerary } from './export'
import { xml } from './storage'
import { linkKey, itineraryConflict, type Visit, type JourneyPlan } from './personal'
import { siteOf, periods, walkStill, walkUrl, type Walk } from './walks'
import css from './tripSheet.css?raw'

async function inline(url: string) {
  const r = await fetch(url)
  if (!r.ok) throw Error('无法载入行程单底图')
  const blob = await r.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}
function separate(trail: Trail) {
  const cuts = [0, ...(trail.gaps ?? []).map((g) => g.index), trail.points.length]
  return cuts.slice(0, -1).map((v, i) => trail.points.slice(v, cuts[i + 1]))
}
function mapSVG(t: Trip, relief: string) {
  const area = destinations[t.destination],
    route = trails[t.trail],
    spot = spots[t.spot]
  const [x, y, w, h] = area.terrain.relief
  const lake = t.destination === 'lake'
  const bounds = lake ? [-1740, -2450, 4100, 2670] : [x, y, w, h]
  const scale = bounds[2] / 4100
  const pin = (px: number, py: number, letter: string, color: string) =>
    `<g transform="translate(${px} ${py}) scale(${scale})"><circle r="92" fill="${color}" stroke="white" stroke-width="18"/><text y="40" text-anchor="middle" font-size="118" font-weight="700" fill="#fff">${letter}</text></g>`
  const path = separate(route)
    .map((samples) => 'M' + samples.map(([x, z]) => x + ',' + z).join('L'))
    .join('')
  const start = route.points[0]
  const distance = lake ? 500 : t.destination === 'kongque' ? 1000 : 3000
  const label = distance >= 1000 ? distance / 1000 + ' km' : distance + ' m'
  const target = area.peak ? pois[area.peak] : null
  const gap = route.gaps?.[0],
    missing = gap && route.points[gap.index]
  return `<svg class="map" viewBox="${bounds.join(' ')}" role="img" aria-label="当地路线与取景位置">
   <image href="${relief}" x="${x}" y="${y}" width="${w}" height="${h}"/>
   <path d="${path}" fill="none" stroke="#243629" stroke-linejoin="round" stroke-width="${56 * scale}"/>
   <path d="${path}" fill="none" stroke="${t.trail === 'tunnel' ? '#bceaff' : '#ffcb60'}" stroke-linejoin="round" stroke-width="${31 * scale}" ${t.trail === 'tunnel' || t.trail === 'summit' ? 'stroke-dasharray="' + 65 * scale + ' ' + 46 * scale + '"' : ''}/>
   ${missing ? pin(missing[0], missing[1], '!', '#a14737') : ''}
   ${pin(start[0], start[1], 'A', '#263d31')}${pin(spot.x, spot.z, 'P', '#b0532b')}
   ${target ? pin(target.x, target.z, '▲', '#233a39') : ''}
   ${lake ? '<text x="1080" y="-600" fill="white" font-size="123" text-anchor="middle" letter-spacing="9">厄希嫩湖</text>' : ''}
   <g transform="translate(${bounds[0] + 215 * scale} ${bounds[1] + 160 * scale}) scale(${scale})"><path d="M0 0l-56 123 56-18 56 18z" fill="white"/><text x="0" y="237" font-size="112" text-anchor="middle" fill="white">N</text></g>
   <rect x="${bounds[0] + 170 * scale}" y="${bounds[1] + bounds[3] - 240 * scale}" width="${distance}" height="${14 * scale}" fill="white"/>
   <text x="${bounds[0] + 170 * scale + distance / 2}" y="${bounds[1] + bounds[3] - 100 * scale}" font-size="${106 * scale}" text-anchor="middle" fill="white">${label}</text>
 </svg>`
}
function elevation(trail: Trail) {
  const { high, low, length } = trail
  if (high === low) return '<p>隧道内部标高未知，图中仅示平面投影。</p>'
  const shape = separate(trail)
    .map((points) => {
      const path = points
        .map(
          ([, , z, d]) =>
            ((320 * d) / length).toFixed(2) + ',' + (4 + (42 * (high - z)) / (high - low)).toFixed(2),
        )
        .join(' ')
      return `<polygon points="${(320 * points[0][3]) / length},50 ${path} ${(320 * points.at(-1)![3]) / length},50" fill="#d4e4d8"/><polyline points="${path}" fill="none" stroke="#356453" stroke-width="1.5"/>`
    })
    .join('')
  const gaps = trail.gaps
    ?.map((g) => `<rect x="${(320 * g.at) / length - 1}" y="0" height="50" width="3" fill="#c86f50"/>`)
    .join('')
  return `<svg class="profile" viewBox="0 0 320 50" role="img" aria-label="海拔剖面" preserveAspectRatio="none">${shape}${gaps ?? ''}</svg>`
}
function link(url: string, title: string) {
  return `<a href="${xml(url)}" rel="noreferrer" target="_blank">${xml(title)} ↗</a>`
}
function dataDownload(mime: string, text: string, name: string, label: string) {
  return `<a download="${xml(name)}" href="data:${mime};charset=utf-8,${encodeURIComponent(text)}">${label}</a>`
}
function documentPage(name: string, nav: string, body: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${xml(name)}</title><style>${css}</style></head>
 <body><nav>${nav}<button onclick="window.print()">打印 / 保存 PDF</button></nav>${body}</body></html>`
}
export function atVisit(v: Extract<Visit, { trip: Trip }>): Trip {
  const trip = v.trip
  const date = v.day || trip.date
  return {
    ...trip,
    date,
    minute: realMinute(date, trip.minute, destinations[trip.destination].timeZone),
  }
}
function activityNotice(t: Trip) {
  const area = destinations[t.destination]
  const tr = trails[t.trail]
  if (area.id === 'lake') {
    const timing = departure(t)
    if (timing)
      return `<div class="schedule"><div><strong>${timing.start}</strong>从缆车上站出发</div><div><strong>${timing.arrival}</strong>到达步道 ${km(timing.at)} 处</div><div><strong>${timing.shoot}</strong>开始拍摄</div></div>
   <p>步行约 ${timing.hike} 分钟，另预留 ${timing.buffer} 分钟。${timing.remaining ? '后续路程约 ' + timing.remaining + ' 分钟。' : '此为单程路线，返程另计。'}不含乘缆车、排队与步道外接驳。</p>`
    return `<div class="warning">${tr.preview ? notice : '机位距步道约 ' + km(trailDistance(t.trail, spots[t.spot]).closest) + '（直线），到达方式需另行确认。'}${highSpots.includes(t.spot) ? ' 机位位于季节性高线附近，请先核对开放情况。' : ''}</div>`
  }
  const peak = peakDay(t.date, t.spot)
  const sight = area.peak ? direction(spots[t.spot], pois[area.peak]) : null
  if (peak && sight) {
    const obstructed = (spots[t.spot].sight?.obstruction ?? 0) > 0
    return `<div class="schedule"><div><strong>${sight.bearing.toFixed(1)}°</strong>朝向${area.label}</div><div><strong>${km(sight.metres)}</strong>直线距离</div><div><strong>${peak.first === null ? '—' : formatTime(peak.first)}</strong>估算峰顶初照</div></div>
    <p>${obstructed ? '参考点与峰顶之间可能受地形遮挡。' : ''}日照估算不保证实际能看见峰顶或日照金山。</p>`
  }
  return '<div class="warning">参考画面为地形模拟。老路经过垭口，隧道从山体下方通过。</div>'
}
async function perStop(t: Trip, name: string, banner: string, note = '') {
  const area = destinations[t.destination],
    swiss = area.id === 'lake'
  const [image, relief] = await Promise.all([
    inline(sceneFile(t.spot, seasonOf(t.date), true)),
    inline(aerialUrl(t.destination, 'relief.webp')),
  ])
  const p = spots[t.spot],
    meta = sceneInfo[t.spot],
    tr = trails[t.trail],
    info = trailInfo[t.trail]
  const sun = sunDay(t.date, t.spot)
  const photo = meta.file
    ? link(getSource(meta.file), meta.author) + ' · ' + link(meta.license, licenceName(t.spot))
    : swiss
      ? 'ImageGen · ' +
        ridgeRefs
          .map(
            (r) =>
              link(r.url, r.author) +
              ' ' +
              link(r.license, r.license.includes('3.0') ? 'BY-SA 3.0' : 'BY-SA 4.0'),
          )
          .join(' / ')
      : 'ImageGen · 地形参考生成'
  const stays = t.nights?.length ? t.nights : t.camp ? [t.camp] : []
  const lodging = stays
    .map(
      (k) => link(campInfo[k].link, campInfo[k].name + ' · ' + campInfo[k].local) + ' ' + coord(pois[k]),
    )
    .join('　→　')
  const title =
    area.activity === 'road' ? '公路走向' : area.activity === 'kora' ? '转山外环' : '徒步路线'
  const where = info.waypoints.filter((n, i, a) => i === a.length - 1 || a.indexOf(n) === i)
  const geoCredit = swiss
    ? '©swisstopo'
    : 'Contains modified Copernicus Sentinel data 2025 · Copernicus DEM GLO-30'
  return `<main class="day-sheet${swiss ? '' : ' asia-sheet'}">
    <header><span>${swiss ? '<i>✚</i> ' : ''}${area.region}</span><b>远境　VISTA</b></header>
    <section class="hero"><img alt="摄影机位参考" style="object-position:50% ${t.destination === 'lake' || t.destination === 'kongque' ? 70 : Math.round(meta.focal * 78)}%" src="${image}"/><div><small>${area.local.toUpperCase()}　/　${xml(banner)}</small>
      <h1>${xml(name || area.title + ' · ' + meta.name)}</h1><span>${seasons[seasonOf(t.date)]}　·　模拟天气 ${weatherLabels[t.weather]}　·　${swiss ? '瑞士当地时间' : '北京时间'}</span></div></section>
    <h2>01　摄影计划</h2>
    <div class="line"><strong>P　${meta.name} · ${meta.local}</strong><span>${link(mapsUrl(p), coord(p))}　${p.alt} m</span></div>
    <div class="times"><span>拍摄 <b>${formatTime(t.minute)}</b></span><span>日出 <b>${formatTime(sun.rise)}</b></span><span>日落 <b>${formatTime(sun.set)}</b></span>
      <span>机位首末直射光 <b>${sun.first !== null && sun.last !== null ? formatTime(sun.first) + ' – ' + formatTime(sun.last) : '全天山影'}</b></span></div>
    <p>${meta.hint} 直射光未计树木、建筑和天气。</p>
    ${activityNotice(t)}
    <h2>02　${title}</h2>
    <div class="columns"><div>${mapSVG(t, relief)}<small>A · 起点　P · 机位${area.peak ? '　▲ 山峰' : ''}${tr.gaps?.length ? '　! 缺口' : ''}　北向上</small></div>
      <div><strong>${info.number}　${info.name}</strong>
      <p>${t.trail === 'kora' ? '记录片段' : info.type} ${km(tr.length)}${t.trail === 'tunnel' ? ' · 仅地面投影' : '　·　上升 ' + tr.up + ' m'}${info.minutes ? '　·　' + duration(info.minutes) : ''}</p>
      <p>${where.join(' → ')}</p>${elevation(tr)}
      ${tr.high > 0 ? '<div class="line"><small>海拔　' + tr.low + ' – ' + tr.high + ' m</small><small>下降　' + tr.down + ' m</small></div>' : ''}
      <p>${info.detail}</p>${tr.gaps?.length ? '<p>路网缺口约 ' + tr.gaps[0].span + ' m，预演与里程不计缺口。</p>' : ''}</div>
    </div>
    <h2>03　${area.activity === 'road' ? '通行核对' : '过夜与返程'}</h2>
    ${lodging ? '<b>' + lodging + '</b><p>入住条件和实际位置请提前核对。</p>' : area.stays.length ? '<p>尚未选择过夜地。</p>' : ''}
    <p>${area.rules}</p>
    ${note ? '<p class="personal-note">' + xml(note) + '</p>' : ''}
    ${swiss ? '<div class="links">' + link(links.live, '实时开放情况') + link(links.lift, '缆车时刻') + link(links.rules, '保护区规定') + '</div>' : ''}
    <footer>地图 ${geoCredit}　·　${link(links.osm, '© OpenStreetMap contributors, ODbL')}　·　仅供预演与规划<br>
      参考图（缩放、裁切） ${photo}</footer>
  </main>`
}
export async function tripSheet(t: Trip, name: string) {
  const filename = destinations[t.destination].title + '-' + t.date
  const nav =
    dataDownload('text/markdown', itinerary(t), filename + '.md', '文字清单') +
    (t.destination === 'lake' && !trails[t.trail].preview
      ? dataDownload('application/gpx+xml', gpx(t), filename + '.gpx', '步道 GPX')
      : '')
  return documentPage(name.trim() || filename, nav, await perStop(t, name.trim(), t.date))
}
async function walkPage(w: Walk, heading: string, label: string, note: string) {
  const d = siteOf(w),
    s = d.spots[w.index]
  const hero = await inline(walkStill(w))
  const url = new URL(walkUrl(w), 'https://vista.cearl.cc/').href
  const info = [d.district, d.area, '约 ' + d.elevation + ' 米', periods[w.light]].join('　·　')
  const list = d.spots
    .map(
      (item, i) =>
        '<li>' +
        (i === w.index ? '<b>' + xml(item.title) + ' · 选定景点</b>' : xml(item.title)) +
        '</li>',
    )
    .join('')
  return `<main class="day-sheet walk-page"><header><span>远境 VISTA　 /　云南玉溪</span>${xml(label)}</header>
    <div class="hero"><img src="${hero}" alt=""><div><h1>${xml(heading)}</h1><p>${xml(info)}</p></div></div>
    <h2>${xml(s.title)}</h2><p>${xml(s.note)}</p>
    ${note ? '<p class="personal-note">' + xml(note) + '</p>' : ''}
    <h2>沿途风景</h2><p>${xml(d.summary)}</p><ol>${list}</ol>
    <p>${link(url, '在远境打开' + s.title)}</p>
    <footer>三维漫游场景按游览尺度重建。时光为模拟光照，景点顺序和距离仅供浏览。出行前请核实交通、开放时间与现场步道。</footer>
    </main>`
}
export async function journeySheet(j: JourneyPlan) {
  const pages = [],
    notes = [],
    cards = []
  for (const [i, v] of j.stops.entries()) {
    const prev = j.stops[i - 1]
    const transfer = prev ? j.transfers[linkKey(prev, v)] || '交通待安排' : ''
    const n = String(i + 1).padStart(2, '0')
    const conflict = itineraryConflict(j.stops, i) ? ' · 早于前一站' : ''
    if ('walk' in v) {
      const d = siteOf(v.walk)
      const heading = n + '　' + d.name
      const label = v.day ? v.day + conflict : '日期待定'
      const info = [
        label,
        '玉溪 · ' + d.district,
        d.spots[v.walk.index].title,
        periods[v.walk.light],
      ].join('　·　')
      pages.push(await walkPage(v.walk, heading, label, v.note))
      notes.push(
        [
          transfer ? '交通 · ' + transfer : '',
          heading,
          info,
          v.note,
          d.summary,
          '游览示意，出发前请核实实际路线和开放安排。',
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
      cards.push(
        (transfer ? '<p class="transfer">↳ ' + xml(transfer) + '</p>' : '') +
          '<article><strong>' +
          xml(heading) +
          '</strong><p>' +
          xml(info) +
          '</p>' +
          (v.note ? '<p>' + xml(v.note) + '</p>' : '') +
          '</article>',
      )
      continue
    }
    const t = atVisit(v),
      area = destinations[t.destination]
    await loadRegion(t.destination)
    const label = v.day ? v.day + conflict : '日期待定 · 预演 ' + t.date
    const heading = n + '　' + area.title
    const info = sceneInfo[t.spot].name + '　·　' + trailInfo[t.trail].name
    pages.push(await perStop(t, heading, label, v.note))
    notes.push(
      [transfer ? '交通 · ' + transfer : '', heading, label, v.note, itinerary(t)]
        .filter(Boolean)
        .join('\n\n'),
    )
    cards.push(`${transfer ? '<p class="transfer">↳ ' + xml(transfer) + '</p>' : ''}<article>
     <strong>${heading}</strong><p>${xml(label)}　·　${formatTime(t.minute)}　·　${info}</p>
     ${v.note ? '<p>' + xml(v.note) + '</p>' : ''}</article>`)
  }
  const summary = `<main class="journey-page"><header>远境 VISTA　 /　多站旅程</header><h1>${xml(j.name)}</h1><p>${j.stops.length} 站　·　各站采用当地时间　·　站间交通单独安排</p>${cards.join('')}<footer>摄影站未指定日期时沿用预演日期。地图与模拟光照仅供规划参考。</footer></main>`
  return documentPage(
    j.name,
    dataDownload('text/markdown', notes.join('\n\n---\n\n'), '远境-旅程.md', '文字清单'),
    summary + pages.join(''),
  )
}
