// The two Practice flows from AGENT-BROWSER-SMOKE.md, automated. Python runs in the
// browser through the bundled runner, so these also prove the runner starts and grades.
import { test, expect } from './fixtures.mjs'

test.describe.configure({ timeout: 120_000 })

function helpers(page) {
  const main = page.getByRole('main')
  return {
    main,
    button: name => main.getByRole('button', { name, exact: true }),
    heading: name => main.getByRole('heading', { name, exact: true }),
    editor: main.getByLabel('Python editor', { exact: true }),
    grade: main.locator('#grade')
  }
}

test('feedback case: sample runs unscored, repair passes, draft survives reload, one guided miss', async ({ page }) => {
  const { main, button, heading, editor, grade } = helpers(page)
  const title = 'Keep a valid zero measurement'
  const repaired = 'def choose_force(primary, backup):\n    return backup if primary is None else primary'

  await page.goto('/#practice/py-extra-choose-force@1@original')
  await expect(heading(title)).toBeVisible()
  await expect(grade).toHaveCount(0)

  await button('Run sample').click()
  await expect(main.locator('#output')).toHaveText(/^\s*12\s*$/, { timeout: 60_000 })
  await expect(grade).toHaveCount(0)

  await button('Submit check').click()
  await expect(grade.getByText('3 of 4 checks passed.', { exact: true })).toBeVisible({ timeout: 30_000 })
  await expect(grade.getByText(/Extra practice · guided/)).toBeVisible()
  const missAt = await grade.locator('time').getAttribute('datetime')
  expect(missAt).toBeTruthy()

  await button('Edit and rerun this case').click()
  await expect(editor).toBeFocused()
  await editor.fill(repaired)
  await button('Run feedback case').click()
  await expect(heading('Feedback case passed')).toBeVisible({ timeout: 30_000 })
  await expect(main.locator('#feedback-case-run').getByText(/^No grade recorded\./)).toBeVisible()

  await button('Pause').click()
  await expect(heading('Today')).toBeVisible()
  await page.reload()
  const resume = main.getByRole('link', { name: /Resume last draft.*Keep a valid zero measurement/ })
  await resume.click()
  await expect(heading(title)).toBeVisible()
  await expect(editor).toHaveValue(repaired)
  await expect(grade.locator('time')).toHaveAttribute('datetime', missAt)

  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(heading('Progress')).toBeVisible()
  const skill = main.locator('details.skill-card').filter({ hasText: 'Build and test small functions' })
  await skill.locator('summary').first().click()
  const attempts = skill.locator('ul.evidence')
  await expect(attempts.getByRole('link', { name: title, exact: true })).toBeVisible()
  await expect(attempts.getByRole('link')).toHaveCount(1)
  await expect(attempts.getByText(/Extra practice · guided miss/)).toBeVisible()
})

test('independent grade is saved once, its review time survives reload, and the early review stays gated', async ({ page }) => {
  const { main, button, heading, editor, grade } = helpers(page)
  const title = 'Price the museum tickets'

  await page.goto('/#practice/expressions-tickets@1@original')
  await expect(heading(title)).toBeVisible()
  await expect(grade).toHaveCount(0)
  await expect(main.getByText('Your first grade counts as independent.', { exact: true })).toBeVisible()
  await editor.fill('tickets = 5\nprice = 6\ndiscount = 4\nprint(tickets * price - discount)')
  await button('Submit check').click()
  await expect(grade.getByText('1 of 1 checks passed.', { exact: true })).toBeVisible({ timeout: 60_000 })
  await expect(grade.getByText(/Independent check · independent/)).toBeVisible()
  const due = grade.getByText(/^Next review opens /)
  const firstDue = (await due.innerText()).trim()

  await page.reload()
  await expect(due).toHaveText(firstDue)
  await button('Submit check').click()
  await expect(page.locator('#announcement').getByText(/^This draft is already graded\./)).toBeVisible()

  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(heading('Progress')).toBeVisible()
  const skill = main.locator('details.skill-card').filter({ hasText: 'Expressions & variables' })
  await skill.locator('summary').first().click()
  const attempts = skill.locator('ul.evidence')
  await expect(attempts.getByRole('link', { name: title, exact: true })).toBeVisible()
  await expect(attempts.getByRole('link')).toHaveCount(1)

  await page.goto('/#practice/expressions-water@1@original')
  await expect(heading('Scheduled for later')).toBeVisible()
  await expect(editor).toHaveCount(0)
})
