# Practice browser smoke test

Both flows below now run automatically in CI on every pull request, in [browser-tests/practice.spec.mjs](browser-tests/practice.spec.mjs) (see the [browser test README](browser-tests/README.md)). Use this manual recipe only to investigate a failure interactively.

Run this optional check after changes to Practice, runner integration, or saved evidence. It uses the Codex Browser tools and the bundled app and runner. Each section reports which learner-visible assertion passed. The [manual walkthrough](AGENT-VERIFICATION.md#confirm-the-browser-behavior) covers the same starting routes.

## Start a disposable session

Use the [disposable launcher recipe](AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress). Launch on a new port from 51000 through 59999 for each run. The browser tab uses that origin for its draft and grade records. Replace the example port below with the one the launcher printed.

Run this as the first Browser tool call in a fresh browser session.

```js
let smokeTab = await cua.createBrowserTab('iab', 'http://127.0.0.1:54783', { visible: false })
```

Then bind that temporary tab using the Browser Playwright API. To see the Playwright API reference on first use, call `await cua.listTabs({ browser: 'iab' })`. Confirm that the opened page is Python Desk before starting the checks.

```js
const smokeBrowser = await agent.browsers.get('iab')
const smokePage = await smokeBrowser.tabs.get(smokeTab.id)
const smokeOrigin = new URL(await smokePage.url()).origin
if (!/^http:\/\/127\.0\.0\.1:5[1-9]\d{3}$/.test(smokeOrigin)) {
  throw new Error('Open Python Desk on a fresh disposable port between 51000 and 59999.')
}
const ui = smokePage.playwright
const main = ui.getByRole('main')
const button = name => main.getByRole('button', { name, exact: true })
const heading = name => main.getByRole('heading', { name, exact: true })
const editor = main.getByLabel('Python editor', { exact: true })
const grade = main.locator('#grade')
const visible = locator => locator.waitFor({ state: 'visible', timeoutMs: 12000 })
const same = (observed, expected, description) => {
  if (observed !== expected) {
    throw new Error(description + '. Expected ' + JSON.stringify(expected) +
      ', observed ' + JSON.stringify(observed))
  }
}
const openPage = hash => smokePage.goto(smokeOrigin + '/#' + hash)
```

## Check feedback and draft recovery

The starter confuses a valid zero with a missing reading. This checks the sample result, the graded miss, and the repaired feedback case before following Today’s resume link. Use a Browser tool timeout of about 60 seconds for this block to allow for a cold runner.

```js
const zeroTask = 'practice/py-extra-choose-force@1@original'
const zeroTitle = 'Keep a valid zero measurement'
const repaired = 'def choose_force(primary, backup):\n    return backup if primary is None else primary'
await openPage(zeroTask)
await visible(heading(zeroTitle))
if (await grade.count()) throw new Error('This test origin already has a grade. Start on a fresh port.')
await button('Run sample').press('Enter')
await visible(main.locator('#output').filter({ hasText: /^\s*12\s*$/ }))
same(await grade.count(), 0, 'The sample left the task ungraded')

await button('Submit check').press('Enter')
await visible(grade.getByText('3 of 4 checks passed.', { exact: true }))
await visible(grade.getByText(/Extra practice · guided/))
const missAt = await grade.locator('time').getAttribute('datetime')
if (!missAt) throw new Error('The first grade needs a dated attempt.')
await button('Edit and rerun this case').press('Enter')
same(await editor.evaluate(el => el === document.activeElement), true, 'Case repair focused the editor')
await editor.fill(repaired)
await button('Run feedback case').press('Enter')
await visible(heading('Feedback case passed'))
await visible(main.locator('#feedback-case-run').getByText(/^No grade recorded\./))

await button('Pause').press('Enter')
await visible(heading('Today'))
await smokePage.reload()
const resume = main.getByRole('link', { name: /Resume last draft.*Keep a valid zero measurement/ })
await visible(resume)
await resume.press('Enter')
await visible(heading(zeroTitle))
same(await editor.evaluate(el => el.value), repaired, 'Today restored the exact Python draft')
same(await grade.locator('time').getAttribute('datetime'), missAt, 'The rerun preserved the original grade timestamp')

await ui.getByRole('link', { name: 'Progress', exact: true }).press('Enter')
await visible(heading('Progress'))
const skill = main.locator('details.skill-card').filter({ hasText: 'Build and test small functions' })
await skill.locator('summary').first().press('Enter')
const attempts = skill.locator('ul.evidence')
await visible(attempts.getByRole('link', { name: zeroTitle, exact: true }))
same(await attempts.getByRole('link').count(), 1, 'Progress listed one graded attempt for the skill')
await visible(attempts.getByText(/Extra practice · guided miss/))
nodeRepl.write('PASS: Sample ran unscored. Repair passed, restored after reload, and left one guided miss.')
```

## Check independent grading and the delayed route

Use the same temporary tab. An independent pass should survive reload along with its due time. An unchanged submit should still leave one dated attempt.

```js
const ticketTitle = 'Price the museum tickets'
await openPage('practice/expressions-tickets@1@original')
await visible(heading(ticketTitle))
if (await grade.count()) throw new Error('This test origin already has a ticket grade. Start on a fresh port.')
await visible(main.getByText('Your first grade counts as independent.', { exact: true }))
await editor.fill('tickets = 5\nprice = 6\ndiscount = 4\nprint(tickets * price - discount)')
await button('Submit check').press('Enter')
await visible(grade.getByText('1 of 1 checks passed.', { exact: true }))
await visible(grade.getByText(/Independent check · independent/))
const due = grade.getByText(/^Next review opens /)
await visible(due)
const firstDue = (await due.innerText()).trim()
await smokePage.reload()
await visible(due)
same((await due.innerText()).trim(), firstDue, 'The review time survived reload')
await button('Submit check').press('Enter')
await visible(ui.locator('#announcement').getByText(/^This draft is already graded\./))

await ui.getByRole('link', { name: 'Progress', exact: true }).press('Enter')
await visible(heading('Progress'))
const expressions = main.locator('details.skill-card').filter({ hasText: 'Expressions & variables' })
await expressions.locator('summary').first().press('Enter')
const ticketAttempts = expressions.locator('ul.evidence')
await visible(ticketAttempts.getByRole('link', { name: ticketTitle, exact: true }))
same(await ticketAttempts.getByRole('link').count(), 1, 'Repeat submission kept one independent grade')
await openPage('practice/expressions-water@1@original')
await visible(heading('Scheduled for later'))
same(await editor.count(), 0, 'The early review route kept the editor gated')
nodeRepl.write('PASS: Independent grade saved once. Review time survived reload and its route stayed gated.')
```

Close the temporary tab with `await smokePage.close()` and stop the disposable server when finished. If a step fails, capture the first failed assertion and inspect `await ui.domSnapshot()` before retrying. Use a fresh port for a clean rerun. The test covers initial review scheduling and the pre-due gate. The [controlled-clock recipe](AGENT-VERIFICATION.md#reproduce-a-due-review-with-a-controlled-clock) exercises the due-time boundary.
