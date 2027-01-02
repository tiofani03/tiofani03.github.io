import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const OUT = fileURLToPath(new URL('../public/gallery/pokedata/screens', import.meta.url))
const WIDTH = 702
const HEIGHT = 1170

const assets = [
  ['splash.webp', 'https://github.com/user-attachments/assets/fe0688dc-49a7-4797-b8c4-34077cea436b'],
  ['login.webp', 'https://github.com/user-attachments/assets/ebae6059-a8ea-4720-a6d8-0ab55146cdf4'],
  ['register.webp', 'https://github.com/user-attachments/assets/f831e4d3-f943-45db-ac47-70a31b257dad'],
  ['home.webp', 'https://github.com/user-attachments/assets/f7259ff1-8ca2-4ab3-bac7-c65dc874b01a'],
  ['detail.webp', 'https://github.com/user-attachments/assets/ae2a8673-4061-4c10-919f-88d56aa9f6f2'],
]

await mkdir(OUT, { recursive: true })

for (const [filename, url] of assets) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`Failed to fetch ${filename}: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const info = await sharp(buf)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'top' })
    .webp({ quality: 84 })
    .toFile(join(OUT, filename))
  console.log(filename, `out=${info.width}x${info.height}`)
}
