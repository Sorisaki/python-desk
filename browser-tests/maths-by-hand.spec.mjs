import { test, expect } from './fixtures.mjs'

const lesson = '/math#learn/math-physics@1/mp-lin-dot-cross'

test('a lesson problem worked by hand answers slips, keeps its place and gives new numbers', async ({ page }) => {
  await page.goto(lesson)
  const hand = page.locator('.hand-practice')
  const answer = hand.getByRole('spinbutton')
  await expect(hand).toContainText('A force (0,4,0) N')
  await expect(answer).not.toBeFocused()
  await answer.fill('8')
  await hand.getByRole('button', { name: 'Check number' }).click()
  await expect(hand.getByRole('status')).toContainText('Check the order of the cross product')

  // The lesson page is rebuilt by its own checkpoint. The problem keeps its answer and feedback.
  await page.locator('.answer-sheet .learn-options input').first().check()
  await page.locator('.answer-sheet').getByRole('button', { name: 'Check answer' }).click()
  await expect(page.locator('#checkpoint-feedback')).toBeVisible()
  await expect(answer).toHaveValue('8')
  await expect(hand.getByRole('status')).toContainText('Check the order of the cross product')

  await answer.fill('-8')
  await answer.press('Enter')
  await expect(hand.getByRole('status')).toContainText('Correct. The z component')
  await hand.getByRole('button', { name: 'Another with new numbers' }).click()
  await expect(hand).toContainText('A force (0,5,0) N')
  await expect(answer).toBeFocused()
  await hand.getByRole('button', { name: 'Show solution' }).click()
  await expect(hand.getByRole('status')).toContainText('Worked solution.')
})

test('Review asks a Maths lesson with new numbers and explains the slip', async ({ page }) => {
  await page.goto('/math')
  await page.evaluate(() => {
    const at = new Date(Date.now() - 30 * 864e5).toISOString()
    localStorage.setItem('python-desk.math.v1.learn.checkpoints', JSON.stringify([{
      id: 'seed', item: 'mp-lin-dot-cross-checkpoint@1', objective: 'mp-lin-dot-cross', action: 'response', answer: '0', at, grade: { ok: true }
    }]))
  })
  await page.goto('/math#review')
  await page.reload()
  await expect(page.locator('#review-question')).toContainText('A force (0,3,0) N')
  const answer = page.getByLabel('Your answer, as a number without units')
  await answer.fill('-6 N m')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(page.locator('#review-message')).toHaveText('Enter one number, without units or working.')
  await answer.fill('6')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(page.locator('#review-result')).toHaveText('Not this time')
  await expect(page.locator('.review-sheet')).toContainText('Check the order of the cross product')
  await expect(page.locator('.review-sheet')).toContainText(/Answer · [−-]6/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('python-desk.math.v1.learn.reviews')))
  expect(saved).toHaveLength(1)
  expect(saved[0]).toMatchObject({ item: 'mp-lin-dot-cross-hand-3@1', objective: 'mp-lin-dot-cross', kind: 'short', answer: '6', ok: false })
})
