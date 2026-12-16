// Each subject and the main study views open with their heading and no console errors.
import { test, expect } from './fixtures.mjs'

const pages = [
  ['/', 'Dashboard', /^Dashboard · Python · Python Desk$/],
  ['/#roadmap', 'Roadmap', /^Roadmap · Python/],
  ['/#progress', 'Results and evidence', /^Results and evidence · Python/],
  ['/#roadmap/map', 'Knowledge constellation', /^Knowledge constellation/],
  ['/#learn/expressions@1/expressions-values', 'Expressions & variables', /Python Desk$/],
  ['/cpp', 'Dashboard', /^Dashboard · C\+\+ · Python Desk$/],
  ['/math', 'Dashboard', /^Dashboard · Linear Algebra · Python Desk$/],
  ['/physics', 'Dashboard', /^Dashboard · Physics · Python Desk$/],
  ['/textbook', 'Python book index', /^Python book index/]
]

for (const [route, heading, title] of pages) {
  test(`${route} opens`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(page).toHaveTitle(title)
  })
}

test('the main navigation reaches Roadmap and its results, and back to Dashboard', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Roadmap', exact: true }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Roadmap' })).toBeVisible()
  await page.getByRole('link', { name: /View results/ }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Results and evidence' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Roadmap', exact: true })).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await page.goBack()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
})
