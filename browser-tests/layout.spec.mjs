// Light and dark themes at desktop and phone width: no sideways scroll, and a
// full-page screenshot of each view for review (uploaded as a CI artifact).
import { test, expect, horizontalOverflow, capture } from './fixtures.mjs'

const views = [
  ['today', '/'],
  ['journey', '/#roadmap'],
  ['progress', '/#progress'],
  ['math-journey', '/math#roadmap/calculus'],
  ['map', '/#roadmap/map'],
  ['index', '/#roadmap/index'],
  ['constellation-tree', '/#roadmap/sky/python'],
  ['lesson', '/#learn/expressions@1/expressions-values'],
  ['practice', '/#practice/expressions-tickets@1@original'],
  ['cpp-today', '/cpp'],
  ['math-today', '/math'],
  ['math-lesson', '/math#learn/math-discrete@1/math-combinations'],
  ['physics-today', '/physics'],
  ['textbook', '/textbook']
]
const widths = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } }

for (const theme of ['light', 'dark']) {
  for (const [size, viewport] of Object.entries(widths)) {
    test.describe(`${theme} ${size}`, () => {
      test.use({ viewport, colorScheme: theme, hasTouch: size === 'phone', isMobile: size === 'phone' })
      for (const [name, route] of views) {
        test(name, async ({ page }, testInfo) => {
          await page.goto(route)
          await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
          // The system theme is followed unless the learner picks one: dark text on a light page, or the reverse.
          const text = await page.evaluate(() => getComputedStyle(document.body).color)
          const [r, g, b] = text.match(/\d+/g).map(Number)
          const darkText = (r + g + b) / 3 < 128
          expect(darkText, `body text colour ${text} in the ${theme} theme`).toBe(theme === 'light')
          await page.waitForLoadState('networkidle')
          expect(await horizontalOverflow(page), 'pixels of sideways scroll').toBeLessThanOrEqual(0)
          await capture(page, testInfo, `${name}-${theme}-${size}`)
        })
      }
    })
  }
}

test('the theme menu overrides the system theme and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.locator('#desk-theme').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('#desk-theme')).toHaveValue('dark')
})
