**Goal:** Physics rework batch 1: every Physics chapter opens with a three-item misconception diagnostic and closes with a recheck of the same ideas in new situations.

**In place:** `public/misconceptions-physics.mjs` (52 `phys.*` misconceptions in the shape shared with the tutor thread, 30 pre/post diagnostic pairs, one quiz tag), `public/physics-diagnostic-ui.mjs` (markup, feedback, storage key `python-desk.physics.v1.diagnostics`), hooks in `physics-ui.mjs` (`beforeLesson`, post set after the last block), `learn.mjs` (one line), `app.mjs` (Export includes `physicsDiagnostics`), `start.mjs` allowlist, styles in `style.css`. Plan revision in `research/roadmap-plan/physics-rework.md` section 0.

**Evidence:** `node --test tests/physics-diagnostics.test.mjs` 5/5; `node tools/check-content.mjs` passed; physics, learn, lesson-notes, http, startup, field-studies and continuity tests 43/43; `npx playwright test physics-diagnostics.spec.mjs` 2/2 (Linux, headless Chromium).

**Resume with:** batch 2, Mechanics problem sets with expert coaching, on a new branch from main after this merges.
