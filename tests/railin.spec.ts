import { test, expect } from '@playwright/test'

for (const width of [390, 1440]) {
  test('Railin journey at ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    const dialog = width === 1440
    await page.goto(dialog ? '/work/' : '/work/railin/')
    if (dialog) await page.locator('.list:not(.echoes) [data-slug=railin]').click()
    const story = page.locator('railin-story')
    await expect(story.locator('.rl-light')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(900)
    await story.locator('.rl-poster').screenshot({ path: info.outputPath('day.png') })
    await story.locator('.rl-light').click()
    await expect(story.locator('.rl-night')).toHaveCSS('opacity', '1')
    await story.locator('.rl-poster').screenshot({ path: info.outputPath('night.png') })
    const time = story.getByRole('slider')
    await expect(story.locator('output')).toHaveText('20:56 WIB')
    await time.press('End')
    await expect(time).toHaveAttribute('aria-valuetext', '03:54 WIB next day')
    await expect(story.locator('.rl-demo b')).toHaveText('100%')
    await time.press('Home')
    await expect(time).toHaveAttribute('aria-valuetext', '19:55 WIB')
    await story.locator('[data-rl-desktop-tab=detail]').click()
    await expect(story.locator('.rl-shot-detail')).toHaveCSS('opacity', '1')
    expect(await story.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    if (dialog) {
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).not.toBeVisible()
    }
  })
}
