# Maintaining Python Desk

Read the [learner README](README.md) for startup and review behavior, and the [current handoff](HANDOFF.md) for the baseline and browser paths. In the repository root, follow the [Agent Forum entry point](../../agent-forum/README.md#start-here) and use a relevant probe if it fits your verification. Record shipped changes and checks in the handoff.

For a task in this repository, the [workflow guide](../../AGENT-WORKFLOWS.md) shows how to trace a lesson objective through the assembled course and reproduce browser journeys on a disposable address. The [verification recipes](../../AGENT-VERIFICATION.md) give runnable examples for investigating the Python grader and core review schedule.

## Find the owning code

| Area | Start here |
| --- | --- |
| Subjects, units, lessons, and Practice | [tracks.mjs](public/tracks.mjs) assembles the active tracks. [curriculum.mjs](public/curriculum.mjs), [cpp-curriculum.mjs](public/cpp-curriculum.mjs), [bank.mjs](public/bank.mjs), and [cpp-bank.mjs](public/cpp-bank.mjs) define the core material. [python-combine.mjs](public/python-combine.mjs) is a complete unit example. |
| Python Course book and projects | [learn.mjs](public/learn.mjs) renders lessons and quizzes. [python-textbook-data.mjs](public/python-textbook-data.mjs) maps the book to objectives. [python-course-book.mjs](public/python-course-book.mjs) defines comparisons and briefs. [python-projects.mjs](public/python-projects.mjs) and [project-ui.mjs](public/project-ui.mjs) own public cases and project workspaces. |
| Evidence and next actions | [model.mjs](public/model.mjs) handles Practice history and review timing. [learn-model.mjs](public/learn-model.mjs) handles versioned lesson and quiz records. [roadmap.mjs](public/roadmap.mjs) summarizes those records and uses the canonical Maths readiness rule. |
| Maths and Physics | [math-model.mjs](public/math-model.mjs) assembles Maths and defines readiness. [physics-course.mjs](public/physics-course.mjs) assembles Physics. [physics-routes.mjs](public/physics-routes.mjs) defines cross-course returns. Keep diagrams, annotations, and tables consistent with [physics-visuals.mjs](public/physics-visuals.mjs) and [physics-visual-ui.mjs](public/physics-visual-ui.mjs). |
| Runner and launcher | [start.mjs](start.mjs) owns loopback startup, routing, and asset allowlists. [runner-client.mjs](public/runner-client.mjs) connects to the runner. [harness.mjs](runtime/harness.mjs) and [engine.mjs](runtime/cpp/engine.mjs) run Python and C++ exercises. |
| Archived pilots | [pilots.mjs](public/pilots.mjs) retains the inactive SQL and Source reasoning content and its test coverage. |

## Preserve learning evidence and compatibility

- Keep task IDs, versions, variants, quiz forms, routes, storage keys, and old records readable. Assign a new identity to a substantively new assessment. An editorial revision preserves existing evidence identity. Keep textbook section and heading IDs stable when changing titles.
- Practice links use `taskKey` (ID, version, variant). Exposure follows the ID and variant across versions in `itemExposure`. A version bump alone therefore preserves prior help or grade exposure. Learn uses `contentKey` (ID and version) for quiz forms and checkpoint records.
- Reuse the isolated runners and graders. Give new coding checks a runnable reference and fixtures for a plausible mistake and a correct alternative. Map each quiz item to the objective it measures.
- Keep projects, worked examples, guided attempts, and retakes separate from independent evidence. Three distinct delayed tasks cover the default review cycle. Use canonical readiness and exact return links when adding cross-course work.

## Verify the affected journey

Run the content checker, the focused tests for the changed area, and the full suite for app releases. Use disposable progress for browser checks. Record what actually ran and what is still open.

| What changed | Focused tests in this folder |
| --- | --- |
| Lesson or quiz grading, saved drafts, or Today resume | `tests/learn.test.mjs tests/continuity.test.mjs` |
| Python project cases, lesson returns, or Roadmap counts | `tests/projects.test.mjs tests/roadmap.test.mjs` |
| Python textbook, study aids, or CS chapters | `tests/textbook.test.mjs tests/study-figures.test.mjs tests/python-cs.test.mjs` |
| Immediate objective-linked Practice, feedback cases, independent eligibility, or review timing | `tests/extra-practice.test.mjs tests/study.test.mjs tests/model.test.mjs tests/reviews.test.mjs` |
| Capstone and Search | `tests/capstone.test.mjs tests/search-investigation.test.mjs` |
| Maths, Physics, and field studies | `tests/math.test.mjs tests/math-book.test.mjs tests/physics.test.mjs tests/field-studies.test.mjs` |
| Launcher reuse, available ports, or served modules | `tests/startup.test.mjs tests/http.test.mjs` |
| Python harness or C++ execution | `tests/runtime.test.mjs tests/cpp.test.mjs` |

From this folder on Windows:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/projects.test.mjs tests/roadmap.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/*.test.mjs
```

For a new browser-imported module, check the appropriate file map in `start.mjs` and request that module from the running app. Node tests import directly from disk and can pass while the browser gets a 404. For a Windows release, follow the README packaging and clean-extraction check.

When Practice rendering, worker messages, or evidence persistence change, the builder workspace has an optional [browser smoke test](../../AGENT-BROWSER-SMOKE.md) for the unscored feedback rerun, Today resume, duplicate submissions, and the delayed route.
