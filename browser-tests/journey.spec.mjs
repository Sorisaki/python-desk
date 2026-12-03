// Journey: the roadmap and progress in one view, and the rail's course switcher.
import { test, expect } from './fixtures.mjs'

// Seeds Learn records the way the app writes them: tries and verified answers in Python's first unit.
async function seed(page) {
  await page.goto('/#today')
  await page.evaluate(async () => {
    const { tracks } = await import('/tracks.mjs')
    const { contentKey } = await import('/course.mjs')
    const course = tracks.python.course
    const [unit] = course.units
    const blocks = unit.members.map(id => course.findChapter(id)).flatMap(chapter => chapter.blocks)
    const at = new Date().toISOString()
    const events = blocks.slice(0, 4).map((block, index) => ({ id: 'seed' + index, item: contentKey(block.checkpoint), action: 'response', grade: { ok: index !== 1 }, at }))
    localStorage.setItem('python-desk.v1.learn.checkpoints', JSON.stringify(events))
  })
  await page.reload()
}

test('Journey shows the course ring, the next step, the route and this week from saved records', async ({ page }) => {
  await seed(page)
  await page.goto('/#roadmap')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1, name: 'Journey' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Journey', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(main.getByRole('img', { name: /^Python: 4 of \d+ checkpoints tried, 3 verified correct$/ })).toBeVisible()
  await expect(main.locator('.journey-week')).toContainText('4 checkpoints tried · 3 verified')
  await expect(main.getByRole('img', { name: /^Studied on 1 day this week/ })).toBeVisible()
  await expect(main.locator('.journey-goal')).toContainText(/checkpoints? to finish this unit/)
  await expect(main.locator('.journey-next').getByRole('link').first()).toHaveAttribute('href', /#(learn|quiz)\//)
  // The route names each unit's progress; the first unit is the next step.
  const route = main.locator('.journey-route-wide')
  await expect(route.locator('a.route-stop')).toHaveCount(8)
  await expect(route.locator('a.route-stop').first()).toHaveAttribute('aria-label', /^Unit 1, .*: 4 of \d+ checkpoints tried, 3 verified, next step$/)
  // The logbook lists the newest wins with links back to the lessons.
  await expect(main.locator('.journey-log li')).toHaveCount(4)
  await expect(main.locator('.journey-tally dd').first()).toHaveText('3')
})

test('a unit address opens that unit under the route, and old Roadmap course links still work', async ({ page }) => {
  await page.goto('/#roadmap/python/python-algorithms-unit')
  await expect(page.locator('#journey-unit-title')).toBeFocused()
  await expect(page.locator('#journey-unit-title')).toContainText('Algorithms and the cost of work')
  await expect(page.locator('.journey-route-wide a[aria-current]')).toHaveAttribute('href', '#roadmap/python/python-algorithms-unit')
  await page.locator('.journey-route-wide a.route-stop').first().click()
  await expect(page).toHaveURL(/#roadmap\/python\/[^/]+$/)
  await expect(page.locator('#journey-unit-title')).toBeFocused()
  await page.goto('/#roadmap/python/unlocks')
  await expect(page.locator('#roadmap-unlocks')).toBeFocused()
  await page.goto('/math#roadmap/calculus')
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Journey' })).toBeVisible()
  await expect(page.locator('.journey-route-wide a.route-stop').first()).toHaveAttribute('href', /^\/math#learn\//)
})

test('the course switcher lists every course with its count, by keyboard, and closes on Escape', async ({ page }) => {
  await seed(page)
  await page.goto('/#today')
  const button = page.locator('#course-button')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#course-count')).toHaveText(/^4 of \d+ tried$/)
  await button.focus()
  await page.keyboard.press('ArrowDown')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  const menu = page.locator('#course-menu')
  await expect(menu.locator('a')).toHaveCount(7)
  await expect(menu.locator('a[aria-current]')).toBeFocused()
  await expect(menu.locator('a[aria-current]')).toHaveAttribute('href', '/#learn')
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('link', { name: /^C\+\+/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(button).toBeFocused()
  await button.click()
  await menu.getByRole('link', { name: /^Linear Algebra/ }).click()
  await expect(page).toHaveURL(/\/math#learn\/math-unit-linear@1$/)
  await expect(page.locator('#course-name')).toHaveText('Linear Algebra')
})

test('the constellation map stays one click away and links back to Journey', async ({ page }) => {
  await page.goto('/#roadmap')
  await page.getByRole('link', { name: 'Open the map', exact: true }).click()
  await expect(page.getByRole('group', { name: 'Interactive curriculum map' })).toBeVisible()
  await page.getByRole('link', { name: '← Journey' }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Journey' })).toBeVisible()
})

test('legacy atlas and results addresses keep their destinations, Escape closes from the button, and the route follows a rotation', async ({ page }) => {
  for (const mode of ['map', 'index', 'system']) {
    await page.goto('/#roadmap/' + mode + '/algorithms')
    await expect(page.locator('.atlas-inspector')).toHaveCount(1)
    await expect(page.locator('#atlas-selected')).toContainText('Algorithms')
  }
  for (const mode of ['map', 'index']) {
    await page.goto('/#roadmap/' + mode + '/unlocks')
    await expect(page.locator('#roadmap-unlocks')).toBeFocused()
  }
  await page.goto('/cpp#progress')
  await expect(page).toHaveTitle(/^Results and evidence · C\+\+/)
  await page.goto('/#today')
  const button = page.locator('#course-button')
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await button.focus()
  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(button).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#roadmap')
  await expect(page.locator('.journey-route-vertical')).toBeVisible()
  await expect(page.locator('.journey-route-wide')).toBeHidden()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.journey-route-wide')).toBeVisible()
  await expect(page.locator('.journey-route-vertical')).toBeHidden()
})

test('a first quiz score in one Maths strand is not counted in another', async ({ page }) => {
  await page.goto('/math#today')
  await page.evaluate(async () => {
    const { tracks } = await import('/tracks.mjs')
    const descriptor = Object.values(tracks).find(track => track.course?.units?.some(unit => unit.id === 'math-unit-linear'))
    const course = descriptor.course
    const unit = course.units.find(unit => unit.id === 'math-unit-linear')
    const quiz = unit.quiz ?? unit.members.map(id => course.findChapter(id)).find(chapter => chapter?.quiz).quiz
    localStorage.setItem('python-desk.math.v1.learn.results', JSON.stringify([{ id: 'r1', quiz: quiz.id, version: quiz.version, kind: 'first', score: 3, total: 4, at: new Date().toISOString() }]))
  })
  await page.goto('/math#roadmap/calculus')
  await page.reload()
  await expect(page.locator('.journey-tally dd').nth(3)).toHaveText('0')
  await page.goto('/math#roadmap/linear')
  await page.reload()
  await expect(page.locator('.journey-tally dd').nth(3)).toHaveText('1')
})
