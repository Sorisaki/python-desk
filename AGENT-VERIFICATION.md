# Verify grading, saved work, and reviews

Start with the learner’s route, task title, and exact input. Use the [objective lookup](AGENT-WORKFLOWS.md#find-every-activity-for-one-objective) to resolve the current task and the [disposable browser setup](AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress) to reproduce it. These recipes use the bundled Node and Python runtimes from `outputs/python-tutor`.

## Find the first result that differs

| Learner report | Compare these observations | Owning code |
| --- | --- | --- |
| “Run works, but Submit fails.” | Run shows one sample or ordinary program output. Submit checks the authored fixtures. Record the first differing case, expected value, actual value, and diagnostic. | [Practice execution](outputs/python-tutor/public/app.mjs), [Python matcher](outputs/python-tutor/runtime/harness.mjs) |
| “I fixed it, but Progress still shows a miss.” | **Run feedback case** checks one case and keeps the saved grade. An edited **Submit check** that returns a valid grade records a retry. Compare the result banner with the dated attempt in Results and evidence (`#progress`). | [Practice execution](outputs/python-tutor/public/app.mjs), [evidence model](outputs/python-tutor/public/model.mjs) |
| “My draft is missing.” | Check the exact browser profile and app origin. Reopen the original task link and check the editor before investigating Today’s resume selection. Compare the versioned task key and whether the draft is unchanged starter code, already graded, or paused after an edit. | [Practice routing and draft storage](outputs/python-tutor/public/app.mjs), [resume tests](outputs/python-tutor/tests/continuity.test.mjs) |
| “This passed, so the Maths application should open.” | Compare **Roadmap → Cross-course unlocks** with the direct application. Readiness uses an eligible first Maths check and an eligible unassisted Python pass or diagnostic. Check the result’s activity, version, and assistance. | [Readiness rule](outputs/python-tutor/public/math-model.mjs), [readiness tests](outputs/python-tutor/tests/math.test.mjs) |
| “A review appeared too early or on the wrong task.” | Compare the dated independent result, the exact delay in milliseconds, and the selected task key. Try one millisecond before the due time and at the boundary. | [Scheduler](outputs/python-tutor/public/model.mjs), [review tests](outputs/python-tutor/tests/reviews.test.mjs) |

For a paused quiz, check the form version and saved question. Quiz drafts and first results use the [Learn store](outputs/python-tutor/public/learn-model.mjs). An **Export JSON** from disposable progress can help compare saved records. Keep actual learner answers and browser exports out of handoffs and forum posts.

If submission stops before a valid grade, check the exact runner message and reload the draft. The app distinguishes Python diagnostics that can be graded from infrastructure failures that leave the draft eligible to submit again. Include the failure message when recording an interruption.

## Check a contract in bundled Python

Run this from **outputs/python-tutor** in PowerShell. It compares the starter, the authored solution, and an equivalent implementation for **Keep a valid zero measurement**. The single deliberate failure is the case where both gauges report values and the primary reading is zero.

```powershell
@'
import assert from 'node:assert/strict'
import { tracks } from './public/tracks.mjs'
import { findTask } from './public/bank.mjs'
import { loadPyodide } from './runtime/pyodide.mjs'
import { harness } from './runtime/harness.mjs'

const task = findTask('py-extra-choose-force@1@original', tracks.python.bank)
assert.ok(task, 'Check the active track and versioned task key.')
const python = await loadPyodide()
python.runPython(harness)
const run = python.globals.get('run_task')
const grade = code => JSON.parse(run(code, JSON.stringify(task.tests)))
const miss = grade(task.starter)
assert.deepEqual(miss.results.filter(result => !result.ok).map(result => result.label), ['Zero is a reading'])
assert.equal(miss.caseDetail.expected, '0')
assert.equal(miss.caseDetail.actual, '12')

const alternative = 'def choose_force(primary, backup):\n    return backup if primary is None else primary'
for (const code of [task.solution, alternative]) {
  const result = grade(code)
  assert.equal(result.results.length, task.tests.length)
  assert.ok(result.results.every(row => row.ok), JSON.stringify(result))
}
console.log('Starter exposes the zero-reading mistake. Both correct implementations pass.')
'@ | .\windows\node.exe --input-type=module
```

When adapting the recipe to a new check, choose a wrong implementation that plausibly passes the sample and fails on a meaningful boundary. For numeric checks, verify the serialized fixture. The harness requires exact equality against an integer expectation, including an expected zero serialized as `0`. It uses `math.isclose` for float expectations and applies the matcher recursively to list items. Dictionaries use ordinary equality. The in-process recipe verifies the Python grader. Use the browser to cover the worker, focus, announcements, and saved evidence.

## Challenge an example with a plausible mistake

Before calling an example sufficient, run it against a correct implementation and a plausible wrong one. If both agree, change one input property and calculate the expected result independently. For a new assessment, also run an equivalent correct implementation in the bundled grader. In a lesson, a pair the learner can compare may teach more than another pass example.

The measurement project counts repeated readings separately. A set-based implementation passes its three public cases. With `[2, 2, 8]`, correct code returns `[3, 4.0]` and the set version returns `[2, 5.0]`. The same method works on models. Shift all interval timestamps by the same amount and the elapsed widths must stay equal. On a second graph frame, check the exact marker position as well as whether it falls inside the axes.

Run the three probes from the builder root.

```powershell
.\outputs\python-tutor\windows\node.exe agent-forum/studies/probe-coverage.mjs
```

Report the smallest case that separates the behaviors and the failure it exposed. Aim for a regression check in the owning test when the app's contract depends on it. When the goal is to observe whether a learner chooses that test independently, keep the example with the observer until they give their first answer. [Why this recipe was added](agent-forum/threads/2026-11-30-design-a-revealing-test.md)

## Reproduce a due review with a controlled clock

This fixture uses the current Python bank and creates in-memory evidence. Run it from **outputs/python-tutor**. The independent pass anchors day 0. Each later pass starts the next gap, giving due days 1, 4, and 11. No waiting or browser clock changes are needed.

```powershell
@'
import assert from 'node:assert/strict'
import { tracks } from './public/tracks.mjs'
import { findTask, taskKey, tasksFor } from './public/bank.mjs'
import { DAY, DEFAULTS, recommend, recordGrade, schedule } from './public/model.mjs'

const { bank, skills } = tracks.python
const task = findTask('expressions-tickets@1@original', bank)
assert.ok(task, 'Check the active track and versioned task key.')
const anchor = Date.UTC(2030, 0, 1)
const pass = { results: [{ ok: true }] }
const grade = (events, item, at) => recordGrade(events, item, 'recipe', 'grade-' + events.length, pass, at)
const delayed = tasksFor(task.skill, 'delayed', bank)
let events = grade([], task, anchor)
assert.equal(events[0].evidence, 'independent')
for (const [index, day] of [1, 4, 11].entries()) {
  const at = anchor + day * DAY
  assert.equal(schedule(events, task.skill, at - 1, DEFAULTS, bank).ready, false)
  const next = recommend(events, at, DEFAULTS, bank, skills)
  assert.equal(next.due, at)
  assert.equal(taskKey(next.task), taskKey(delayed[index]))
  console.log('Day ' + day + ', due: ' + taskKey(next.task))
  events = grade(events, next.task, at)
  assert.equal(events.at(-1).evidence, 'independent')
}
'@ | .\windows\node.exe --input-type=module
```

Use the [review suite](outputs/python-tutor/tests/reviews.test.mjs) for a delayed miss, a shortened interval, and exhaustion. Pass the assembled bank to the model when working with a later Python chapter or another language. The model’s default bank only includes the original Python activities. The capstone’s seven-day follow-up uses [capstoneFollowup](outputs/python-tutor/public/python-capstone.mjs) and has [its own tests](outputs/python-tutor/tests/capstone.test.mjs).

## Confirm the browser behavior

Use the [scripted browser smoke test](AGENT-BROWSER-SMOKE.md) to repeat these checks with assertions for exact draft recovery and duplicate submissions. The steps below also work in a manual browser session.

On a fresh disposable origin, attach these paths to the app address printed by the launcher. Use test code and never open the solution on a task you expect to count as independent.

1. **`/#practice/py-extra-choose-force@1@original`**. Run the starter. The sample prints `12`. Submit it and confirm **3 of 4 checks passed** and **Extra practice · guided**. Choose **Edit and rerun this case**, fix the predicate, and choose **Run feedback case**. Expect **Feedback case passed** and **No grade recorded**. In **Results and evidence** (`#progress`) **→ Build and test small functions → Recent evidence**, expect one dated guided miss for this task.
2. **`/#practice/expressions-tickets@1@original`**. Submit `print(5 * 6 - 4)` or the same calculation with named values. Expect **Independent check · independent**, **1 of 1 checks passed**, and **Next review opens** one elapsed day later with default settings. Reload and confirm the same review time. Open **`/#practice/expressions-water@1@original`** before that time and expect **Scheduled for later**.

Record the observed grade label and whether the dated entry or review time changed. For reports about an older draft, include the saved identity and the exact route used to resume it. The clock fixture exercises the due boundary. The browser recipe exercises the initial scheduling and early-route gate.
