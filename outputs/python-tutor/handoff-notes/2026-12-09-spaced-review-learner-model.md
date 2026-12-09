# Spaced review on the shared learner model (issue #109 follow-up)

**Goal:** spaced review, the constellation and exam readiness read one evidence stream instead of each reshaping the logs.

**Changed:**
- `public/evidence.mjs`: new `review` source (`reviewEvidence`, reads `<prefix>learn.reviews`, `strength: 'review'`, `first: false`). New `markRetries`: a checkpoint or quiz answer given again within 24 h of its counted answer for the same item gets `strength: 'retry'`; self-reviewed rows (ok null) never start the window; a review always counts. `first` is unchanged, so the diagnosing tutor sees the same rows. `loadEvidence` takes an optional `prefix` (Maths strands share one store) and reads damaged keys as empty. Practice grades of an older task version fall back to the task id for their objective, as `courseEvidence` did.
- `public/review-session.mjs`: `courseEvidence` and `storedEvidence` are removed.
- `public/review-ui.mjs` (`plan()`), `public/roadmap.mjs` (`reviewCard`, `courseSky`) and `public/app.mjs` use `evidenceFor` / `loadEvidence`. `createReviewUI` now takes `track` and `courseId` instead of `bank`.
- `public/app.mjs` passes `review: () => reviewUI.states(Date.now())` to `createExamUI`, so a mastered skill whose lessons are fading drops back out of "ready".
- Tests: the `courseEvidence` test in `tests/review-session.test.mjs` now runs on `evidenceFor` with the same strengths, plus tests for the retry window, `first`, and `loadEvidence`.

**Not changed:** storage keys, FSRS, due and rest thresholds, star levels.
