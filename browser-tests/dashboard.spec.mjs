import { test, expect, horizontalOverflow } from './fixtures.mjs'

test('the dashboard opens each study area and returns to the saved lesson', async ({ page }) => {
  await page.goto('/')
  const shortcuts = page.locator('.shortcuts a')
  await expect(shortcuts).toHaveCount(4)
  await expect(shortcuts.nth(2)).toContainText('No lessons due')
  await expect(shortcuts.last()).toContainText('0/51 checkpoints tried')
  const start = page.locator('.next-activity a')
  await expect(start).toHaveText('Start lesson')
  await start.click()
  await expect(page).toHaveURL(/#learn\/expressions@1/)
  await page.locator('[data-nav="today"]').click()
  await expect(start).toHaveText('Resume lesson')
  await expect(start).toHaveAttribute('href', /#learn\/expressions@1\/expressions-values/)
  // Opening the worked example in Practice advances the recommendation. The lesson must remain accessible.
  for (const [index, section] of ['learn', 'practice', 'review', 'progress'].entries()) {
    await shortcuts.nth(index).click()
    await expect(page.locator('main')).toHaveAttribute('data-view', section)
    await expect(page.locator('main h1')).toBeFocused()
    await page.goBack()
    await expect(page.locator('main')).toHaveAttribute('data-view', 'today')
  }
  await expect(start).toHaveText('Start activity')
  await expect(page.getByRole('link', { name: /^Resume lesson/ })).toHaveAttribute('href', /#learn\/expressions@1\/expressions-values/)
})

test('dashboard restores an edited project on a phone without creating a grade', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#project/fundamentals')
  const note = 'Try a second leg with a cost of zero.'
  await page.locator('#project-notes').fill(note)
  await page.locator('a.brand').click()
  await page.reload()
  await page.getByRole('link', { name: /^Resume project/ }).click()
  await expect(page).toHaveURL(/#project\/fundamentals$/)
  await expect(page.locator('#project-notes')).toHaveValue(note)
  expect(await page.evaluate(() => localStorage.getItem('python-desk.v1.events'))).toBeNull()
})

test('compact study and course menus work by keyboard and do not cover each other', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Study menu' })
  const nav = page.locator('#study-menu')
  await expect(nav).toBeHidden()
  await page.locator('.brand').focus()
  for (const control of [page.locator('#course-button'), page.locator('#desk-theme'), toggle]) {
    await page.keyboard.press('Tab')
    await expect(control).toBeFocused()
  }
  await toggle.press('Enter')
  await page.keyboard.press('Tab')
  await expect(nav.locator('[data-nav=today]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
  await expect(toggle).toBeFocused()
  await toggle.click()
  await page.locator('#course-button').click()
  await expect(nav).toBeHidden()
  await expect(page.locator('#course-menu')).toBeVisible()
  expect(await horizontalOverflow(page)).toBe(0)
  await page.locator('#course-menu').getByRole('link', { name: /^Number Theory/ }).click()
  await expect(page.locator('#course-button')).toHaveAccessibleName(/Maths, Number Theory/)
  await toggle.click()
  await nav.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.locator('.activity-meta')).toContainText('Number Theory and Cryptography')
  await expect(nav).toBeHidden()
  for (const width of [320, 390, 576, 640, 768, 1024, 1025, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator('.next-activity a')).toBeVisible()
    expect(await horizontalOverflow(page), 'at width ' + width).toBe(0)
  }
})

test('the optional starting check is dismissible and the extra tools have direct links', async ({ page }) => {
  await page.goto('/')
  const tools = page.locator('.desk-tools')
  await expect(tools.getByRole('link', { name: 'Math applications' })).toHaveAttribute('href', '#applications')
  await expect(tools.getByRole('link', { name: 'Exam mode' })).toHaveAttribute('href', '#exam')
  await expect(tools.getByRole('link', { name: 'Search the book' })).toHaveAttribute('href', '#textbook')
  await tools.locator('summary').click()
  await tools.getByRole('button', { name: 'Try starting check' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await tools.getByRole('button', { name: 'Skip' }).click()
  await page.reload()
  await expect(tools.locator('summary')).toHaveCount(0)
})
