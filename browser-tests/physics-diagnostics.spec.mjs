// Physics chapter diagnostics (rework batch 1): the opening check, its feedback, persistence across a
// reload, and the recheck at the end of the chapter that compares with the first answers.
import { test, expect, horizontalOverflow } from './fixtures.mjs'

const first = '/physics#learn/physics-forces@1/physics-system'
const last = '/physics#learn/physics-forces@1/physics-circular'

async function answer(section, picks) {
  const items = section.locator('fieldset.diagnostic-item')
  await expect(items).toHaveCount(3)
  for (const [n, [choice, sure]] of picks.entries()) {
    await items.nth(n).getByRole('radio').nth(choice).check()
    await items.nth(n).getByRole('combobox', { name: 'How sure are you?' }).selectOption(sure)
  }
  await section.getByRole('button', { name: 'Check my answers' }).click()
}

test('the opening diagnostic explains a confident misconception and the recheck compares', async ({ page }) => {
  await page.goto(first)
  const pre = page.locator('section.physics-diagnostic[data-stage="pre"]')
  await expect(pre.getByRole('heading', { name: 'Before you start' })).toBeVisible()
  await answer(pre, [[0, 'certain'], [1, 'fairly'], [1, 'guess']])
  const pre2 = page.locator('section.physics-diagnostic[data-stage="pre"]')
  await expect(pre2.getByText('2 of 3 matched the expert view.')).toBeVisible()
  await expect(pre2.getByText(/you were certain/)).toBeVisible()
  await expect(pre2.getByText('A thrown or struck object carries a stored force from the throw, which gradually runs out.')).toBeVisible()
  await expect(pre2.getByRole('link', { name: 'Draw only forces on the chosen system' })).toBeVisible()
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)

  await page.reload()
  await expect(page.locator('section.physics-diagnostic[data-stage="pre"]').getByText('2 of 3 matched the expert view.')).toBeVisible()

  await page.goto(last)
  const post = page.locator('section.physics-diagnostic[data-stage="post"]')
  await expect(post.getByRole('heading', { name: 'Recheck the same ideas in new situations' })).toBeVisible()
  await answer(post, [[1, 'fairly'], [1, 'certain'], [0, 'certain']])
  const post2 = page.locator('section.physics-diagnostic[data-stage="post"]')
  await expect(post2.getByText('3 of 3 matched the expert view.')).toBeVisible()
  await expect(post2.getByText(/got it now, in a new situation/)).toBeVisible()
  await post2.getByRole('button', { name: 'Answer again' }).click()
  await expect(page.locator('section.physics-diagnostic[data-stage="post"]').getByRole('button', { name: 'Check my answers' })).toBeVisible()
})

test('a middle block has no diagnostic and the phone layout does not overflow', async ({ page }) => {
  await page.goto('/physics#learn/physics-forces@1/physics-contact')
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('section.physics-diagnostic')).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(first)
  await expect(page.locator('section.physics-diagnostic')).toHaveCount(1)
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})
