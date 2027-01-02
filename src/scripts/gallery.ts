type Point = { x: number; y: number }
type Slot = [x: number, y: number, width: number, height: number]
type Tile = {
  element: HTMLElement
  slot: Slot
  echoes: Map<string, HTMLElement>
  pool: HTMLElement[]
}

// Keep a consistent gutter across the seams of the looping canvas.
const card = { width: 320, height: 228 }
const wide = { x: 376 * 5, y: 274 * 3 }
const tall = { x: 356 * 2, y: 1920 }
let period = wide
type Centers = Record<string, [number, number]>
const wideCenters: Centers = {}
const portraitCenters: Centers = {}

// Four covers above the title, four beside it and four below.
const landscapeRows = [
  ['sidoremi', 'lekasehat', 'alfagift', 'moladin', 'localflow'],
  ['pokedata', 'railin', null, 'nontonterus', 'vainglory-app'],
  ['inovasi-desa', 'livin-merchant', 'fintrack', 'safekamu', 'qurandaily'],
]
landscapeRows.forEach((row, y) => {
  row.forEach((slug, x) => {
    const stagger = x % 2 ? 14 : -14
    if (slug) wideCenters[slug] = [(x - (row.length - 1) / 2) * 376, (y - 1) * 274 + stagger]
  })
})

const rows = [
  ['sidoremi', 'lekasehat'],
  ['livin-merchant', 'alfagift'],
  ['moladin', 'railin'],
  ['inovasi-desa', 'nontonterus'],
  ['vainglory-app', 'pokedata'],
  ['fintrack', 'safekamu'],
  ['qurandaily', 'localflow'],
]
rows.forEach((row, y) => {
  // Reserve a shorter row for the title between the third and fourth pairs.
  const top = y < 3 ? -710 + y * 250 : 210 + (y - 3) * 250
  row.forEach((slug, x) => {
    portraitCenters[slug] = [row.length === 1 ? 0 : x ? 178 : -178, row.length === 1 ? top + 10 : top + (x ? 20 : -20)]
  })
})
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
const wrap = (v: number, period: number) => v - period * Math.round(v / period)
const root = document.querySelector<HTMLElement>('[data-archive]')!
const viewport = root.querySelector<HTMLElement>('.viewport')!
const heading = viewport.querySelector<HTMLElement>('.gallery-title')!
const hint = heading.querySelector('p span')!
const links = [...root.querySelectorAll<HTMLAnchorElement>('.list a')]
const modes = [...root.querySelectorAll<HTMLButtonElement>('[data-mode]')]
const reset = root.querySelector<HTMLButtonElement>('[data-zoom=reset]')!
const fit = root.querySelector<HTMLButtonElement>('[data-zoom=fit]')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let tiles: Tile[] = []
let ready = false
let gallery = false
let compact = false
let overview = false
let lastPercent = ''
let lastOverview: boolean | null = null
let base = 1
let zoom = 1
let offset = { x: 0, y: 0 }
let frame = 0
let pendingDraw = 0
let width = 0
let height = 0
const pointer = new Map<number, Point>()
const center = () => ({ x: width / 2, y: height / 2 })
const scale = () => base * zoom
const grid = document.createElement('div')
grid.className = 'gallery-grid'
grid.setAttribute('aria-hidden', 'true')
const echoes = document.createElement('div')
echoes.className = 'echoes list'
echoes.setAttribute('aria-hidden', 'true')
viewport.prepend(grid)
viewport.append(echoes)

function addTile(element: HTMLElement, slot: Slot) {
  const [, , w, h] = slot
  element.style.width = w + 'px'
  element.style.height = h + 'px'
  tiles.push({ element, slot, echoes: new Map(), pool: [] })
}

function layout() {
  echoes.replaceChildren()
  tiles = []
  period = width < height * 0.82 ? tall : wide
  const shown = links.filter((a) => !a.hidden)
  compact = shown.length <= 3
  const stack = width < 680
  heading.querySelector('p')!.hidden = compact
  hint.textContent = matchMedia('(pointer: coarse)').matches
    ? 'Drag to explore · Pinch to zoom'
    : 'Drag to explore · Scroll to zoom'
  const titleY = !compact ? 0 : stack && shown.length > 1 ? -226 : -131
  addTile(heading, [0, titleY, 400, 125])
  fit.hidden = compact
  shown.forEach((link, i) => {
    if (compact) {
      const delta = i - (shown.length - 1) / 2
      addTile(link, stack ? [0, 42 + delta * 223, 283, 193] : [delta * 346, 62, 304, 205])
    } else {
      const key = link.dataset.slug!
      const [x, y] = (period === tall ? portraitCenters : wideCenters)[key]
      addTile(link, [x, y, card.width, card.height])
    }
  })
}

// Coalesce trackpad and pointer events so a burst only renders the latest position.
function scheduleDraw() {
  if (pendingDraw) return
  pendingDraw = requestAnimationFrame(() => {
    pendingDraw = 0
    if (gallery) draw()
  })
}

// Render transforms only during interaction. Copies bridge a seam when both
// edges of a repeating column are visible. The original links own keyboard focus.
function draw() {
  const k = scale()
  const loop = !compact && !overview
  if (!loop) {
    const maxX = Math.max(0, (compact ? 420 : period.x / 2) * k - width * 0.26)
    const maxY = Math.max(0, (compact ? 355 : period.y / 2) * k - height * 0.23)
    offset.x = clamp(offset.x, -maxX, maxX)
    offset.y = clamp(offset.y, -maxY, maxY)
  }
  const scaleStr = k.toFixed(4)
  for (const tile of tiles) {
    const {
      element,
      slot: [x, y, w, h],
    } = tile
    const dx = loop ? wrap(x + offset.x / k, period.x) * k : x * k + offset.x
    const dy = loop ? wrap(y + offset.y / k, period.y) * k : y * k + offset.y
    const left = width / 2 + dx - (w * k) / 2
    const top = height / 2 + dy - (h * k) / 2
    const place = (e: HTMLElement, l: number, t: number) => {
      e.style.transform = `translate3d(${l.toFixed(1)}px,${t.toFixed(1)}px,0) scale(${scaleStr})`
    }
    place(element, left, top)
    if (
      !tile.echoes.size &&
      (!loop || (width + w * k <= period.x * k && height + h * k <= period.y * k))
    )
      continue
    const active = new Set<string>()
    if (loop && element !== heading) {
      const px = period.x * k,
        py = period.y * k
      for (let ix = Math.ceil((-left - w * k) / px); ix <= (width - left) / px; ix++) {
        for (let iy = Math.ceil((-top - h * k) / py); iy <= (height - top) / py; iy++) {
          if (!ix && !iy) continue
          const key = ix + ',' + iy
          let copy = tile.echoes.get(key)
          if (!copy) {
            copy = tile.pool.pop()
            if (copy) {
              copy.style.display = ''
            } else {
              copy = element.cloneNode(true) as HTMLElement
              copy.tabIndex = -1
              copy.removeAttribute('data-flip-id')
              echoes.append(copy)
            }
            tile.echoes.set(key, copy)
          }
          place(copy, left + ix * px, top + iy * py)
          active.add(key)
        }
      }
    }
    tile.echoes.forEach((copy, key) => {
      if (!active.has(key)) {
        copy.style.display = 'none'
        tile.pool.push(copy)
        tile.echoes.delete(key)
      }
    })
  }
  const percent = Math.round(zoom * 100) + '%'
  if (lastPercent !== percent) {
    lastPercent = percent
    reset.textContent = percent
  }
  if (lastOverview !== overview) {
    lastOverview = overview
    fit.setAttribute('aria-pressed', String(overview))
  }
  grid.style.transform = `translate3d(${(offset.x % 24).toFixed(1)}px,${(offset.y % 24).toFixed(1)}px,0)`
}
function animateTo(next: Point, level: number) {
  cancelAnimationFrame(frame)
  const start = performance.now()
  const from = offset,
    old = zoom
  function step(now: number) {
    const t = reduced.matches ? 1 : 1 - Math.pow(1 - Math.min(1, (now - start) / 300), 3)
    offset = { x: from.x + (next.x - from.x) * t, y: from.y + (next.y - from.y) * t }
    zoom = old + (level - old) * t
    draw()
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
function zoomAt(level: number, anchor: Point, smooth = false) {
  if (overview && level < zoom) return
  const z = clamp(level, Math.min(zoom, 0.65), 2.5)
  const move = (v: number, m: number) => m + ((v - m) * z) / zoom
  const next = { x: move(offset.x, anchor.x - width / 2), y: move(offset.y, anchor.y - height / 2) }
  overview = false
  if (smooth) return animateTo(next, z)
  cancelAnimationFrame(frame)
  offset = next
  zoom = z
  scheduleDraw()
}
function overviewLayout() {
  // Portrait has one extra row below the title. Center the cards as a group.
  const top = Math.min(...tiles.map(({ slot: [, y, , h] }) => y - h / 2))
  const bottom = Math.max(...tiles.map(({ slot: [, y, , h] }) => y + h / 2))
  const reach = Math.max(...tiles.map(({ slot: [x, , w] }) => Math.abs(x) + w / 2))
  const usableHeight = height - (width <= 815 ? 156 : 206)
  const k = Math.max(0.12 * base, Math.min((width - 30) / (2 * reach), usableHeight / (bottom - top)))
  return { offset: { x: 0, y: -(top + bottom) * k / 2 }, zoom: k / base }
}
function zoomControl(action: string) {
  if (action === 'in' || action === 'out')
    return zoomAt(zoom * (action === 'in' ? 1.22 : 1 / 1.22), center(), true)
  overview = action === 'fit' && !overview && !compact
  const target = overview ? overviewLayout() : { offset: { x: 0, y: 0 }, zoom: 1 }
  animateTo(target.offset, target.zoom)
}
function resize() {
  if (!gallery) return
  cancelAnimationFrame(frame)
  width = viewport.clientWidth
  height = viewport.clientHeight
  layout()
  const old = base
  base = compact
    ? Math.min(1.15, (width - 42) / (width < 680 ? 380 : 715), (height - 155) / 515)
    : period === tall ? width / tall.x : Math.min(width / 1400, height / 820)
  // Avoid repeated covers in the initial viewport on tablets and ultrawide screens.
  if (!compact) base = Math.max(base, width / period.x, height / period.y)
  base = Math.max(0.33, base)
  offset = { x: (offset.x * base) / old, y: (offset.y * base) / old }
  if (overview) {
    const target = overviewLayout()
    zoom = target.zoom
    offset = target.offset
  }
  draw()
}
function restore() {
  if (history.state?.project) return
  const params = new URLSearchParams(location.search)
  const show = params.get('view') !== 'list'
  if (ready && gallery === show) return
  ready = true
  cancelAnimationFrame(frame)
  pointer.clear()
  heading.querySelector('[data-title]')!.textContent = 'All projects'
  gallery = show
  root.classList.toggle('is-gallery', gallery)
  root.querySelector<HTMLElement>('.gallery-tools')!.hidden = false
  viewport.toggleAttribute('data-lenis-prevent', gallery)
  modes.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === (gallery ? 'gallery' : 'list'))),
  )
  if (gallery) {
    resize()
    if (!reduced.matches)
      viewport.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' })
  } else {
    echoes.replaceChildren()
    for (const el of [heading, ...links]) el.removeAttribute('style')
  }
}
root.querySelector('.gallery-tools')!.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button')
  if (!b) return
  if (b.dataset.zoom) return zoomControl(b.dataset.zoom)
  if (b.getAttribute('aria-pressed') === 'true') return
  const params = new URLSearchParams(location.search)
  if (b.dataset.mode) b.dataset.mode === 'list' ? params.set('view', 'list') : params.delete('view')
  history.pushState({}, '', location.pathname + (params.size ? '?' + params : ''))
  window.scrollTo(0, 0)
  restore()
})
window.addEventListener('popstate', restore)
window.addEventListener('resize', resize)
restore()

let dragged = false
let lastTime = 0
let velocity = { x: 0, y: 0 }
let startPoint: Point
function gesture() {
  const [a, b] = pointer.values()
  return b
    ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
    : { ...a, d: 0 }
}
viewport.addEventListener('pointerdown', (e) => {
  if (!gallery || e.button !== 0) return
  cancelAnimationFrame(frame)
  if (!pointer.size) {
    dragged = false
    startPoint = { x: e.clientX, y: e.clientY }
    velocity = { x: 0, y: 0 }
  } else dragged = true
  lastTime = e.timeStamp
  pointer.set(e.pointerId, { x: e.clientX, y: e.clientY })
})
viewport.addEventListener('pointermove', (e) => {
  if (!gallery || !pointer.has(e.pointerId)) return
  if (!dragged && Math.hypot(e.clientX - startPoint.x, e.clientY - startPoint.y) < 6) return
  dragged = true
  viewport.classList.add('moving')
  if (!viewport.hasPointerCapture(e.pointerId)) viewport.setPointerCapture(e.pointerId)
  const prev = gesture()
  pointer.set(e.pointerId, { x: e.clientX, y: e.clientY })
  const now = gesture()
  const dt = Math.max(8, e.timeStamp - lastTime)
  lastTime = e.timeStamp
  const dx = now.x - prev.x,
    dy = now.y - prev.y
  velocity = now.d ? { x: 0, y: 0 } : { x: dx / dt, y: dy / dt }
  offset = { x: offset.x + dx, y: offset.y + dy }
  if (now.d) zoomAt((zoom * now.d) / prev.d, now)
  else scheduleDraw()
})
function endDrag(e: PointerEvent) {
  if (!pointer.delete(e.pointerId) || pointer.size) return
  viewport.classList.remove('moving')
  if (!dragged || reduced.matches || e.timeStamp - lastTime > 85 || e.type !== 'pointerup') return
  const momentum = (v: number) => clamp(v * 112, -250, 250)
  animateTo({ x: offset.x + momentum(velocity.x), y: offset.y + momentum(velocity.y) }, zoom)
}
window.addEventListener('pointerup', endDrag)
window.addEventListener('pointercancel', endDrag)
viewport.addEventListener(
  'click',
  (e) => {
    if (!gallery) return
    if (dragged && e.detail > 0) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    cancelAnimationFrame(frame)
  },
  true,
)
viewport.addEventListener(
  'wheel',
  (e) => {
    if (!gallery) return
    e.preventDefault()
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
    zoomAt(zoom * Math.exp(-dy * (e.ctrlKey ? 0.009 : 0.0014)), { x: e.clientX, y: e.clientY })
  },
  { passive: false },
)
viewport.addEventListener('focusin', (e) => {
  const a = e.target as HTMLElement
  if (!gallery || !a.matches('a:focus-visible')) return
  const rect = a.getBoundingClientRect()
  if (rect.top > 95 && rect.bottom < height - 100 && rect.left > 0 && rect.right < width) return
  cancelAnimationFrame(frame)
  offset = {
    x: offset.x + width / 2 - rect.left - rect.width / 2,
    y: offset.y + height / 2 - rect.top - rect.height / 2,
  }
  draw()
})
window.addEventListener('keydown', (e) => {
  if (!gallery || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
  const arrows: Record<string, Point> = {
    ArrowLeft: { x: 150, y: 0 },
    ArrowRight: { x: -150, y: 0 },
    ArrowUp: { x: 0, y: 150 },
    ArrowDown: { x: 0, y: -150 },
  }
  const delta = arrows[e.key]
  if (delta) animateTo({ x: offset.x + delta.x, y: offset.y + delta.y }, zoom)
  else if (e.key === '+' || e.key === '=') zoomControl('in')
  else if (e.key === '-') zoomControl('out')
  else if (e.key === '0' || e.key === 'Home') zoomControl('reset')
  else return
  e.preventDefault()
})
