# Current-state audit · 1 December 2026

**Verified** applies to the observations in each table labelled Verified. **Inferred** marks decisions or consequences drawn from them. **Unknown** marks missing evidence. Paths starting with `public/`, `tests/`, `tools/` or `runtime/` are relative to `outputs/python-tutor/` throughout this folder. Other paths start at the repository root unless linked. Evidence applies to the [observed working tree](evidence/checkout.md).

## Fragile zones in order of consequence

| Priority | Verified observation and owner | Inferred consequence |
|---|---|---|
| 1 | `roadmap-graph.mjs` (in public), `atlasGraph`, filters missing edge endpoints and missing featured units **before** the current roadmap test iterates them. A Map keyed by ID also hides collisions on lookup. The growth test compares two graphs built with the same current anchors. | A green test can accompany a vanished connection, missing unit alias or moved sky. Validate raw declarations and pin coordinates independently. |
| 2 | `roadmapEvidence` counts distinct current checkpoint keys with graded responses. Correct excludes self-review. Current-form practice submissions can advance the sequence after a version change. `applicationReadiness` requires specific eligible evidence. | Reusing a completion count to grant access or award proficiency changes the meaning of historical work. |
| 3 | `todayPlan`, `recommend`, `nextRoadmapStep` and Learn position answer different questions. One wrong checkpoint followed by reload gave 1/51 tried, zero verified, Resume to `expressions-values` and Study next to `expressions-order`. | An apparently tidy “next” helper can lose the learner’s place or displace a due review. Use named queries for distinct intents. |
| 4 | Both Maths courses share one course object, path and storage scope. Membership filters select different units. Optional extensions and unlinked tasks exist. The assembled Python bank has 39/185 tasks without a resolvable main objective, C++ 50/65, Maths 0/12 and Physics 0/19. | A lookup by path, skill name, display title or first Maths result can put learners in the wrong place. Omit unresolved links. |
| 5 | Course picker options and current-value logic encode destinations separately from the graph. Textbook search returns headings and glossary matches. Atlas search returns nodes, units and main lesson blocks. `public/app.mjs` dispatches by path plus hash and `focusRoute` interprets route segments. | One global search index or changed fragment can silently lose book deep links, attempts, return context or keyboard position. |
| 6 | At 1366 × 768, 7 of 12 measured independent edge crossings were in the systems window, 3 edge/label contacts involved Operating systems, and no two measured labels overlapped. Atlas CSS is dark in both themes. The smallest region headings scale to 7.46 CSS px. | Geometry and size need separate checks. Merely brightening the palette will leave small type and intersections. [Measurements](visual-quality.md) |
| 7 | The server exposes a file allowlist, a separate runner and a build digest. Content tests import directly from disk. Initial sandbox HTTP tests failed; host-loopback tests worked. | A green module test does not establish browser delivery. Do not “fix” CSP, ports, workers or tests to make a preview pass. |

## Curriculum and evidence

**Verified.** `public/tracks.mjs` assembles base Python/C++ courses, bridge and extension units, overrides Practice objectives and hints, and registers Maths and Physics. `public/course.mjs` builds ordered units with `members` chapter IDs, chapters with ordered main `blocks` and optional material, and chapter/unit quiz forms. `objectiveFor` indexes main blocks by ID via a scan. `lessonLink` uses chapter id@version and an optional bare block ID. `quizLink` may include an attempt ID. `public/bank.mjs` supplies `taskKey` (id@version@variant). Titles and captions are mutable. An authored task-to-objective link is distinct from a skill requirement.

| Verified graph course ID | Units | Chapters | Main blocks | First unit ID |
|---|---:|---:|---:|---|
| python | 8 | 17 | 51 | fundamentals |
| cpp | 4 | 9 | 27 | cpp-fundamentals |
| linear | 1 | 1 | 3 | math-unit-linear |
| calculus | 1 | 1 | 3 | math-unit-calculus |
| physics | 10 | 10 | 36 | physics-motion-unit |

**Verified.** `public/learn-model.mjs` builds `prefix + 'learn.'` keys for position, checkpoints, results and versioned quiz/checkpoint drafts. A chapter visit can mark a node in progress without an answer. A unit completes only with a nonempty sequence, all listed chapters resolved, all main checkpoints tried and all current listed quiz forms submitted. Zero correct is compatible with completion. Course completion aggregates unit status. First scores and objective correctness have their own records. `public/model.mjs` separates first eligible independent evidence, coached work, retries and scheduled reviews. Skill `requires` informs recommendations through recent independent passes. It is not a map-wide lock. `public/math-model.mjs` uses a correct matching first Maths item plus an eligible independent Python pass or diagnostic for a fresh application. Reading and guided work stay open. Delayed Practice and the capstone follow-up have independent timing policies.

**Verified.** `public/app.mjs` uses localStorage scoped to browser origin and subject, including events, settings, generation, UI and task drafts. Python uses `python-desk.v1.`, other tracks `python-desk.<subject>.v1.`. Both Maths strands use `python-desk.math.v1.`. Export/reset belong to their owners. Project drafts and dated grades have separate meaning. There is no built-in sync/import in the learner README. No packet requires a migration.

## Global roadmap

**Verified.** `public/roadmap-graph.mjs` derives five courses from four tracks and Maths strands. `featuredUnits` names Algorithms and Data structures inside Python. Ten `planned` nodes follow the systems brief. `connections` declares 23 rationales, `pathways` three named subsets. `anchors` assigns x/y, label side and family. Canvas extent is initially 1120 × 608. Unpositioned new courses append in columns of four. `atlasSearch` token-matches all query words against title/context, returns the total separately and at most 14 matches by default. No generic graph of concept-to-concept strict prerequisites exists here.

**Verified.** `public/roadmap.mjs` reads Learn stores once per course per render via a local cache, derives course rows, next step and draft suffix, and delegates access to the Maths model. `public/roadmap-atlas.mjs` generates inline SVG anchors, quadratic paths, an HTML Index grouped by family and a shared inspector. Filter controls combine pathway and availability. Following a destination can clear conflicting filters. Selection and study position differ. Camera state, filters and previous node states live in the atlas closure. A newly observed completion earns one 850 ms outline animation and a persistent symbol/status; the Index uses text. On reload there is no transition history. [Visual and input details](visual-quality.md)

## Sections and candidate points of integration

| Verified owner / current purpose | Inferred bounded integration |
|---|---|
| `public/app.mjs` — `route`, `renderToday`, `todayPlan`. Empty root opens Today. Due reviews, drafts, saved lessons, quizzes and projects each retain a direct path. | Attach a graph **course-order** recommendation as a distinct optional action. A default landing change requires the daily-loop study. |
| `public/learn.mjs` — `renderLesson`, quizzes, breadcrumbs and exact block return. `public/project-ui.mjs` and field studies have return tokens. | Locate the main block’s unit in the structured roadmap. Preserve existing return links and focus. |
| `public/app.mjs` — `renderPractice`, `renderProgress`. Progress shows independent capabilities, per-skill results, schedules and a local Practice list; Maths has a separate view. | Locate a mapped exercise by actual objective. Link a skill’s own chapter to its unit without relabelling evidence. |
| `public/python-textbook-data.mjs` — `searchBook`, `sectionForBlock`; Python Course book reads, glossary, sources. Maths/Physics have companion books. Search investigation is a taught algorithms activity. | Retain scoped search and exact headings. Reuse unit destination construction in atlas search first. No search query becomes learner evidence. |
| `public/index.html` course picker and `public/app.mjs` `render` set course choices and values; `roadmapCourses` independently lists courses. | Verify values and group/order before deriving picker membership. A new course needs manual routing and server review beyond a fallback star. |
| `public/math-ui.mjs`, `public/math-model.mjs` and `public/roadmap.mjs` — common eligibility model, different displays. Projects, field studies, Physics bridges and capstone are special activities. | Reuse readiness readouts and authored return paths. Never infer new requirements from decorative edges. |
| `library/README.md`, `library/catalog.mjs` — author reference collection. Local copies are excluded. | Authors may use provenance during content review; do not import the acquisition catalog into the learner app. |

## Architecture and history

**Verified.** Native ES modules and HTML strings render into `main`; hash changes rerender and restore focus. `public/style.css` provides the rail, breadcrumbs, buttons, cards, status and theme tokens. `public/roadmap.css` owns the atlas shell. Windows ships Node, Pyodide and Clang/WASI. `start.mjs` serves app and worker assets on separate loopback origins, with per-origin CSP and explicit file maps. `public/runner-client.mjs`, `runtime/bridge.mjs`, workers, harness and C++ engine enforce execution boundaries. No frontend compile, dependency installation or app lint command was found. Exact verified commands are in [checks](checks.md).

**Verified.** Prior decisions and captures are in `outputs/python-tutor/AGENTS.md`, `HANDOFF.md` and the Knowledge constellation Forum thread. `research/python-desk-systems-knowledge-map.md` proposes future studies. `research/python-desk-learning-roadmap.md` records historical rationale. The handoff’s current nine projects supersede the historical seven-project report; the old library figure of 23 acquired differs from the validator’s 49 today. The workflow probe’s “Python → Roadmap → Study this block” now needs a course detail or the atlas action. The old six-chapter core test and 17 assembled Python chapters describe different layers.

**Verified.** SQL and Source reasoning pilots are intentionally inactive, covered in `tests/studio.test.mjs`, with a 404 assertion for the pilot module in `tests/http.test.mjs`. `searchSections` has test callers while the interactive book uses `searchBook`. **Unknown.** External use of legacy functions and saved links. No dead-code removal is justified by this audit.

**Unknown.** Learner interpretation of edges and completion, native assistive technology speech, native 200% zoom, physical pinch input, browser frame times at scale, and whether map-first improves daily study. Historical reports of these journeys have their own dates. [Spikes](spikes/README.md)
