import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 820, 390, 320]) {
  test('Livin Merchant reading at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/livin-merchant/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const article = page.locator('livin-story')
    await expect(article).not.toContainText('RENALDY')
    await expect(article).not.toContainText('Merchant Renal')
    await expect(article).not.toContainText('Bangka')
    await expect(article.locator('.screen-switcher')).toHaveCount(0)
    await expect(article.locator('.lm-marquee figcaption')).toHaveCount(0)
    await expect(article.locator('.lm-marquee .lm-track').first().locator('.lm-device')).toHaveCount(9)
    // Reduced motion makes the nine-screen strip manually scrollable inside the page.
    const strip = article.locator('.lm-marquee')
    await strip.scrollIntoViewIfNeeded()
    await expect(strip).toHaveCSS('overflow-x', 'auto')
    await strip.evaluate((el) => (el.scrollLeft = el.scrollWidth))
    await expect(strip.locator('.lm-device').last()).toBeInViewport()
    await strip.evaluate((el) => (el.scrollLeft = 0))
    expect(await article.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    for (const el of await article.locator('.lm-row, .lm-band').all()) {
      await el.scrollIntoViewIfNeeded()
      expect(await el.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('livin-story img')]
          .filter((i) => i.offsetWidth > 0)
          .map((i) => {
            // The full-page screenshot also needs images outside the scrollable strip's viewport.
            i.loading = 'eager'
            return i.decode()
          }),
      )
      window.scrollTo(0, 0)
    })
    await page.screenshot({ path: info.outputPath('page.png'), fullPage: true })
    await expect(article.locator('.next')).toHaveAttribute('href', '/work/moladin/')
  })
}

test('Livin Merchant opens from home and gallery', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [url, link] of [
    ['/', '.card.livin-merchant'],
    ['/work/?view=list', '.list [data-slug="livin-merchant"]'],
  ]) {
    await page.goto(url)
    await page.locator(link).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('.lm-marquee')).toBeVisible()
    if (url === '/') {
      await page.waitForTimeout(1350)
      await page.screenshot({ path: info.outputPath('opened.png') })
    }
    const progress = dialog.locator('.lm-progress')
    const fraction = () => progress.evaluate((el) => el.getBoundingClientRect().width / el.clientWidth)
    await expect.poll(fraction).toBeCloseTo(0, 2)
    await dialog.locator('.dialog-scroll').evaluate((el) => {
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    })
    await expect.poll(fraction).toBeCloseTo(0.5, 2)
    await expect
      .poll(() => dialog.locator('.lm-progress').evaluate((el) => el.getBoundingClientRect().top))
      .toBeCloseTo(27, 0)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(page.locator(link)).toBeFocused()
  }
  expect(errors).toEqual([])
})
