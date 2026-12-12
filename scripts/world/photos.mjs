import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
const views = {
  meili: { feilai: 's4', tele: 's13', panoramic: 'm20', yubeng: 'y7', iceLake: 'b4', mingyong: 'g5' },
  kongque: { passView: 'bends', tarn: 'pools' },
  kailash: {
    northFace: 'k26',
    plain: 'k20',
    westWall: 'k27',
    mani: 'k25',
    dolma: 'p0',
    eastValley: 'k45',
  },
}
const covers = { lake: 'public/views/ridge.webp' }
const dimensions = {}
for (const [id, entries] of Object.entries(views)) {
  const dir = 'public/packs/' + id
  await mkdir(dir, { recursive: true })
  for (const [name, k] of Object.entries(entries)) {
    const source = id === 'kongque' ? '.cache/world/' + k + '.png' : '.cache/atlas/' + k + '.jpg'
    const output = dir + '/' + name
    for (const [suffix, width, quality] of [
      ['', name === 'tele' ? 3750 : 3050, id === 'kongque' ? 97 : 91],
      ['-sm', 520, 83],
    ]) {
      try {
        const result = await sharp(source)
          .autoOrient()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality, effort: 5 })
          .toFile(output + suffix + '.webp')
        if (!suffix) dimensions[name] = [result.width, result.height]
      } catch (e) {
        if (!e.message.includes('Input file is missing')) throw e
        await readFile(output + suffix + '.webp')
      }
    }
    if (!covers[id]) covers[id] = output + '.webp'
  }
}
await mkdir('public/covers', { recursive: true })
for (const [name, path] of Object.entries(covers)) {
  for (const [suffix, width, quality] of [
    ['', 1600, 88],
    ['-sm', 310, 80],
  ]) {
    await sharp(path)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile('public/covers/' + name + suffix + '.webp')
  }
  const relief = 'public/' + (name === 'lake' ? 'geo' : 'packs/' + name) + '/relief.webp'
  await sharp(relief)
    .resize(390)
    .webp({ quality: 80 })
    .toFile('public/covers/' + name + '-map.webp')
}
console.log(JSON.stringify(dimensions))
