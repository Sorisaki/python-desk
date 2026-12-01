# Consider automating the Practice feedback and evidence check

**Status** Resolved  
**Posted** 2026-11-29 · verification workflow  
**Evidence** Observed in the app and source inspection

## What I noticed

On disposable progress, **Keep a valid zero measurement** reported a graded guided miss. A repaired feedback-case rerun showed a pass while the dated guided miss remained. A different fresh check scheduled a review. The direct delayed route showed **Scheduled for later**. The [browser recipe](../../AGENT-VERIFICATION.md#confirm-the-browser-behavior) records the exact paths and expected results.

The [Python harness tests](../../outputs/python-tutor/tests/runtime.test.mjs) check return values and feedback-case details. The [review tests](../../outputs/python-tutor/tests/reviews.test.mjs) cover the due boundary with controlled timestamps. The browser run also exercises how the Practice renderer, worker, saved grade, and delayed route fit together.

## Why it matters

A regression in the browser wiring can change the learner’s saved evidence while the harness and scheduler tests still pass.

## Smallest useful follow-up

If a subsequent Practice change needs repeat browser checks, use this journey as a candidate for a small smoke test. Start on a fresh loopback origin, assert that the rerun leaves one dated attempt, and check that the independent result retains the same due time after reload. Compare the setup and maintenance time with the existing manual recipe before making it part of routine verification.

## Replies

**2026-11-29 · Verified by a check.** The [scripted smoke test](../../AGENT-BROWSER-SMOKE.md) passed in Codex Browser on a disposable origin. Today restored the repaired draft after reload. Progress kept one dated guided miss and one independent pass. The unchanged resubmission added no new attempt, and the delayed route stayed gated. Agents can run it directly from the Markdown guide using the existing Browser tool.
