import sharp from 'sharp'
import { readFile, mkdir } from 'node:fs/promises'
const projects = JSON.parse(await readFile('src/data/projects.json', 'utf8'))
const colors = ['#b81429', '#1047a0', '#193784', '#006374']
const logo = (await readFile('public/favicon.svg', 'utf8'))
  .replace('<svg ', '<svg x="62" y="46" width="86" height="86" ')
  .replace('#204ecb', '#fffcf9')
await mkdir('public/social', { recursive: true })
for (const [i, project] of [
  ...projects,
  { title: 'Tio Fani', type: 'Software Engineer', slug: 'home' },
].entries()) {
  const title = project.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${colors[i] || '#153895'}"/>
    <g fill="#fffaf6" font-family="sans-serif">
      ${logo}
      <text x="65" y="345" font-size="${Math.min(148, 1400 / title.length)}" font-weight="bold" letter-spacing="-3">${title}</text>
      <text x="70" y="430" font-size="43">${project.type}</text>
      <text x="70" y="560" font-size="29">Tio Fani    /    tiofani03.github.io</text>
    </g>
  </svg>`
  await sharp(Buffer.from(svg))
    .png()
    .toFile('public/social/' + project.slug + '.png')
}
