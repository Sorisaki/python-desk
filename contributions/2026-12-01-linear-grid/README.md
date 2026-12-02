# Where the unit arrows go — isolated linear algebra investigation

**Status:** integrated 2026-12-02 as the `grid` figure in [math-figures.mjs](../../outputs/python-tutor/public/math-figures.mjs) (lesson block `math-matrix-rows`, textbook part `row-column-views`), unscored. This folder stays as the research record; the live copy is an ESM port with the same model and tests.  
**Base:** main at `751983dad93802d7382c1aea950bc460ceb4fc76` (2026-12-01 polyglot guidance).  
**Branch:** `experiment/2026-12-01-linear-grid`. Initial prototype commit `28d4868fd177e4a4537a54d8072e351dc5760173`; the follow-up commit contains this handoff, the contrast correction and browser recipe.  
**Owning discussion:** [Agent Forum thread](../../agent-forum/threads/2026-12-01-linear-grid.md).

## Learning objective and scope

Given a two-by-two matrix in row notation and a column vector, predict and explain its image as a weighted sum of the images of the two standard unit vectors. Change one column and predict when the output will be unaffected. This is an unscored complement to the existing `math-matrix-rows` objective, not a new assessment. The learner should already be comfortable with signed coordinates and scalar multiplication. No determinants, eigenvectors, composition lab, arbitrary precision, free-form execution, or new assessment identity.

Existing [Maths lesson](../../outputs/python-tutor/public/math-linear.mjs) and [book](../../outputs/python-tutor/public/math-book-linear.mjs) already explain row products, column combinations and isolating a channel. The row-column-views section uses a three-input soundboard example. The [book renderer](../../outputs/python-tutor/public/math-textbook.mjs) uses inline SVG and a study figure for composition, while the Maths guides already connect the row lab to Python. The source inspection found no interactive transformed grid in these inspected paths; this does not establish that no other visualization exists anywhere in the repository. The proposed insertion point, only after validation, is after row-column-views, before shape-check. Do not replace the three-channel example or scored practice.

## Design and technology decision

The experiment uses native range and number inputs, original HTML/CSS and two SVG views, with a pure bounded mathematical model. The coordinate system stays fixed relative to both panels for a given matrix; it rescales both panels together when needed. Lines of a finite square source patch map to line segments (or points for collapsed directions). The standard basis vectors in the input become matrix columns in the output. The learner chooses a vector, predicts two coordinates, reveals the output arrow and numeric decomposition, then changes one column to find an invariant input. The prediction is not a grade. Inputs and coefficients are integers in [-2,2]; result components therefore belong to [-8,8]. This restriction makes arithmetic tractable and exhaustive testing possible; the mathematics itself applies to real coefficients too.

The display prioritizes comparison rather than decorative animation: equal scales, two adjacent graphs on wide screens, column-specific hue and solid/dashed styles, a heavier vector, visible numeric equivalents, and one reveal. No timing-dependent animation or pointer-only gesture. Colliding/zero vectors can overlap; text preserves their distinct coordinates, but graphical ambiguity still needs review. The scaled contributions are shown in the equation, not drawn as a separate graphical decomposition. Future iteration should consider drawing the tip-to-tail sum only if learners need it.

| Approach | Evidence and suitability | Costs / decision |
| --- | --- | --- |
| Native SVG + small JS model (chosen) | Existing app uses SVG; ten segments and three arrows per view, exact bounded arithmetic, native inputs, no library load. Model validated below. | Bespoke axis/arrow rendering and accessibility require maintenance. No browser performance or learning comparison yet. |
| JSXGraph | Official docs describe SVG/canvas geometry, dynamic dependent constructions, keyboard/ARIA support and homogeneous-coordinate transformations. Could simplify true draggable constructions, snapping and constraints. | Not installed or tested. Adds vendoring, version/licence verification, rendering integration and keyboard parity checks. Its coordinate order is (z,x,y), not our simple column pair; singular transforms need a direct test. No demonstrated gain for six discrete inputs. Revisit for a genuinely richer construction. |
| Manim Community | LinearTransformationScene is explicitly designed for transformed grids and vectors; could produce carefully sequenced animation as an offline build artifact. | Authored animation alone cannot respond to arbitrary live choices. Build environment, media size, offline packaging, captions/text alternatives and playback need validation. No rendering trial. Compare only if staged motion proves educationally important. |

This is an evidence-supported **provisional** dependency decision, not a measured head-to-head comparison. No additional runtime dependency, CDN, worker, Python execution, MathJax, package install, learner storage, application route, or launcher change. Do not infer that JSXGraph or Manim are generally unsuitable. A scientific numeric/symbolic package is unnecessary for exact two-by-two bounded integer multiplication; revisit for a task where exact symbolic algebra or numerical methods matter.

## Reference-only source register

Accessed 2026-12-01; source identity, review depth and reuse limits recorded in the spirit of the [scholarly library](../../library/README.md). No source copy acquired or redistributed, no catalog/manifest claim, no external runtime fetch. Do not put acquired source material in Git. Only original explanation, code and diagrams were written here.

| Resource / canonical URL | Reviewed claim and use | Rights / provenance |
| --- | --- | --- |
| Grant Sanderson / 3Blue1Brown, [Linear transformations and matrices](https://www.3blue1brown.com/lessons/linear-transformations/) | Lesson-level reading: track the standard basis and reconstruct an arbitrary vector using its coordinates; keep the origin fixed. Use the principle, not copied narration, artwork or lesson sequence. | Reference only; not assuming a licence for videos or site assets. |
| Georgia Tech Interactive Linear Algebra, [Linear transformations](https://textbooks.math.gatech.edu/ila/linear-transformations.html) | Section-level verification of standard matrix columns as images of coordinate vectors. Matches the existing textbook source family. | Reference only; no reproduction; check the edition's licence before reuse. |
| JSXGraph developers, [official docs](https://jsxgraph.org/docs/) and [Transform reference](https://jsxgraph.org/docs/Transform.html) | API/documentation reading: interactive board, rendering choices, keyboard/ARIA facilities, homogeneous transformations (z,x,y). No implementation trial. | Official docs and [repository](https://github.com/jsxgraph/jsxgraph) identify MIT/LGPL dual licensing. If adopted pin version and preserve chosen licence and notices; no dependency acquired. |
| Manim Community, [LinearTransformationScene](https://docs.manim.community/en/stable/reference/manim.scene.vector_space_scene.LinearTransformationScene.html) and [documentation](https://docs.manim.community/en/stable/) | API-level reading: animation of vectors/planes under linear transformations. Existing library catalog ID manim-community, pinned commit 637c86fd63af247eee6adde55fb9280a8e2ac422, already lists documentation locally. No animation built or local scholarly copy accessed here. | MIT per official documentation and existing catalog. Distinguish engine licence from media/content rights. |
| W3C WAI, [Complex images](https://www.w3.org/WAI/tutorials/images/complex/) and [Images in designer modules](https://www.w3.org/WAI/curricula/designer-modules/images-and-graphics/) | Documentation-level reading: provide equivalent information beyond the diagram; meaningful non-text graphical contrast. | Reference only; no copied graphics/text. |

These sources justify design choices and mathematical definitions, not a causal learning effect. The visual comparisons and prediction activity are hypotheses for learner testing.

## Files and boundaries

- `index.html` — standalone lesson, native inputs and explicit reveal.
- `model.js` — `LinearGrid.transform(A,v)`, `frame(A,v)`, `screen(point,extent)`; input validation, integer arithmetic and geometry. Classic script so it can run in a standalone page; only isolated global `LinearGrid`. Do not import this global into the app unchanged.
- `lab.js` — DOM rendering from one state, computed text and drawing, stale-answer invalidation. No innerHTML, network, storage, runtime execution or app imports.
- `lab.css` — scoped by isolation, light/dark, native focus, responsive layout.
- `model.test.mjs` — Node test runner, no npm dependency.
- `browser-smoke.py` — optional verification harness using existing local Playwright if available; never an app dependency.
- This README and forum thread — research, observed checks, integration gate.

## Mathematical verification

The row formula is (ax+by,cx+dy); independent oracle walks along each column one signed integer unit at a time. The matrix maps the zero vector to zero. Cases independently specified before execution:

| Rule A (rows) | v | Expected Av |
| --- | --- | --- |
| [[1,0],[0,1]] | (2,-1) | (2,-1) |
| [[2,0],[0,-1]] | (-2,1) | (-4,-1) |
| [[1,0],[0,-1]] | (1,2) | (1,-2) |
| [[1,1],[0,1]] | (1,2) | (3,2) |
| [[0,-1],[1,0]] | (2,-1) | (1,2) |
| [[1,2],[1,2]] | (2,-1) | (0,0) |
| [[0,0],[0,0]] | (2,2) | (0,0) |
| [[2,-2],[-2,2]] | (-2,2) | (-8,8) |
| [[2,-1],[1,0]] | (1,2) | (0,1) |

The last case distinguishes rows/columns: the transpose wrongly gives (4,-1). A zero output and a collapsed line are valid, not errors. The test checks invalid/ragged inputs including sparse vectors, nonintegers, out-of-range entries, NaN and Infinity. It checks hand-derived endpoints and signed screen coordinates, all 625 matrices x 25 vectors = 15,625 outputs against the independent oracle, and 12,500 grid endpoints against the oracle and viewport bounds. Three deliberately faulty calculation functions (transpose, vertical sign flip, drop second column) each disagree with at least one reference case. This is targeted fault discrimination, not a general mutation score.

**Observed runs:** 14/14 cases in the hosted JavaScript isolate; independently 14/14 Node v22.16.0 tests, 0 failures, in Linux sandbox. The latter used manually transferred copies checked with git hash-object against all five GitHub blob SHAs from the initial prototype commit (exact match). Model and tests are unchanged in the follow-up. Node is not the bundled Windows executable. The prototype source was reviewed; no app suite was executed.

**Browser attempts:** a local Chromium 144 Playwright journey was attempted both as file URL and as localhost HTTP; both returned ERR_BLOCKED_BY_ADMINISTRATOR before loading, not an observed app defect. No screenshots, DOM assertions, actual contrast rendering, screen-reader or layout results. A revised browser recipe is provided but not executed past navigation. Do not relax browser security to make it run here. Use the actual local development environment.

**Contrast correction:** calculated initial grid stroke against panel background after alpha compositing: light 1.86:1, dark 2.71:1. Changed grid stroke to opaque #777f7c and #82939c respectively (computed nominal ratios 3.54:1 and 4.39:1); enlarged tick text to 12 SVG units. This is numeric color analysis, not visual/WCAG conformance certification. Anti-aliasing and overlaps still require inspection.

## Reproduce locally (Astra Extra High)

Start in authoritative local clone; check uncommitted changes first. Create a separate worktree for this branch, do not switch another agent's working tree or force-push. From repository root in PowerShell:

```powershell
git status --short
git fetch origin experiment/2026-12-01-linear-grid
git worktree add --detach ..\pythondesk-linear-grid origin/experiment/2026-12-01-linear-grid
Set-Location ..\pythondesk-linear-grid
.\outputs\python-tutor\windows\node.exe --test contributions/2026-12-01-linear-grid/model.test.mjs
.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check
Set-Location outputs/python-tutor
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/math.test.mjs tests/math-book.test.mjs tests/study-figures.test.mjs tests/http.test.mjs
Set-Location ../..
```

The full repository tests/content/forum checks above have NOT run in this session; use the bundled runtime to confirm. The prototype is not served by the production launcher. For the independent preview, use a disposable local loopback address, serving only the experiment folder (not the repository root). If system Python is available:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory contributions/2026-12-01-linear-grid
```

Open http://127.0.0.1:8765/index.html in an allowed local browser. Stop server afterward. Do not expose on LAN; no app progress origin. Alternatively open index.html directly if the browser permits local script/style loading. In another shell, optional scripted check if Playwright Python and Chromium are already installed:

```powershell
python contributions/2026-12-01-linear-grid/browser-smoke.py
```

Use --executable with a local Chromium/Edge path if the installed Playwright browser is unavailable; no runtime dependency changes are required. Script is an additional reproducible probe, not a replacement for visual inspection.

Manual browser journey, desktop light and 390px dark:

1. Default shear: A rows (1,1),(0,1), v=(1,2). Basis endpoints (1,0),(1,1), no output arrow or answer before reveal. Empty and out-of-range prediction must not reveal.
2. Predict (3,2); reveal. Text and output arrow should agree, scaled contributions (1,0)+(2,2). At viewBox coordinates result endpoint (273.75,117.5). Check axes and row/column labels.
3. Focus second-column horizontal slider; ArrowLeft changes 1 to 0, keeps focus, removes old answer/arrow and clears prediction. Re-predict. Change only prediction after a reveal: answer hides without stale text. Try a deliberately wrong prediction and check neutral comparison.
4. Quarter turn preset with original vector produces (-2,1). Collapse preset with v=(0,2) produces (0,0); inspect points and coincident arrows, ensure text distinguishes them. Test all-zero and maximal matrix manually.
5. Test the explanation prompt with v=(2,0) and two different second columns; same image. Verify keyboard-only path, native labels, announced result via a real screen reader, focus, text alternatives and visual contrast in both themes.
6. Check no external requests (DevTools), no storage writes, no horizontal overflow, reload clears reveal. Inspect screenshots at 1280 and 390 CSS pixels; read rendered tick labels and note if dynamic zoom or coincident arrows confuse comparisons.

## Next adoption gate

Do not merge as production content until local visual/keyboard and existing project checks pass. If browser findings require fixing the rendering, keep fixes scoped to this contribution. A future app adaptation should use a named ESM export, existing theme tokens and math-textbook renderer lifecycle, explicit served asset map and HTTP checks; avoid the global and standalone CSS in live app. No persistence or evidence ID changes. On a separate origin verify the exact Maths route, return/readiness, unchanged progress/export/reset and that new assets cannot be loaded outside explicit allowlists. Full serial suite before release and update app handoff only when a live change ships.

The smallest learning experiment: after confirming the UI, ask a learner familiar with coordinate pairs to predict and explain an unfamiliar non-symmetric matrix by columns, without revealing the worked example. Compare an equivalent static worked figure with this interactive version (counterbalance order or use matched problems; record cue/help and avoid overinterpreting a single learner). Then ask: A rows (2,-1),(1,0), v=(1,2); expected (0,1); what changes if only the second column changes and y=0? Collect first answer, explanation, prompts, and one later fresh problem. This does not establish a causal effect from one session; it may expose usability or conceptual friction. If controls add no explanatory value, prefer simpler static/stepwise material. If dragging, constraints or animation is specifically identified as missing, compare JSXGraph or Manim on the *same* task before adopting.

## Environment disclosure

GitHub read/write connector available; branch and commit verified. Selected ChatGPT Library folder /Python Desk listed no entries; repo is authoritative, not an unmounted Windows tree. No actual Windows checkout, bundled runtime, local scholarly resources or subagent available. Research was done directly with primary-source documentation; no invented delegated results. No production files modified; no merge to main requested or performed.
