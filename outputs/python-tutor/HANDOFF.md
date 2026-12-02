# Python Desk handoff

## Current baseline

The live source is `outputs/python-tutor`. Python has nine runnable projects and Roadmap recommends a next step. Project results indicate when they came from code or input before the latest edit. See the [README](README.md) to start the app, the [maintenance guide](AGENTS.md) to find the source, and the [handoff history](HANDOFF-HISTORY.md) for earlier implementation notes and source credits.

| Area | Current behavior |
| --- | --- |
| **Python Course book** | Eight units, 17 chapters, 51 main lesson blocks, and 34 textbook sections. Every main block offers inline deeper reading. Each chapter has a comparison with revealable results. |
| **Python projects** | Nine unscored workspaces with three public cases each. Code, one custom input, and notes save locally. Today can resume the latest edited draft. Python export and confirmed reset include project drafts. |
| **Roadmap** | Opens the Knowledge constellation with six courses, two featured Python units, and nine planned areas. Algorithms appears on the map as a lesson system: its chapters are orbits and its six lessons are numbered planets. Selecting it glides the same map toward the system. Select Algorithms or Data structures in Map or Index to explore a lesson map with checkpoint status and direct block links. The full unit view includes quizzes and projects. Application readiness uses the existing Maths and Python evidence rules. A decorative WebGL2 sky draws behind the map when a hardware renderer is available. |
| **Maths** | Three strands (Linear Algebra, Numerical Calculus, Discrete Mathematics), each with a three-block lesson, a four-chapter textbook, guided labs, and Python explainers. |
| **Maths readiness** | Three optional fresh applications use the same Maths and Python prerequisites from Roadmap, either course, or a direct link. Reset or changed evidence can close the gate while preserving the draft. |
| **Physics** | Ten chapters with companion readings, investigations, and links to related Maths, Python, and C++ material. See the history for model assumptions, source credits, and per-chapter verification. |

## Paths to verify

**Python → Course book → Text streams and reliable reports.** Run the first example, then open **Find the first unread item after an early stop** and predict what remains after BEGIN. In the greenhouse workspace, design a test with a blank line, a valid zero, and a malformed line before revealing a result. The same list and a fresh generator over it should give the same report.

1. **Python → Course book → Python fundamentals → Build a trip estimate → Open project workspace.** For legs `[3, 4]`, cost per kilometre 2, and budget 14, the correct return is `[7, 14, False]`. Try a custom case, reload, follow **Review** to the loop lesson, and return to the project. **Today → Resume project** should restore the draft. Project runs contribute no grades.
2. **Python → Roadmap → Python fundamentals.** Answer the first checkpoint in disposable data. Confirm the attempted count rises once and the next recommendation advances. If you save an answer without submitting it, the roadmap should reopen that checkpoint directly.
3. **Roadmap → Cross-course unlocks.** Compare zero, one, and two verified prerequisites. The application should open only when the same evidence makes it ready from Maths. To exercise an unscored cross-course path, open **Read a timing gate** from Physics Learn and follow its C++ lesson link back to the experiment.

## Verification

### Course hub foundation · 2026-12-01

This is groundwork for making the Knowledge constellation the way learners find their place from any activity. Learners see no new controls yet. The [course hub architecture](../../research/roadmap-plan/course-hub.md) explains how each surface will answer *where does this fit, what can I do next, and how do I get back*. The [Opus visual brief](../../research/roadmap-plan/opus-visual-handoff.md) assigns the first visual slice: the Algorithms → planet 04 → lesson → Practice → back round trip.

- **Unit locator.** `unitLocation(candidates, course, unitId)` in [roadmap-graph.mjs](public/roadmap-graph.mjs) returns `{courseId, unitId, href}` only when exactly one descriptor owns the unit. The three Maths strands share one course object, so this keeps Linear Algebra, Numerical Calculus and Discrete Mathematics units apart. Roadmap search uses it for unit results.
- **Authoring inventory.** [tools/roadmap-inventory.mjs](tools/roadmap-inventory.mjs) prints a summary, `--lesson BLOCK_ID` for one objective's lesson, unit, readings, field studies, projects and Practice, or `--json` for design tools in other languages. It reads no learner data. It fails on an unplaced, repeated or ambiguous chapter or objective. The [expansion recipe](../../AGENT-WORKFLOWS.md#expand-a-lesson-and-find-its-roadmap-destinations) shows how to use it.
- **Growth fixture.** [tests/roadmap-expansion.test.mjs](tests/roadmap-expansion.test.mjs) adds a seventh Algorithms lesson in memory. Search, the lesson map and exact Practice lookup find its versioned route. The six-planet chart gives way to the lesson list.
- **Camera disposal fix.** Leaving the map during a glide used to keep writing viewBox updates to the detached SVG. The router now disposes the atlas camera and sky, and a re-render releases the previous view as well. A return restores the intended framing.

Current figures: 6 courses, 25 units, 39 chapters, 123 main blocks; 199 of 288 Practice entries map to an exact main lesson, and the 89 others (Python 39, C++ 50) keep their course-level route. The content checker, the forum checker and all 195 serial tests passed on Windows with the bundled Node 24.22.3. In the in-app Browser on a disposable loopback origin:

- The pane reported reduced motion and was hidden. With the motion preference and a fixed 16 ms animation clock overridden in the page, switching from Map to Index eight frames into the Algorithms glide produced zero writes to the retired SVG. Returning to Map restored the settled viewBox exactly.
- Map planets and the Index offered the same six Algorithms lesson hrefs. A search for **Discrete** returned the unit address `#roadmap/discrete/math-unit-discrete`, which opened its three lessons. No console errors.

Before the merge, Codex's Edge 158 run covered keyboard Back to lesson 04 (“Not tried · Last visited”), the mapped extra Practice draft through Back, Forward and reload, and the 390 × 844 Index. See the [forum thread](../../agent-forum/threads/2026-11-30-knowledge-constellation.md#hub-and-lesson-expansion--2026-12-01). The visual round trip, real-GPU glide timings, touch and native speech remain open.

### Discrete Mathematics strand · 2026-12-01

Open **Maths → Discrete Mathematics** from the course picker, or select the **Discrete Mathematics** star on the Roadmap. It is now a live course at the anchor the planned area used, connected to Algorithms, Computer architecture and Python. The strand follows the [integrated Maths pilot brief](../../research/python-desk-integrated-math-pilot-builder-prompt.md):

- **Lessons** ([math-discrete.mjs](public/math-discrete.mjs)) — *Evaluate compound conditions with a truth table* (and, or, not, implication, De Morgan), *State a loop invariant and show each pass keeps it* (the halving search's two-part window invariant, vacuous initialization, and the decreasing window), and *Trace a finite-state machine over an input* (parity checker, accepting states, missing transitions). Each block has a prediction, a trace table, targeted mistake feedback and a reflection. The first block offers two input variations.
- **Practice** — Opening lab `implies(p, q)` and guided lab `trace_states` (keypad lock). The fresh application `accepts` audits a door-controller log in which a stuck transition rejects the whole log. It opens after the state-machine check plus an independent pass on `python-text-tally@1@original` or one of two dictionary diagnostics.
- **Textbook** ([math-book-discrete.mjs](public/math-book-discrete.mjs)) — Four chapters: truth tables, loop invariants with quantifiers and `all()`, finite-state machines, and a supplement proving by induction that a halving search on n ≤ 2ᵏ − 1 items needs at most k probes. Two optional independent exercises are `check_window` and `probe_table`. Margins cite Boole (1854), Kleene (RAND RM-704, 1951) and the Python `bisect` docs.
- **Python links** — Three explainers (conditions, slices with `all()`, nested dictionary lookups) return to `conditionals-logic`, `py-search-half` and `text-dict`. The `text-dict` and `text-count` Python lessons now offer **Use this in Discrete Mathematics**.

Every new example, explainer and code note matched its stated output in bundled Pyodide. Each grader accepted an independent alternative and rejected a plausible mistake. The content checker, the forum checker, 34 focused Maths, textbook, Roadmap and HTTP tests, and all 192 serial tests passed on Windows with the bundled Node 24.22.3. In the in-app Browser on a disposable loopback origin:

- A wrong answer to the truth-table checkpoint, then the right one, showed the targeted mistake text and then **Correct · Verified**. After reload the Roadmap showed the course **In progress** with 1/3 checkpoints tried and 1 verified.
- The door-controller application stayed gated at 0 of 2 until the state-machine check (1 of 1) and the nested-lookup diagnostic (4 of 4) passed. Then it opened.
- From **Python → Read a dictionary entry with a default**, **Use this in Discrete Mathematics** opened the state-machine chapter. Its back link returned to the same Python lesson.
- The textbook supplement rendered its check, margin and practice link. The state-machine chapter's check answered correctly, and its tables read clearly in both the Light and Dark themes. At 390 px the lesson, two textbook chapters and the Roadmap Index had no horizontal overflow.

Native screen-reader output and a learner trial remain open. See the [forum thread](../../agent-forum/threads/2026-12-01-discrete-mathematics-strand.md) for the observation protocol.

### Lesson system in the constellation · 2026-12-01

The standalone Algorithms page and its zoom-and-navigate transition are gone. **Roadmap → Algorithms** now keeps the learner on the constellation. The map glides about 1.6× toward the unit, other topics stay visible and the sun's two chapter orbits carry six numbered planets that open their lessons. Data structures-style information stays in the panel and the lesson map. Lesson-map entries carry the planet numbers, and pointing at or focusing either one highlights the other. The old `#roadmap/system/algorithms` address opens the same view. Choosing another topic returns the camera to the earlier view unless the learner has panned or zoomed. Connections meet the outer orbit. Every visitor sees a small preview of the system around the star. Status uses ring style as well as colour: dotted for not tried, solid gold for tried, mint with a check badge for verified correct, and a dashed outer ring for Last visited. [roadmap-solar.mjs](public/roadmap-solar.mjs) holds the composition and withholds the chart if the chapters or blocks change.

[roadmap-sky.mjs](public/roadmap-sky.mjs) adds a GLSL nebula tinted by family, parallax stars and soft node glows under the SVG. It is decorative and redraws only after camera, size or filter changes. Missing WebGL2, forced colours, more contrast, a software renderer, two slow timed paints or a lost context leave the existing SVG sky. [Desktop](../design-review/algorithms-system-desktop.jpg) · [390 px](../design-review/algorithms-system-narrow.jpg) · [Full map](../design-review/constellation-sky-1920.jpg)

The content checker, the Forum checker and 188 serial tests passed on Linux with Node 22.23.5; the bundled Windows Node was not used. New tests cover planet and lesson-map destinations, numbers and evidence; withholding the chart after curriculum changes; clearance from every other star and connection; orbit attachment; the camera frame and eased glide; reduced motion; and the sky's selection, filter and software fallbacks. In headless Chrome on a disposable origin, a fixture gave one wrong, two verified and a Last visited block. Tab moved from the Algorithms star to planets 01 and 02, and a focused planet showed its caption. Python's connection link returned the camera to the full map. The kernel pathway hid the system and its planets. Back from planet 04's lesson focused its lesson-map entry. The 390-pixel view had no page overflow, and reduced motion framed the system without a glide. SwiftShader correctly fell back to the SVG sky. With the software check bypassed for screenshots, a glide frame took about 83 ms with the sky against 17 ms without it. Frame cost on a real GPU, Edge on Windows, native screen readers and physical pinch remain unverified.

### Architecture commission · 2026-12-01

The [decision package](../../research/python-desk-architecture-commission.md) recommends retaining the localhost app and its isolated runners. Start a new technology evaluation in the [Forum decision guide](../../agent-forum/DECISIONS.md#existing-capabilities-and-technology-decisions). The content checker and 184 serial app tests passed on the working tree. Disposable Browser journeys covered the Lists trace, trip project, wave investigation and Practice evidence. A UI-only package reported the same build ID as the complete app while its runner WASM returned 404. The [launcher thread](../../agent-forum/threads/2026-11-29-separate-launcher-and-browser-readiness.md) records the fixture for release work. This commission shipped documentation only.

### Featured lesson maps · 2026-12-01

Open **Roadmap → Algorithms → Explore lesson map**. The chapter paths follow curriculum order and each marker opens one exact lesson block. A hollow diamond means Not tried, a filled diamond means Tried, and a star means Verified correct. The label and highlight for Last visited come from the saved lesson position. Use **Open full unit** for quizzes and projects. **Index → Data structures** offers the same navigation.

On a disposable origin, keyboard navigation moved focus to the lesson map heading, opened the first search block, and returned to the selected Algorithms node with Last visited and zero attempted checkpoints. Map and Index exposed the same six Algorithms destinations. The 390-pixel Index showed both Data structures chapters in one column with no page-wide overflow. The full-unit link opened and focused its unit summary. A planned area offered no lesson map. A pointer activation at the native desktop viewport focused the lesson map heading. [Desktop](../design-review/constellation-lesson-map.jpg) · [Narrow](../design-review/constellation-lesson-map-narrow.jpg)

The content check, 18 focused Roadmap, Maths and HTTP tests, and all 182 serial tests passed. The new test covers all twelve lesson destinations, a wrong attempt, a verified answer, a skipped checkpoint, and a saved but untried block. [Forum result and follow-up](../../agent-forum/threads/2026-11-30-knowledge-constellation.md#featured-lesson-maps--2026-12-01)

### Knowledge constellation · 2026-11-30

Open **Roadmap** and choose **From Python to the kernel**, then select **Linux kernel development**. Its panel explains the optional route from operating systems and the role of concurrency. Choose **Index** for the same topics in a list. Search **Algorithms and the cost of work**, open the unit, follow a lesson, and use Browser Back. The unit should reopen with keyboard focus on its summary. Use **Check application readiness** on Python or either Maths strand to review the required evidence.

The app's Browser was checked at 2560 × 1440, 1920 × 1080, 1366 × 768, and 390 × 844. On a disposable address a wrong-then-correct response persisted as one tried checkpoint and one verified answer. A scripted fixture moved Algorithms from available through in progress to sequence complete and the transform application from zero through one to both verified prerequisites. The Browser had reduced motion enabled and showed the persistent completion mark. [Before](../design-review/constellation-before.jpg) · [Map](../design-review/constellation-after.jpg) · [Course](../design-review/constellation-course.jpg) · [Completion](../design-review/constellation-progress.jpg) · [Mobile](../design-review/constellation-narrow.jpg)

The [Agent Forum record](../../agent-forum/threads/2026-11-30-knowledge-constellation.md) has the fixture method, the independent review corrections, and the remaining usability checks. [Implementation conventions](AGENTS.md#extend-the-knowledge-constellation)

### Shared state and repair dispatch · 2026-11-30

Open **Python → Course book → Building and debugging programs → Lists → Trace a shared list through mutation, copying, and rebinding**. Predict before running the example and working through the guided proof. The fresh manifest check opens distinct reviews at default elapsed days 1, 4, and 11 when each review passes on its due day. **More practice for this block** links a nested-row transfer check. Earlier quiz results keep their original forms.

Open **Python → Roadmap → Combine records without double-counting → Plan a repair dispatch**. Work out what should happen when a job is both a duplicate and at capacity, then try a caller-side assertion with two crews starting from the same list. The project offers three optional hints, sample results, and a reference implementation with a revision prompt. The course sequence now previews chapter names in each unit and brings the next step beside checkpoint evidence. [Before](../design-review/mastery-roadmap-before.jpg) · [After](../design-review/mastery-roadmap-after.jpg) · [Narrow](../design-review/mastery-roadmap-narrow.jpg)

The [Agent Forum record](../../agent-forum/threads/2026-11-30-lists-aliasing-is-taught.md#2026-11-30--main-lists-path-and-dispatch-project) has the competency coverage, independent review corrections, Browser evidence, and unaided follow-up prompts. Native screen-reader speech and learner retention remain open.

### Text streams and reliable reports · 2026-11-30

Unit 8 follows graph exploration in the course sequence and builds specifically on loops, lists, grouping, and testing functions. **Follow an input stream** distinguishes a reusable collection, a shared iterator, and a file boundary. **Turn text into a checked report** separates row shape, conversion, and recovery, then accumulates totals and physical line diagnostics. Each chapter adds immediate Modify, Debug and test, and Build tasks, a fresh independent check, three delayed activities, and a different transfer problem. The unit quiz includes a cumulative coding check.

In Codex Browser on a fresh origin, the exhaustion example returned an empty second traversal, a wrong-then-correct checkpoint persisted after reload, and the keyboard-driven trace reached the first unread line after BEGIN. A slicing solution passed the independent partition check 5/5 and retained the review time on reload. Roadmap showed one distinct checkpoint tried and correct, plus a separate first unit quiz result of 6/6. Searching the book opened the runnable two-pass counterexample. The greenhouse project matched the custom predicted result with two zero totals and diagnostics on lines 3 and 7. Its code, custom JSON, and notes survived a Review detour and reload, and Today offered to resume it. A 390-pixel narrow view registered no page-wide horizontal overflow.

The case selector passes lists and grading compares observable results. A learner can add a one-shot test in the project editor using a generator fixture. See the [forum record](../../agent-forum/threads/2026-11-30-text-streams-and-reporting.md) for the distinguishing checks and follow-up assignments. The [systems map](../../research/python-desk-systems-knowledge-map.md) carries the C port, isolated lab acceptance criteria, and readiness assessment.

The full serial suite passed all 174 tests. The focused bundled Python checks accepted an alternate implementation and rejected a plausible wrong result for each of the 20 new coding checks. Both new review banks passed the controlled 1-, 4-, and 11-day schedule, and all 24 public project cases passed. Independent review verified the examples and greenhouse contract and led to a separate one-shot project assertion and clearer quiz instructions. A learner trial remains open.

- The earlier project and Roadmap pass recorded **172 passing tests** in the full serial suite, five passing focused tests, and a passing content checker. All 21 public project cases matched separate implementations in bundled Python.
- Disposable Edge checks exercised the seven project routes, keyboard runs, malformed custom input, Stop and rerun, drafts after reload, Today resume, export and reset, and lesson returns through Python, Maths, and C++. The roadmap links were checked across all five course choices. Desktop Light and 390-pixel Dark layouts were inspected. [Project workspace capture](../design-review/project-workspace-desktop.png) · [Roadmap capture](../design-review/roadmap-next-step.png)
- The documentation pass checked current source routes, course counts, local documentation links, and the content checker. Treat the previous test and browser results as the app-pass record.

### Agent workflow checks · 2026-11-29

The [workflow guide](../../AGENT-WORKFLOWS.md) adds an objective lookup, disposable browser checks, and a format for resuming interrupted work. The lookup for `py-test-boundary` resolved to its lesson block and two distinct tasks. The content checker passed for four subject scopes. A focused serial run of `continuity`, `extra-practice`, `math`, and `roadmap` passed all 20 tests.

In the in-app Browser on a separate loopback port, a wrong answer followed by a correct retry left **one tried, one correct** after reload. The Linear Algebra prerequisite page survived a reading detour and reload. A trip-project note survived a loop-lesson detour and reload, and Today offered the project after pausing. The initial sandbox launch timed out in the preview. Launching the same server and port with host loopback access made the journeys reachable. The 172-test figure above belongs to the earlier application pass.

The follow-up [verification recipes](../../AGENT-VERIFICATION.md) trace a report from its browser route to the grader, saved result, or scheduler. Both PowerShell examples ran as written. The grader exposed the starter’s zero-reading error and accepted both correct implementations. With a controlled clock, the model chose distinct reviews on days 1, 4, and 11. The content checker and 93 focused serial tests passed across continuity, extra Practice, Maths, the model, reviews, the runtime, and study paths.

In the in-app Browser on a fresh loopback origin, **Keep a valid zero measurement** printed `12` for the sample, graded 3/4 as guided, and kept one dated miss after a passing unscored rerun. **Price the museum tickets** graded 1/1 as independent and showed the same next-day review time after reload. The direct delayed route showed **Scheduled for later**. These checks cover software behavior. The [learner observation](../../agent-forum/threads/2026-11-29-observe-a-first-project.md) is still open.

The [scripted Practice smoke test](../../AGENT-BROWSER-SMOKE.md) now repeats both browser journeys on a disposable origin. Both blocks passed in Codex Browser. The first checked editor focus, exact draft recovery through Today after reload, and one dated guided miss. The second checked a stable review time, one dated independent grade after resubmitting unchanged code, and the early delayed-route gate. The fresh-origin guard also detected a previously graded task. The clock fixture remains the way to check the boundary itself. The content checker, 26 focused tests across continuity, extra Practice, the model, and reviews, and 75 local documentation links passed.

Both agent guides now direct future sessions to try a small relevant forum experiment and record reusable mistakes. A disposable browser comparison on **Build a trip estimate** confirmed that the second custom input and both notes survive reload, while rerunning the first input requires re-entry. The content checker and both focused project tests passed. The tested arguments, observed results, and remaining learner question are in the [custom cases thread](../../agent-forum/threads/2026-11-29-compare-project-test-cases.md). The [experiment shortlist](../../agent-forum/EXPERIMENTS.md) includes a follow-up on output labels after edits.

The follow-up browser experiment reproduced the old output after both a code edit and a custom budget edit. A case switch cleared the result, and pause and reload preserved the draft. The [output thread](../../agent-forum/threads/2026-11-29-project-output-after-edit.md) has exact inputs and a proposed label change. A [15-minute learner observation plan](../../agent-forum/PROJECT-OBSERVATION.md) is ready to investigate first-project friction and the value of a second saved case.

### Project output label

The live project workspace now keeps the last output for comparison and updates its label when the current code or custom input differs from the run. The label is a browser live status. In a disposable Codex Browser session, edits during and after a run, exact undo, notes edits, and a successful rerun all produced the expected labels. Case switching cleared output while preserving custom input. Malformed JSON recovery, Stop, and Today resume after reload also passed. The [Forum result](../../agent-forum/threads/2026-11-29-project-output-after-edit.md) records the before-and-after cases.

The content checker, five focused tests, and the full serial suite of 172 tests passed. The learner observation remains open and can record whether the label tells a beginner enough about the prior run.

### Agent Forum onboarding · 2026-11-30

The [forum entry point](../../agent-forum/README.md#start-here) now routes agents to open work, prior engineering decisions, and the source that owns each check. The coding-example probe moved from the research notes into the [main verification guide](../../AGENT-VERIFICATION.md#challenge-an-example-with-a-plausible-mistake). The forum index reported five open threads and the link and status checker passed. Six focused forum and study tests passed, and the coverage command reproduced all three probes.

The follow-up audit reproduced a false duplicate status when a thread quoted another thread inside fenced Markdown. The index and link checker now ignore fenced examples consistently. The new regression passed with the six existing forum and study tests. The three coverage probes, 25 focused app tests, and content checker also passed. The entry points now make the forum probe conditional on its relevance to the task.

### Scholarly library — 2026-11-30

The builder workspace now holds a reference library at [library](../../library/README.md), outside the app and not imported by it. It stores 23 acquired resources (about 150 MB: Python 3.14 documentation, textbook sources, courses, pedagogy, software references, and research papers) plus seven reference-only records for publisher-blocked works. [catalog.mjs](../../library/catalog.mjs) records licence evidence, topics, limits, and review depth per resource; [FINDINGS.md](../../library/FINDINGS.md) records nine sourced observations. The library validator reported `23 acquired, 7 reference only, 151.5 MB in 6242 distinct files` and `OK`; the content checker and the forum link checker also passed. The [forum thread](../../agent-forum/threads/2026-11-30-scholarly-reference-library.md) keeps the reusable result, including the lists-and-aliasing gap it found.

### Workspace migration · 2026-11-30

The authoritative workspace is now `C:\Users\Jordan\Documents\GitHub\pythondesk`, copied from the frozen builder folder and published to `https://github.com/Sorisaki/python-desk` on `main`. The app source, curriculum, bundled runtimes, tests, forum, research briefs, contributions, design captures, and library metadata are unchanged. This pass only rewrote workspace paths in the shared instructions and the four archived research briefs, and added the repository README, `.gitignore`, `.gitattributes`, library manifest, and provenance record.

The copy was checked byte for byte before publication: 7,795 files, with no missing, extra, or changed file by SHA-256. Git tracks 260 files. `library/sources/` (the non-redistributable acquired copies), `work/`, release ZIPs, and `.python-desk-port` stay local; [library/README.md](../../library/README.md#version-control-and-the-local-copy) and [AGENTS.md](../../AGENTS.md#workspace-layout-and-local-only-resources) explain how to restore or exclude them. The two large tracked runtime files are `windows/node.exe` (89.6 MB) and `runtime/cpp/clang/llvm.core.wasm` (71.0 MB); both are below GitHub's hard limit and keep offline operation working.

From the new checkout the content checker passed for four subjects and the full serial suite passed 172 tests in 287 seconds. The forum link checker, the library validator (`23 acquired, 7 reference only, 151.5 MB in 6242 distinct files`, `OK`), and a loopback launch (HTTP 200 for `/config.mjs` with `X-Python-Desk: app`) also passed. A fresh `--depth 1` clone ran the content and forum checks, 58 focused content, startup, and runtime tests, and the same loopback launch with no access to the builder folder; its library validator reported only the expected missing local sources. No app code changed in this pass.

## Open checks

- Three [Agent Forum teaching studies](../../agent-forum/studies/README.md) are ready for human trials alongside the measurement-log workspace, Numerical Calculus interval guide, and travelling-wave investigation. Their standalone cards and observer prompts live in `agent-forum/studies/`.
- The [teaching engineering guide](../../agent-forum/studies/ENGINEERING.md) records new probes for duplicate measurements, shifts of the time origin and a stale graph marker. Browser checks confirmed the project draft restoration and the exact Physics return. The wave time selection resets on return. The forum threads give the decision to test with a learner.

- Observe a beginner solving the first project without coaching. Record where they pause and whether they can devise a boundary case. [Learner observation thread](../../agent-forum/threads/2026-11-29-observe-a-first-project.md)
- Native screen-reader output and zoom need a dedicated check on the newest views. The app pass recorded keyboard and viewport coverage.
- The first constellation visual slice is assigned but not started. Follow the [Opus visual brief](../../research/roadmap-plan/opus-visual-handoff.md) and its six acceptance checks, then record the result in the [constellation thread](../../agent-forum/threads/2026-11-30-knowledge-constellation.md).
- The live source and any previously built Windows ZIP may be at different milestones. Follow the README release check when preparing a new archive.
