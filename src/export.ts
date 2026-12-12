import {
  spots,
  trails,
  sceneInfo,
  trailInfo,
  campInfo,
  links,
  pois,
  weatherLabels,
  seasons,
  coord,
  km,
  duration,
  notice,
  trailDistance,
  highSpots,
  type Trip,
} from './data/place.ts'
import { sunDay, formatTime, seasonOf } from './sun.ts'
import { departure } from './schedule.ts'
import { xml } from './storage.ts'

export function gpx(t: Trip) {
  const trail = trails[t.trail]
  if (trail.preview) throw new Error('封闭路段不可导出')
  const name = trailInfo[t.trail].name
  const points = trail.points.map(
    ([, , y, , lat, lon]) => '<trkpt lat="' + lat + '" lon="' + lon + '"><ele>' + y + '</ele></trkpt>',
  )
  const waypoints = trailInfo[t.trail].waypoints.flatMap((label, i, stops) => {
    if (stops.indexOf(label) !== i) return []
    const p = trail.points.find((pt) => pt[3] >= trail.stops[i] - 0.5) ?? trail.points.at(-1)!
    return [
      '<wpt lat="' +
        p[4] +
        '" lon="' +
        p[5] +
        '"><ele>' +
        p[2] +
        '</ele><name>' +
        xml(label) +
        '</name></wpt>',
    ]
  })
  if (t.camp) {
    const site = pois[t.camp]
    const info = campInfo[t.camp]
    waypoints.push(
      '<wpt lat="' +
        site.lat +
        '" lon="' +
        site.lon +
        '"><ele>' +
        site.alt +
        '</ele><name>' +
        xml(info.local) +
        '</name><desc>山谷营地，独立于步行轨迹，需另行接驳和预约</desc><link href="' +
        xml(info.link) +
        '"/><sym>Campground</sym></wpt>',
    )
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Alpine Vista" xmlns="http://www.topografix.com/GPX/1/1">',
    '<metadata><name>' +
      xml(name) +
      '</name><desc>规划参考，非实时导航。© OpenStreetMap contributors (ODbL) · ©swisstopo</desc>',
    '<link href="' + links.osm + '"/><link href="' + links.live + '"/></metadata>',
    ...waypoints,
    '<trk><name>' + xml(name) + '</name><trkseg>',
    ...points,
    '</trkseg></trk></gpx>',
  ].join('\n')
}
export function itinerary(t: Trip) {
  const s = sunDay(t.date, t.spot)
  const info = trailInfo[t.trail],
    trail = trails[t.trail]
  const { closest, at } = trailDistance(t.trail, spots[t.spot])
  const scenes = sceneInfo[t.spot]
  const timing = departure(t)
  const light =
    s.first !== null && s.last !== null
      ? formatTime(s.first) + ' – ' + formatTime(s.last)
      : '未估计到直射光'
  return [
    '# 厄希嫩湖 · ' + t.date,
    '',
    '瑞士当地时间（Europe/Zurich） · ' +
      seasons[seasonOf(t.date)] +
      ' · 模拟天气为' +
      weatherLabels[t.weather] +
      '，不代表预报。',
    '',
    '## 摄影计划',
    '',
    '- ' + formatTime(t.minute) + '  ' + scenes.name + '（' + scenes.local + '）',
    '- 参考位置约 ' + coord(spots[t.spot]) + '，海拔 ' + spots[t.spot].alt + ' m',
    '- 日出 ' +
      formatTime(s.rise) +
      '，日落 ' +
      formatTime(s.set) +
      '。机位首末直射光估算 ' +
      light +
      '，未计树木、建筑及天气。',
    '- ' + scenes.hint,
    '- ' +
      (closest > 50
        ? '机位与所选步道相距约 ' + km(closest) + '（直线），需另查开放路线。'
        : '机位靠近路线 ' + km(at) + ' 处，现场以步道指示为准。'),
    ...(timing
      ? [
          '',
          '### 预计时间安排',
          '',
          '- ' + timing.start + ' 从缆车上站出发，步行约 ' + timing.hike + ' 分钟。',
          '- ' +
            timing.arrival +
            ' 抵达步道 ' +
            km(timing.at) +
            ' 附近，预留 ' +
            timing.buffer +
            ' 分钟准备。',
          '- ' +
            timing.shoot +
            ' 拍摄。' +
            (timing.remaining
              ? '之后步行约 ' + timing.remaining + ' 分钟完成余程。'
              : '此为单程路线，请另计返程时间。'),
          '- 不含乘缆车和步道外的转移时间。晨昏拍摄请提前核对缆车运营时间和返程照明。',
        ]
      : []),
    ...(highSpots.includes(t.spot) ? ['- 机位涉及季节性高线，关闭时请勿前往。'] : []),
    '',
    '## 徒步',
    '',
    '### ' + info.name + ' · ' + info.number,
    '',
    km(trail.length) +
      ' · 爬升 ' +
      trail.up +
      ' m · 下降 ' +
      trail.down +
      ' m · 约 ' +
      duration(info.minutes) +
      '（不含停留）',
    '',
    info.detail,
    '',
    ...(trail.preview ? [notice, ''] : []),
    ...info.waypoints.map((name, i) => '- ' + km(trail.stops[i]) + '  ' + name),
    '',
    '## 露营',
    '',
    ...(t.camp
      ? [
          campInfo[t.camp].name + ' · [' + campInfo[t.camp].local + '](' + campInfo[t.camp].link + ')',
          coord(pois[t.camp]),
          campInfo[t.camp].detail,
        ]
      : ['未选择营地。']),
    '',
    '厄希嫩湖和坎德施泰格全境禁止野营。请提前向营地确认开放期与预约情况。',
    '',
    '## 出发前核对',
    '',
    '- [景区实时通行信息](' + links.live + ')',
    '- [缆车运营时间](' + links.lift + ')',
    '- [露营与保护区规定](' + links.rules + ')',
    '',
    '路线与机位供规划参考，出行前请核实天气、雪况和现场封闭标志。',
    '',
    '©swisstopo · [© OpenStreetMap contributors](' + links.osm + ') · 远境 Vista',
  ].join('\n')
}
