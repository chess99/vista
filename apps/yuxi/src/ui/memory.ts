import type { Engine } from '../engine'
import type { Shot } from '../../../../shared/records'
import { allPhotos, isShot } from '../../../../shared/album'
export { Journal, type Shot } from '../../../../shared/records'
export { savePhoto as putShot, removePhoto as removeShot } from '../../../../shared/album'
export const shots = async () => (await allPhotos()).filter(isShot)

export async function capture(app: Engine, i: number): Promise<Shot> {
  const dest = app.zone.dest
  const c = app.canvas
  const origRatio = app.renderer.getPixelRatio(),
    w = c.clientWidth,
    h = c.clientHeight
  let image: Promise<Blob>
  try {
    const scale = Math.min(
      2.6,
      Math.sqrt(4_800_000 / (w * h)),
      Math.max(origRatio, 2100 / Math.max(w, h)),
    )
    app.renderer.setPixelRatio(scale)
    app.renderer.setSize(w, h, false)
    app.draw(0, true)
    image = new Promise<Blob>((resolve, reject) =>
      c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('拍照失败'))), 'image/jpeg', 0.955),
    )
  } finally {
    app.renderer.setPixelRatio(origRatio)
    app.renderer.setSize(w, h, false)
    app.draw(0, true)
  }
  return {
    kind: 'walk',
    id: crypto.randomUUID(),
    dest: dest.id,
    index: i,
    created: Date.now(),
    time: app.sky.mode,
    place: dest.name,
    spot: dest.spots[i].title,
    image: await image,
  }
}
