# Maintaining Python Desk

Read the [learner README](README.md) for startup and review behavior, and the [current handoff](HANDOFF.md) for the baseline and browser paths. In the repository root, follow the [Agent Forum entry point](../../agent-forum/README.md#start-here) and use a relevant probe if it fits your verification. Record shipped changes and checks in the handoff.

For a task in this repository, the [workflow guide](../../AGENT-WORKFLOWS.md) shows how to trace a lesson objective through the assembled course and reproduce browser journeys on a disposable address. The [verification recipes](../../AGENT-VERIFICATION.md) give runnable examples for investigating the Python grader and core review schedule.

## Find the owning code

| Area | Start here |
| --- | --- |
| Subjects, units, lessons, and Practice | [tracks.mjs](public/tracks.mjs) assembles the active tracks. [curriculum.mjs](public/curriculum.mjs), [cpp-curriculum.mjs](public/cpp-curriculum.mjs), [bank.mjs](public/bank.mjs), and [cpp-bank.mjs](public/cpp-bank.mjs) define the core material. [python-combine.mjs](public/python-combine.mjs) is a complete unit example. [practice-objectives.mjs](public/practice-objectives.mjs) links older core tasks to their lesson; give every new task an `objective` directly. |
| Lesson navigation and topics | [course-contents.mjs](public/course-contents.mjs) builds one part → chapter → lesson list for every course. The Contents panel, the lesson margin, the bar above a lesson and Previous/Next all use it. [lesson-topics.mjs](public/lesson-topics.mjs) holds the Maths topics and their order. A new lesson in Linear Algebra, Numerical Calculus, Discrete Mathematics or Number Theory needs a place there; a new Mathematics for physics topic needs a part. When lessons move, move the matching textbook chapters and `mathNavigation` rows too, then search the lesson, notes and textbook text for references that now point forwards. |
| Python Course book and projects | [learn.mjs](public/learn.mjs) renders lessons and quizzes. [python-textbook-data.mjs](public/python-textbook-data.mjs) maps the book to objectives. [python-course-book.mjs](public/python-course-book.mjs) defines comparisons and briefs. [python-projects.mjs](public/python-projects.mjs) and [project-ui.mjs](public/project-ui.mjs) own public cases and project workspaces. |
| Evidence and next actions | [model.mjs](public/model.mjs) handles Practice history and review timing. [learn-model.mjs](public/learn-model.mjs) handles versioned lesson and quiz records. [roadmap.mjs](public/roadmap.mjs) summarizes those records and uses the canonical Maths readiness rule. |
| Interactive figures | [figure-kit.mjs](public/figure-kit.mjs) defines the figure contract and shared SVG helpers. [study-figures.mjs](public/study-figures.mjs) holds the registry and `lessonFigures`/`partFigures`; [math-figures.mjs](public/math-figures.mjs) holds the Maths figures. Place a figure with its `places` field rather than a condition in a renderer. For reversible experiments chosen from a prediction or the current controls, see the [Intelligent UI pilot guide](INTELLIGENT-UI.md). |
| Guided lessons | [guided-lesson.mjs](public/guided-lesson.mjs) draws long lessons from data, with checks, worked examples, problems and hints. The [guided lesson format](GUIDED-LESSONS.md) covers the order, how to write a check, and how to add one. |
| Maths and Physics | [math-model.mjs](public/math-model.mjs) assembles Maths and defines readiness. [physics-course.mjs](public/physics-course.mjs) assembles Physics. [physics-routes.mjs](public/physics-routes.mjs) defines cross-course returns. Written transfer problems for individual parts live in [physics-problems.mjs](public/physics-problems.mjs). Keep diagrams, annotations, and tables consistent with [physics-visuals.mjs](public/physics-visuals.mjs) and [physics-visual-ui.mjs](public/physics-visual-ui.mjs). |
| Runner and launcher | [start.mjs](start.mjs) owns loopback startup, routing, asset allowlists, and replacing an older running build. [tools/update.mjs](tools/update.mjs) fast-forwards a clean `main` checkout to GitHub before **Start Python Desk.cmd** starts the app; keep that script one parenthesized block so cmd.exe never re-reads it mid-update. The installed Windows app is [launcher/PythonDesk.cs](launcher/PythonDesk.cs), a C# 5 tray launcher built with the `csc.exe` that ships with Windows. It runs [tools/desk-update.mjs](tools/desk-update.mjs) on startup, on every shortcut relaunch via a named wake event, on tray **Check for Updates Now**, and on a background timer (default 90 s, conditional ETag), installing the latest GitHub release file by file (only `start.mjs`, `public/`, `runtime/`, `windows/`, `launcher/` and itself), restarting the local server cleanly without crashing, and rebuilding/relaunching itself when its source changes. [release.yml](../../.github/workflows/release.yml) publishes the next patch release immediately after each merge to `main` that changes packaged app files (gated by [release-gate.mjs](../../.github/scripts/release-gate.mjs)). A new top-level folder that the app needs at runtime must be added to `wanted()` in the updater. [runner-client.mjs](public/runner-client.mjs) connects to the runner. [harness.mjs](runtime/harness.mjs) and [engine.mjs](runtime/cpp/engine.mjs) run Python and C++ exercises. |
| Archived pilots | [pilots.mjs](public/pilots.mjs) retains the inactive SQL and Source reasoning content and its test coverage. |

## Lesson & Exercise Authoring

### Source grounding & originality

- Maths and Physics, including embedded examples and assessments in other tracks, follow [required lesson readings](../../library/README.md#required-lesson-readings). Run `node library/tools/reading.mjs <topic> [purpose]` at the root. Inspect the assigned primary section first. Use only a requested, relevant supplement. Record objective, source, edition, section and supported claim in PR Evidence. Hold affected content if verification fails.
- For subjects outside that list, use `node library/tools/query-library.mjs --domain <domain> --limit 3 "<term>"` and the matching passages in guides and FINDINGS. Follow [local and hosted rules](../../library/README.md#agent-grounding-and-originality-rules). Keep all material original and local copies private.

### Pedagogical design (do not mimic dry textbook order)

- Separate formal rigor from presentation order: lock notation and definitions to one primary source per strand, but introduce a concrete motivating problem, visual investigation, or runnable experiment *before* formalizing.
- Use runnable Python/C++ examples to test edge cases and **break theorem hypotheses**, not only to illustrate happy paths.
- Scaffold practice across a progression rather than jumping straight to hard textbook problems: worked example → misconception/boundary check → faded/computational build → independent proof or transfer problem.
- For a full-length Mathematics for physics lesson, follow the [guided lesson format](GUIDED-LESSONS.md) and its pilot on first-order equations.
- Check [roadmap-prerequisites.mjs](public/roadmap-prerequisites.mjs) so lessons stay aligned with prior mastery and deliberately recall earlier concepts.

### Teaching mathematics through physics

**Owner direction, 2026-12-12.** Aim to make Python Desk the best available resource for a self-learner studying calculus, linear algebra and differential equations through physics. Treat that as a design goal. A passing test suite alone cannot establish comparative learning gains. Carry the goal across agents, lessons, the textbook, visualisations and Practice. Read [the Physics plan, sections 0b and 0c](../../research/roadmap-plan/physics-rework.md#0b-revision-2026-12-10-calculus-and-linear-algebra-throughout-mitharvard-target) alongside the live course. Distinguish planned lessons from routes that actually run.

- Begin with a physical decision. Ask for a prediction, name the observables, units, frame, sign convention and initial or boundary data as needed. Show how a learner could choose the tool before revealing a formula. Each mathematical move should unlock a prediction, simplification or check.
- **Calculus.** Say what varies and what stays fixed. Build a rate from nearby readings or an integral from signed contributions. Give the units, justify the limiting step and test a case where the usual shortcut fails.
- **Linear algebra.** Derive the rows or columns from the physical constraints. Explain the basis choice, interpret each component or eigenvalue, transform back to observable quantities and check an invariant. Change one assumption to show which simplifications survive.
- **Differential equations.** Derive a rate from a balance or force law. Count the independent starting data, check equilibria before dividing, solve, then substitute into both the equation and the data. Contrast an analytic prediction with numerical behaviour where useful. Specify the regime, error or stability boundary.
- Keep the physical picture, notation, diagram, accessible text, calculation and runnable check consistent. Let a learner predict, get feedback specific to the error, retry and solve a changed case independently. Separate exploration from stored evidence. Include a way to repair a missing skill and return to the exact lesson.
- [Physics maths paths](public/physics-math-paths.mjs) feed both the prerequisite index and the in-context links. Reuse [the investigations](public/physics-math-labs.mjs) and [transfer tasks](public/physics-math-practice.mjs) where appropriate. Test the mathematics against an independent calculation, test a plausible wrong model and check both navigation directions, phone layout and keyboard access.
- In the PR, compare the result with the assigned textbook on the same objective. Identify a concrete advantage, a remaining gap and a fresh problem that could distinguish understanding from recall. Report observed evidence separately from hypotheses.

## Expand the educational toolkit (ongoing opportunity)

When designing a new lesson, visual investigation, or computational lab, do not assume the existing handwritten HTML/CSS/JavaScript/SVG approach is the best medium. Preserve it where it works; actively consider specialized packages, other languages, and existing open-source educational techniques when they could improve understanding, visual clarity, interactivity, or computational fidelity. The goal is educational quality, not a larger technology stack. Keep a coherent visual system without forcing every lesson into the same format.

### Candidate investigations, in suggested priority order

These are proposals to evaluate, not approved dependencies or claims that the tools have been tested in Python Desk.

| Capability | Candidates | First useful experiment |
| --- | --- | --- |
| Mathematical animation | [Manim](https://docs.manim.community/) (Python); [Motion Canvas](https://motioncanvas.io/) (TypeScript) | Animate a matrix transformation or a program trace; compare against the existing static or stepped explanation. Manim can generate offline media at build time; do not assume it provides live interaction. |
| Interactive geometry and notation | [JSXGraph](https://jsxgraph.org/), [MathJax](https://www.mathjax.org/), [D3](https://d3js.org/) | A draggable vector or tangent with synchronized equations and keyboard-accessible controls. Compare against the existing Maths figure; check native screen-reader output. |
| Scientific and symbolic computation | [NumPy](https://numpy.org/), [SciPy](https://scipy.org/), [SymPy](https://www.sympy.org/) (Python) | Compute exact eigenpairs and compare numerical results or explore numerical integration error. Check which packages can run in the bundled Pyodide version and how to bundle them offline. |
| Scientific simulations | [SceneryStack](https://scenerystack.org/) (TypeScript, PhET ecosystem), [Three.js](https://threejs.org/), [WebGPU](https://www.w3.org/TR/webgpu/) / WGSL | Prototype a wave or force investigation with linked controls and views; use 3D or GPU computation only where it contributes to learning. |
| Reactive computational notebooks | [marimo](https://marimo.io/) (Python) | Link editable code, parameters, equations and plots in one reusable unscored lab; compare with existing project workspaces and preserve isolation. |
| Graphs and data structures | [Graphviz](https://graphviz.org/), [Cytoscape.js](https://js.cytoscape.org/), [NetworkX](https://networkx.org/) (Python) | Trace a graph traversal or data-structure mutation from actual program state. |
| Assessment and symbolic reasoning | [Hypothesis](https://hypothesis.readthedocs.io/) (Python), [Z3](https://microsoft.github.io/z3guide/), [Lean and Mathlib](https://lean-lang.org/learn/) | Find discriminating grader cases; later, explore constraint-solving and machine-checked proofs. Keep experimental results separate from independent learning evidence. |
| Scholarly documents | [Typst](https://typst.app/docs/) | Generate a well-typeset, offline reference sheet from canonical lesson data rather than maintaining duplicate curriculum. |
| Systems and language laboratories (later) | [Compiler Explorer](https://compiler-explorer.com/), [GDB](https://www.gnu.org/software/gdb/), [QEMU](https://www.qemu.org/), native C/C++, Rust, [Racket](https://racket-lang.org/) | Compare C++ source with assembly or inspect a small isolated Linux guest. WASI is not a native systems environment; do not expose host execution to lessons. |
| Advanced domain-specific tools (as curricula warrant) | [Julia](https://julialang.org/) / Makie / DifferentialEquations.jl, [PyTorch](https://pytorch.org/), [Brian2](https://brian2.readthedocs.io/), [Bevy](https://bevy.org/), [SQLite](https://sqlite.org/) | Evaluate for a specific unmet scientific, ML, neuroscience, graphics, or persistence requirement, not simply to diversify languages. |

### Turn a suggestion into evidence

- Use the [next-step guide](../../agent-forum/NEXT-STEPS.md) and [experiment shortlist](../../agent-forum/EXPERIMENTS.md). For a consequential or recurring limitation, compare the existing approach against one or two credible alternatives, preferably using the same learning objective and a small reversible prototype in a separate worktree or disposable `work/` directory. Routine changes need no exhaustive technology survey.
- Prioritize the first three capabilities above when relevant. If agent delegation is actually available, independent bounded prototypes can be useful; do not assume an orchestrator or invent agent results.
- Evaluate correctness against independent reference cases, meaningful learner interaction, visual clarity in both themes, accessibility, offline reproducibility, maintenance, license and dependency cost. Human learning benefits remain hypotheses until observed. Adopt a dependency only when the demonstrated benefit justifies its cost.
- Prefer reusable, validated components and narrow language-independent data contracts. Keep mathematical state, explanatory text, code output and graphics consistent. Build-time assets, bundled packages, isolated workers or separately sandboxed services are possible integration paths, not requirements.
- Preserve the offline launch, runner isolation, resource limits, explicit asset allowlists and restrictive content-security policies in [start.mjs](start.mjs). Do not add CDN calls, arbitrary lesson-level execution, unrestricted subprocess access, or blanket policy exceptions. Pin and license new dependencies, include offline assets in packaging, and verify serving and clean extraction before adoption. Native or VM labs need a separately reviewed security boundary.
- Record a dated proposal, comparative evidence, decision, and next reproducible check in the owning Agent Forum thread; use the scholarly library for durable source metadata when appropriate. Promote successful experiments into shared components with focused tests rather than copying bespoke implementations across lessons. Record shipped app changes in the handoff.

## Preserve learning evidence and compatibility

- Keep task IDs, versions, variants, quiz forms, routes, storage keys, and old records readable. Assign a new identity to a substantively new assessment. An editorial revision preserves existing evidence identity. Keep textbook section and heading IDs stable when changing titles.
- Practice links use `taskKey` (ID, version, variant). Exposure follows the ID and variant across versions in `itemExposure`. A version bump alone therefore preserves prior help or grade exposure. Learn uses `contentKey` (ID and version) for quiz forms and checkpoint records.
- Reuse the isolated runners and graders. Give new coding checks a runnable reference and fixtures for a plausible mistake and a correct alternative. Map each quiz item to the objective it measures.
- Keep projects, worked examples, guided attempts, and retakes separate from independent evidence. Three distinct delayed tasks cover the default review cycle. Use canonical readiness and exact return links when adding cross-course work.

## Extend the Knowledge constellation

- For a lesson expansion, use the [objective inventory and worked growth fixture](../../AGENT-WORKFLOWS.md#expand-a-lesson-and-find-its-roadmap-destinations). For shared wayfinding or motion, start with the [course integration contract](../../research/roadmap-plan/course-hub.md) and [Opus visual handoff](../../research/roadmap-plan/opus-visual-handoff.md).

- [roadmap-graph.mjs](public/roadmap-graph.mjs) reads the assembled tracks and Maths strands. Units and lesson search follow existing identifiers and versioned routes. The two featured Python units are aliases for real units. New lessons appear in course details and search automatically. A newly registered course receives a fallback anchor until it merits an editorial position.
- Keep positions stable. Use the editorial anchors to group models, programming, algorithms, and systems. The SVG shows courses, a few featured units, and planned areas at a glance. Course and unit views carry the detailed lesson sequence. Maintain the same destinations and status text in the Index.
- Use `contains` for course membership, `related` for shared ideas, `preparation` for helpful background, and `specialization` for optional branches. Give every added connection a concrete teaching rationale. Cite the [systems curriculum plan](../../research/python-desk-systems-knowledge-map.md) for planned areas and use live unit or lesson IDs for shipped material. Strict application eligibility comes from `applicationReadiness` in [math-model.mjs](public/math-model.mjs).
- Read versioned checkpoint, position, and quiz records through [learn-model.mjs](public/learn-model.mjs). A sequence completes when every listed chapter resolves, every checkpoint has a response, and each current quiz form has a submission. Report verified answers and first scores separately. Use a quiet outline animation on a newly complete map node and a persistent symbol and status label. Honor reduced motion and preserve the symbol in the Index as text.
- Keep the SVG anchors keyboard reachable and use named controls for pan and zoom. Verify the Index and search independently of the visual map. Keep artwork and browser assets offline. Use the Roadmap and Maths tests, the content checker, and the local HTTP allowlist test. The [handoff](HANDOFF.md#knowledge-constellation--2026-11-30) links the visual and interaction checks.
- Graph guards run in the required commands below. `tools/check-content.mjs` rejects broken editorial declarations, a lesson chapter owned by no unit or by several, and cycles in skill requirements; `tests/roadmap-layout.test.mjs` pins the 17 existing map positions. The [roadmap plan](../../research/roadmap-plan/README.md) names the packet behind each guard. [tools/bench-roadmap.mjs](tools/bench-roadmap.mjs) is an optional timed benchmark on a fixed synthetic workload: it exits 1 only on structural drift, and its timings are not a gate. The browser Map and Index parity check (packet R05) runs in CI from [atlas-parity.spec.mjs](../../browser-tests/atlas-parity.spec.mjs); see the [browser test README](../../browser-tests/README.md).
- A featured unit can be drawn as a lesson system in [roadmap-solar.mjs](public/roadmap-solar.mjs): the unit star is the sun, chapters are orbits and main blocks are numbered planets linking to their lessons. Only the composition (orbit sizes, angles, captions, artwork) is editorial. The chart is withheld when chapters or blocks no longer match it, and the lesson map below carries the same numbers, destinations and status text. Selecting a system glides the same map toward it; any manual pan or zoom wins. Algorithms is the only system so far. Before adding one, run the clearance test in `tests/roadmap.test.mjs` with the new composition and compare both themes, a 390-pixel view and reduced motion.
- [roadmap-locate.mjs](public/roadmap-locate.mjs) gives lessons and Practice one location control beside the study trail. It resolves the unit with `unitLocation`, and a drawn lesson system adds the planet and its number from `systemLayout`/`systemNumbers`. A featured unit opens `#roadmap/map/<star>/<block>`, which marks and focuses that lesson. Any other unit opens its course entry, and Practice without an objective opens its course star. It only reads records. Shared colour roles (`--role-*`) live at the top of [style.css](public/style.css), and the map reads their dark values. To remove the control, delete the module, its `start.mjs` entry and the `studyPlace(...)` wrappers in `learn.mjs` and `app.mjs`.
- Each course also has its own picture at `#roadmap/sky/<course>`: a walnut tree whose lessons are stars ([roadmap-course-sky.mjs](public/roadmap-course-sky.mjs)). Its layout comes only from units, chapters and blocks, so a new lesson adds a star without editorial work; `tests/course-sky.test.mjs` checks every course stays inside the frame with no overlapping stars or labels. Star brightness comes from [roadmap-stars.mjs](public/roadmap-stars.mjs), which links a lesson to Practice through `task.objective`. It reads records only. Keep dimming slow, capped and optional: change `HOLDS`, `FADE_DAYS`, `FLOOR` or `RESTING_SHOWN` only with the owner's agreement.
- [roadmap-sky.mjs](public/roadmap-sky.mjs) paints a decorative WebGL2 sky (nebula tinted by family, parallax stars, node glows) under the SVG. It carries no information, redraws only after camera, size or filter changes, and steps aside for missing WebGL2, forced colours, more contrast or a lost context, leaving the SVG sky. To remove it, delete the module, its `start.mjs` entry and the canvas in `roadmap-atlas.mjs`.

## Verify the affected journey

Run the content checker, the focused tests for the changed area, and the full suite for app releases. Use disposable progress for browser checks. Record what actually ran and what is still open.

| What changed | Focused tests in this folder |
| --- | --- |
| Lesson or quiz grading, saved drafts, or Today resume | `tests/learn.test.mjs tests/continuity.test.mjs` |
| Python project cases, lesson returns, or Roadmap counts | `tests/projects.test.mjs tests/roadmap.test.mjs` |
| Roadmap unit lookup, authoring inventory, or a new lesson's destinations | `tests/roadmap-expansion.test.mjs tests/roadmap.test.mjs` |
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
