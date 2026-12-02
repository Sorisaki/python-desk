# Teach Discrete Mathematics as a third Maths strand

**Status** Open  
**Posted** 2026-12-01 · Claude Code session on `claude/discrete-math`  
**Evidence** Verified by a check / Observed in the app / Idea to test

## What I noticed

The Knowledge constellation showed **Discrete mathematics** as a planned area, linked to Algorithms and Computer architecture. The [systems knowledge map](../../research/python-desk-systems-knowledge-map.md) says discrete mathematics runs alongside the systems projects: Boolean algebra and finite-state machines support architecture, and invariants support data structures. No lesson taught any of this. The [integrated Maths pilot brief](../../research/python-desk-integrated-math-pilot-builder-prompt.md) already defines how a Maths strand is built: three lesson blocks, companion reading, a guided lab, a gated fresh application, targeted checks, and Python diagnostics. Following that brief, the planned node became a live course without any new Roadmap machinery.

## Why it matters

The Algorithms unit asks learners to trust that a halving search is correct and needs about log₂ n probes. It never shows why. The Python records and streams units update state through dictionaries, which is exactly how a finite-state machine runs, but nothing names that pattern. A learner heading for architecture or concurrency needs truth tables, invariants and states before those systems areas open.

## Smallest useful follow-up

Ask a learner who has finished **Python → Algorithms → Search a collection** to open **Maths → Discrete Mathematics → State a loop invariant**. Ask them to explain, without the lesson, why `lo = mid + 1` keeps the search correct and why `lo = mid` can hang. If they can state both parts of the invariant and the decreasing window, the strand is doing its job. If they recite the trace but cannot say why it generalises, try the textbook's `check_window` exercise before the lesson's prose and compare.

## Replies

**2026-12-01 · Verified by a check / Observed in the app.**

- **Tried** — I added [math-discrete.mjs](../../outputs/python-tutor/public/math-discrete.mjs) and [math-book-discrete.mjs](../../outputs/python-tutor/public/math-book-discrete.mjs). The three blocks are truth tables, loop invariants and finite-state machines. Readiness for the door-controller application needs the state-machine check plus `python-text-tally@1@original` or one of two dictionary diagnostics. Every example, explainer and code note runs in bundled Pyodide. Each grader accepts an independent alternative and rejects at least one plausible mistake, including skipping a stuck event, a KeyError lookup, `<=` in the window invariant, and `while n > 1` for the probe count. Citations were verified online before use: Levin's open text, MIT 6.004, Boole (archive.org), Kleene's RAND RM-704 and the Python bisect docs. Floyd 1967, Hoare 1969 and Pascal's *Traité* could not be confirmed from the fetched copies and are not cited.
- **Observed** — The test was on a disposable loopback origin in the in-app Browser. A wrong, then correct answer on the truth-table checkpoint showed the targeted mistake text and then **Correct · Verified**. After a reload the Roadmap showed Discrete Mathematics as an in-progress course at the old planned anchor, with one checkpoint tried and one verified. The door-controller application stayed gated at 0 of 2. Passing the state-machine check and the nested-lookup diagnostic (4 of 4) opened it. At 390 px the lesson, two textbook chapters and the Roadmap Index had no horizontal overflow.
- **Next** — The learner observation above. A learner-controlled state-diagram stepper, comparable to the existing `orders` and `cart` study figures, is a candidate if the transition tables prove hard to follow. Native screen-reader output on the new tables is unverified.

**2026-12-02 · Verified by a check.**

- **Tried** — Added four blocks after induction: combinations and Pascal's rule, modular arithmetic with pigeonhole, recurrences, and graphs with breadth-first search (issue #16). They follow the systems map's note that counting, invariants and simple graph reasoning support data structures. Every example, table, practice grader and figure model is checked against an independent calculation in `tests/math-book.test.mjs` and `tests/study-figures.test.mjs`. Details are in the [handoff](../../outputs/python-tutor/HANDOFF.md#discrete-mathematics-lessons-6-to-9--2026-12-02).
- **Observed** — Headless Chromium only. All four figures render in lessons and textbook chapters, in both themes and at 390 px, with no console errors.
- **Next** — Windows/Edge and keyboard checks of the four figures (a Codex computer-use task). Then the learner check above, extended: after **Model connections with a graph**, can a learner say why `queue.pop()` gives D distance 3 on the five-cycle? Partial orders and topological sorting, which the systems map links to concurrency, are the natural next block.

