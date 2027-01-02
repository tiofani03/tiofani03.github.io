import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 820, 390, 320]) {
  test('Lekasehat reading at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/lekasehat/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const article = page.locator('leka-story')
    await expect(article.locator('.lk-consult')).toHaveCount(0)
    await expect(article).not.toContainText('Twilio')
    const detail = page.getByRole('tabpanel').locator('img')
    await expect(detail.last()).toHaveAttribute('src', /detail_dokter.webp/)
    await expect(article.locator('.screen-switcher')).toBeVisible()
    for (const el of await article.locator('.lk-row, .lk-band, .lk-pair:visible, .lk-explorer').all()) {
      await el.scrollIntoViewIfNeeded()
      expect(await el.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('leka-story img')]
          .filter((i) => i.offsetWidth > 0)
          .map((i) => i.decode()),
      )
      window.scrollTo(0, 0)
    })
    await page.screenshot({ path: info.outputPath('page.png'), fullPage: true })
    await page.getByRole('tab', { name: 'User' }).press('ArrowRight')
    await expect(page.getByRole('tabpanel')).toContainText('Consultations')
    await expect(detail.last()).toHaveAttribute('src', /dokter_detail_transaksi.webp/)
    await page.getByRole('tab', { name: 'Pharmacy' }).click()
    await expect(detail.first()).toHaveAttribute('src', /dan_apotek_resep.webp/)
    await expect(page.getByRole('tabpanel')).toContainText('Pharmacy bids')
    await expect(article.locator('a[href*="play.google.com"]')).toHaveCount(0)
    await expect(article.locator('.next')).toHaveAttribute('href', '/work/inovasi-desa/')
  })
}

test('Lekasehat opens from home and gallery', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [url, link] of [
    ['/', '.card.lekasehat'],
    ['/work/?view=list', '.list [data-slug="lekasehat"]'],
  ]) {
    await page.goto(url)
    await page.locator(link).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('tab', { name: 'Doctor' })).toBeVisible()
    if (url === '/') {
      await page.waitForTimeout(1350)
      await page.screenshot({ path: info.outputPath('opened.png') })
    }
    await dialog.getByRole('tab', { name: 'Doctor' }).click()
    await expect(dialog.getByRole('tabpanel')).toContainText('Consultations')
    await expect
      .poll(() => dialog.locator('.lk-progress').evaluate((el) => el.getBoundingClientRect().width))
      .toBeGreaterThan(300)
    await expect
      .poll(() => dialog.locator('.lk-progress').evaluate((el) => el.getBoundingClientRect().top))
      .toBeCloseTo(27, 0)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(page.locator(link)).toBeFocused()
  }
  expect(errors).toEqual([])
})
