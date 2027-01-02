class RailinStory extends HTMLElement {
  private onScrollBound: (() => void) | null = null
  private scroller: HTMLElement | null = null
  private frame = 0
  private observer?: IntersectionObserver
  private events = new AbortController()

  connectedCallback() {
    this.scroller = this.closest<HTMLElement>('.dialog-scroll')
    this.events = new AbortController()
    const { signal } = this.events
    const poster = this.querySelector<HTMLElement>('.rl-poster')!
    const button = poster.querySelector<HTMLButtonElement>('.rl-light')!
    const night = poster.querySelector<HTMLImageElement>('.rl-night')!
    button.hidden = false
    button.addEventListener(
      'click',
      async () => {
        if (!night.src) {
          button.disabled = true
          night.src = night.dataset.src!
          try {
            await night.decode()
          } catch {
            night.removeAttribute('src')
            return
          } finally {
            button.disabled = false
          }
        }
        const active = poster.classList.toggle('is-night')
        button.setAttribute('aria-pressed', String(active))
        button.querySelector('span')!.textContent = active ? 'Day' : 'Night'
      },
      { signal },
    )
    const input = this.querySelector<HTMLInputElement>('.rl-demo input')!
    const time = this.querySelector('output')!
    const percent = this.querySelector('.rl-demo b')!
    const nextDay = this.querySelector<HTMLElement>('.rl-demo p span')!
    const updateTime = () => {
      const elapsed = input.valueAsNumber
      const minutes = (19 * 60 + 55 + elapsed) % 1440
      const pad = (n: number) => String(n).padStart(2, '0')
      time.textContent = pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60) + ' WIB'
      nextDay.hidden = minutes >= 19 * 60 + 55
      input.setAttribute('aria-valuetext', time.textContent + (nextDay.hidden ? '' : ' next day'))
      percent.textContent = Math.round((100 * elapsed) / Number(input.max)) + '%'
      input.style.setProperty('--elapsed', percent.textContent)
    }
    input.addEventListener('input', updateTime, { signal })
    updateTime()
    this.setupDesktopTabs()
    this.setupReveal()
    this.setupProgressAndScroll()
  }

  private setupDesktopTabs() {
    const stage = this.querySelector<HTMLElement>('.rl-desktop-stage')
    const buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-rl-desktop-tab]'))
    if (!stage || buttons.length === 0) return

    buttons.forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const view = btn.dataset.rlDesktopTab === 'detail' ? 'detail' : 'map'
          stage.dataset.view = view
          buttons.forEach((b) => {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false')
          })
        },
        { signal: this.events.signal },
      )
    })
  }

  disconnectedCallback() {
    this.events.abort()
    this.observer?.disconnect()
    cancelAnimationFrame(this.frame)
    this.frame = 0
    if (this.onScrollBound) {
      const target = this.scroller ?? window
      target.removeEventListener('scroll', this.onScrollBound)
      window.removeEventListener('resize', this.onScrollBound)
      this.onScrollBound = null
    }
    this.scroller = null
  }

  private setupReveal() {
    const items = Array.from(this.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (items.length === 0) return
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'))
      return
    }
    this.classList.add('rl-ready')
    const poster = this.querySelector('.rl-poster')!
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === poster) {
            poster.classList.toggle('rl-paused', !entry.isIntersecting)
          } else if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            this.observer?.unobserve(entry.target)
          }
        }
      },
      { root: this.scroller, threshold: 0.08 },
    )
    this.observer.observe(poster)
    items.forEach((el) => this.observer?.observe(el))
  }

  private setupProgressAndScroll() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const track = this.querySelector<HTMLElement>('.rl-progress-track')
    const grid = this.querySelector<HTMLElement>('.rl-mobile-grid')
    const columns = this.querySelectorAll<HTMLElement>('[data-rl-col]')
    const update = () => {
      this.frame = 0
      let ratio = 0
      if (this.scroller) {
        const maxScroll = Math.max(1, this.scroller.scrollHeight - this.scroller.clientHeight)
        ratio = Math.max(0, Math.min(1, this.scroller.scrollTop / maxScroll))
      } else {
        const doc = document.documentElement
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
        ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll))
      }
      if (track) {
        track.style.setProperty('--read', ratio.toFixed(4))
      }

      if (reduced) return

      if (grid) {
        const rect = grid.getBoundingClientRect()
        const viewRect = this.scroller?.getBoundingClientRect()
        const viewTop = viewRect ? viewRect.top : 0
        const viewH = viewRect ? viewRect.height : window.innerHeight
        if (rect.bottom < viewTop || rect.top > viewTop + viewH) return
        const progress = (viewTop + viewH - rect.top) / (viewH + rect.height)
        const centered = Math.max(-1, Math.min(1, progress * 2 - 1))
        for (const col of columns) {
          const speed = Number(col.dataset.speed ?? '0')
          col.style.transform = `translate3d(0, ${(centered * speed).toFixed(1)}px, 0)`
        }
      }
    }

    this.onScrollBound = () => {
      if (!this.frame) this.frame = requestAnimationFrame(update)
    }

    const target = this.scroller ?? window
    target.addEventListener('scroll', this.onScrollBound, { passive: true })
    window.addEventListener('resize', this.onScrollBound, { passive: true })
    update()
  }
}

if (!customElements.get('railin-story')) {
  customElements.define('railin-story', RailinStory)
}
