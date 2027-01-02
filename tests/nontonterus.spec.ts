import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 820, 390, 320]) {
  test('NontonTerus reading at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/nontonterus/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const article = page.locator('nonton-story')
    await expect(article.locator('.nt-wall .nt-col-track:first-child .nt-wall-shot')).toHaveCount(9)
    await expect(article.locator('.nt-stack')).toContainText('Jetpack Compose')
    await expect(article.locator('.nt-stack')).toContainText('JUnit, MockK & Turbine')
    for (const el of await article.locator('.nt-row, .nt-band, .nt-stack, .nt-wall').all()) {
      await el.scrollIntoViewIfNeeded()
      expect(await el.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('nonton-story img')]
          .filter((i) => i.offsetWidth > 0)
          .map((i) => i.decode()),
      )
      window.scrollTo(0, 0)
    })
    await page.screenshot({ path: info.outputPath('page.png'), fullPage: true })
    await expect(article.locator('.next')).toHaveAttribute('href', '/work/vainglory-app/')
  })
}

test('NontonTerus opens from gallery', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/work/?view=list')
  const link = '.list [data-slug="nontonterus"]'
  await page.locator(link).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.nt-wall')).toBeVisible()
  await expect(dialog.locator('.nt-progress-icon')).toBeVisible()
  await page.waitForTimeout(800)
  await page.screenshot({ path: info.outputPath('opened.png') })
  await expect
    .poll(() => dialog.locator('.nt-progress-track').evaluate((el) => el.getBoundingClientRect().width))
    .toBeGreaterThan(300)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.locator(link)).toBeFocused()
  expect(errors).toEqual([])
})
