import { readFileSync, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'
const read = (path) => readFileSync(path, 'utf8')
const projects = JSON.parse(read('src/data/projects.json'))
const routes = [
  '',
  'work',
  'terms',
  'privacy',
  'shorts-pipeline',
  ...projects.map((p) => 'work/' + p.slug),
]
assert.equal(new Set(routes).size, routes.length, 'Duplicate route')
for (const p of projects) {
  assert.match(p.slug, /^[a-z0-9-]+$/)
  if (p.url !== null) assert.match(p.url, /^https:\/\//)
}
for (const route of routes) {
  const html = read(join('dist', route, 'index.html'))
  for (const [, path] of html.matchAll(
    /(?:href|src|content)="(?:https:\/\/tiofani03.github.io)?(\/[^"#?]*)/g,
  )) {
    const file = join('dist', path, path.endsWith('/') ? 'index.html' : '')
    const assetFile = join('dist', path)
    assert.ok(
      existsSync(file) || existsSync(assetFile),
      'Broken link on /' + route + ' to ' + path,
    )
  }
}
for (const file of ['404.html', 'assets/pdf/cv_tio.pdf', 'sitemap-index.xml'])
  assert.ok(existsSync('dist/' + file), file)
console.log('Verified', routes.length, 'routes and local assets.')
