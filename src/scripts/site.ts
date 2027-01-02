import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './lekasehat'
import './railin'
import './alfagift'

gsap.registerPlugin(Flip, ScrollTrigger)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const home = document.body.classList.contains('home')
const dialog = document.querySelector('dialog')!
const panel = dialog.querySelector<HTMLElement>('.dialog-scroll')!
const baseTitle = document.title
// A project can be opened from the illustration, gallery, or a career entry.
const projectLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-project]'))
let smooth: Lenis | undefined
const motion = gsap.matchMedia()
motion.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
  if (document.querySelector('.standalone :is(.leka-detail, .livin-detail, .moladin-detail, .poke-detail, .nonton-detail, .vg-detail, .id-detail, .rl-detail, .ag-detail, .sk-detail, .ft-detail, .sd-detail, .qd-detail, .lf-detail)')) return
  smooth = new Lenis({ autoRaf: true, anchors: true, duration: 0.82 })
  smooth.on('scroll', ScrollTrigger.update)
  return () => {
    smooth?.destroy()
    smooth = undefined
  }
})

if (home) {
  const links = Array.from(document.querySelectorAll('nav a'))
  const about = document.querySelector('#about')!
  const contact = document.querySelector('#contact')!
  const updateNav = () => {
    const line = innerHeight * 0.48
    const active =
      contact.getBoundingClientRect().top < line ? 2 : about.getBoundingClientRect().top < line ? 1 : 0
    links.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  for (const event of ['scroll', 'resize', 'pageshow'])
    addEventListener(event, updateNav, { passive: true })
  updateNav()
  const credentials = document.querySelector<HTMLDetailsElement>('#credentials')!
  const openAnchor = () => {
    if (location.hash === '#credentials') credentials.open = true
  }
  openAnchor()
  addEventListener('hashchange', openAnchor)
  const copy = document.querySelector<HTMLButtonElement>('#copy')!
  copy.hidden = false
  let reset: number
  copy.onclick = async () => {
    const label = copy.querySelector('span')!
    try {
      await navigator.clipboard.writeText(copy.dataset.email!)
      label.textContent = 'Copied!'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('.email')!)
      const selection = getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      label.textContent = 'Email selected'
    }
    clearTimeout(reset)
    reset = window.setTimeout(() => (label.textContent = 'Copy email'), 2400)
  }

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const scenes = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.classList.add('entered')
        target.classList.toggle('running', isIntersecting)
      }
    })
    document.querySelectorAll('.featured-art').forEach((scene) => scenes.observe(scene))
    let locked = false
    const lockController = new AbortController()
    const unlock = () => {
      if (!locked) return
      locked = false
      document.documentElement.classList.remove('intro-locked')
      lockController.abort()
      if (!dialog.open) smooth?.start()
    }
    if (
      !location.hash &&
      scrollY < 10 &&
      performance
        .getEntriesByType('navigation')
        .every((n) => (n as PerformanceNavigationTiming).type !== 'back_forward')
    ) {
      locked = true
      document.documentElement.classList.add('intro-locked')
      window.scrollTo(0, 0)
      smooth?.stop()
      const blockScroll = (e: Event) => e.preventDefault()
      const scrollKeys = new Set([
        ' ',
        'Spacebar',
        'ArrowDown',
        'ArrowUp',
        'PageDown',
        'PageUp',
        'Home',
        'End',
      ])
      window.addEventListener('wheel', blockScroll, {
        passive: false,
        signal: lockController.signal,
      })
      window.addEventListener('touchmove', blockScroll, {
        passive: false,
        signal: lockController.signal,
      })
      window.addEventListener(
        'keydown',
        (e) => {
          if (scrollKeys.has(e.key)) e.preventDefault()
        },
        { signal: lockController.signal },
      )
      const cover = document.querySelector('.card .ag-hero')!
      cover.classList.add('waiting')
      gsap
        .timeline({ defaults: { ease: 'power3.out' }, onComplete: unlock })
        .from(
          '#intro h1 span',
          { filter: 'blur(9px)', y: 12, opacity: 0, stagger: 0.14, duration: 0.84, ease: 'power2.out' },
          0,
        )
        .from('.bio p', { filter: 'blur(6px)', opacity: 0, stagger: 0.16, duration: 0.62 }, 1.6)
        .from('header>*', { opacity: 0, duration: 0.52 }, 1.95)
        .call(() => cover.classList.remove('waiting'), [], 2.08)
        .from('.card.alfagift', { opacity: 0, y: 40, duration: 0.65 }, 2.08)
    }
    for (const el of document.querySelectorAll(
      '.card:not(.alfagift), .portrait, .about-copy h2, .email',
    )) {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 97%', once: true },
        opacity: 0,
        y: 24,
        filter: el.matches('h2') ? 'blur(6px)' : 'none',
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,filter,opacity',
      })
    }
    return () => {
      unlock()
      scenes.disconnect()
      document.querySelector('.card .ag-hero')?.classList.remove('waiting')
    }
  })
}

// Links stay usable without JS. Fetch only the static article and let the native dialog manage focus.
let pending: AbortController | undefined
let origin: HTMLAnchorElement | undefined
let animation: gsap.core.Animation | undefined
let originalY = 0
let sequence = 0
function resetDialog() {
  dialog.close()
  panel.replaceChildren()
  gsap.set(dialog, { clearProps: 'all' })
  document.title = baseTitle
  smooth?.start()
  const trigger = origin
  const revision = sequence
  origin = undefined
  // Fragment navigation finishes restoring focus after popstate.
  requestAnimationFrame(() => {
    if (dialog.open || revision !== sequence) return
    window.scrollTo(0, originalY)
    trigger?.focus({ preventScroll: true })
  })
}
function closeDetail() {
  pending?.abort()
  sequence++
  if (!dialog.open) return
  animation?.progress(1)
  if (reduced.matches || !origin?.matches('.card, .is-gallery .list a')) return resetDialog()
  panel.scrollTop = 0
  const rect = origin.getBoundingClientRect()
  const current = dialog.getBoundingClientRect()
  animation = gsap.to(dialog, {
    duration: 0.36,
    ease: 'power2.inOut',
    transformOrigin: 'top left',
    x: rect.left - current.left,
    y: rect.top - current.top,
    ...(panel.querySelector('.leka-detail, .livin-detail, .moladin-detail, .poke-detail, .nonton-detail, .vg-detail, .id-detail, .rl-detail, .ag-detail, .sk-detail, .ft-detail, .sd-detail, .qd-detail, .lf-detail')
      ? { scaleX: rect.width / current.width, scaleY: rect.height / current.height }
      : { width: rect.width, height: rect.height }),
    onComplete: resetDialog,
  })
}
async function openDetail(a: HTMLAnchorElement, push: boolean) {
  pending?.abort()
  const id = ++sequence
  const controller = (pending = new AbortController())
  const url = a.href
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw Error('Missing page')
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
    const article = doc.querySelector('article')
    if (!article) throw Error('Missing project')
    if (id !== sequence) return
    for (const link of doc.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
      const href = link.getAttribute('href')
      if (href && !document.head.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) {
        document.head.appendChild(link.cloneNode(true))
      }
    }
    for (const style of doc.head.querySelectorAll<HTMLStyleElement>('style[data-vite-dev-id]')) {
      const devId = style.getAttribute('data-vite-dev-id')
      if (devId && !document.head.querySelector(`style[data-vite-dev-id="${CSS.escape(devId)}"]`)) {
        document.head.appendChild(style.cloneNode(true))
      }
    }
    animation?.progress(1)
    origin = a
    originalY = window.scrollY
    const card = a.matches('.card, .is-gallery .list a') && !reduced.matches
    const state = card ? Flip.getState(a, { simple: true }) : null
    panel.replaceChildren(article)
    if (push)
      history.pushState({ project: a.pathname, trigger: projectLinks.indexOf(a) }, '', a.pathname)
    document.title = doc.title
    smooth?.stop()
    dialog.showModal()
    panel.scrollTop = 0
    if (state) {
      dialog.setAttribute('data-flip-id', a.getAttribute('data-flip-id')!)
      const richStory = article.matches('.leka-detail, .livin-detail, .moladin-detail, .poke-detail, .nonton-detail, .vg-detail, .id-detail, .rl-detail, .ag-detail, .sk-detail, .ft-detail, .sd-detail, .qd-detail, .lf-detail')
      animation = Flip.from(state, {
        targets: dialog,
        // Resizing the dialog would reflow all of the story's container queries on every frame.
        scale: richStory,
        duration: 0.5,
        ease: 'power3.inOut',
        absolute: false,
      })
      if (!richStory)
        gsap.from(article.querySelector('.prose'), { y: 16, opacity: 0, delay: 0.33, duration: 0.28 })
    } else if (!reduced.matches) {
      animation = gsap.fromTo(dialog, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.23 })
    }
  } catch {
    if (!controller.signal.aborted) location.assign(url)
  }
}
document.addEventListener('click', (event) => {
  const a = (event.target as Element).closest<HTMLAnchorElement>('a[data-project]')
  if (!a && (event.target as Element).closest('a,button')) pending?.abort()
  if (
    !a ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  event.preventDefault()
  void openDetail(a, true)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open) pending?.abort()
})
function back() {
  if (history.state?.project) history.back()
  else closeDetail()
}
dialog.querySelector('button')!.onclick = back
dialog.oncancel = (e) => {
  e.preventDefault()
  back()
}
dialog.onclick = (e) => {
  if (e.target === dialog) back()
}
addEventListener('popstate', () => {
  const path = history.state?.project
  if (path) {
    const trigger = projectLinks[history.state.trigger]
    const a = trigger?.pathname === path ? trigger : projectLinks.find((link) => link.pathname === path)
    if (a) void openDetail(a, false)
    else location.reload()
  } else {
    closeDetail()
  }
})
