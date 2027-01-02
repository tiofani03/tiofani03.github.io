import { test, expect } from '@playwright/test'

// Keep frame timing diagnostic. CI load varies, so only enforce deterministic budgets.
test.skip(!process.env.MEASURE_LEKASEHAT, 'Optional scroll and open performance sample')
for (const route of ['standalone', 'dialog']) {
  test('Lekasehat performance ' + route, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(route === 'dialog' ? '/' : '/work/lekasehat/')
    if (route === 'dialog') {
      const link = page.locator('.card.lekasehat')
      await link.scrollIntoViewIfNeeded()
      await page.evaluate(() => {
        const observer = new ResizeObserver(
          () => (document.body.dataset.resizes = String(Number(document.body.dataset.resizes ?? 0) + 1)),
        )
        observer.observe(document.querySelector('dialog')!)
      })
      await link.click()
    }
    await expect(page.locator('leka-story')).toBeVisible()
    await page.waitForTimeout(1200)
    const stats = await page.evaluate(async () => {
      const scroller =
        document.querySelector('dialog[open] .dialog-scroll') ?? document.scrollingElement!
      const bytes = () =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.name.includes('/gallery/lekasehat/'))
          .reduce((s, r) => s + (r as PerformanceResourceTiming).encodedBodySize, 0)
      const initial = bytes()
      const distances = scroller.scrollHeight - scroller.clientHeight
      const frames: number[] = []
      let last = 0
      for (let i = 0; i <= 160; i++) {
        const now = await new Promise<number>((resolve) => requestAnimationFrame(resolve))
        if (last) frames.push(now - last)
        last = now
        scroller.scrollTop = (distances * i) / 160
      }
      await new Promise((r) => setTimeout(r, 350))
      return {
        initial,
        scrolled: bytes(),
        resizes: Number(document.body.dataset.resizes ?? 0),
        over50ms: frames.filter((t) => t > 50).length,
        p95: Math.round(frames.sort((a, b) => a - b)[151]),
      }
    })
    console.log(route, stats)
    expect(stats.initial).toBeGreaterThan(0)
    expect(stats.initial).toBeLessThan(510000)
    expect(stats.scrolled).toBeLessThan(650000)
    expect(stats.resizes).toBeLessThanOrEqual(4)
  })
}
