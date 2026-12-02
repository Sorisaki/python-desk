# Commission II - applying the scholarly library to Python Desk

Status, checked 2026-12-02: **partly applied, mostly superseded.** Commit `fecf4ec` (2026-12-01) shipped the three wording corrections and a required Lists block of its own, `lists-shared-state`, which covers the same ground as this folder's `lists-names` proposal. Two items remain open. Adoption of those is still a principal-builder decision. See [Applied, open and superseded](#applied-open-and-superseded) before re-applying anything here.

Date: 2026-11-30.

## What this folder contains

| File | Purpose |
| --- | --- |
| [REPORT.md](REPORT.md) | Final report, under 800 words |
| [VERIFICATION.md](VERIFICATION.md) | The nine `library/FINDINGS.md` claims checked against the held originals, with consequential corrections |
| [PYTHON-SEMANTICS.md](PYTHON-SEMANTICS.md) | Python 3.14 language guarantees, CPython details, and a stated teaching model for names and objects |
| [CURRICULUM-TRACE.md](CURRICULUM-TRACE.md) | What the live course already teaches about names, assignment, mutation, aliasing, and scope, in course order |
| [INTERVENTION.md](INTERVENTION.md) | One implementation-ready candidate intervention, with exact insertion points |
| [candidate.mjs](candidate.mjs) | The candidate content as data, shaped like the live helpers, for review and dry-run checks |
| [ASSESSMENT.md](ASSESSMENT.md) | Ten candidate assessment items with answers, distractors, scoring, and limitations |
| [LEARNER-EVALUATION.md](LEARNER-EVALUATION.md) | A feasible human-learner evaluation protocol; no learners were recruited or simulated |
| [RETRIEVAL-EVALUATION.md](RETRIEVAL-EVALUATION.md) | Three library retrieval tasks, what was found, and how useful it was |

## Headline result

`library/FINDINGS.md` finding 9 is wrong as written. The course does name the name-to-object relation, in `python-textbook-programs.mjs`, `python-course-book.mjs`, `extensions.mjs`, and `python-study.mjs`. The real defect is narrower and still worth fixing:

1. The model is taught only in optional reading and an optional study block, never in the required evidence path.
2. No required item asks a learner to predict alias behaviour or to distinguish rebinding from mutation.
3. Two optional sentences use wording that can prime a copy model: "copies the reference to the list" and "The replacement copies the first value".

The candidate intervention promotes the existing model into one required block, one quiz prediction, one quiz explanation, and one practice task that checks input preservation, and corrects the two sentences.

## Applied, open and superseded

Item by item from [INTERVENTION.md §9](INTERVENTION.md#9-exact-integration). Paths are in `outputs/python-tutor/`. Line numbers are from `main` on 2026-12-02.

| Item | Status | Evidence |
| --- | --- | --- |
| 9.1.1 Add the `lists-names` block and checkpoint | Superseded | `fecf4ec` added `lists-shared-state` and its checkpoint `cp-lists-shared-state` right after `lists-index` (`public/curriculum.mjs:216`). |
| 9.1.2 Add the quiz items `q-lists-names` and `q-lists-names-explain` | **Open** | The Lists quiz still ends with `q-lists-empty`. Neither ID appears in the live source or its history. |
| 9.1.3 Reword the `cp-lists-index` explanation | Applied | `fecf4ec`, with "the first item, 6" in place of the proposed "the value 6" (`public/curriculum.mjs:215`). |
| 9.1.4 Reword the `u2-position` explanation | Applied | `fecf4ec`, verbatim (`public/curriculum.mjs`, `u2-position`). |
| 9.2 Cover the new block in the textbook | Superseded | `fecf4ec` added `lists-shared-state` to the `positions-and-aliases` section beside `lists-index` (`public/python-textbook-programs.mjs:75`). |
| 9.3 Optional "Does the old list survive?" comparison | **Open** (optional) | Not added. The chapter keeps its "Which list gets edited?" comparison (`public/python-course-book.mjs`). |
| 9.4 Add the `add_if_missing` Practice drill | Superseded | `fecf4ec` added a different drill for `lists-shared-state` plus guided, independent, review and transfer tasks (`public/python-practice-foundations.mjs`, `public/python-list-state.mjs`). |
| 9.5 Optional study table | Superseded | `fecf4ec` added a `lists-shared-state` table linked to its guided and independent tasks (`public/python-study.mjs`). |
| 9.6 Correct the list-assignment wording | Applied | `fecf4ec`, with a shorter sentence: assignment binds the second name to the same list (`public/extensions.mjs:76`). |
| 9.7 Update the lesson counts | Superseded | `fecf4ec` raised both counts to 51 and recorded the Lists path in the handoff (`README.md:20`, `HANDOFF.md:9`). |

`check-candidate.mjs` now prints `wording already applied` for each correction that has landed, including the two that shipped with different wording, and still exits 1 if a target is neither present nor applied. It runs the Python checks in the app's bundled Pyodide, so it no longer needs Python on `PATH`. The shipped wordings are keyed by file and line, so update `shippedWording` in the checker if those lines move.

## How to review

1. Read [VERIFICATION.md](VERIFICATION.md) to see which prior claims survive.
2. Read [CURRICULUM-TRACE.md](CURRICULUM-TRACE.md) to see the evidence for the corrected gap.
3. Read [INTERVENTION.md](INTERVENTION.md) for the exact diff and its integration cost.
4. Check [candidate.mjs](candidate.mjs) with `node contributions/2026-11-30-commission-ii/check-candidate.mjs`.
5. Use [ASSESSMENT.md](ASSESSMENT.md) and [LEARNER-EVALUATION.md](LEARNER-EVALUATION.md) only after adoption, or as an independent pre/post instrument.

## Boundaries

- The library is reference material, not an app dependency.
- The candidate file is not imported by the app and must not be copied into `public/` as-is; `INTERVENTION.md` gives the edits in the live files.
- No learner data was collected. No learning gain is claimed.
