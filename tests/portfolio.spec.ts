import { test, expect } from '@playwright/test'
import projects from '../src/data/projects.json' with { type: 'json' }

for (const width of [320, 390, 768, 1024, 1366, 1440]) {
  test('Portfolio layout at ' + width, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#copy')).toBeVisible()
    await expect(page.locator('.card')).toHaveCount(4)
    await expect
      .poll(() =>
        page
          .locator('.card')
          .first()
          .evaluate((el) => Number(getComputedStyle(el).opacity)),
      )
      .toBe(1)
    const intro = await page.locator('#intro').boundingBox()
    expect(intro!.y + intro!.height).toBeLessThan(640)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    for (const card of await page.locator('.card').all()) {
      const bounds = await card.boundingBox()
      const caption = await card.locator('.caption').boundingBox()
      expect(bounds!.height).toBeGreaterThan(240)
      expect(caption!.height).toBeLessThan(bounds!.height * 0.42)
    }
    const scenes = page.locator('.card .featured-art')
    await expect(scenes).toHaveCount(3)
    for (const scene of await scenes.all()) {
      const space = await scene.evaluate((el) => {
        const card = el.closest('.card')!
        const caption = card.querySelector('.caption')!.getBoundingClientRect()
        const art = el.getBoundingClientRect()
        return { gap: art.top - caption.bottom, height: art.height / card.clientHeight }
      })
      expect(space.gap).toBeGreaterThanOrEqual(-1)
      expect(space.height).toBeGreaterThan(0.5)
    }
    for (const selector of ['.fc-dashboard', '.fc-ordering', '.fc-agent']) {
      const screen = page.locator('.card ' + selector)
      await expect(screen).toBeVisible()
      const visibleWidth = await screen.evaluate((el) => {
        const art = el.closest('.featured-art')!.getBoundingClientRect()
        const rect = el.getBoundingClientRect()
        return (Math.min(art.right, rect.right) - Math.max(art.left, rect.left)) / rect.width
      })
      expect(visibleWidth).toBeGreaterThan(0.85)
    }
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: testInfo.outputPath('intro.png') })
      for (const section of ['.card.livin-merchant', '.card.lekasehat', '#about', '#contact']) {
        await page.locator(section).scrollIntoViewIfNeeded()
        await page.waitForTimeout(720)
        await page.screenshot({ path: testInfo.outputPath(section.slice(1) + '.png') })
      }
      await expect(page.locator('nav a[aria-current]')).toHaveText('Contact')
      expect(await page.locator('footer').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    }
    expect(errors).toEqual([])
  })
}
test('Experience links return to the right entry after history navigation', async ({ page }) => {
  await page.goto('/#experience')
  await page.locator('#experience summary').first().click()
  const entry = page.locator('#experience a').first()
  await entry.click()
  await expect(page.getByRole('dialog')).toContainText('Alfagift')
  await page.goBack()
  await expect(entry).toBeFocused()
  await page.goForward()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(entry).toBeFocused()
})
test('Animated dialog, Back, Forward and focus', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  const card = page.locator('.card.alfagift')
  await card.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => scrollY)
  await card.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(page).toHaveURL(/work\/alfagift\/$/)
  await expect(dialog.locator('h1')).toContainText('Alfagift')
  await expect(dialog.getByRole('heading', { name: /sign-in and registration/i })).toBeVisible()
  await page.waitForTimeout(800)
  await page.screenshot({ path: testInfo.outputPath('case.png') })
  await page.goBack()
  await expect(dialog).toHaveCount(0)
  await expect(card).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0)
  await page.goForward()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.locator('.card.moladin').click()
  await expect(dialog).toBeVisible()
  await page.getByRole('button', { name: 'Close project' }).click()
  await expect(dialog).toHaveCount(0)
  expect(errors).toEqual([])
})
test('Archive grouped detail links', async ({ page }) => {
  await page.goto('/work/')
  await expect(page.locator('.filters')).toHaveCount(0)
  await expect(page.locator('.list:not(.echoes) a:visible')).toHaveCount(projects.length)
  await page.locator('[data-slug=moladin]').click()
  await expect(page.getByRole('dialog')).toContainText('MOFI Finance Dashboard')
  await expect(page.getByRole('dialog')).toContainText('AFA Calculator')
  await page.keyboard.press('Escape')
  await page.locator('[data-slug=lekasehat]').click()
  await expect(page.getByRole('dialog')).toContainText('Lekasehat Dokter')
  await expect(page.getByRole('dialog')).toContainText('Lekasehat Apotek')
})
test('Reduced motion, mobile navigation and return', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('.card.alfagift').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Close project' }).click()
  await page.locator('nav a[href="#about"]').click()
  await page.locator('#experience summary').first().click()
  await expect(page.locator('#experience details[open]')).toHaveCount(1)
  await page.goto('/#credentials')
  await expect(page.locator('#credentials')).toHaveAttribute('open', '')
})
test('Static navigation without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/work/')
  await expect(page.locator('.list a:visible')).toHaveCount(15)
  await page.locator('.list a').first().click()
  await expect(page.locator('article h1')).toContainText('Alfagift')
  await expect(page.getByRole('heading', { name: /sign-in and registration/i })).toBeVisible()
  await page.close()
})

test('Keyboard navigation, copy fallback and an interrupted request', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.locator('nav a[href="#contact"]').click()
  await page.locator('#copy').click()
  await expect(page.locator('#copy')).toHaveText('Email selected')
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe('tiofani03@gmail.com')
  await page.reload()
  await page.locator('nav a[href="#work"]').click()
  await page.route('**/work/alfagift/', async (route) => {
    await new Promise((done) => setTimeout(done, 400))
    await route.continue()
  })
  await page.locator('.card.alfagift').focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(600)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
test('Project details fit phone viewports', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (const slug of ['alfagift', 'livin-merchant', 'moladin', 'lekasehat']) {
    await page.locator('.card.' + slug).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForTimeout(690)
    const panel = page.locator('.dialog-scroll')
    expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await page.screenshot({ path: testInfo.outputPath(slug + '.png') })
    await page.getByRole('button', { name: 'Close project' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('Local mobile performance sample', async ({ browser }) => {
  const samples = []
  for (let run = 0; run < 3; run++) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    await page.addInitScript(() => {
      const vitals = { lcp: 0, cls: 0 }
      Object.assign(window, { vitals })
      new PerformanceObserver((entries) => {
        for (const e of entries.getEntries()) vitals.lcp = Math.round(e.startTime)
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((entries) => {
        for (const e of entries.getEntries() as (PerformanceEntry & {
          hadRecentInput: boolean
          value: number
        })[])
          if (!e.hadRecentInput) vitals.cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto('/')
    await page.waitForTimeout(2300)
    const metrics = await page.evaluate(() => {
      const entries = [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ] as PerformanceResourceTiming[]
      return { ...(window as any).vitals, bytes: entries.reduce((n, e) => n + e.transferSize, 0) }
    })
    samples.push(metrics)
    await page.close()
  }
  console.log('Mobile viewport, local server, unthrottled:', samples)
  expect(samples.map((s) => s.bytes).sort((a, b) => a - b)[1]).toBeLessThan(1500000)
})
