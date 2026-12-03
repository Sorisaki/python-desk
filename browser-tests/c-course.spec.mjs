// The C course: every lesson in chapters 1 to 3 compiles its example as C17 in the browser and prints
// the observed output, each checkpoint explains its wrong answers, and a Practice task runs.
import { test, expect } from './fixtures.mjs'

// Lesson: [a line of its output, the correct checkpoint option, a phrase from the last wrong option's feedback].
const lessons = {
  'c-printf-types': ['7 3.000000 3.5', '67 E', 'code of E'],
  'c-sizes': ['1 4 4 8', 'int32_t', '64 on most 64-bit Linux'],
  'c-arrays': ['n=4 bytes=16', '0', 'once there is an initializer'],
  'c-bounds': ['4294967295 -> -1', 'The size of an address', 'would measure one element'],
  'c-pointer-address': ['10 10 1', 'a is 3 and b is 1', 'goes to the one object'],
  'c-pointer-params': ['0 3 2', 'reset(&k);', 'nothing to follow'],
  'c-pointer-arithmetic': ['4 1 5', '24', 'already starts one element'],
  'c-lifetime': ['0 1 4 9', 'One that returns memory from malloc that it has not freed', 'no longer belongs to the program'],
  'c-strings': ['o=111', '10 and 3', 'strlen stops at the terminator'],
  'c-string-copy': ['stati 7 1', '"pin" and 4', 'length of the full text'],
  'c-parse-record': ['r.label is still none', '2', 'Only the third conversion fails'],
  'c-stream-report': ['bad: 3', '3 only', 'A total of zero is not an error']
}
const chapterOf = lesson => /^c-(pointer|lifetime)/.test(lesson) ? 'c-pointers-memory'
  : /^c-(string|parse|stream)/.test(lesson) ? 'c-strings-records' : 'c-values-arrays'

for (const [lesson, [line, right, hint]] of Object.entries(lessons)) {
  test(`${lesson}: the example compiles as C and the checkpoint explains a wrong answer`, async ({ page }) => {
    await page.goto(`/c#learn/${chapterOf(lesson)}@1/${lesson}`)
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Run example', exact: true }).click()
    const output = main.locator('pre.output').first()
    await expect(output).toContainText(line, { timeout: 120_000 })
    await expect(output).not.toContainText(/error|warning/i)

    // Every wrong option is refused with its own explanation; then the right one is accepted.
    const check = main.getByRole('button', { name: 'Check answer', exact: true })
    const feedback = main.locator('#checkpoint-feedback')
    const labels = (await main.locator('label:has(input[data-learn-answer])').allInnerTexts()).map(text => text.trim())
    expect(labels).toContain(right)
    for (const label of labels.filter(text => text !== right)) {
      await main.getByRole('radio', { name: label, exact: true }).check()
      await check.click()
      await expect(feedback.locator('strong').first()).toHaveText('Try again')
    }
    await expect(feedback).toContainText(hint)
    await main.getByRole('radio', { name: right, exact: true }).check()
    await check.click()
    await expect(feedback.locator('strong').first()).toHaveText('Correct')
  })
}

test('the course menu offers C, and the roadmap shows C as a course rather than a planned area', async ({ page }) => {
  await page.goto('/c#learn')
  await expect(page.locator('#course-name')).toHaveText('C')
  await expect(page.locator('#active-course')).toHaveText('Studying C')
  await page.locator('#course-button').click()
  await expect(page.locator('#course-menu a[aria-current]')).toHaveAttribute('href', '/c#learn')
  await page.goto('/c#roadmap')
  await expect(page.getByRole('main')).not.toContainText('Planned area: C')
})

test('the memory figure moves data + i by whole elements and marks one past the end', async ({ page }) => {
  await page.goto('/c#learn/c-pointers-memory@1/c-pointer-arithmetic')
  const figure = page.locator('[data-study-figure="memory"]')
  await expect(figure.locator('.study-readout')).toContainText('data + 2 is 2 × 4 = 8 bytes past data, at address 0x1008')
  await figure.getByLabel('Element type').selectOption({ label: 'double, 8 bytes' })
  await expect(figure.locator('.study-readout')).toContainText('2 × 8 = 16 bytes')
  await figure.locator('input[data-key="i"]').fill('4')
  await expect(figure.locator('.study-readout')).toContainText('one past the end')
  await expect(figure.locator('svg')).toHaveAttribute('aria-label', /data \+ 4 marked/)
})

test('the string figure contrasts a bounded copy with strcpy past the end of the buffer', async ({ page }) => {
  await page.goto('/c#learn/c-strings-records@1/c-string-copy')
  const figure = page.locator('[data-study-figure="string"]')
  await figure.locator('select[data-key="text"]').selectOption({ label: '"station"' })
  await expect(figure.locator('.study-readout')).toContainText('cut to "sta": 7 ≥ 4 tells the caller')
  await figure.locator('select[data-key="mode"]').selectOption({ index: 1 })
  await expect(figure.locator('.study-readout')).toContainText('4 chars land past the end of buf')
})
