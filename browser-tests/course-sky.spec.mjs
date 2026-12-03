// The constellation tree (#roadmap/sky/<course>): every lesson is a star link, the list carries the same
// stars and states, selecting a star changes the panel, and the course switcher and Whole sky link work.
import { test, expect } from './fixtures.mjs'

test('stars, the list and the panel agree, and the switcher moves between courses', async ({ page }) => {
  await page.goto('/#roadmap/sky/python')
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge constellation' })).toBeVisible()
  const stars = page.locator('a.csky-star')
  const total = await stars.count()
  expect(total).toBeGreaterThan(40)
  await expect(page.locator('.csky-count')).toContainText('0 of ' + total + ' stars lit')
  await page.getByText('All ' + total + ' stars as a list').click()
  await expect(page.locator('.csky-list li a')).toHaveCount(total)
  const pictureHrefs = await stars.evaluateAll(links => links.map(link => link.getAttribute('href')).sort())
  const listHrefs = await page.locator('.csky-list li a').evaluateAll(links => links.map(link => link.getAttribute('href')).sort())
  expect(listHrefs).toEqual(pictureHrefs)

  // Selecting a star by keyboard shows it in the panel and marks it as the current location.
  const third = stars.nth(2)
  const title = (await third.getAttribute('aria-label')).split(' · ')[0]
  await third.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#csky-selected')).toHaveText(title)
  // Focus moves to the chosen lesson's panel, so its actions are the next Tab stop.
  await expect(page.locator('#csky-selected')).toBeFocused()
  await expect(page.locator('a.csky-star[aria-current="location"]')).toHaveCount(1)
  await expect(page.locator('.csky-inspector .atlas-status')).toContainText('Not started')

  await page.getByRole('navigation', { name: 'Course constellations' }).getByRole('link', { name: 'Physics' }).click()
  await expect(page).toHaveURL(/#roadmap\/sky\/physics$/)
  await expect(page.locator('.csky-heading .atlas-kicker')).toContainText('Physics')
  await page.getByRole('link', { name: 'Whole sky' }).click()
  await expect(page).toHaveURL(/#roadmap\/map\/physics$/)
  await expect(page.locator('.atlas-svg')).toBeVisible()
})

test('reading the tree writes nothing to saved progress', async ({ page }) => {
  await page.goto('/')
  const before = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))
  for (const course of ['python', 'cpp', 'c', 'linear', 'calculus', 'discrete', 'physics']) {
    await page.goto('/#roadmap/sky/' + course)
    await expect(page.locator('a.csky-star').first()).toBeVisible()
  }
  const after = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))
  expect(after).toBe(before)
})
