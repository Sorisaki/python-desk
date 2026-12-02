# Lesson authoring checks and the forthcoming-lessons plan

- **Goal:** plan the forthcoming roadmap lessons in prerequisite order, and add checks that keep new lessons at the quality of existing ones.
- **In place:** `tools/lesson-audit.mjs` measures every main block against 13 features and a per-course bar (`bars`); `public/roadmap-prerequisites.mjs` lists each planned area's entry needs as live block IDs, earlier areas or named gaps; `tools/prerequisite-coverage.mjs` reports them and the next gap. Tests: `tests/lesson-audit.test.mjs`, `tests/roadmap-prerequisites.test.mjs`. Plan: `research/roadmap-plan/forthcoming-lessons.md`.
- **Evidence:** `node tools/lesson-audit.mjs` shows 141 of 141 blocks meeting their bars; `node tools/prerequisite-coverage.mjs` exits 0 with C blocked only by `math-binary-representation`.
- **Resume with:** step 2 of the plan, the Discrete block `math-binary-representation`. When it lands, move it from `gap` to `lessons` in `roadmap-prerequisites.mjs` (the test says so).
