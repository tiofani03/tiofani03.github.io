import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const OUT = fileURLToPath(new URL('../public/gallery/nontonterus/screens', import.meta.url))
const WIDTH = 640
const HEIGHT = 1178

const assets = [
  ['home.webp', 'https://github.com/user-attachments/assets/45ee80e5-42bb-42e9-9159-5a0302b591ef'],
  ['search.webp', 'https://github.com/user-attachments/assets/672467fe-c0ca-43d5-b7a1-a3cc19b07d11'],
  ['movie_list.webp', 'https://github.com/user-attachments/assets/c55c0a40-19ec-4111-8d59-835c95340053'],
  ['detail.webp', 'https://github.com/user-attachments/assets/37b844a1-460d-41a9-90d0-398495e0be24'],
  ['review_detail.webp', 'https://github.com/user-attachments/assets/6e22e295-7628-469f-b8e5-ce8677bf6429'],
  ['video.webp', 'https://github.com/user-attachments/assets/a3a61a31-b595-4f57-a304-2f5db0a69e3b'],
  ['setting.webp', 'https://github.com/user-attachments/assets/182a7357-f54b-4307-bf70-9ef0e5d55d94'],
  ['all_reviews.webp', 'https://github.com/user-attachments/assets/7f703464-547e-41a1-9f73-150bbd89ba4b'],
  ['detail_review.webp', 'https://github.com/user-attachments/assets/11d0e009-c7e0-4858-b579-8274f401c88c'],
]

await mkdir(OUT, { recursive: true })

for (const [filename, url] of assets) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!res.ok) {
    console.log('SKIP', filename, res.status)
    continue
  }
  const buf = Buffer.from(await res.arrayBuffer())
  const meta = await sharp(buf).metadata()
  const info = await sharp(buf)
    .resize(702, 1170, { fit: 'cover', position: 'top' })
    .extract({ left: 73, top: 50, width: 556, height: 1023 })
    .resize(WIDTH, HEIGHT)
    .webp({ quality: 86 })
    .toFile(join(OUT, filename))
  console.log(filename, `raw=${meta.width}x${meta.height}`, `out=${info.width}x${info.height}`)
}
