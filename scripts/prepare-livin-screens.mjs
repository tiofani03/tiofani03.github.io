import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const SRC = '/Users/tiofani/Kodingan/Porto Tio/samples/mandiri-livin-merchant'
const OUT = fileURLToPath(new URL('../public/gallery/livin-merchant/screens', import.meta.url))
const WIDTH = 702
const CROP_HEIGHT = 1528

const svg = (body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${CROP_HEIGHT}" viewBox="0 0 ${WIDTH} ${CROP_HEIGHT}">
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  ${body}
</svg>`)

const storeBadge = (x, y, size = 64) => `
  <g transform="translate(${x} ${y})">
    <rect width="${size}" height="${size}" rx="${Math.round(size * 0.24)}" fill="#ffffff" fill-opacity="0.18"/>
    <path d="M${size * 0.24} ${size * 0.36}h${size * 0.52}l${size * 0.05} ${size * 0.14}H${size * 0.19}z" fill="#ffffff"/>
    <rect x="${size * 0.24}" y="${size * 0.52}" width="${size * 0.52}" height="${size * 0.26}" rx="3" fill="#ffffff" fill-opacity="0.92"/>
    <rect x="${size * 0.43}" y="${size * 0.61}" width="${size * 0.14}" height="${size * 0.17}" rx="2" fill="#0c50ef"/>
  </g>`

const overlays = {
  'Homepage.jpeg': svg(`
    <!-- Owner name -->
    <rect x="53" y="218" width="420" height="30" rx="4" fill="#0a41bf"/>
    <text x="57" y="241" font-size="22" font-weight="700" fill="#ffffff" letter-spacing="0.3">JOHN DOE</text>

    <!-- Outlet thumbnail + name + address -->
    <rect x="54" y="324" width="585" height="90" rx="10" fill="#083399"/>
    ${storeBadge(62, 336, 66)}
    <text x="144" y="362" font-size="22" font-weight="700" fill="#ffffff">Kopi Nusantara</text>
    <text x="144" y="396" font-size="18" font-weight="400" fill="#dce7ff">Jl. Sudirman No. 12, Jakarta Selatan...</text>

    <!-- Today date (next to Pendapatan Hari Ini) -->
    <rect x="224" y="868" width="126" height="28" rx="4" fill="#ffffff"/>
    <text x="230" y="889" font-size="18" font-weight="400" fill="#707786">18 Okt 2025</text>

    <!-- Today revenue -->
    <rect x="54" y="904" width="220" height="54" rx="6" fill="#ffffff"/>
    <text x="58" y="947" font-size="38" font-weight="700" fill="#182030">Rp4.250.000</text>

    <!-- Recent transaction 1 -->
    <rect x="420" y="1224" width="230" height="75" rx="4" fill="#ffffff"/>
    <text x="643" y="1254" font-size="24" font-weight="700" fill="#0f53e8" text-anchor="end">Rp185.000</text>
    <text x="643" y="1290" font-size="18" font-weight="400" fill="#7a8190" text-anchor="end">18 Okt 2025, 14:20</text>

    <!-- Recent transaction 2 (amount only; row sits just above bottom tab bar) -->
    <rect x="540" y="1348" width="108" height="36" rx="4" fill="#ffffff"/>
    <text x="643" y="1376" font-size="24" font-weight="700" fill="#0f53e8" text-anchor="end">Rp64.000</text>
  `),

  'Profile.jpeg': svg(`
    <defs>
      <linearGradient id="profBanner" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3c62d6"/>
        <stop offset="100%" stop-color="#2855d2"/>
      </linearGradient>
    </defs>

    <!-- Owner name -->
    <rect x="130" y="244" width="520" height="34" rx="4" fill="#ffffff"/>
    <text x="134" y="270" font-size="23" font-weight="700" fill="#182030" letter-spacing="0.2">JOHN DOE</text>

    <!-- Referral code box -->
    <rect x="64" y="542" width="190" height="36" rx="4" fill="#e3e9ff"/>
    <text x="68" y="570" font-size="22" font-weight="700" fill="#182030" letter-spacing="0.5">LM849201</text>

    <!-- Blue outlet banner -->
    <rect x="54" y="624" width="540" height="106" rx="10" fill="url(#profBanner)"/>
    ${storeBadge(68, 644, 66)}
    <text x="150" y="671" font-size="22" font-weight="700" fill="#ffffff">Kopi Nusantara</text>
    <text x="150" y="704" font-size="18" font-weight="400" fill="#dce7ff">Sudirman, Jakarta Selatan</text>
  `),

  'Detail Pendapatan.jpeg': svg(`
    <!-- Top summary -->
    <rect x="200" y="252" width="302" height="118" rx="6" fill="#ffffff"/>
    <text x="351" y="293" font-size="36" font-weight="700" fill="#182030" text-anchor="middle">Rp185.000</text>
    <text x="351" y="362" font-size="18" font-weight="400" fill="#7a8190" text-anchor="middle">18 Okt 2025, 14:20</text>

    <!-- Rincian amounts -->
    <rect x="460" y="578" width="190" height="32" rx="4" fill="#ffffff"/>
    <text x="642" y="603" font-size="21" font-weight="500" fill="#182030" text-anchor="end">Rp177.800</text>

    <rect x="460" y="637" width="190" height="32" rx="4" fill="#ffffff"/>
    <text x="642" y="662" font-size="21" font-weight="500" fill="#182030" text-anchor="end">Rp1.800</text>

    <rect x="460" y="697" width="190" height="32" rx="4" fill="#ffffff"/>
    <text x="642" y="722" font-size="21" font-weight="500" fill="#182030" text-anchor="end">Rp5.400</text>

    <rect x="430" y="790" width="220" height="40" rx="4" fill="#ffffff"/>
    <text x="642" y="820" font-size="24" font-weight="700" fill="#0f53e8" text-anchor="end">Rp185.000</text>

    <rect x="430" y="920" width="220" height="42" rx="4" fill="#ffffff"/>
    <text x="642" y="951" font-size="25" font-weight="700" fill="#0f53e8" text-anchor="end">Rp185.000</text>

    <!-- Detail Transaksi -->
    <rect x="400" y="1116" width="250" height="34" rx="4" fill="#ffffff"/>
    <text x="642" y="1142" font-size="21" font-weight="600" fill="#182030" text-anchor="end">18 Okt 2025, 14:20</text>

    <rect x="304" y="1166" width="302" height="36" rx="4" fill="#ffffff"/>
    <text x="602" y="1192" font-size="20" font-weight="600" fill="#182030" text-anchor="end">251018 01 4K8P2-0014</text>

    <rect x="430" y="1220" width="220" height="36" rx="4" fill="#ffffff"/>
    <text x="642" y="1247" font-size="21" font-weight="600" fill="#182030" text-anchor="end">Rp185.000</text>

    <rect x="330" y="1321" width="320" height="34" rx="4" fill="#ffffff"/>
    <text x="642" y="1346" font-size="21" font-weight="600" fill="#182030" text-anchor="end">JOHN DOE</text>
  `),

  'Laporan Penjualan.jpeg': svg(`
    <!-- Top outlet selector -->
    <rect x="90" y="222" width="240" height="32" rx="4" fill="#ffffff"/>
    <text x="95" y="245" font-size="21" font-weight="600" fill="#182030">Kopi Nusantara</text>

    <!-- Cashier card -->
    <rect x="54" y="528" width="585" height="106" rx="8" fill="#ffffff"/>
    <text x="64" y="562" font-size="23" font-weight="700" fill="#182030">JOHN DOE</text>
    <text x="64" y="594" font-size="19" font-weight="400" fill="#707786">Pemilik</text>
    <text x="620" y="562" font-size="24" font-weight="700" fill="#182030" text-anchor="end">Rp 4.850.000</text>
    <text x="620" y="594" font-size="19" font-weight="400" fill="#707786" text-anchor="end">128 Transaksi</text>
  `),

  'Laporan Performa Outlet.jpeg': svg(`
    <!-- Top outlet selector -->
    <rect x="90" y="222" width="240" height="32" rx="4" fill="#ffffff"/>
    <text x="95" y="245" font-size="21" font-weight="600" fill="#182030">Kopi Nusantara</text>

    <!-- Chart Y-axis ticks -->
    <rect x="56" y="608" width="56" height="408" rx="4" fill="#ffffff"/>
    <text x="104" y="630" font-size="16" fill="#7a8190" text-anchor="end">5jt</text>
    <text x="104" y="706" font-size="16" fill="#7a8190" text-anchor="end">4jt</text>
    <text x="104" y="782" font-size="16" fill="#7a8190" text-anchor="end">3jt</text>
    <text x="104" y="858" font-size="16" fill="#7a8190" text-anchor="end">2jt</text>
    <text x="104" y="934" font-size="16" fill="#7a8190" text-anchor="end">1jt</text>
    <text x="104" y="1010" font-size="16" fill="#7a8190" text-anchor="end">0</text>

    <!-- Chart legend -->
    <rect x="116" y="1106" width="240" height="30" rx="4" fill="#ffffff"/>
    <text x="120" y="1129" font-size="20" font-weight="500" fill="#4f5666">Kopi Nusantara</text>
    <rect x="460" y="1106" width="160" height="30" rx="4" fill="#ffffff"/>
    <text x="610" y="1129" font-size="20" font-weight="700" fill="#0d9b58" text-anchor="end">Rp4.850.000</text>

    <!-- Bottom KPI card -->
    <rect x="78" y="1248" width="260" height="32" rx="4" fill="#ffffff"/>
    <text x="82" y="1272" font-size="22" font-weight="700" fill="#182030">Kopi Nusantara</text>

    <rect x="440" y="1320" width="206" height="32" rx="4" fill="#ffffff"/>
    <text x="636" y="1345" font-size="21" font-weight="600" fill="#182030" text-anchor="end">Rp 4.850.000</text>

    <rect x="440" y="1370" width="206" height="32" rx="4" fill="#ffffff"/>
    <text x="636" y="1395" font-size="21" font-weight="600" fill="#182030" text-anchor="end">Rp 156.450</text>

    <rect x="520" y="1420" width="126" height="32" rx="4" fill="#ffffff"/>
    <text x="636" y="1445" font-size="21" font-weight="600" fill="#182030" text-anchor="end">128</text>
  `),
}

const mapping = [
  ['Homepage.jpeg', 'homepage.webp'],
  ['Profile.jpeg', 'profile.webp'],
  ['Detail Pendapatan.jpeg', 'detail_pendapatan.webp'],
  ['Laporan Penjualan.jpeg', 'laporan_penjualan.webp'],
  ['Laporan Performa Outlet.jpeg', 'laporan_performa_outlet.webp'],
  ['Ordering - Homepage.jpeg', 'ordering_homepage.webp'],
  ['Ordering - Detail Produk.jpeg', 'ordering_detail_produk.webp'],
  ['Ordering - Keranjang.jpeg', 'ordering_keranjang.webp'],
  ['Splash Screen.jpeg', 'splash_screen.webp'],
]

await mkdir(OUT, { recursive: true })

for (const [srcName, outName] of mapping) {
  let pipeline = sharp(join(SRC, srcName))
    .resize(WIDTH)
    .extract({ left: 0, top: 0, width: WIDTH, height: CROP_HEIGHT })

  if (overlays[srcName]) {
    pipeline = pipeline.composite([{ input: overlays[srcName], top: 0, left: 0 }])
  }

  await pipeline.webp({ quality: 84 }).toFile(join(OUT, outName))
  console.log('Wrote', outName)
}
