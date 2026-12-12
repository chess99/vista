import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  CloudDownload,
  BedDouble,
  Camera,
  ChevronRight,
  Compass,
  Download,
  FileDown,
  Images,
  MapPin,
  Route,
  Tent,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react'
import { destinations, coverPath } from '../data/catalog'
import { asset } from '../assets'
import { MountainPanel, NightsPanel } from './LocalExperiences'
import { useApp } from '../useJourney'
import { download, photoName, type Plan, type Picture } from '../storage'
import {
  campInfo,
  coord,
  duration,
  getSource,
  licenceName,
  loadRegion,
  highSpots,
  km,
  links,
  notice,
  ridgeRefs,
  pois,
  mapsUrl,
  sceneFile,
  sceneInfo,
  seasons,
  spots,
  trailDistance,
  trailInfo,
  trails,
  weatherLabels,
} from '../data/place'
import { formatTime, seasonOf, direction } from '../sun'
import { hasRegion } from '../data/place'
import { departure, nearby } from '../schedule'
import { tripSheet } from '../tripSheet'
import { External, IconButton, LocalImage, SheetHeading, Swiss } from './Interface'
import { DateField, WeatherIcon } from './Dock'
import { CampsPanel, GpxButton, SpotsPanel, TrailsPanel } from './ExplorePanels'

export function Panels() {
  const a = useApp()
  switch (a.panel) {
    case 'shoot':
      return <MountainPanel />
    case 'trails':
      return <TrailsPanel />
    case 'camps':
      return a.area.id === 'lake' ? <CampsPanel /> : <NightsPanel />
    case 'spots':
      return <SpotsPanel />
    case 'info':
      return (
        <Modal label={'关于' + a.area.title}>
          {a.area.id === 'lake' ? <InfoPanel /> : <DestinationInfo />}
        </Modal>
      )
    case 'plans':
    case 'album':
      return (
        <Modal label={a.panel === 'album' ? '相册' : '我的行程'}>
          <TripBook />
        </Modal>
      )
    default:
      return null
  }
}
function Modal({ label, children }: { label: string; children: ReactNode }) {
  const a = useApp()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current!
    const prev = document.activeElement as HTMLElement | null
    node.focus()
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const els = [...node.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input')].filter(
        (el) => el.offsetWidth,
      )
      const first = els[0],
        last = els.at(-1)
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        e.preventDefault()
        last?.focus()
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    node.addEventListener('keydown', trap)
    return () => {
      node.removeEventListener('keydown', trap)
      prev?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <div
      className="modal-bg"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) a.dismiss()
      }}
    >
      <div
        ref={ref}
        className={'modal glass' + (a.opened ? ' lightbox' : '')}
        role="dialog"
        aria-modal={true}
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  )
}

function licenses() {
  const note = document.getElementById('notice')
  if (note?.textContent)
    download(new Blob([note.textContent], { type: 'text/plain;charset=utf-8' }), '远境-数据与授权.txt')
  else window.open('./NOTICE.txt', '_blank', 'noopener,noreferrer')
}
function InfoPanel() {
  return (
    <>
      <SheetHeading label="厄希嫩湖" icon={<Swiss />} />
      <div className="sheet-scroll info-scroll">
        <div className="info-banner">
          <img src={sceneFile('shore', 'summer', true)} alt="厄希嫩湖西岸的实景" />
          <span>
            Oeschinensee<small>坎德施泰格 · 伯尔尼高地</small>
          </span>
        </div>
        <p className="copy">
          厄希嫩湖坐落在瑞士伯尔尼阿尔卑斯山北麓，湖面海拔约 1,578
          米。从坎德施泰格乘缆车至上站，可沿林间步道到达湖畔。
        </p>
        <h3>出发前</h3>
        <p className="copy">
          高线步道有季节性封闭。湖区禁止野营和露宿，请在指定营地过夜。缆车运营时间未必覆盖晨昏时段，请为返程预留足够时间。
        </p>
        <div className="sheet-links">
          <External href={links.live}>实时开放情况</External>
          <External href={links.lift}>缆车时刻</External>
          <External href={links.rules}>保护区规定</External>
        </div>
        <h3>光线与地形</h3>
        <p className="copy">
          北岭全景依据照片生成，其他机位基于实拍。光影、积雪、天气与环境音为模拟。景物标记和机位为近似位置，实际地形以地图为准。距离与爬升由步道路网和高程估算，不能替代现场导航。
        </p>
        <p className="copy">
          时间使用瑞士时区。日出日落由 SunCalc
          计算，首末直射光由机位周围山脊遮挡估算，未计入植被、建筑和天气。
        </p>
        <h3>数据与授权</h3>
        <div className="credit-row">
          <span>高程、正射影像 · swissALTI3D / SWISSIMAGE</span>
          <External href={links.topo}>©swisstopo</External>
        </div>
        <div className="credit-row">
          <span>路网与地点 · ODbL</span>
          <External href={links.osm}>© OpenStreetMap contributors</External>
        </div>
        <div className="credit-row">
          <span>日照计算 · BSD-2-Clause</span>
          <External href="https://github.com/mourner/suncalc">SunCalc</External>
        </div>
        <p className="fine">
          实拍素材来自 Wikimedia
          Commons，已缩放转码并用于模拟。点击署名查看原图，改编影像按所列许可共享。
        </p>
        {destinations.lake.spots.map((id) => {
          const m = sceneInfo[id]
          return (
            <div className="credit-row" key={id}>
              <span>{m.name}</span>
              {m.file ? <External href={getSource(m.file)}>{m.author}</External> : <span>ImageGen</span>}
              <External href={m.license}>CC BY-SA {m.license.includes('3.0') ? '3.0' : '4.0'}</External>
            </div>
          )
        })}
        {ridgeRefs.map((r) => (
          <div className="credit-row" key={r.url}>
            <span>北岭全景参考</span>
            <External href={r.url}>{r.author}</External>
            <External href={r.license}>CC BY-SA {r.license.includes('3.0') ? '3.0' : '4.0'}</External>
          </div>
        ))}
        <button className="text-link all-credits" onClick={licenses}>
          完整数据来源与软件许可 <ArrowUpRight size={13} />
        </button>
        <h3>操作</h3>
        <div className="key-help">
          <span>滚轮 / 双指</span>缩放视角<span>双击</span>快速变焦<span>← / →</span>调整时间
          <span>空格</span>播放时间或拍摄<span>M / C</span>地图 / 取景器<span>H</span>隐藏界面
          <span>Esc</span>返回
        </div>
      </div>
    </>
  )
}

function DestinationInfo() {
  const a = useApp()
  const { area } = a
  const origin = pois[area.subject]
  const intro = {
    meili:
      '飞来寺位于澜沧江峡谷东侧，面向梅里雪山。卡瓦格博主峰与观景台相距约 19 公里。雨崩的山谷、冰湖与主峰正面的视野各有不同。',
    kongque:
      '德贡公路连接德钦和贡山。老路蜿蜒翻过孔雀山垭口，隧道从山体内穿过，两种走向的高程与视野都不同。',
    kailash:
      '冈仁波齐位于阿里地区。外转路线穿过西谷、卓玛拉山口和东谷。山峰仅供远眺，拍摄经幡、玛尼石和朝圣活动时请尊重当地习俗。',
    lake: '',
  }
  return (
    <>
      <SheetHeading label={area.title} icon={<MapPin />} />
      <div className="sheet-scroll info-scroll">
        <div className="info-banner">
          <img alt="" src={sceneFile(area.initial.spot, a.season, true)} />
          <span>
            {area.local}
            <small>{area.region}</small>
          </span>
        </div>
        <p className="copy">{intro[area.id]}</p>
        <p className="copy">
          <External href={mapsUrl(origin)}>
            {area.label} · {coord(origin)}
          </External>
        </p>
        <h3>出发前</h3>
        <p className="copy">{area.rules}</p>
        <p className="copy">
          路线和机位供预演。实拍机位为附近的参考位置，日照按公开高程估算。地形可能遗漏树木和建筑，模拟天气不代表实际预报。
        </p>
        {area.id === 'meili' && (
          <p className="copy">
            机位初照与峰顶初照分开计算。峰面亮度根据东坡样点近似模拟，峰顶能否见光还取决于云层和远处山脊。
          </p>
        )}
        {area.id === 'kongque' && (
          <p className="copy">
            两幅山口画面由 ImageGen 参考测绘地形渲染生成，不能据此辨识弯道及停车位置。
          </p>
        )}
        <h3>影像与地形</h3>
        {area.spots.map((k) => {
          const m = sceneInfo[k]
          return (
            <div key={k} className="credit-row">
              <span>{m.name}</span>
              {m.file ? (
                <>
                  <External href={getSource(m.file)}>© {m.author}</External>
                  <External href={m.license}>{licenceName(k)}</External>
                </>
              ) : (
                <span>{m.author}</span>
              )}
            </div>
          )
        })}
        <p className="fine">实拍底图经缩放、取景裁切及天气和光线模拟，影像改编遵循各自许可。</p>
        <div className="credit-row">
          <span>地形</span>
          <External href="https://registry.opendata.aws/copernicus-dem/">Copernicus DEM GLO-30</External>
        </div>
        <div className="credit-row">
          <span>卫星影像</span>
          <External href="https://registry.opendata.aws/sentinel-2-l2a-cogs/">
            Sentinel-2 L2A · 2025
          </External>
        </div>
        <div className="credit-row">
          <span>地点与路网</span>
          <External href={links.osm}>© OpenStreetMap contributors</External>
        </div>
        <p className="fine">
          Contains modified Copernicus Sentinel data 2025. 太阳位置由 SunCalc 计算。
        </p>
        <button className="text-link all-credits" onClick={licenses}>
          完整数据来源与软件许可 <ArrowUpRight size={13} />
        </button>
      </div>
    </>
  )
}
function TripBook() {
  const a = useApp()
  const [tab, setTab] = useState(a.panel === 'album' ? 2 : 0)
  if (a.opened) return <PhotoDetail pic={a.opened} />
  return (
    <>
      <SheetHeading
        label="我的行程"
        icon={<Bookmark />}
        extra={
          <div className="book-extra">
            <button className="text-link" onClick={() => a.world.show('journal')}>
              <Route size={15} />
              多站旅程
            </button>
            <IconButton label="离线地图" onClick={() => a.world.show('offline')}>
              <CloudDownload />
            </IconButton>
          </div>
        }
      />
      <div className="book-tabs">
        {['当前行程', '已保存', '相册'].map((name, i) => (
          <button
            key={i}
            className={tab === i ? 'active' : ''}
            aria-pressed={tab === i}
            onClick={() => setTab(i)}
          >
            {name}
            {i > 0 && <span>{i === 1 ? a.plans.length : a.gallery.length}</span>}
          </button>
        ))}
      </div>
      {a.unavailable && <p className="warning">浏览器存储不可用，建议下载照片和行程文件。</p>}
      {tab === 0 ? (
        <CurrentPlan saved={() => setTab(1)} />
      ) : tab === 1 ? (
        <SavedPlans back={() => setTab(0)} />
      ) : (
        <Album />
      )}
    </>
  )
}

function CurrentPlan({ saved }: { saved: () => void }) {
  const a = useApp()
  const { trip: t } = a,
    spot = sceneInfo[t.spot],
    tr = trails[t.trail],
    info = trailInfo[t.trail]
  const [name, setName] = useState('')
  const [exporting, setExporting] = useState(false)
  async function saveSheet() {
    setExporting(true)
    try {
      const html = await tripSheet(t, name)
      download(
        new Blob([html], { type: 'text/html;charset=utf-8' }),
        a.area.title + '-' + t.date + '.html',
      )
      a.toastNow('行程单已导出，可离线打开或打印')
    } catch {
      a.toastNow('导出失败，请检查底图能否正常载入')
    } finally {
      setExporting(false)
    }
  }
  const at = trailDistance(t.trail, spots[t.spot])
  const schedule = departure(t)
  const offTrail = at.closest > 50
  const swiss = t.destination === 'lake'
  const toPeak = a.area.peak ? direction(spots[t.spot], pois[a.area.peak]) : null
  const warns = swiss
    ? [
        tr.preview ? notice : highSpots.includes(t.spot) ? '当前机位在高线附近，关闭时请勿前往。' : '',
        offTrail ? '机位距步道约 ' + km(at.closest) + '（直线），需另查接驳。' : '',
        t.minute < a.sun.rise + 60 || t.minute > a.sun.set - 120
          ? '晨昏拍摄需核对缆车首末班与返程照明。'
          : '',
        t.camp === 'kisc' && a.season === 'summer' ? '童军中心 6 至 8 月仅接待童军。' : '',
      ].filter(Boolean)
    : [
        a.area.rules,
        offTrail && a.area.activity !== 'road'
          ? '所选机位距这段路线约 ' + km(at.closest) + '（直线），需另查接驳。'
          : '',
        tr.gaps?.length ? '外转线含约 ' + tr.gaps[0].span + ' 米路网缺口，仅展示记录片段。' : '',
      ].filter(Boolean)
  return (
    <>
      <div className="sheet-scroll book-scroll">
        <div className="trip-banner">
          <img
            src={
              a.world.available.includes(t.destination)
                ? sceneFile(t.spot, seasonOf(t.date), true)
                : asset(coverPath(t.destination, '-sm'))
            }
            alt=""
          />
          <div>
            <strong>{a.area.title}</strong>
            <span>
              {a.area.collection} · {seasons[a.season]} · {weatherLabels[t.weather]}
            </span>
          </div>
          <label className="target-time">
            <input
              type="time"
              aria-label="目标拍摄时间"
              value={formatTime(t.minute)}
              onChange={(e) => {
                const [h, m] = e.target.value.split(':').map(Number)
                if (Number.isFinite(h + m)) a.setMinute(h * 60 + m)
              }}
            />
            <span>目标拍摄时间</span>
          </label>
        </div>
        <DateField />
        <div className="plan-details">
          <button onClick={() => a.showPanel('spots')}>
            <Camera />
            <span>
              <b>{spot.name}</b>
              <small>
                日出 {formatTime(a.sun.rise)}　日落 {formatTime(a.sun.set)}
              </small>
            </span>
            <ChevronRight />
          </button>
          <button onClick={() => a.showPanel('trails')}>
            <Route />
            <span>
              <b>{info.name}</b>
              <small>
                {km(tr.length)}
                {info.minutes > 0 ? ' · ' + duration(info.minutes) : ''}
                {t.trail === 'tunnel' ? ' · 仅地面投影' : ' · 爬升 ' + tr.up + ' m'}
              </small>
            </span>
            <ChevronRight />
          </button>
          {a.area.stays.length > 0 && (
            <button onClick={() => a.showPanel('camps')}>
              {swiss ? <Tent /> : <BedDouble />}
              <span>
                <b>
                  {swiss
                    ? t.camp
                      ? campInfo[t.camp].name
                      : '不露营'
                    : t.nights?.length
                      ? t.nights.map((n) => campInfo[n].name).join(' · ')
                      : '选择过夜地'}
                </b>
                <small>
                  {swiss ? (t.camp ? campInfo[t.camp].local : '选择山谷营地') : '住宿意向 · 需另行确认'}
                </small>
              </span>
              <ChevronRight />
            </button>
          )}
          {toPeak && (
            <button onClick={() => a.showPanel(t.destination === 'meili' ? 'shoot' : 'spots')}>
              <Compass />
              <span>
                <b>
                  {a.area.label} · 方位 {toPeak.bearing.toFixed(1)}°
                </b>
                <small>
                  直线 {km(toPeak.metres)} · 峰顶初照{' '}
                  {a.peak?.first == null ? '—' : formatTime(a.peak.first)} · 机位初照{' '}
                  {a.sun.first == null ? '—' : formatTime(a.sun.first)}
                </small>
              </span>
              <ChevronRight />
            </button>
          )}
        </div>
        {schedule ? (
          <div className="arrival-card">
            <div className="arrival-top">
              <b>拍摄时间安排</b>
              <label>
                提前到达
                <select
                  value={schedule.buffer}
                  aria-label="预留准备时间"
                  onChange={(e) => a.update({ buffer: +e.target.value })}
                >
                  {[0, 15, 30, 45].map((m) => (
                    <option key={m} value={m}>
                      {m} 分
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="arrival-stops">
              <span>
                <b>{schedule.start}</b>上站出发
              </span>
              <ChevronRight />
              <span>
                <b>{schedule.arrival}</b>抵达附近
              </span>
              <ChevronRight />
              <span>
                <b>{schedule.shoot}</b>开始拍摄
              </span>
            </div>
            <p>
              步行约 {schedule.hike} 分钟至 {km(schedule.at)} 处。
              {schedule.remaining > 0
                ? '余程约 ' + schedule.remaining + ' 分钟。'
                : '单程路线，返程另计。'}
              不含乘缆车和离开步道的时间。
            </p>
          </div>
        ) : (
          !tr.preview && (
            <div className="suggested-spots">
              <span>沿线机位</span>
              {nearby(t.trail).map((id) => (
                <button key={id} onClick={() => a.selectSpot(id, true)}>
                  {sceneInfo[id].name} <ArrowUpRight size={12} />
                </button>
              ))}
            </div>
          )
        )}
        {warns.length > 0 && (
          <div className="warning">
            <TriangleAlert />
            <div>
              {warns.map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>
          </div>
        )}
        <div className="sheet-links">
          {swiss ? (
            <>
              <External href={links.live}>开放状态</External>
              <External href={links.lift}>缆车时刻</External>
              {t.camp && <External href={campInfo[t.camp].link}>营地官网</External>}
            </>
          ) : (
            <External href={mapsUrl(spots[t.spot])}>机位参考位置</External>
          )}
          {swiss && (
            <button className="text-link" onClick={() => a.world.add(a.shot)}>
              加入多站旅程 <ArrowUpRight size={14} />
            </button>
          )}
        </div>
        <input
          className="name-input"
          aria-label="行程名称"
          value={name}
          maxLength={48}
          placeholder={spot.name + ' · ' + t.date}
          onChange={(e) => setName(e.target.value)}
        />
        <p className="fine">行程与相册仅保存在当前浏览器。天气和视野为模拟，出发前请核实路况。</p>
      </div>
      <div className="sheet-footer book-footer">
        <button
          className="primary"
          onClick={() => {
            if (a.addPlan(name)) saved()
          }}
        >
          <Bookmark size={16} />
          保存行程
        </button>
        <button className="secondary" disabled={exporting} onClick={() => void saveSheet()}>
          <FileDown size={16} />
          {exporting ? '生成中…' : '行程单'}
        </button>
        {swiss ? (
          <GpxButton compact />
        ) : (
          <button className="secondary" onClick={() => a.world.add(a.shot)}>
            <Route size={15} />
            加入旅程
          </button>
        )}
      </div>
    </>
  )
}

function DeleteButton({ name, remove }: { name: string; remove: () => void }) {
  const [sure, setSure] = useState(false)
  if (sure)
    return (
      <div className="confirm">
        <button onClick={remove}>确认删除</button>
        <IconButton label="取消删除" onClick={() => setSure(false)}>
          <X />
        </IconButton>
      </div>
    )
  return (
    <IconButton label={'删除' + name} onClick={() => setSure(true)}>
      <Trash2 />
    </IconButton>
  )
}
function PlanRow({ plan }: { plan: Plan }) {
  const a = useApp(),
    t = plan.trip
  return (
    <div className="plan-row">
      <button className="open-plan" onClick={() => a.restore(plan)}>
        <img
          src={
            a.world.available.includes(t.destination)
              ? sceneFile(t.spot, seasonOf(t.date), true)
              : asset(coverPath(t.destination, '-sm'))
          }
          alt=""
        />
        <span>
          <strong>{plan.name}</strong>
          <small>
            {destinations[t.destination].title} · {t.date} · {formatTime(t.minute)}
          </small>
          <small>
            {trailInfo[t.trail].name} · {t.camp ? campInfo[t.camp].name : weatherLabels[t.weather]}
          </small>
        </span>
        <ArrowUpRight size={16} />
      </button>
      <DeleteButton name="行程" remove={() => a.deletePlan(plan.id)} />
    </div>
  )
}
function SavedPlans({ back }: { back: () => void }) {
  const a = useApp()
  return (
    <div className="sheet-scroll">
      {a.plans.length ? (
        a.plans.map((p) => <PlanRow key={p.id} plan={p} />)
      ) : (
        <div className="empty">
          <CalendarDays />
          <h3>还没有保存的行程</h3>
          <button className="secondary" onClick={back}>
            查看当前行程 <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
function Album() {
  const a = useApp()
  const [scope, choose] = useState('all')
  const ids = [...new Set(a.gallery.map((pic) => pic.trip.destination))]
  return (
    <div className="sheet-scroll">
      {ids.length > 1 && (
        <div className="album-filters">
          {['all', ...ids].map((id) => (
            <button key={id} aria-pressed={scope === id} onClick={() => choose(id)}>
              {id === 'all' ? '全部' : destinations[id as keyof typeof destinations].title}
            </button>
          ))}
        </div>
      )}
      {!a.gallery.length ? (
        <div className="empty">
          <Images />
          <h3>相册里还没有照片</h3>
          <button className="primary" onClick={() => a.go('camera')}>
            <Camera size={16} />
            去取景
          </button>
        </div>
      ) : (
        <div className="album-grid">
          {a.gallery
            .filter((p) => scope === 'all' || scope === p.trip.destination || ids.length < 2)
            .map((pic) => (
              <button key={pic.id} onClick={() => a.setOpened(pic)}>
                <LocalImage blob={pic.image} alt={sceneInfo[pic.trip.spot].name} />
                <span>
                  {sceneInfo[pic.trip.spot].name}
                  <small>{formatTime(pic.trip.minute)}</small>
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
function PhotoDetail({ pic }: { pic: Picture }) {
  const a = useApp(),
    t = pic.trip
  const [location, locate] = useState(() => spots[t.spot])
  useEffect(() => {
    if (!hasRegion(t.destination) && a.world.available.includes(t.destination)) {
      let cancelled = false
      loadRegion(t.destination)
        .then(() => {
          if (!cancelled) locate(spots[t.spot])
        })
        .catch(() => {})
      return () => {
        cancelled = true
      }
    }
  }, [t])
  return (
    <>
      <div className="sheet-heading">
        <IconButton label="返回相册" onClick={() => a.setOpened(null)}>
          <ArrowLeft />
        </IconButton>
        <h2>{sceneInfo[t.spot].name}</h2>
        <IconButton
          className="close"
          label="关闭相册"
          onClick={() => {
            a.setOpened(null)
            a.showPanel(null)
          }}
        >
          <X />
        </IconButton>
      </div>
      <div className="sheet-scroll detail-scroll">
        <LocalImage className="detail-image" blob={pic.image} alt={sceneInfo[t.spot].name} />
        <div className="photo-meta">
          <span>
            <CalendarDays />
            {t.date} · {formatTime(t.minute)}
          </span>
          <span>
            <WeatherIcon weather={t.weather} />
            {seasons[seasonOf(t.date)]} · {weatherLabels[t.weather]}
          </span>
          <span>
            <Compass />
            {pic.frame.zoom.toFixed(1)}× · {pic.exposure.toFixed(1)} EV
          </span>
          <span>
            <MapPin />
            {destinations[t.destination].title}
            {location ? ' · ' + coord(location) : ''}
          </span>
        </div>
        <p className="fine">
          模拟取景 · {sceneInfo[t.spot].author} ·{' '}
          {sceneInfo[t.spot].license && (
            <External href={sceneInfo[t.spot].license}>{licenceName(t.spot)}</External>
          )}
        </p>
      </div>
      <div className="sheet-footer">
        <DeleteButton name="照片" remove={() => void a.deletePhoto(pic.id)} />
        <button className="secondary" onClick={() => a.restore(pic)}>
          <Camera size={15} />
          还原取景
        </button>
        <button className="primary" onClick={() => download(pic.image, photoName(t))}>
          <Download size={16} />
          下载照片
        </button>
      </div>
    </>
  )
}
