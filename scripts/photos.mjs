import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const files = {
  ridge: 'ridge.png',
  'ridge-spring': 'ridge-spring.png',
  'ridge-autumn': 'ridge-autumn.png',
  'ridge-winter': 'ridge-winter.png',
  lager: 'e/ee/Oeschinensee_2022.JPG',
  shore: 'a/a1/Bergsee_Oeschinen.jpg',
  heuberg: '7/7d/Oeschinensee_at_sunset.jpg',
  ober: '9/91/Coucher_du_soleil_Oeschinensee.jpg',
  reflection: '2/28/Morning_Rise_in_Lake_Oeschinensee.jpg',
}
await mkdir('public/views', { recursive: true })
await mkdir('.cache/source', { recursive: true })
for (const [name, file] of Object.entries(files)) {
  const path = '.cache/source/' + file.split('/').at(-1)
  let body
  try {
    body = await readFile(path)
  } catch {
    if (name.startsWith('ridge')) {
      console.info('保留已提交的模拟全景')
      continue
    }
    const res = await fetch('https://upload.wikimedia.org/wikipedia/commons/' + file, {
      headers: {
        'User-Agent': 'AlpineVista/0.1 (Swiss Alps travel simulator, georeferenced photography)',
      },
    })
    if (!res.ok) throw new Error('读取原图失败 ' + res.status)
    body = Buffer.from(await res.arrayBuffer())
    await writeFile(path, body)
  }
  console.log(name, createHash('sha256').update(body).digest('hex'))
  for (const [suffix, size] of [
    ['', 3200],
    ['-sm', 540],
  ]) {
    const out = await sharp(body)
      .autoOrient()
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: suffix ? 81 : name.startsWith('ridge') ? 97 : 91, effort: 5 })
      .toFile('public/views/' + name + suffix + '.webp')
    console.log(out.width, out.height, out.size)
  }
}
