import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 820, 390, 320]) {
  test('PokeData reading at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/pokedata/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const article = page.locator('poke-story')
    await expect(article.locator('.pk-marquee .pk-track .pk-device')).toHaveCount(5)
    await expect(article.locator('.pk-stack')).toContainText('Jetpack Compose')
    await expect(article.locator('.pk-stack')).toContainText('Voyager Navigation')
    for (const el of await article.locator('.pk-row, .pk-band, .pk-stack, .pk-marquee').all()) {
      await el.scrollIntoViewIfNeeded()
      expect(await el.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('poke-story img')]
          .filter((i) => i.offsetWidth > 0)
          .map((i) => i.decode()),
      )
      window.scrollTo(0, 0)
    })
    await page.screenshot({ path: info.outputPath('page.png'), fullPage: true })
    await expect(article.locator('.next')).toHaveAttribute('href', '/work/alfagift/')
  })
}

test('PokeData opens from gallery', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/work/?view=list')
  const link = '.list [data-slug="pokedata"]'
  await page.locator(link).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.pk-marquee')).toBeVisible()
  await expect(dialog.locator('.pk-progress-ball')).toBeVisible()
  await page.waitForTimeout(800)
  await page.screenshot({ path: info.outputPath('opened.png') })
  await expect
    .poll(() => dialog.locator('.pk-progress-track').evaluate((el) => el.getBoundingClientRect().width))
    .toBeGreaterThan(300)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.locator(link)).toBeFocused()
  expect(errors).toEqual([])
})
