# Mastery readiness and exam assembly (2026-12-09)

- Added `public/mastery.mjs` (pure model, no storage change): `masteryReport` scores each Python skill from the latest fresh independent grade per check (independent, delayed and transfer kinds) inside a 60-day window; `buildExam` assembles a seeded, fresh-only, skill-interleaved paper; `scoreExam` grades a finished paper.
- Mastery needs at least 80% of a skill's checks passed on at least 2 calendar days. Exam ready is 80% or more.
- Exam attempts are meant to record through the existing `recordGrade`, so they share the same evidence. Consequence: graded checks are spent for later exams and Practice. The Python bank has 36 fresh checks, so only about three 12-item papers are possible before new checks are needed.
- Not yet built: the exam screen and its Pyodide/grader wiring in `app.mjs`, the readiness panel in Progress, and a constellation or course-level badge. Those need a UI pass.
- Tests: `node --test tests/mastery.test.mjs` (10 pass); `tests/model.test.mjs` (17 pass).
