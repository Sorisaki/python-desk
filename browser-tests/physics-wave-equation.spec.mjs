import { expect, test } from './fixtures.mjs'

const parts = ['physics-string-equation', 'physics-reflect-transmit', 'physics-string-fourier', 'physics-dispersion']

test('wave equation figures draw traces as unfilled lines and respond to their presets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const part of parts) {
    await page.goto('/physics#learn/physics-wave-equation@1/' + part)
    const figure = page.locator('.study-figure').first()
    await expect(figure).toBeVisible()
    const fills = await figure.locator('polyline').evaluateAll(lines => lines.filter(line => line.points.length > 2).map(line => getComputedStyle(line).fill))
    expect(fills.length).toBeGreaterThan(0)
    expect(fills.every(fill => fill === 'none'), part + ' has a filled trace').toBe(true)
    const readings = new Set()
    for (const preset of await figure.getByRole('button').all()) {
      await preset.click()
      readings.add(await figure.locator('svg').getAttribute('aria-label'))
    }
    expect(readings.size).toBeGreaterThan(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})
