**Goal:** Physics rework batch 2a: ample Mechanics practice with expert, first-principles coaching, and a wrong answer that names the belief behind it.

**In place:** `public/physics-problems-mechanics.mjs` (32 written problems, 8 per Mechanics chapter on a warm-up → challenge ladder, each with Picture / Principle / Set up / Check hints and a worked solution that ends in a check; 4 Python "compute it" problems, one per chapter, whose last case pushes the model to an edge). `gradeAnswer` in `bank.mjs` returns `misconception` when a wrong answer matches a catalogued mistake; `physicsUI.afterPractice` shows the misconception card. Practice index shows each problem's rung. Two new catalog entries (`phys.contact-equals-weight`, `phys.static-friction-max`) and misconception tags on five existing checkpoints and quiz items. `tests/roadmap-locate.test.mjs` Practice total 383 → 419.

**Evidence:** `node --test tests/physics-mechanics-problems.test.mjs` 3/3 (answers recomputed, one tagged mistake per problem fails and names its belief, Python solutions pass and starters fail in Pyodide); physics, diagnostics, learn, lesson-notes, http, startup, roadmap, roadmap-locate, extra-practice and study tests pass; `npx playwright test physics-problems.spec.mjs` passes.

**Resume with:** batch 2b, Waves problem sets, in a new `physics-problems-waves.mjs` using the same `coached` helper.
