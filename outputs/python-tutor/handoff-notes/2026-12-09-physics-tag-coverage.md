# Physics misconception tag coverage (2026-12-09)

- The diagnosing tutor names a physics belief only after 3 tagged items in 2 lesson blocks, with enough single-distractor evidence (see `READY` in `public/misconceptions.mjs`). Before this change 9 of 54 `phys.*` beliefs met that; with PR #121's registry and this change all 54 do.
- `physicsCheckTags` (`misconceptions-physics.mjs`) now tags 27 more existing checkpoints and quiz items, only where a distractor states the belief.
- New `public/physics-quiz-extra.mjs`: 36 chapter-quiz items, each offering its belief through one option, with feedback for every wrong option. `physics-course.mjs` appends them to each chapter quiz. Quiz forms keep version 1: the original items are unchanged, so earlier submissions stay valid and the new items add evidence.
- Tests: `tests/physics-diagnostics.test.mjs` (shape of the extras), `tests/physics.test.mjs` (quiz lengths 11, 8, 8, 5, 6, 8, 10, 6, 5, 5).
- PR #121 pins 52 physics registry entries in `tests/diagnose-physics.test.mjs`; whichever PR merges second updates that pin.
