import { test, expect } from '@playwright/test'
import projects from '../src/data/projects.json' with { type: 'json' }

const projectCount = projects.length
for (const width of [1440, 390, 768, 320]) {
  test('Gallery width ' + width, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    await page.goto('/work/')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(450)
    const tools = page.locator('.gallery-tools')
    const tiles = page.locator('.viewport > .list:not(.echoes) a')
    const projects = page.locator('.list:not(.echoes) a')
    await page.screenshot({ path: info.outputPath('gallery.png') })
    await expect(page.locator('.is-gallery')).toHaveCount(1)
    await expect(projects).toHaveCount(projectCount)
    await expect(page.locator('.gallery-title sup')).toHaveText(String(projectCount))
    await expect(tiles).toHaveCount(projectCount)
    const destinations = await tiles.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href')),
    )
    expect(new Set(destinations).size).toBe(projectCount)
    expect(await tools.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await expect(tools.getByRole('button', { name: 'Gallery', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await page.getByRole('button', { name: 'Fit all projects' }).click()
    await page.waitForTimeout(400)
    await page.screenshot({ path: info.outputPath('fit.png') })
    for (const link of await tiles.all()) await expect(link).toBeInViewport({ ratio: 0.98 })
    const rects = await tiles.evaluateAll((nodes) =>
      nodes.map((n) => n.getBoundingClientRect().toJSON()),
    )
    const bounds = {
      width: Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left)),
      height: Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.top)),
    }
    const area = rects.reduce((sum, r) => sum + r.width * r.height, 0)
    expect(area / (bounds.width * bounds.height)).toBeGreaterThan(0.52)
    if (width < 500) expect(bounds.height).toBeGreaterThan(bounds.width)
    const title = await page
      .locator('.gallery-title')
      .evaluate((n) => n.getBoundingClientRect().toJSON())
    for (const [i, r] of rects.entries()) {
      for (const other of [...rects.slice(i + 1), title]) {
        expect(
          Math.max(
            r.left - other.right,
            other.left - r.right,
            r.top - other.bottom,
            other.top - r.bottom,
          ),
        ).toBeGreaterThan(0)
      }
    }
    await page.getByRole('button', { name: 'Reset gallery' }).click()
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: 'List', exact: true }).click()
    await expect(page.locator('.is-gallery')).toHaveCount(0)
    await page.waitForTimeout(300)
    await page.screenshot({ path: info.outputPath('list.png') })
    await expect(projects.first()).toBeInViewport()
    await expect(tools.locator('.filters')).toHaveCount(0)
    await expect(page.locator('.list a:visible')).toHaveCount(projectCount)
    await page.getByRole('button', { name: 'Gallery', exact: true }).click()
    await page.waitForTimeout(350)
    expect(errors).toEqual([])
  })
}
test('Canvas gestures and project history', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/work/')
  const tile = page.locator('.list:not(.echoes) [data-slug=alfagift]')
  await tile.hover()
  await page.waitForTimeout(370)
  await page.screenshot({ path: info.outputPath('hover.png') })
  const before = (await tile.boundingBox())!
  const origin = { x: before.x + before.width / 2, y: before.y + before.height / 2 }
  await page.mouse.move(origin.x, origin.y)
  await page.mouse.down()
  await page.mouse.move(origin.x + 150, origin.y + 30, { steps: 12 })
  await page.mouse.up()
  await page.waitForTimeout(420)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect((await tile.boundingBox())!.x).toBeGreaterThan(before.x + 100)
  await page.mouse.wheel(0, -160)
  await page.waitForTimeout(250)
  const zoomed = (await tile.boundingBox())!
  expect(zoomed.width).toBeGreaterThan(before.width)
  await tile.click()
  await expect(page.getByRole('dialog')).toContainText('Alfagift')
  await page.goBack()
  await expect(tile).toBeFocused()
  expect((await tile.boundingBox())!.x).toBeCloseTo(zoomed.x, 0)
  await page.getByRole('button', { name: 'Reset gallery' }).click()
  await page.waitForTimeout(350)
  expect((await tile.boundingBox())!.x).toBeCloseTo(before.x, 0)
})

test('List view preserves archive state', async ({ page }) => {
  await page.goto('/work/')
  await page.locator('[data-mode=list]').click()
  await expect(page).toHaveURL(/view=list/)
  const row = page.locator('.list a').first()
  expect((await row.boundingBox())!.width).toBeGreaterThan(900)
  await page.reload()
  await expect(page.locator('[data-mode=list]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.list a:visible').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.list a:visible').first()).toBeFocused()
})
test('Touch gallery and tap to open', async ({ browser }, info) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await page.goto('/work/')
  await page.waitForTimeout(500)
  await page.screenshot({ path: info.outputPath('touch.png') })
  const tile = page.locator('.list:not(.echoes) [data-slug=alfagift]')
  await tile.tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.locator('button.close').tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.locator('button[data-zoom=in]').tap()
  await expect(page.locator('button[data-zoom=reset]')).toHaveText('122%')
  await page.close()
})
