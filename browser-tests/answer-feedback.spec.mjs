import { test, expect } from './fixtures.mjs'

test('a missed checkpoint gives a hint for that answer, then a retry, before the explanation', async ({ page }) => {
  await page.goto('/#learn/lists@1/lists-index')
  const feedback = page.locator('#checkpoint-feedback')
  await page.locator('#learn-answer').fill('13')
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(feedback).toContainText('Try again')
  await expect(feedback).toContainText('The last item is no longer 9')
  await expect(feedback.getByText('Position 1 still holds 4.')).toBeHidden()
  await feedback.getByText('Show the explanation').click()
  await expect(feedback.getByText('Position 1 still holds 4.')).toBeVisible()

  await page.locator('#learn-answer').fill('10')
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(feedback).toContainText('Correct')
  await expect(feedback.getByText('Position 1 still holds 4.')).toBeVisible()
})

test('an unfinished placeholder in Practice is named', async ({ page }) => {
  await page.goto('/#practice/expressions-notebooks@1@original')
  await page.getByRole('button', { name: 'Submit check' }).click()
  await expect(page.locator('#grade')).toContainText('still has the ... placeholder', { timeout: 40_000 })
})
