// Stop the off-screen loops on both the standalone page and the project dialog.
function watchScene(scene: Element, signal: AbortSignal, onChange?: (running: boolean) => void) {
  const overlay = scene.closest('.card') ? document.querySelector('dialog') : null
  let visible = false
  const sync = () => {
    const running = visible && !document.hidden && !overlay?.open
    scene.classList.toggle('running', running)
    onChange?.(running)
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      sync()
    },
    { root: scene.closest('.dialog-scroll') },
  )
  observer.observe(scene)
  overlay?.addEventListener('toggle', sync, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  signal.addEventListener('abort', () => observer.disconnect())
}

class AlfagiftHero extends HTMLElement {
  private events = new AbortController()

  connectedCallback() {
    this.events = new AbortController()
    const { signal } = this.events
    const countdown = this.querySelector('[data-countdown]')!
    const started = performance.now()
    let timer: number | undefined
    const tick = () => {
      const elapsed = Math.floor((performance.now() - started) / 1000)
      const remaining = 300 - (elapsed % 301)
      countdown.textContent =
        '0' + Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')
    }
    watchScene(this, signal, (running) => {
      clearInterval(timer)
      if (running) {
        tick()
        timer = window.setInterval(tick, 1000)
      }
    })
    signal.addEventListener('abort', () => clearInterval(timer))
  }

  disconnectedCallback() {
    this.events.abort()
  }
}
customElements.define('alfagift-hero', AlfagiftHero)

class AlfagiftStory extends HTMLElement {
  private events = new AbortController()

  connectedCallback() {
    this.events = new AbortController()
    const { signal } = this.events
    watchScene(this.querySelector('.ag-delivery')!, signal)
    watchScene(this.querySelector('.ag-contact .ag-phone')!, signal)
    this.setupReadingProgress()
    this.setupGallery()
    this.setupOrder()
    this.setupLogin()
  }

  disconnectedCallback() {
    this.events.abort()
  }

  private setupReadingProgress() {
    const { signal } = this.events
    const panel = this.closest<HTMLElement>('.dialog-scroll')
    const root = panel ?? document.documentElement
    const progress = this.querySelector<HTMLElement>('.ag-progress')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const native = CSS.supports('animation-timeline: scroll()')
    const update = () => {
      const range = Math.max(1, root.scrollHeight - root.clientHeight)
      const ratio = Math.min(1, Math.max(0, root.scrollTop / range))
      progress.style.transform = 'scaleX(' + ratio + ')'
    }
    const scrollTarget = panel ?? window
    const observer = new ResizeObserver(update)
    const sync = () => {
      if (native && !reduced.matches) {
        scrollTarget.removeEventListener('scroll', update)
        observer.disconnect()
        progress.style.removeProperty('transform')
        return
      }
      scrollTarget.addEventListener('scroll', update, { signal, passive: true })
      observer.observe(root)
      observer.observe(this)
      update()
    }
    reduced.addEventListener('change', sync, { signal })
    signal.addEventListener('abort', () => observer.disconnect())
    sync()
  }

  private setupGallery() {
    const { signal } = this.events
    const gallery = this.querySelector<HTMLElement>('.ag-gallery')!
    const track = gallery.querySelector<HTMLElement>('.ag-gallery-track')!
    const screens = [...track.querySelectorAll<HTMLElement>('[data-screen]')]
    const controls = gallery.querySelector<HTMLElement>('.ag-gallery-controls')!
    const caption = controls.querySelector('.ag-gallery-caption')!
    const choices = [...controls.querySelectorAll<HTMLButtonElement>('[data-select]')]
    let active = Math.max(0, screens.findIndex((screen) => screen.dataset.screen === 'voice-call'))
    const show = (index: number) => {
      active = (index + screens.length) % screens.length
      const middle = Math.floor(screens.length / 2)
      screens.forEach((screen, i) => {
        const offset = ((i - active + screens.length + middle) % screens.length) - middle
        screen.dataset.position = String(offset)
        screen.classList.toggle('ag-screen-distant', Math.abs(offset) > 1)
        screen.setAttribute('aria-hidden', String(offset !== 0))
        choices[i].setAttribute('aria-pressed', String(offset === 0))
        if (Math.abs(offset) <= 1) screen.querySelector('img')!.loading = 'eager'
      })
      caption.textContent = screens[active].dataset.caption!
    }
    controls.addEventListener(
      'click',
      (event) => {
        const button = (event.target as Element).closest('button')
        if (!button) return
        if (button.dataset.select !== undefined) show(Number(button.dataset.select))
        else if (button.dataset.direction) show(active + Number(button.dataset.direction))
      },
      { signal },
    )
    gallery.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
        event.preventDefault()
        show(active + (event.key === 'ArrowRight' ? 1 : -1))
      },
      { signal },
    )
    show(active)
    gallery.classList.add('is-interactive')
    controls.hidden = false
  }

  private setupLogin() {
    const { signal } = this.events
    const phone = this.querySelector('.ag-auth .ag-phone')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const effects: Animation[] = []
    // All times share a ten-second cycle so the form resets behind the success screen.
    const animate = (selector: string, frames: Keyframe[]) => {
      const animation = phone
        .querySelector(selector)!
        .animate(frames, { duration: 10000, iterations: Infinity })
      animation.pause()
      effects.push(animation)
    }
    const enter = (screen: string, start: number, count: number) => {
      animate(screen + ' .ag-entry span', [
        { clipPath: 'inset(0 100% 0 0)', offset: 0 },
        { clipPath: 'inset(0 100% 0 0)', offset: start, easing: 'steps(' + count + ')' },
        { clipPath: 'inset(0)', offset: start + 0.125 },
        { clipPath: 'inset(0)', offset: 0.8 },
        { clipPath: 'inset(0 100% 0 0)', offset: 0.81 },
        { clipPath: 'inset(0 100% 0 0)', offset: 1 },
      ])
      animate(screen + ' .ag-submit', [
        { background: '#999', offset: 0 },
        { background: '#999', offset: start + 0.12 },
        { background: '#db0000', offset: start + 0.14 },
        { transform: 'scale(1)', offset: start + 0.17 },
        { transform: 'scale(.92)', offset: start + 0.19 },
        { transform: 'scale(1)', background: '#db0000', offset: start + 0.21 },
        { background: '#999', offset: start + 0.23 },
        { background: '#999', offset: 1 },
      ])
      animate(screen + ' .ag-submit i', [
        { opacity: 0, transform: 'scale(.3)', offset: start + 0.165 },
        { opacity: 1, transform: 'scale(.8)', offset: start + 0.19 },
        { opacity: 0, transform: 'scale(1.6)', offset: start + 0.215 },
      ])
    }
    const show = (selector: string, start: number, end: number, reverse = false) => {
      const off = reverse ? 1 : 0
      animate(selector, [
        { opacity: off, offset: start },
        { opacity: 1 - off, offset: start + 0.025 },
        { opacity: 1 - off, offset: end },
        { opacity: off, offset: end + 0.025 },
      ])
    }
    enter('.ag-welcome', 0.085, 14)
    show('.ag-welcome .ag-submit span', 0.29, 0.5, true)
    show('.ag-welcome .ag-submit b', 0.29, 0.5)
    show('.ag-password', 0.4, 0.8)
    enter('.ag-password', 0.46, 8)
    show('.ag-signed-in', 0.705, 0.94)
    const sync = () => {
      for (const effect of effects) {
        if (reduced.matches) effect.cancel()
        else if (phone.classList.contains('running')) effect.play()
        else effect.pause()
      }
    }
    watchScene(phone, signal, sync)
    reduced.addEventListener('change', sync, { signal })
    signal.addEventListener('abort', () => effects.forEach((effect) => effect.cancel()))
    sync()
  }

  private setupOrder() {
    const { signal } = this.events
    const options = this.querySelector<HTMLElement>('.ag-options')!
    const history = this.querySelector<HTMLElement>('.ag-history')!
    const items = history.querySelector<HTMLElement>('.ag-items')!
    const rows = [...options.querySelectorAll<HTMLElement>('.ag-choice')]
    const normal = options.querySelector('.ag-line output')!
    const counts = rows.map(() => 0)
    const remaining = () => 3 - counts.reduce((sum, n) => sum + n, 0)
    const update = () => {
      normal.textContent = String(remaining())
      rows.forEach((row, i) => {
        const [minus, plus] = row.querySelectorAll('button')
        row.querySelector('output')!.textContent = String(counts[i])
        minus.disabled = !counts[i]
        plus.disabled = !remaining()
      })
    }
    rows.forEach((row, i) =>
      row.querySelectorAll('button').forEach((btn, j) => {
        btn.addEventListener(
          'click',
          () => {
            counts[i] += j ? 1 : -1
            update()
          },
          { signal },
        )
      }),
    )
    options.querySelector<HTMLButtonElement>('.ag-action')!.addEventListener(
      'click',
      () => {
        items.replaceChildren()
        const labels = [...rows.map((row) => row.querySelector('span')!.textContent), 'Normal']
        ;[...counts, remaining()].forEach((n, i) => {
          if (!n) return
          const line = document.createElement('div')
          line.className = 'ag-line'
          line.textContent = n + ' × ' + labels[i]
          items.append(line)
        })
        options.hidden = true
        history.hidden = false
        history.querySelector('button')!.focus({ preventScroll: true })
      },
      { signal },
    )
    history.querySelector('button')!.addEventListener(
      'click',
      () => {
        history.hidden = true
        options.hidden = false
        options.querySelector<HTMLButtonElement>('button:enabled')!.focus({ preventScroll: true })
      },
      { signal },
    )
    update()
  }
}
customElements.define('alfagift-story', AlfagiftStory)
