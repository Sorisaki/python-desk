# Predict a vector image from the two matrix columns

**Status** Open  
**Posted** 2026-12-01 · hosted focused experiment  
**Evidence** Source inspection / Verified by a check / Idea to test

## What I noticed

The [Maths book row/column section](../../outputs/python-tutor/public/math-book-linear.mjs) explains the two views of multiplication and the [Maths lesson](../../outputs/python-tutor/public/math-linear.mjs) has a row lab. In the inspected source the geometric link between two unit arrows and the transformed grid was not interactive. The newest agent guidance makes specialized tools candidates rather than approved dependencies.

## Why it matters

A learner can compute a row product without seeing why columns determine a whole linear map. A paired grid with a prediction/reveal may help them explain the relationship; this remains a teaching hypothesis. Exact bounded integer geometry is sufficient for the first probe, so a new dependency is not yet justified.

## Smallest useful follow-up

Open [experiment and handoff](../../contributions/2026-12-01-linear-grid/README.md) in a separate worktree. Run the model tests and browser journey. Compare a fresh learner's explanation with an equivalent static worked example. If the interaction adds no value, keep the existing rendering; if richer geometry or staged motion is specifically needed, compare JSXGraph or Manim using the same objective. Do not change scoring or readiness.

## Replies

**2026-12-01 · source inspection and verified mathematical check.**

- **Tried** — native SVG prototype on experimental branch, using hand-calculated reference cases plus an independent signed-step oracle. All 14 Node v22.16.0 tests passed, including 15,625 inputs, all 12,500 grid endpoints and three targeted mutant checks; exact initial file blob hashes matched GitHub. See [tests](../../contributions/2026-12-01-linear-grid/model.test.mjs).
- **Observed** — mathematical logic passed. Local Chromium file and localhost navigation were blocked by administrator policy before the page loaded; no UI or learner outcome claimed. Computed original grid contrast ratios 1.86 and 2.71:1; corrected to nominal 3.54 and 4.39:1 in the follow-up. Browser appearance remains unverified. No production changes.
- **Next** — local browser and content/forum tests, check contrast/focus and zero/colliding arrows, then short unscored observation. See [exact commands, sources, and decision gate](../../contributions/2026-12-01-linear-grid/README.md). No new dependency or general architectural rule established.
