// Each subject and the main study views open with their heading and no console errors.
import { test, expect } from './fixtures.mjs'

const pages = [
  ['/', 'Today', /^Today · Python · Python Desk$/],
  ['/#progress', 'Progress', /^Progress · Python/],
  ['/#roadmap/map', 'Knowledge constellation', /^Knowledge constellation/],
  ['/#learn/expressions@1/expressions-values', 'Expressions & variables', /Python Desk$/],
  ['/cpp', 'Today', /^Today · C\+\+ · Python Desk$/],
  ['/math', 'Today', /^Today · Linear Algebra · Python Desk$/],
  ['/physics', 'Today', /^Today · Physics · Python Desk$/],
  ['/textbook', 'Python book index', /^Python book index/]
]

for (const [route, heading, title] of pages) {
  test(`${route} opens`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(page).toHaveTitle(title)
  })
}

test('the main navigation reaches Progress and back to Today', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Today' })).toBeVisible()
})
