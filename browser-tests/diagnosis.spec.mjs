// The diagnosing tutor (diagnosis-ui.mjs): a probe after one tagged answer, the named panel after three,
// its evidence and lesson link, and the "That's not it" dismissal saved in its own append-only key.
import { test, expect } from './fixtures.mjs'

const CHECKPOINTS = 'python-desk.v1.learn.checkpoints'
const FEEDBACK = 'python-desk.v1.learn.diagnosis-feedback'

// Three first answers that each picked the option written for "range includes its stop value",
// on three different items in two lesson blocks.
const rangeHits = [
  { item: 'cp-loop-stop@1', objective: 'loops-range', answer: '12' },
  { item: 'q-loops-interval@1', objective: 'loops-range', answer: '0' },
  { item: 'q-loops-deductions@1', objective: 'loops-total', answer: '1' }
]

async function seed(page, hits) {
  await page.goto('/#today')
  await page.evaluate(([key, hits]) => {
    const start = Date.parse('2026-12-01T10:00:00Z')
    localStorage.setItem(key, JSON.stringify(hits.map((hit, n) => ({
      id: 'seed-' + n, item: hit.item, objective: hit.objective, action: 'response', answer: hit.answer,
      grade: { ok: false }, at: new Date(start + n * 3600000).toISOString()
    }))))
  }, [CHECKPOINTS, hits])
  await page.reload()
}

test('one tagged answer offers an unlabelled probe, and answering it is saved as a checkpoint', async ({ page }) => {
  await seed(page, rangeHits.slice(0, 1))
  const main = page.getByRole('main')
  const panel = main.locator('.diagnosis-panel')
  await expect(panel.getByRole('heading', { name: 'A quick check' })).toBeVisible()
  await expect(panel).not.toContainText('range(start, stop)')
  const probe = panel.getByRole('group', { name: 'One more question on this idea' })
  await expect(probe).toBeVisible()
  await probe.getByLabel('6', { exact: true }).check()
  await panel.getByRole('button', { name: 'Check answer' }).click()
  await expect(main.locator('#diagnosis-feedback')).toContainText('Correct.')
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), CHECKPOINTS)
  expect(saved.filter(event => event.item === 'probe-range-sum@1')).toHaveLength(1)
})

test('three tagged answers name the belief with its evidence, and "That’s not it" hides it', async ({ page }) => {
  await seed(page, rangeHits)
  const main = page.getByRole('main')
  const panel = main.locator('.diagnosis-panel')
  await expect(panel.getByRole('heading', { name: 'A pattern in your answers' })).toBeVisible()
  await expect(panel.locator('.diagnosis-belief')).toContainText('range(start, stop)')
  await panel.getByText('The 3 answers behind this').click()
  await expect(panel.locator('.diagnosis-evidence li')).toHaveCount(3)
  await expect(panel.getByRole('group', { name: 'Predict before you look' })).toBeVisible()
  await expect(panel.getByRole('link', { name: /^Revisit: / })).toHaveAttribute('href', /loops-range/)

  await page.goto('/#progress')
  await expect(main.getByRole('heading', { name: 'A pattern in your answers' })).toBeVisible()
  await page.goto('/#today')

  await panel.getByRole('button', { name: 'That’s not it' }).click()
  await expect(main.locator('.diagnosis-panel')).toHaveCount(0)
  const feedback = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), FEEDBACK)
  expect(feedback).toHaveLength(1)
  expect(feedback[0].misconception).toBe('py.range-includes-stop')
  await page.reload()
  await expect(main.locator('.diagnosis-panel')).toHaveCount(0)
})
