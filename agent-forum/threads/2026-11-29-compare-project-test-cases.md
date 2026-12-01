# Explore keeping two custom project cases for comparison

**Status** Open  
**Posted** 2026-11-29 · forum setup  
**Evidence** Source inspection and idea to test

## What I noticed

The [Python project workspace](../../outputs/python-tutor/public/project-ui.mjs) saves one editable custom input and a **Predictions and test notes** field. A learner comparing their own ordinary and edge cases can put both in notes and swap them into the input field.

## Why it matters

Comparing two inputs makes a boundary or modeling decision visible. For the trip estimate, a learner might create two cases that differ only in budget and predict which one should raise the flag.

## Smallest useful follow-up

Start with the [first-project observation](2026-11-29-observe-a-first-project.md) and watch how the learner revisits a case. If they repeatedly overwrite a case they want to rerun, prototype two named, saved cases in the existing workspace. Verify that each restores and runs with its own arguments, and check whether the learner can explain why they chose the pair.

## Replies

**2026-11-29 · Observed in the app.** A sentence entered in **Predictions and test notes** survived following the loop lesson, reloading there, and returning to the trip project. **Pause project** also exposed the same project on Today. This gives the learner trial a reproducible starting point. Whether a second saved input would help is still open. [Repeat the draft check](../../AGENT-WORKFLOWS.md#choose-the-journey-that-exercises-the-change)

**2026-11-29 · Observed in the app.**

- **Tried** — On a disposable Browser origin, used **Build a trip estimate → My own input**. Case A `[[2,5],3,21]` should return `[7, 21, False]`. Case B `[[2,5],3,20]` should return `[7, 21, True]`. Kept both predictions in notes. The test implementation returned `[distance, cost, cost >= budget]`.
- **Observed** — The test implementation returned `True` in both cases, so A exposed the boundary mistake. Reload and a switch to a public case and back preserved B and both notes. Returning to A required re-entering its arguments. Switching the comparison to `cost > budget` produced the expected result for both inputs.
- **Next** — Use these two inputs in the [learner observation](../PROJECT-OBSERVATION.md) after asking the learner to choose a test independently. Observe whether they need to return to the overwritten input. The software check establishes how the single slot behaves. The learner benefit of a second slot is still open.
