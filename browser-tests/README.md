# Automated browser checks

These [Playwright](https://playwright.dev/) tests open Python Desk in headless Chromium and check what a learner sees. They run on every pull request in the **Browser** workflow ([browser.yml](../.github/workflows/browser.yml)), so nobody has to drive a browser by hand or paste a prompt into an agent. Microsoft Edge uses the same Chromium engine, so a separate Edge pass isn't needed.

This folder is development tooling only. The app in `outputs/python-tutor` still has no npm dependencies and runs offline; nothing here is packaged with it.

## What runs

| File | Checks |
| --- | --- |
| [smoke.spec.mjs](smoke.spec.mjs) | Dashboard, Progress, the Roadmap, a lesson, C++, Maths, Physics and the textbook open with their heading and page title. |
| [dashboard.spec.mjs](dashboard.spec.mjs) | Check shortcut destinations, saved lessons and project notes, both mobile menus, keyboard focus, the starting check and small screens. |
| [course-outline.spec.mjs](course-outline.spec.mjs) | Check course and unit links, checkpoint and quiz progress by subject, keyboard access, rotation and preserved bookmarks. |
| [lesson-navigation.spec.mjs](lesson-navigation.spec.mjs) | The Contents panel: Ctrl+K, search across courses, arrow keys, Enter, Escape and focus return, and browsing another course. The lesson bar, Previous and Next between chapters, no saved evidence from browsing, and the fit at 320, 390 and 1440 px. Topic search by part name, chapters that stay open after an answer, matching chapter numbers and quizzes, and the header button from 320 px up. |
| [atlas-parity.spec.mjs](atlas-parity.spec.mjs) | Roadmap packet R05. Compare topic IDs, states and links in Map and Index with and without filters. Check hidden topics, **Show topic**, search, Escape, zoom and Fit. Open *Algorithms and the cost of work* by keyboard, follow a lesson and use Back to return to the unit. |
| [practice.spec.mjs](practice.spec.mjs) | Both flows of the [Practice smoke test](../AGENT-BROWSER-SMOKE.md): Python runs in the browser, a guided miss, a repaired feedback case, draft recovery from the dashboard, an independent grade saved once, its review time after reload, and the gated early review. |
| [discrete-figures.spec.mjs](discrete-figures.spec.mjs) | Issue #25. The four Discrete Mathematics figures, driven with the keyboard only, in the lesson and reading views; each lesson's example runs and its checkpoint explains wrong answers and accepts the right one. Skipped, with a reason, on a branch that doesn't have these lessons yet. |
| [maths-tranche-figures.spec.mjs](maths-tranche-figures.spec.mjs) | Issue #45. The eigenvector, best-fit, running-total and root-finding figures of Linear Algebra and Numerical Calculus lessons 6–7, driven with the keyboard in the lesson and reading views; each lesson's example runs and its checkpoint explains wrong answers and accepts the right one. |
| [maths-figures.spec.mjs](maths-figures.spec.mjs) | Issue #47. Keyboard checks verify one model result for each of 13 figures across Linear Algebra, Numerical Calculus, and Discrete Mathematics in both the lesson and reading views. Missing figures are skipped with a reason. |
| [guided-lesson.spec.mjs](guided-lesson.spec.mjs) | The [guided lesson](../outputs/python-tutor/GUIDED-LESSONS.md) pilot: replies to particular mistakes, steps, hints and solutions by keyboard, the kept prediction and sketch, the drill, typed calculations, loose ends, the later questions, answers after a reload, leaving and returning, the figures, links from the topic list and textbook, centred text from 390 px to 2560 px, and the page in both themes at 1280 px and 390 px. |
| [capstones.spec.mjs](capstones.spec.mjs) | The CRC-32 capstone page lists its 9 milestones and their prerequisite lessons. One Python milestone (Maths Practice) and one C milestone (C Practice) are graded, and both show as passed on the page. The C course and the C and Discrete Maths roadmaps each link to the capstone. |
| [layout.spec.mjs](layout.spec.mjs) | Fourteen views in the light and dark themes, at 1280 px and at 390 px (phone): the theme is applied, nothing scrolls sideways, and a full-page screenshot is saved. Also the theme menu overrides the system theme and is remembered. |

Every test also fails on a console error, an uncaught page error or a failed request ([fixtures.mjs](fixtures.mjs)), which catches a blocked asset or a content-security-policy violation.

Each test uses a fresh browser profile, and the app runs on its own port (4870), so saved progress on the usual address is never touched.

## Read the results

On a pull request, open **Checks → Browser**. A failure is shown inline on the changed file where possible. Every run uploads an artifact named `browser-<run id>-<attempt>` (kept 14 days) with:

- `screens/`: one PNG per view, theme and width, named like `map-dark-phone.png`.
- `playwright-report/`: open `index.html` for each test's steps, and for a failure its screenshot and a trace (`npx playwright show-trace trace.zip`).

## Test another branch

Run the workflow by hand (**Actions → Browser → Run workflow**). Choose the branch whose tests you want, and put the app's branch, tag or SHA in **app_ref**. For example, run the tests from `main` against an open pull request's branch to see whether it breaks Map/Index parity.

## Run locally

From this folder, with Node 20 or newer:

```sh
npm ci
npx playwright install chromium    # once; downloads a matching Chromium
npx playwright test                 # all checks
npx playwright test atlas-parity    # one file
APP_DIR=../../other-worktree/outputs/python-tutor npx playwright test   # another checkout
```

On Windows PowerShell set the variable with `$env:APP_DIR = '...'`. `BROWSER_TEST_PORT` changes the port. Locally an app already serving on that port is reused.

## Add a check

Write it in an existing `*.spec.mjs` file, or a new one, importing `test` and `expect` from `./fixtures.mjs` so the console-error guard applies. Prefer roles and visible names (`getByRole('button', { name: 'Fit entire map' })`) over CSS classes, and assert on what the learner sees. Don't add retries or skip a failing test; a real failure should block the pull request.

## Not covered

Screen readers, physical touch, real-GPU frame timing for the WebGL sky, and pixel-by-pixel visual comparison. The screenshots are for people to review; once they are stable across runs they can become baselines for `toHaveScreenshot`.
