// Mastery and exam mode (exam-ui.mjs): the readiness panel on Progress, starting a paper, the unanswered-item
// confirmation, grading through the normal Practice evidence, the report, and a reload of a finished paper.
import { test, expect } from './fixtures.mjs'

// The accepted answer for each Practice item key, read from the app's own course data.
const acceptedAnswers = page => page.evaluate(async () => {
  const { tracks } = await import('/tracks.mjs')
  return Object.fromEntries(tracks.physics.bank.filter(task => task.accepted)
    .map(task => [[task.id, task.version, task.variant].join('@'), task.solution]))
})

test('Physics: an 8-item exam with two blanks is graded, reported and kept across a reload', async ({ page }) => {
  await page.goto('/physics#progress')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Mastery and readiness' })).toBeVisible()
  await expect(main.locator('.mastery-table')).toBeHidden()
  await main.getByText('Skill breakdown and requirements', { exact: true }).click()
  await expect(main.getByRole('table')).toContainText('Not started')
  await main.getByRole('link', { name: 'Mastery and exams', exact: true }).click()
  await expect(main.getByRole('heading', { name: 'Mastery and exams', level: 1 })).toBeVisible()
  await main.getByLabel('Items').selectOption('8')
  await main.getByRole('button', { name: 'Start exam' }).click()
  await expect(main.getByRole('heading', { name: 'Exam in progress' })).toBeVisible()
  const items = main.locator('.exam-item')
  await expect(items).toHaveCount(8)

  const answers = await acceptedAnswers(page)
  for (let index = 0; index < 6; index++) {
    const key = await items.nth(index).getAttribute('data-key')
    await items.nth(index).getByLabel('Your answer').fill(answers[key])
  }
  await main.getByRole('button', { name: 'Submit paper' }).click()
  await expect(main.getByRole('status')).toContainText('2 items are unanswered')
  await main.getByRole('button', { name: 'Submit anyway' }).click()
  await expect(main.getByRole('heading', { name: 'Exam report' })).toBeVisible()
  await expect(main.getByRole('heading', { name: '6 of 8 · 75%' })).toBeVisible()
  await expect(main).toContainText('Below the 80% pass mark')
  await expect(main.getByRole('heading', { name: 'Missed items' })).toBeVisible()

  await page.reload()
  await expect(main.getByRole('heading', { name: '6 of 8 · 75%' })).toBeVisible()
  await main.getByRole('link', { name: 'Back to mastery and exams' }).click()
  await expect(main.getByRole('heading', { name: 'Past exams' })).toBeVisible()
  await expect(main.locator('.exam-start')).toContainText('new')
  await main.getByText('Skill breakdown and requirements', { exact: true }).click()
  await expect(main.getByRole('table')).not.toContainText(/^Not started$/)
  const events = await page.evaluate(() => JSON.parse(localStorage.getItem('python-desk.physics.v1.events')))
  expect(events.filter(event => event.type === 'grade' && event.session?.startsWith('exam:'))).toHaveLength(8)
  expect(events.every(event => event.evidence === 'independent')).toBe(true)
})

test('Python: an exam answer is run in the browser runner and recorded as an exam grade', async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/#exam')
  const main = page.getByRole('main')
  await main.getByLabel('Items').selectOption('8')
  await main.getByRole('button', { name: 'Start exam' }).click()
  const code = main.locator('.exam-item').first().locator('textarea')
  await code.fill('def broken(:\n    pass\n')
  await main.getByRole('button', { name: 'Submit paper' }).click()
  await main.getByRole('button', { name: 'Submit anyway' }).click()
  await expect(main.getByRole('heading', { name: 'Exam report' })).toBeVisible({ timeout: 150_000 })
  await expect(main.getByRole('heading', { name: '0 of 8 · 0%' })).toBeVisible()
})
