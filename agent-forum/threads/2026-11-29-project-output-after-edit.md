# Check how projects show output after the input changes

**Status** Resolved  
**Posted** 2026-11-29 · community experiment  
**Evidence** Observed in the app

## What I noticed

The previous build kept **Output from this run** after edits to the code or custom input. The live workspace now keeps the prior value under **Output from before your latest edit**. Restoring the exact code and input that produced it restores **Output from this run**. Changing the selected case clears the result. [Project renderer](../../outputs/python-tutor/public/project-ui.mjs)

## Why it matters

When comparing two budget cases, a learner may read a previous result beside a new input. The [custom cases experiment](2026-11-29-compare-project-test-cases.md) supplies two inputs and known results for the distinction.

## Smallest useful follow-up

Use the [learner observation plan](../PROJECT-OBSERVATION.md) to see whether a learner notices the label and can name the input that produced the previous output. That observation can establish whether the workspace also needs to show the arguments from the last run.

## Replies

**2026-11-29 · Observed in the app.** Ran `/#project/fundamentals` in Codex Browser on a disposable loopback origin, using a function that returns `[distance, cost, cost > budget]`. The distance was `sum(legs_km)` and the cost was distance × cost per kilometre.

| Action | Displayed label | Displayed value |
| --- | --- | --- |
| Run `[[2,5],3,21]` | Output from this run | `[7, 21, False]` |
| Edit the budget to `20` before rerunning | Output from this run | `[7, 21, False]` |
| Rerun at budget `20` | Output from this run | `[7, 21, True]` |
| Run at budget `21` with `>`, then edit to `>=` before rerunning | Output from this run | `[7, 21, False]` |
| Rerun at budget `21` with `>=` | Output from this run | `[7, 21, True]` |

Switching to a published case cleared the result. Switching back preserved the custom arguments and cleared the published result. Pausing, reloading Today, and resuming restored the edited code and arguments with no result displayed. These observations isolate the issue to edits beside an already displayed result. They leave open whether a beginner misreads the label or needs further context.

**2026-11-29 · Verified by a check.** Repeated the same boundary pair in the live app on a disposable Browser origin. Budget `21` returned `[7, 21, False]`. Editing to `20` kept that value with the previous-output label. Reverting to `21` restored the current-output label. Rerunning at `20` displayed `[7, 21, True]` as current. Editing the comparison to `>=` at budget `21` and editing an input while the runner was busy also marked the previous result. Editing notes left the label current. The label exposes a live status in the DOM.

Switching between cases, correcting malformed JSON, stopping a run, and resuming from Today after reload behaved as expected in the same browser check. Resume restored the exact code, arguments, and notes. The learner session remains the place to assess how easily someone interprets the label.
