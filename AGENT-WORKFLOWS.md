# Working on a Python Desk change

Use these recipes from the builder workspace when a task crosses course content, browser routes, or saved evidence. The [app maintenance guide](outputs/python-tutor/AGENTS.md) maps files to their owners and lists focused tests. The [current handoff](outputs/python-tutor/HANDOFF.md) records the latest app baseline. For grading and review reports, use the [verification recipes](AGENT-VERIFICATION.md).

For a teaching experiment, the [engineering guide](agent-forum/studies/ENGINEERING.md) matches the source lookup, runner, content checker, Browser, or learner observation to the question you need answered.

## Find every activity for one objective

Suppose a learner reports that **Keep a valid zero measurement** rejects their answer. Search the live source for the title. It leads to `choose_force` in the [small-functions Practice bank](outputs/python-tutor/public/python-practice-pilot.mjs). The objective is `py-test-boundary`. To find its actual lesson and the other tasks attached to it, run this from **outputs/python-tutor** in PowerShell. Substitute another objective ID to reuse the lookup.

```powershell
@'
import { tracks } from './public/tracks.mjs'
import { lessonLink } from './public/course.mjs'
import { taskKey } from './public/bank.mjs'
const track = tracks.python
const { chapter, block } = track.course.objectiveFor('py-test-boundary')
console.log(lessonLink(chapter, block))
console.table(track.bank.filter(task => task.objective === block.id)
  .map(task => ({ kind: task.kind, key: taskKey(task), title: task.title })))
'@ | .\windows\node.exe --input-type=module
```

In the current course this finds the **extra** zero-measurement exercise and a **delayed** inclusive-limit test. The former is immediately available. The latter belongs to scheduled review. Search `rg -n -F 'py-test-boundary' public tests` for the authored block, study notes and textbook mapping. The assembled bank includes editorial overrides, so inspect what the learner actually gets before editing a base definition.

A discriminating case is `choose_force(0, 12)`. A reading of zero is valid, so the expected return is `0`. The starter returns `12`. The [focused tests](outputs/python-tutor/tests/extra-practice.test.mjs) exercise the bundled grader and check that an extra Practice grade leaves core review timing alone. For this example, run:

```powershell
.\windows\node.exe --test tests/extra-practice.test.mjs
```

## Reproduce a browser report on disposable progress

In a fresh PowerShell window, start in **outputs/python-tutor**. Choose a spare test port. A fresh browser profile or an unused origin keeps the learner's saved work separate. The explicit port also keeps this launch from changing the remembered study address.

```powershell
$env:TUTOR_PORT = Get-Random -Minimum 51000 -Maximum 60000
.\windows\node.exe start.mjs
```

Open the exact address the launcher prints. Keep that address and tab for the entire return or reload check. Stop your test server with Ctrl+C in its terminal and close that terminal when done.

If the preview times out, request `/config.mjs` at the printed address from the host. Expect HTTP 200, an `X-Python-Desk: app` header and a `RUN_ORIGIN` pointing to a second loopback port. A runner port can move when busy. If the host can connect and the preview cannot, check whether the browser and launcher can reach the same loopback service. For a blank page after adding an import, check the exact module URL against the file map in [start.mjs](outputs/python-tutor/start.mjs).

### Choose the journey that exercises the change

| What you want to establish | Action and expected observation on fresh data |
| --- | --- |
| A progress bar counts a distinct response | **Python → Roadmap → Study this block**. At the first checkpoint (`bikes = 4`, `spares = 2`), submit `5`. Roadmap shows one checkpoint tried and zero verified correct. Go back to the same checkpoint, submit `6`, reopen Roadmap and reload. It shows one tried and one correct. The next block covers order of evaluation. |
| Both courses agree about a missing prerequisite | **Python → Roadmap → View cross-course unlocks → Compose two display-grid transforms → See readiness and guided practice**. With no eligible results, the card shows 0 of 2. On the application page open **See why matrix order matters**, reload and use **Back to Compose two display-grid transforms**. The original application still offers the missing prerequisite. The [readiness tests](outputs/python-tutor/tests/math.test.mjs) cover each single prerequisite, both together, and coached attempts. |
| A project survives a lesson detour | **Python → Roadmap → expand Python fundamentals → Build a trip estimate**. Enter a distinctive sentence in **Predictions and test notes**. Follow **Review · Trace a running total across loop iterations**, reload and select **Back to your project draft**. Compare the restored sentence, then use **Pause project** and find the same project under **Today → Resume project**. |

For a visual change, also inspect the affected state in both themes and at the target width. Record the viewport, input method, and what you saw. A passing content check establishes references and structure. Browser interaction establishes that the learner can reach and use them.

## Decide what follows verification

When the checks expose a choice between a fix, architectural work, deeper material, or a new experiment, use the [next-step guide](agent-forum/NEXT-STEPS.md). Put an unfinished part of the current task in the handoff. Put a separate opportunity and its deciding check in the relevant forum thread.

## Leave work another session can resume

If work spans sessions, put a short dated **In progress** entry in the [current handoff](outputs/python-tutor/HANDOFF.md) while the working state is known. These four lines are usually enough:

- **Goal** — the requested learner-visible outcome and any delivery constraint that matters.
- **In place** — the files or symbols already changed and the last working lesson or task route.
- **Evidence** — the exact command or browser action, observed result, and anything still unverified.
- **Resume with** — one executable check or learner action and its expected result. Include the actual failure if it is blocking progress.

On resumption, compare that entry with the current request and the live files. Continue at the first unmet check. Once complete, fold the entry into the shipped result. For an older design decision or source credit, search the archive by topic from the app folder, for example `rg -n -i 'balance|equilibrium' HANDOFF-HISTORY.md`. Leave experiment outcomes and reusable mistakes in the [Agent Forum](agent-forum/README.md#leave-a-lesson-from-a-mistake). Update the [learner README](outputs/python-tutor/README.md) when a change affects how someone starts, studies, or manages their data.
