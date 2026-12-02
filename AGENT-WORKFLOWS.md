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

## Expand a lesson and find its roadmap destinations

From `outputs/python-tutor`, run the inventory once to see the assembled course and once for the objective you are changing. Use the bundled `.\windows\node.exe` on a normal Windows distribution or a local Node 22+.

```powershell
node tools/roadmap-inventory.mjs
node tools/roadmap-inventory.mjs --lesson py-sort-prefix
node --test tests/roadmap-expansion.test.mjs tests/roadmap.test.mjs
```

The second command identifies the exact lesson, checkpoint, parent unit, atlas topic and Practice variants. A delayed match is a catalog entry; its scheduler decides availability. `--json` emits schema version 1 with `topics`, `connections`, `units` and `practice` for other tools. Each unit includes ordered main lessons, chapter IDs, linked sequence quizzes and, for Python, its project workspaces. Each lesson lists its companion readings (Python textbook, Maths book or Physics reading) and the field studies that return to it. A Practice entry with `lesson: null` lacks a main-block mapping. The export contains public curriculum metadata. It reads no browser data and is regenerated from the checkout. To inspect it from a Python-only design script that can invoke the app's Node runtime, use:

```python
import json
import subprocess

catalog = json.loads(subprocess.check_output(["node", "tools/roadmap-inventory.mjs", "--json"]))
for unit in catalog["units"]:
    if unit["topic"] == "algorithms":
        print(unit["title"], unit["presentation"], [lesson["id"] for lesson in unit["lessons"]])
```

| Expansion | Authoritative edit | What happens on its own | Editorial work, when justified |
| --- | --- | --- | --- |
| Supplemental example, reading or investigation | Extend the existing book/lesson owner, map an explicit `relatedObjective` or validated return where supported. | The original lesson identity and sequence denominator survive. | For a new bridge, give a precise reason, destination and return. Check the nested origin on reload. |
| Main lesson in an existing chapter | Follow the adjacent block constructor. Supply a stable block ID, objective, runnable or worked example, and a versioned checkpoint. Update the subject's book/quiz/Practice coverage where its content contract calls for it. | Course order, lesson search, unit detail and exact-ID Practice lookup follow the assembled block. A changed featured unit still has its lesson list, even if its old planet composition no longer fits. | Recompose a featured system only after verifying clearance, numbering, lesson order and touch/Index parity. New art is optional. |
| Chapter or unit | Attach a new chapter once in `unit.members`, assemble the unit through its track, and use the existing quiz/task constructors. Start with [a complete unit](outputs/python-tutor/public/python-combine.mjs). | Unit and block destinations appear in course detail and search. The inventory names missing, repeated or unplaced chapters. | A new overview star needs an anchor and a navigational purpose. A suggested connection needs the teacher's explanation. |
| New course or strand | Register the track or strand, supply the actual entry route and picker option, confirm the storage/runner scope. Maths shares one course object and resolves each strand by unit identity. | `roadmapCourses` supplies descriptors and the graph has a fallback position for an unpositioned course. | Check the course picker, active label, themes, Index and saved route on a disposable origin before assigning a permanent anchor. |

**Before and after writing a block.** Two authoring checks keep new lessons at the level of the old ones and in prerequisite order:

```powershell
node tools/prerequisite-coverage.mjs           # entry needs of each planned area, and the next gap to fill
node tools/lesson-audit.mjs --lesson BLOCK_ID  # every quality feature of one block, and what its course requires
node tools/lesson-audit.mjs                    # per-course bar, blocks below it, and the quality backlog
```

`tests/lesson-audit.test.mjs` fails when any block is below its course's bar, and `tests/roadmap-prerequisites.test.mjs` fails when a filled gap is still listed as a gap in [roadmap-prerequisites.mjs](outputs/python-tutor/public/roadmap-prerequisites.mjs). The plan behind both is in [forthcoming lessons](research/roadmap-plan/forthcoming-lessons.md).

**Worked change.** The [growth fixture](outputs/python-tutor/tests/roadmap-expansion.test.mjs) adds a seventh Algorithms block to an in-memory course. A version-9 lesson URL appears in search, an alternate task resolves to it, an unmapped task keeps `null`, and the old six-planet composition gives way to the ordered list. An orphan and a repeated chapter fail the inventory. Copy the shape of the fixture for a new integration. Keep fixture IDs out of lesson source.

**One handoff per expansion.** Record the course/unit/block and intended learner action, one plausible wrong answer or wrong turn, the exact entry/return address, which evidence owner is allowed to change, and the command/result. For generated material include the producer language, pinned toolchain, generated file and text equivalent. Node-only agents can verify one objective and the fixture. Browser-capable agents can run the round trip below. Learner observations go in the original Forum thread. The [hub architecture](research/roadmap-plan/course-hub.md) and [visual brief](research/roadmap-plan/opus-visual-handoff.md) cover shared presentation.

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
