import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 820, 390, 320]) {
  test('Moladin reading at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/moladin/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const article = page.locator('moladin-story')
    await expect(article).not.toContainText('Saputradewa')
    await expect(article.locator('.ml-marquee .ml-track .ml-device')).toHaveCount(9)
    await expect(article.locator('.ml-related')).toContainText('MOFI Finance Dashboard')
    await expect(article.locator('.ml-related')).toContainText('AFA Calculator')
    for (const el of await article.locator('.ml-row, .ml-band, .ml-marquee, .ml-related').all()) {
      await el.scrollIntoViewIfNeeded()
      expect(await el.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('moladin-story img')]
          .filter((i) => i.offsetWidth > 0)
          .map((i) => {
            // The full-page screenshot includes lazy images outside the viewport.
            i.loading = 'eager'
            return i.decode()
          }),
      )
      window.scrollTo(0, 0)
    })
    await page.screenshot({ path: info.outputPath('page.png'), fullPage: true })
    await expect(article.locator('.next')).toHaveAttribute('href', '/work/lekasehat/')
  })
}

test('Moladin opens from home and gallery', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [url, link] of [
    ['/', '.card.moladin'],
    ['/work/?view=list', '.list [data-slug="moladin"]'],
  ]) {
    await page.goto(url)
    await page.locator(link).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('.ml-marquee')).toBeVisible()
    if (url === '/') {
      await page.waitForTimeout(1350)
      await page.screenshot({ path: info.outputPath('opened.png') })
    }
    await expect(dialog.locator('.ml-progress-car')).toBeVisible()
    await expect
      .poll(() => dialog.locator('.ml-progress-track').evaluate((el) => el.getBoundingClientRect().width))
      .toBeGreaterThan(300)
    await expect
      .poll(() => dialog.locator('.ml-progress-track').evaluate((el) => el.getBoundingClientRect().top))
      .toBeCloseTo(27, 0)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(page.locator(link)).toBeFocused()
  }
  expect(errors).toEqual([])
})
