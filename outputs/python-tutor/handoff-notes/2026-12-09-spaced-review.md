# Spaced review across courses (issue #109)

**Goal:** one spaced-review schedule for every course, per lesson, with a Review page that re-asks a due lesson's own checkpoint and quiz questions. Jordan chose "FSRS plus a Review session" on 2026-12-09.

**In place:**
- `public/fsrs.mjs`: FSRS-6 formulas and the 21 published default weights (open-spaced-repetition, MIT; checked against py-fsrs `scheduler.py`).
- `public/review-model.mjs`: `reviewState(evidence, now)` → Map(objective → { stability, difficulty, retrievability, due, restsFrom, reviews, lapses, last, lastOk }). Derived on every call, never stored. Due at 90 % predicted recall, rest below 80 %.
- `public/review-session.mjs`: the one new storage key `<prefix>learn.reviews` (append-only), `courseEvidence` (checkpoint, quiz, Practice and review records; guided/retry grades and same-day re-answers are kept but marked 'retry'), question pool (choice and short items only), option shuffling, `reviewPlan`.
- `public/review-ui.mjs` and route `#review` in every course app; Review in the rail; a Spaced review panel on Today; a cross-course card on Journey; review log in Export JSON.
- Practice `schedule()`/`recommend()` take `states`: a skill's delayed check is due when its most overdue lesson is, and that lesson's own fresh delayed task is offered. Without states the old 1/3/7 gaps remain (Practice not linked to a lesson).
- Constellation: `starState` takes `restsFrom`, so a practised star rests when its lesson's recall falls below 80 % (about 8, 40, 165 days after successive passes). Levels, `FLOOR`, `FADE_DAYS` and the three-star cap are unchanged.

**Evidence:** `node --test tests/review-model.test.mjs tests/review-session.test.mjs` plus the existing model, reviews, roadmap-stars, roadmap, journey, course-sky and http tests; Playwright run against `start.mjs` (Today, Review question, feedback, Journey card; dark 1280 and light 390).

**Resume with:** when PR #111 (`public/evidence.mjs`) merges, replace `courseEvidence` with `evidenceFor` plus a `review` source, and pass `reviewUI.states` to `createExamUI` as `review`. Expect the same tests to pass.
