# Commission II - applying the scholarly library to Python Desk

Status: **candidate material only.** Nothing here has been applied to `outputs/python-tutor`. No production file, grading rule, task ID, storage key, or shared coordination file was changed. Adoption is a principal-builder decision.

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
