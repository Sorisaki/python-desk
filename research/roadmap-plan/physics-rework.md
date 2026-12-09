# Physics course rework: plan

- **Issue:** #103 (`agent:claude`), continued by this plan. Physics prose and worked problems shipped in PR #104; this plan supersedes the rest of that scope.
- **Status:** Approved 2026-12-09 (PR #106 merged). Revised the same day: see [section 0](#0-revision-2026-12-09-opus-review), which replaces the batch table and order below. Batch 1 is built on `claude/project-thread-phawop`.
- **Grounding:** [library/guides/physics-mechanics-waves-em.md](../../library/guides/physics-mechanics-waves-em.md) and the catalog IDs it cites. Book text stays local. Examples below cite catalog IDs only.


## 0. Revision, 2026-12-09 (Opus review)

The merged plan has the right principles but three gaps against what Jordan asked for. Jordan chose the reordered sequence below on 2026-12-09.

1. **Too few exercises, and the plan accepted it.** The course has 22 written problems plus a quiz of 3–4 items per chapter. A good algebra-based textbook has 40–80 problems per chapter. The old table listed "exhaustive problem count" as a gap the plan leaves open. Jordan asked for ample exercises with expert, first-principles guidance, so this is now batch 2. It is also what the mastery and exam model (PR #108) needs, because it spends fresh checks.
2. **Python came fifth.** Jordan asked for tight Python–Physics integration and chose Pyodide. The bundled Pyodide runs in Node tests too (`tests/physics.test.mjs` already loads it), so simulations can be checked numerically in CI. Simulations move to batch 3. Every problem-set batch also carries one "compute it" problem per chapter that uses a skill from the Python course.
3. **The misconception data had no shared home.** Diagnostics now write to one catalog, `public/misconceptions-physics.mjs`, in the shape agreed with the tutor thread (`phys.<id>`: belief, model, sources, confront, prereq, plus appeal and breaker). Spaced review, the tutor and mastery can all read the same tags.

Smaller corrections: B1 now probes each misconception twice, before and after the chapter, in different situations (misconceptions are context-bound, which is the FCI's central finding). It asks for confidence, so a confident wrong answer (a settled belief) is told apart from a guess (a gap); this follows the certainty-of-response idea of Hasan, Bagayoko and Kelley (1999), cited from memory and not yet in the catalog. B2's fading becomes backward fading with a self-explanation prompt at each faded step (`chi-1989-self-explanations`), not "blank the last two steps".

### Revised batches

| Batch | What it adds | Done when |
| --- | --- | --- |
| **B1. Misconception diagnostics** (built) | 3 pre and 3 post items per chapter (60 items, 52 catalogued misconceptions). Every wrong option names a misconception; feedback gives the belief, why it is reasonable, what breaks it, the expert idea, and the lesson that repairs it. Confidence rating. Answers saved under `python-desk.physics.v1.diagnostics` and included in Export. | `tests/physics-diagnostics.test.mjs` and `browser-tests/physics-diagnostics.spec.mjs` pass. |
| **B2. Problem sets with expert coaching** (3 PRs: Mechanics, Waves, E&M) | About 8 graded problems per chapter on a ladder: warm-up, standard, two-principle, context-rich, and one challenge with a limiting-case or estimation check. Each problem's hints follow one expert sequence: picture and system, principle and why it applies, symbols before numbers, solve, check units, signs, limits and size. One "compute it" Python problem per chapter. | Each answer is recomputed in a test, one plausible mistake per problem fails, and every problem has an objective and new ID. |
| **B3. Python simulations in Pyodide** | Euler and semi-implicit Euler labs: a launched ball with drag, a mass on a spring, RC charging, and a planet orbit. Predict, run, compare with the analytic answer, then break the model (time step too large, energy drift). | Tests run the labs in Pyodide, match analytic results within tolerance and show the failure at the broken step. |
| **B4. Backward-faded examples with self-explanation** | One faded example per block, steps removed from the end first, each blank paired with "which principle justifies this step?" | Answers recomputed in tests. |
| **B5. Estimation and ranking** | Fermi estimates and ranking tasks with stated tolerance. | Tolerance rules tested. |
| **B6. Representation switches** | Linked graph, diagram and equation for 10 central ideas. | Figures registered with `places` and text alternatives. |
| **B7. Spaced retrieval** | Delayed items, including diagnostic misconceptions the learner held, scheduled through the shared spaced-review model. | Uses the shared learner model; no new evidence identity. |
| **B8. Accessibility** | Screen-reader text and keyboard control for every figure; browser tests. | CI passes; native screen-reader check stays open for Jordan. |

The section 3 table below is kept as the original record.

## 1. Where the course stands (checked on main, 64fe85c)

- 10 chapters, 36 blocks in three strands: Mechanics (4 units), Waves (2), Electricity and magnetism (4).
- Each block: a one-paragraph opener, a **Predict before reading on** prompt, worked reasoning, one three-option checkpoint, and one written transfer problem (`physics-problems.mjs`, 22 problems). Python labs are optional (`physics-routes.mjs`).
- Figures exist for the main visual ideas (`physics-figures.mjs`, `physics-visuals.mjs`).
- Gaps against the evidence:
  1. **Misconceptions are tested only once per block.** Each checkpoint has one plausible-wrong option. There are no diagnostic sets that target one named misconception across several contexts, which is how the FCI and concept-image work measure it (`hestenes-1992-fci`, `tall-vinner-1981-concept-image`). The FCI instrument's distractors encode the common Newtonian ideas (for example, the heavier ball falls faster, item 1).
  2. **Worked examples do not fade.** Every example is fully worked, and no practice step withholds steps. Fading is in the evidence base (`paas-2020-clt`) but not in the course.
  3. **Few representation switches.** Most figures show one representation. Translating between a graph, a diagram, and an equation is the known hard step (`ainsworth-2006-deft`, restricted, so read the abstract only until a copy is found).
  4. **No estimation or ranking tasks.** Redish's estimation and ranking items (`redish-2003-physics-suite`, read-only, acquisition pending) are missing.
  5. **Python is a side lab, not part of the reasoning.** Only the displacement lab, the wave-arrival lab, and the torque and overlap labs use code. Nothing runs a simulation whose result the learner must predict, then test by breaking the model.
  6. **Retrieval is limited.** Practice has single-chapter tasks, and there is no cross-unit spaced review or interleaving across the strands.
  7. **Accessibility of figures is untested.** The figure kit has a description, but screen-reader output has not been checked.

## 2. Principles the rework follows

These are the design rules. Each one cites its source, and each batch below says which rule it applies.

- **Diagnose before you teach.** Open a unit with a short diagnostic whose options are named misconceptions, then explain the one the learner chose. Source: `hake-1998-interactive-engagement` (interactive engagement roughly doubles normalized gain on concept inventories versus lecture alone), and the FCI instrument itself (`hestenes-1992-fci`, whose item distractors name the misconceptions).
- **Predict, observe, explain.** Keep the existing Predict prompt and add a visible observation step where the figure shows the answer. Source: `crouch-2004-demonstrations`. Already partly in place.
- **Expert problem solving is explicit.** Every worked example shows the expert's sequence: describe the situation, pick the physics principle, execute with symbols, then check the units and limits. Source: `chi-1989-self-explanations` (restricted; self-explanation prompts to tie each step to a principle).
- **Fade, then transfer.** Worked example, then a partly worked example with blanks, then an independent problem, then a transfer case in a new context. Source: `paas-2020-clt`, `gick-holyoak-1983-analogical-transfer`.
- **Three representations for each idea.** A picture, a graph or table, and an equation, linked by the same numbers. Source: `ainsworth-2006-deft` (restricted), `wittmann-1999-mechanical-waves`.
- **Estimate and rank before you calculate.** Use Fermi estimates and ranking tasks with a stated tolerance. Source: `redish-2003-physics-suite` (acquisition pending).
- **Break the model on purpose.** Each simulation includes a case where the model fails, such as a time step that is too large, or a force law that is not valid at high speed. Source: `podolefsky-2010-phet` (abstract only), the existing grading-case practice in `AGENTS.md`.
- **Retrieve across units.** Spaced, interleaved review is built into the course, not left to the learner. Each unit gets delayed items from earlier units.

## 3. Batches

Each batch is one PR that can be reviewed on its own. Each batch passes the existing gates: `tests/physics.test.mjs`, `tests/lesson-notes.test.mjs` (a new block needs a note), and `tools/lesson-audit.mjs --lesson <id>`. No existing task, checkpoint, quiz, block, or route ID changes. New tasks get new IDs. Evidence stays in the course's history, not in the learner's records.

| Batch | Principle | What it adds | Done when |
| --- | --- | --- | --- |
| **B1. Misconception diagnostics** | Diagnose before you teach | One 3–4 item diagnostic per unit (10 units). Each distractor names a misconception, such as motion needs a force, or a current is used up in a resistor. A feedback note explains the misconception. | Every unit has a diagnostic; the test checks that every distractor has a named misconception. |
| **B2. Fading worked examples** | Fade, then transfer | For each of the 36 blocks, a partly worked example with blanks in place of the last two steps. | Every block has one faded example, and its answer is recomputed in a test. |
| **B3. Representation switch** | Three representations | A graph, diagram, or table with a linked equation for 10 central ideas (for example, velocity from position graph, field lines from charges). Reuses `figure-kit.mjs`. | Each figure is registered with `places`, and each has a text alternative. |
| **B4. Estimation and ranking** | Estimate first | 2 Fermi estimates per unit and one ranking task per strand, graded with a stated tolerance. | Tolerance rules are tested. A plausible wrong answer fails. |
| **B5. Python simulations** | Break the model | Euler-step simulation labs for motion, a spring-mass system and circuit transients, each with a time-step case that breaks. The learner predicts, runs, and compares with the analytic answer. | The lab runs in Pyodide, matches the analytic answer within tolerance, and fails visibly at the broken step size. |
| **B6. Spaced retrieval** | Retrieve across units | A delayed review set drawn from earlier units, scheduled by the existing learner record. | No new evidence identity. Uses the existing Practice mechanism. |
| **B7. Accessibility and checks** | Accessibility | Screen-reader text for every figure, keyboard control for every figure control, and a browser test for each new figure. | Browser tests pass in CI. Native screen-reader check stays open for Jordan. |

Order: B1 first (it is the cheapest, it tests the principle directly, and it changes no structure). Then B2 and B4 in one PR each. B3 and B5 need more design, so each gets its own PR after a prototype.

## 3a. The self-learner test: better than a textbook in every way

Standing goal (Jordan, 2026-12-09): for a self-learner, these lessons must beat a top textbook on every axis. Each batch below must state what a self-learner gets here that a textbook cannot give, and where a textbook still wins, the batch names the fix or says the gap stays open.

| Axis | Where a top textbook wins today | How the course closes it | Batch |
| --- | --- | --- | --- |
| Feedback on own answers | Almost none; answers appear at the back | Checkpoints and tasks grade on the spot, with a misconception note for each wrong option | B1, B4 |
| Worked solutions to practice | Odd-numbered answers, sometimes full solutions | Each block ships a worked solution, a faded version, and an independent problem | B2 |
| Depth of derivation | Full derivations and proofs | Each block gives one derivation step by step, linked to the principle it uses. Full calculus-based derivations stay out of scope; the guide flags them as a boundary | B2 |
| Reference and search | Index, glossary, exhaustive coverage | Every concept has a stable ID that the course search and roadmap find | Existing |
| Pacing and review | Chapter ends only | Spaced retrieval across units, scheduled from the learner's record | B6 |
| Varied representation | Mostly diagrams and equations | Graph, diagram, and equation linked by the same numbers | B3 |
| Experiment | Almost none | Runnable simulations where the learner predicts and then breaks the model | B5 |
| Accessibility | Varies; PDFs often poor for screen readers | Text alternative for every figure, keyboard controls, checked in CI | B7 |
| Cost and access | Paid, or a library copy | Free, offline, personal use | Existing |

Where a textbook still wins and the plan does not close the gap: exhaustive problem count, calculus-based depth, and print or long reading. The plan says so rather than hiding them. The check is applied to each batch PR's description under **Textbook comparison**.

## 4. Who builds what

- **Claude** writes the teaching prose, the diagnostic distractors, and the worked examples (judgement work).
- **Codex** on Jordan's PC can build the figure and simulation code from a brief, with a review by Claude. Codex is the better choice for B5's numeric checks, since those are test-driven. Codex cannot push, so Claude commits.
- **Jordan** fetches the sources marked restricted below and decides whether B5 uses Python in the browser or stays a Maths-style figure.

## 5. Decisions and asks for Jordan

1. **Approve the plan and the order (B1 first).** Recommended.
2. **Restricted sources (received 2026-12-09, local only):** Jordan supplied `hestenes-1992-fci` (the FCI instrument), `chi-1989-self-explanations`, and `ainsworth-2006-deft` (the DeFT framework). Copies sit in the gitignored `library/restricted/`. The FCI file is the test itself, not a taxonomy paper, so B1 uses its item distractors.
3. **B5 direction: decided 2026-12-09.** Jordan chose Pyodide, so batch 5 runs Python simulations in the browser. Plan approval and the batch order are still open.

## 6. Verification for this PR

- This PR changes only this file. No learner-facing change.
- Check: `node outputs/python-tutor/tools/prerequisite-coverage.mjs` (no new gap introduced by this plan, since no lesson changed).
- Checked against the local restricted copies: DeFT's translation and graphical-constraining framing (Ainsworth 2006), the self-explanation focus and the principle-linking claim (Chi 1989; confirmed from the abstract of the full scanned copy, pp. 145–146, which has no text layer), and the FCI item distractors.
- Not verified: the Pyodide timing for B5; Chi 1989's results tables (only the abstract and introduction were read).
