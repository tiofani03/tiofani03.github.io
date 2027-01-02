// The article is also fetched and inserted into a dialog. A custom element
// binds each new instance to the right scroll container and tears it down on close.
class LekasehatStory extends HTMLElement {
  private cleanup?: () => void

  connectedCallback() {
    const tabs = [...this.querySelectorAll<HTMLButtonElement>('[data-screen]')]
    const panels = [...this.querySelectorAll<HTMLElement>('[data-panel]')]
    const dexCounter = this.querySelector<HTMLElement>('[data-dex-counter]')
    const dexTitle = this.querySelector<HTMLElement>('[data-dex-title]')
    const dexDesc = this.querySelector<HTMLElement>('[data-dex-desc]')
    const dexPrev = this.querySelector<HTMLButtonElement>('[data-dex-prev]')
    const dexNext = this.querySelector<HTMLButtonElement>('[data-dex-next]')
    const controller = new AbortController()
    const { signal } = controller
    let current = 0
    const select = (index: number) => {
      current = index
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(index === i))
        tab.tabIndex = index === i ? 0 : -1
        panels[i].hidden = index !== i
      })
      const active = tabs[index]
      if (dexCounter && tabs.length) {
        dexCounter.textContent =
          String(index + 1).padStart(2, '0') + ' / ' + String(tabs.length).padStart(2, '0')
      }
      if (dexTitle && active?.dataset.title) dexTitle.textContent = active.dataset.title
      if (dexDesc && active?.dataset.desc) dexDesc.textContent = active.dataset.desc
    }
    if (dexPrev && tabs.length) {
      dexPrev.addEventListener('click', () => select((current - 1 + tabs.length) % tabs.length), {
        signal,
      })
    }
    if (dexNext && tabs.length) {
      dexNext.addEventListener('click', () => select((current + 1) % tabs.length), { signal })
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i), { signal })
      tab.addEventListener(
        'keydown',
        (e) => {
          const keys: Record<string, number> = {
            ArrowRight: i + 1,
            ArrowDown: i + 1,
            ArrowLeft: i - 1,
            ArrowUp: i - 1,
            Home: 0,
            End: tabs.length - 1,
          }
          if (!(e.key in keys)) return
          e.preventDefault()
          const index = (keys[e.key] + tabs.length) % tabs.length
          select(index)
          tabs[index].focus({ preventScroll: true })
        },
        { signal },
      )
    })
    const switcher = this.querySelector<HTMLElement>('.screen-switcher')
    if (switcher && tabs.length) {
      select(0)
      switcher.hidden = false
    }

    const panel = this.closest<HTMLElement>('.dialog-scroll')
    // Browsers with native scroll timelines update progress without a JS scroll loop.
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const progress = this.querySelector<HTMLElement>('.lk-progress, .lm-progress, .ml-progress')
    const progressTrack = this.querySelector<HTMLElement>(
      '.ml-progress-track, .pk-progress-track, .nt-progress-track, .vg-progress-track, .id-progress-track, .sk-progress-track, .sd-progress-track, .ft-progress-track, .qd-progress-track, .lf-progress-track',
    )
    const scrollRoot = panel ?? window
    const updateProgress = () => {
      const root = panel ?? document.documentElement
      const range = root.scrollHeight - root.clientHeight
      const ratio = range > 0 ? Math.max(0, Math.min(1, root.scrollTop / range)) : 0
      if (progress) progress.style.transform = 'scaleX(' + ratio + ')'
      if (progressTrack) progressTrack.style.setProperty('--read', ratio.toFixed(4))
    }
    const syncProgress = () => {
      if (progress && !progressTrack && !motion.matches && CSS.supports('animation-timeline: scroll()')) {
        scrollRoot.removeEventListener('scroll', updateProgress)
        window.removeEventListener('resize', updateProgress)
        progress.style.removeProperty('transform')
        return
      }
      scrollRoot.addEventListener('scroll', updateProgress, { signal, passive: true })
      window.addEventListener('resize', updateProgress, { signal })
      updateProgress()
    }
    motion.addEventListener('change', syncProgress, { signal })
    syncProgress()
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.remove('lk-waiting')
          reveal.unobserve(entry.target)
        }
      },
      { root: panel, rootMargin: '0px 0px -6% 0px' },
    )
    for (const section of this.querySelectorAll('[data-reveal]')) {
      section.classList.add('lk-waiting')
      reveal.observe(section)
    }

    let raf = 0
    const marquee = this.querySelector<HTMLElement>(
      '.lm-marquee, .ml-marquee, .pk-marquee, .nt-marquee, .vg-marquee, .id-marquee, .sk-marquee, .sd-marquee, .qd-marquee',
    )
    const stickyGallery = this.querySelector<HTMLElement>('[data-sticky-gallery]')
    const track = marquee?.querySelector<HTMLElement>('[data-parallax-track]')
    const heroCards = [...this.querySelectorAll<HTMLElement>('[data-hero-parallax]')]
    const heroContainer = heroCards[0]?.closest<HTMLElement>('.vg-hero, .sk-hero, .sd-hero, .qd-hero, .lf-hero')
    const bentoCols = [...this.querySelectorAll<HTMLElement>('[data-bento-col]')]
    const bentoGallery = bentoCols[0]?.closest<HTMLElement>('.id-bento-gallery, .sk-bento-gallery')

    const updateParallax = () => {
      raf = 0
      const rootRect = panel?.getBoundingClientRect()
      const rootTop = rootRect ? rootRect.top : 0
      const rootHeight = rootRect ? rootRect.height : window.innerHeight

      if (heroContainer && heroCards.length) {
        if (motion.matches) {
          for (const card of heroCards) card.style.removeProperty('transform')
        } else {
          const heroRect = heroContainer.getBoundingClientRect()
          const heroProgress = Math.max(
            0,
            Math.min(1, (rootTop - heroRect.top) / Math.max(1, heroRect.height)),
          )
          for (const card of heroCards) {
            const speed = Number(card.dataset.speed ?? '0')
            card.style.transform = `translate3d(0, ${(heroProgress * speed).toFixed(2)}px, 0)`
          }
        }
      }

      if (bentoGallery && bentoCols.length) {
        if (motion.matches) {
          for (const col of bentoCols) col.style.removeProperty('transform')
        } else {
          const rect = bentoGallery.getBoundingClientRect()
          const raw = Math.max(
            0,
            Math.min(1, (rootTop + rootHeight - rect.top) / Math.max(1, rootHeight + rect.height)),
          )
          const centered = raw - 0.5
          for (const col of bentoCols) {
            const speed = Number(col.dataset.speed ?? '0')
            col.style.transform = `translate3d(0, ${(centered * speed).toFixed(2)}px, 0)`
          }
        }
      }

      if (marquee && track) {
        if (motion.matches) {
          track.style.removeProperty('transform')
        } else {
          let t = 0
          const stickyRect = stickyGallery?.getBoundingClientRect()
          if (stickyRect && stickyRect.height > rootHeight + 20) {
            t = Math.max(
              0,
              Math.min(1, (rootTop - stickyRect.top) / Math.max(1, stickyRect.height - rootHeight)),
            )
          } else {
            const rect = marquee.getBoundingClientRect()
            const raw = (rootTop + rootHeight - rect.top) / (rootHeight + rect.height)
            t = Math.max(0, Math.min(1, (raw - 0.08) / 0.84))
          }
          const maxShift = Math.max(0, track.scrollWidth - marquee.clientWidth)
          track.style.transform = 'translate3d(' + (-maxShift * t).toFixed(2) + 'px, 0, 0)'
        }
      }
    }

    const scheduleParallax = () => {
      if (!raf) raf = requestAnimationFrame(updateParallax)
    }

    if ((marquee && track) || heroCards.length || bentoCols.length) {
      scrollRoot.addEventListener('scroll', scheduleParallax, { signal, passive: true })
      window.addEventListener('resize', scheduleParallax, { signal })
      motion.addEventListener('change', scheduleParallax, { signal })
      updateParallax()
    }

    const lottieAnims: { play(): void; pause(): void; destroy(): void }[] = []
    const lottieEls = [...this.querySelectorAll<HTMLElement>('[data-lottie]')].filter(
      (el) => Boolean(el.dataset.lottie),
    )
    if (lottieEls.length) {
      void import('lottie-web').then(({ default: lottie }) => {
        if (signal.aborted) return
        for (const lottieEl of lottieEls) {
          const lottiePath = lottieEl.dataset.lottie
          if (!lottiePath) continue
          lottieAnims.push(
            lottie.loadAnimation({
              container: lottieEl,
              renderer: 'svg',
              loop: true,
              autoplay: !motion.matches,
              path: lottiePath,
            }),
          )
        }
      })
      motion.addEventListener(
        'change',
        () => {
          for (const anim of lottieAnims) {
            if (motion.matches) anim.pause()
            else anim.play()
          }
        },
        { signal },
      )
    }

    const holoCards = [...this.querySelectorAll<HTMLElement>('[data-holo-card]')]
    if (holoCards.length) {
      for (const card of holoCards) {
        card.addEventListener(
          'pointermove',
          (e) => {
            if (motion.matches || e.pointerType === 'touch') return
            const rect = card.getBoundingClientRect()
            if (!rect.width || !rect.height) return
            const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
            const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
            card.classList.add('is-tilting')
            card.style.setProperty('--mx', (px * 100).toFixed(2) + '%')
            card.style.setProperty('--my', (py * 100).toFixed(2) + '%')
            card.style.setProperty('--rx', ((0.5 - py) * 18).toFixed(2) + 'deg')
            card.style.setProperty('--ry', ((px - 0.5) * 18).toFixed(2) + 'deg')
          },
          { signal },
        )
        card.addEventListener(
          'pointerleave',
          () => {
            card.classList.remove('is-tilting')
            card.style.setProperty('--rx', '0deg')
            card.style.setProperty('--ry', '0deg')
            card.style.setProperty('--mx', '50%')
            card.style.setProperty('--my', '50%')
          },
          { signal },
        )
      }
    }

    this.cleanup = () => {
      if (raf) cancelAnimationFrame(raf)
      for (const anim of lottieAnims) anim.destroy()
      controller.abort()
      reveal.disconnect()
    }
  }

  disconnectedCallback() {
    this.cleanup?.()
  }
}
class LivinStory extends LekasehatStory {}
class MoladinStory extends LekasehatStory {}
class PokeStory extends LekasehatStory {}
class NontonStory extends LekasehatStory {}
class VaingloryStory extends LekasehatStory {}
class InovasiStory extends LekasehatStory {}
class SafeKamuStory extends LekasehatStory {}
class SidoremiStory extends LekasehatStory {}
class FintrackStory extends LekasehatStory {}
class QuranDailyStory extends LekasehatStory {}
class LocalflowStory extends LekasehatStory {}
customElements.define('leka-story', LekasehatStory)
customElements.define('livin-story', LivinStory)
customElements.define('moladin-story', MoladinStory)
customElements.define('poke-story', PokeStory)
customElements.define('nonton-story', NontonStory)
customElements.define('vainglory-story', VaingloryStory)
customElements.define('inovasi-story', InovasiStory)
customElements.define('safekamu-story', SafeKamuStory)
customElements.define('sidoremi-story', SidoremiStory)
customElements.define('fintrack-story', FintrackStory)
customElements.define('qurandaily-story', QuranDailyStory)
customElements.define('localflow-story', LocalflowStory)
