import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const RAW = '/Users/tiofani/.gemini/antigravity-cli/brain/24f8eaf0-1c81-4b48-89a5-b1843ecacc66/scratch/moladin-raw'
const OUT = fileURLToPath(new URL('../public/gallery/moladin/screens', import.meta.url))
const WIDTH = 702
const HEIGHT = 1250

const nameOverlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="670" height="1212" viewBox="0 0 670 1212">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="0.2">
      <stop offset="0%" stop-color="#0141e7"/>
      <stop offset="100%" stop-color="#0134c3"/>
    </linearGradient>
  </defs>
  <rect x="98" y="72" width="540" height="40" rx="4" fill="url(#hdr)"/>
  <text x="112" y="100" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="24" font-weight="700" fill="#ffffff">John Doe</text>
</svg>`)

const crops = [
  {
    src: 'fieldcol_1.png',
    out: 'auth_login.webp',
    crop: { left: 194, top: 690, width: 672, height: 1230 },
    brighten: true,
  },
  { src: 'agent_3.png', out: 'auth_register.webp', crop: { left: 226, top: 800, width: 616, height: 1120 } },
  { src: 'agent_5.png', out: 'agent_home.webp', crop: { left: 226, top: 800, width: 616, height: 1120 } },
  { src: 'agent_4.png', out: 'agent_loan.webp', crop: { left: 226, top: 800, width: 616, height: 1120 } },
  { src: 'agent_2.png', out: 'agent_onboarding.webp', crop: { left: 226, top: 800, width: 616, height: 1120 } },
  {
    src: 'internal_3.png',
    out: 'internal_home.webp',
    crop: { left: 214, top: 708, width: 670, height: 1212 },
    overlay: nameOverlay,
  },
  { src: 'internal_4.png', out: 'internal_credit.webp', crop: { left: 208, top: 708, width: 670, height: 1212 } },
  { src: 'mofi_3.png', out: 'mofi_home.webp', crop: { left: 172, top: 662, width: 736, height: 1258 } },
  { src: 'mofi_4.png', out: 'mofi_simulation.webp', crop: { left: 172, top: 662, width: 736, height: 1258 } },
]

await mkdir(OUT, { recursive: true })

for (const item of crops) {
  let pipe = sharp(join(RAW, item.src)).extract(item.crop)
  if (item.overlay) pipe = pipe.composite([{ input: item.overlay, top: 0, left: 0 }])
  if (item.brighten) pipe = pipe.linear(1.09, 2)
  const info = await pipe
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'top' })
    .webp({ quality: 84 })
    .toFile(join(OUT, item.out))
  console.log(item.out, `${info.width}x${info.height}`)
}
