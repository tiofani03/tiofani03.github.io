import { test, expect } from '@playwright/test'

test.skip(!process.env.RECORD_DEMO, 'Optional portfolio walkthrough')
test.use({
  viewport: { width: 1440, height: 900 },
  video: { mode: 'on', size: { width: 1440, height: 900 } },
})
test('Gallery walkthrough', async ({ page }) => {
  test.setTimeout(45000)
  const project = (slug: string) => page.locator('.list:not(.echoes) [data-slug="' + slug + '"]')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('/work/')
  await page.waitForTimeout(900)
  await project('safekamu').hover()
  await page.waitForTimeout(770)
  await page.mouse.move(720, 450)
  await page.mouse.down()
  await page.mouse.move(900, 535, { steps: 24 })
  await page.mouse.up()
  await page.waitForTimeout(620)
  await page.mouse.wheel(0, -130)
  await page.waitForTimeout(680)
  await button('Reset gallery').click()
  await page.waitForTimeout(480)
  await project('alfagift').hover()
  await page.waitForTimeout(710)
  await project('alfagift').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.waitForTimeout(1460)
  await page.locator('button.close').click()
  await page.waitForTimeout(720)
  await button('Fit all projects').click()
  await page.waitForTimeout(1250)
  await project('lekasehat').hover()
  await page.waitForTimeout(690)
  await project('lekasehat').click()
  await expect(page.getByRole('dialog').locator('leka-story')).toBeVisible()
  await page.waitForTimeout(1550)
  await page.locator('button.close').click()
  await page.waitForTimeout(700)
  await button('List').click()
  await page.waitForTimeout(750)
  await button('Gallery').click()
  await page.waitForTimeout(800)
})

test('Portfolio walkthrough', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(3600)
  await page.locator('nav a[href="#work"]').click()
  await page.waitForTimeout(2100)
  await page.locator('.card.alfagift').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.waitForTimeout(1100)
  await page
    .locator('.dialog-scroll')
    .evaluate((el) => el.scrollTo({ top: el.clientHeight * 0.68, behavior: 'smooth' }))
  await page.waitForTimeout(1450)
  await page.locator('button.close').click()
  await page.waitForTimeout(850)
  await page.locator('.card.livin-merchant').evaluate((el) => el.scrollIntoView({ behavior: 'smooth' }))
  await page.waitForTimeout(1550)
  await page.locator('nav a[href="#about"]').click()
  await page.waitForTimeout(1800)
  await page.locator('nav a[href="#contact"]').click()
  await page.waitForTimeout(1850)
  await expect(page.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  )
})

test('Lekasehat walkthrough', async ({ page }, info) => {
  test.setTimeout(45000)
  await page.goto('/')
  const card = page.locator('.card.lekasehat')
  await card.scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await card.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.waitForTimeout(1500)
  const sections = [
    '.lk-intro',
    '.lk-band',
    '.lk-row',
    '.lk-doctor',
    '.lk-row:has(.lk-offers)',
    '.lk-explorer',
  ]
  for (const selector of sections) {
    await dialog
      .locator(selector)
      .first()
      .evaluate((section) => section.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    await page.waitForTimeout(selector === '.lk-doctor' ? 2600 : 2100)
    if (['.lk-doctor', '.lk-explorer'].includes(selector))
      await page.screenshot({ path: info.outputPath(selector.slice(4) + '.png') })
  }
  for (const name of ['Doctor', 'Pharmacy']) {
    await dialog.getByRole('tab', { name }).click()
    await page.waitForTimeout(1360)
    await page.screenshot({ path: info.outputPath('tab-' + name.toLowerCase() + '.png') })
  }
  await dialog.locator('.next').evaluate((link) => link.scrollIntoView({ behavior: 'smooth' }))
  await page.waitForTimeout(1700)
  await dialog.getByRole('button', { name: 'Close project' }).click()
  await expect(dialog).not.toBeVisible()
  await page.waitForTimeout(350)
})
