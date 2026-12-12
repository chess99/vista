import { asset } from './assets'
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
  type Trip,
} from './data/place'
import { sunDay, formatTime, seasonOf } from './sun'
import { departure } from './schedule'
import { gpx, itinerary } from './export'
import { xml } from './storage'
import css from './tripSheet.css?raw'

async function inline(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw Error('无法载入行程单底图')
  const blob = await response.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}
function mapSVG(t: Trip, relief: string) {
  const route = trails[t.trail]
  const spot = spots[t.spot]
  const path = route.points.map(([x, z]) => x + ',' + z).join(' ')
  const pin = (x: number, z: number, letter: string, color: string) =>
    `<g transform="translate(${x} ${z})"><circle r="84" fill="${color}" stroke="white" stroke-width="18"/><text y="40" text-anchor="middle" font-size="118" font-weight="700" fill="#fff">${letter}</text></g>`
  const start = route.points[0]
  return `<svg class="map" viewBox="-1740 -2450 4100 2670" role="img" aria-label="路线、上站和摄影机位">
    <image href="${relief}" x="-4000" y="-2800" width="6400" height="4000"/>
    <polyline points="${path}" fill="none" stroke="#243629" stroke-linejoin="round" stroke-width="60"/>
    <polyline points="${path}" fill="none" stroke="#ffcb60" stroke-linejoin="round" stroke-width="32" ${route.preview ? 'stroke-dasharray="65 46"' : ''}/>
    ${pin(start[0], start[1], 'A', '#263d31')}${pin(spot.x, spot.z, 'P', '#b0532b')}
    <text x="1080" y="-600" fill="white" font-size="123" text-anchor="middle" letter-spacing="9">厄希嫩湖</text>
    <path d="M-1510 -2240l-56 123 56-18 56 18z" fill="white"/><text x="-1510" y="-1970" font-size="112" fill="white" text-anchor="middle">N</text>
    <rect x="-1520" y="-30" width="500" height="14" fill="white"/><text x="-1270" y="130" font-size="112" text-anchor="middle" fill="white">500 m</text>
    </svg>`
}
function elevation(t: Trip) {
  const { points, high, low, length } = trails[t.trail]
  const path = points
    .map(
      ([, , e, m]) =>
        ((m * 320) / length).toFixed(1) + ',' + (4 + (42 * (high - e)) / (high - low)).toFixed(1),
    )
    .join(' ')
  return `<svg class="profile" viewBox="0 0 320 50" aria-label="海拔剖面" role="img" preserveAspectRatio="none">
    <polygon points="0,50 ${path} 320,50" fill="#d4e4d8"/><polyline points="${path}" fill="none" stroke="#356453" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`
}
function link(url: string, title: string) {
  return `<a href="${xml(url)}" rel="noreferrer" target="_blank">${xml(title)} ↗</a>`
}
function dataDownload(mime: string, text: string, name: string, label: string) {
  return `<a download="${name}" href="data:${mime};charset=utf-8,${encodeURIComponent(text)}">${label}</a>`
}

export async function tripSheet(t: Trip, name: string) {
  const [image, relief] = await Promise.all([
    inline(sceneFile(t.spot, seasonOf(t.date), true)),
    inline(asset('geo/relief.webp')),
  ])
  const p = spots[t.spot],
    meta = sceneInfo[t.spot],
    trail = trails[t.trail],
    info = trailInfo[t.trail]
  const sun = sunDay(t.date, t.spot),
    times = departure(t)
  const place = xml(name.trim() || '厄希嫩湖 · ' + meta.name)
  const schedule = times
    ? `<div class="schedule"><div><strong>${times.start}</strong>从缆车上站出发</div><div><strong>${times.arrival}</strong>到达步道 ${km(times.at)} 处</div><div><strong>${times.shoot}</strong>开始拍摄</div></div>
       <p>步行约 ${times.hike} 分钟，另预留 ${times.buffer} 分钟。${times.remaining ? '后续路程约 ' + times.remaining + ' 分钟。' : '此为单程路线，返程另计。'}不含乘缆车、排队与步道外接驳。</p>`
    : `<div class="warning">${trail.preview ? notice : '机位距步道约 ' + km(trailDistance(t.trail, p).closest) + '（直线），到达方式需另行确认。'}${highSpots.includes(t.spot) ? ' 机位位于季节性高线附近，请先核对开放情况。' : ''}</div>`
  const photoRefs = meta.file
    ? link(getSource(meta.file), meta.author)
    : 'ImageGen · 参考 ' +
      ridgeRefs
        .map(
          (r) =>
            link(r.url, r.author) +
            ' ' +
            link(r.license, r.license.includes('3.0') ? 'BY-SA 3.0' : 'BY-SA 4.0'),
        )
        .join(' / ')
  const listed = info.waypoints.filter((v, i, all) => i === all.length - 1 || all.indexOf(v) === i)
  const campsite = t.camp
    ? `<b>${campInfo[t.camp].name} · ${link(campInfo[t.camp].link, campInfo[t.camp].local)}</b>
    <p>${campInfo[t.camp].detail} ${link(mapsUrl(pois[t.camp]), coord(pois[t.camp]))}</p>`
    : '<b>不露营</b><p>为下山和返程预留时间。厄希嫩湖及坎德施泰格全境禁止野营。</p>'
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${place} · ${t.date}</title><style>${css}</style></head>
  <body><nav>
    ${dataDownload('text/markdown', itinerary(t), '厄希嫩湖-' + t.date + '.md', '文字清单')}
    ${trail.preview ? '' : dataDownload('application/gpx+xml', gpx(t), '厄希嫩湖-' + t.date + '.gpx', '步道 GPX')}
    <button onclick="window.print()">打印 / 保存 PDF</button></nav>
  <main>
    <header><span><i>✚</i> 瑞士　·　伯尔尼高地</span><b>远境　VISTA</b></header>
    <section class="hero"><img alt="摄影机位参考" src="${image}"/><div><small>OESCHINENSEE　 /　${t.date}</small>
      <h1>${place}</h1><span>${seasons[seasonOf(t.date)]}　·　模拟天气 ${weatherLabels[t.weather]}　·　瑞士当地时间</span></div></section>
    <h2>01　摄影计划</h2>
    <div class="line"><strong>P　${meta.name} · ${meta.local}</strong><span>${link(mapsUrl(p), coord(p))}　${p.alt} m</span></div>
    <div class="times"><span>拍摄 <b>${formatTime(t.minute)}</b></span><span>日出 <b>${formatTime(sun.rise)}</b></span><span>日落 <b>${formatTime(sun.set)}</b></span>
      <span>首末直射光 <b>${sun.first !== null && sun.last !== null ? formatTime(sun.first) + ' – ' + formatTime(sun.last) : '全天山影'}</b></span></div>
    <p>${meta.hint} 直射光仅按地形估算，未计入树木、建筑和天气。</p>
    ${schedule}
    <h2>02　徒步路线</h2>
    <div class="columns"><div>${mapSVG(t, relief)}<small>A · 缆车上站　　 P · 参考机位　　 北向上</small></div>
      <div><strong>${info.number}　${info.name}</strong>
      <p>${info.type} ${km(trail.length)}　·　上升 ${trail.up} m　·　${duration(info.minutes)}</p>
      <p>${listed.join(' → ')}</p>${elevation(t)}
      <div class="line"><small>海拔　${trail.low} – ${trail.high} m</small><small>下降　${trail.down} m</small></div>
      <p>${info.detail}</p></div>
    </div>
    <h2>03　过夜与返程</h2>${campsite}
    <p>请在指定营地过夜。晨昏拍摄须核对缆车首末班、照明和返程时间。步道以现场通行标志为准。</p>
    <div class="links">${link(links.live, '实时开放情况')}${link(links.lift, '缆车时刻')}${link(links.rules, '保护区规定')}</div>
    <footer>地图 ©swisstopo　·　${link(links.osm, '© OpenStreetMap contributors, ODbL')}　·　行程仅供规划参考<br>
      参考图（缩放、裁切） ${photoRefs}　${link(meta.license, 'CC BY-SA ' + (meta.license.includes('3.0') ? '3.0' : '4.0'))}</footer>
  </main></body></html>`
}
