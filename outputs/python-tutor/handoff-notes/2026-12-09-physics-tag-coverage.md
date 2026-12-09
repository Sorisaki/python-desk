# Physics misconception tag coverage (2026-12-09)

- The diagnosing tutor names a physics belief only after 3 tagged items in 2 lesson blocks, with enough single-distractor evidence (see `READY` in `public/misconceptions.mjs`). Before this change 9 of 54 `phys.*` beliefs met that; with PR #121's registry and this change all 54 do.
- `physicsCheckTags` (`misconceptions-physics.mjs`) now tags 27 more existing checkpoints and quiz items, only where a distractor states the belief.
- New `public/physics-quiz-extra.mjs`: 39 items, each offering its belief through one option, with feedback for every wrong option. `physics-course.mjs` gives each Physics unit a separate quiz form, `<chapter>-ideas` ("<title>: ideas check", reached by the unit's "Unit quiz" link). It is a new form rather than an extension of the chapter quiz, because a later submission of an already-taken quiz counts as practice and would not give the tutor first-attempt evidence. Chapter quizzes are unchanged.
- Tests: `tests/physics-diagnostics.test.mjs` (shape of the extras), `tests/physics.test.mjs` (chapter quizzes unchanged; ideas checks 8, 5, 5, 2, 3, 5, 6, 2, 2, 1), `browser-tests/physics-ideas-check.spec.mjs`.
- `tests/diagnose-physics.test.mjs` now pins 54 entries and checks the draft rule on a thinned index, since every physics belief is ready.
