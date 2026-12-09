**Goal:** The diagnosing tutor reads Physics: its 52 `phys.*` beliefs are in the registry and the chapter pre/post checks count as evidence. Stacked on PR #119 (tutor UI).

**In place:** `public/diagnostic-items.mjs` (every physics pre/post check as a Learn-shaped choice item, key `<diagId>#pre@1` / `#post@1`, objective = chapter's first / last block); `public/evidence.mjs` (`diagnosticEvidence`, `readDiagnostics`, `diagnosticsKey`; `evidenceFor` and `loadEvidence` take the physics diagnostics, source `diagnostic`, unscored for mastery); `public/misconceptions.mjs` (physics joins `registrySets`; `kind` defaults to `belief`); `public/diagnosis-ui.mjs` (`lessonPanel`, reads the diagnostics key); `learn.mjs` + `app.mjs` (named card inside the lesson block it concerns, all courses); `start.mjs` allowlist; `tests/diagnose-physics.test.mjs`; physics and in-lesson cases in `browser-tests/diagnosis.spec.mjs`.

**Rules kept:** first answer = earliest of the current value and `history` per stage; tags stay in `misconceptions-physics.mjs` (not edited); the readiness rule is unchanged, so only beliefs with 3+ items in 2+ blocks and a ceiling of 0.9 can be named.

**Count:** 9 of 52 physics beliefs are ready (motion-needs-force, impetus, constant-speed-no-force, work-any-direction, force-balance-enough, torque-one-factor, cancelled-pulses-gone, battery-constant-current, big-flux-big-emf). 23 are one item short, 20 are two short (list sent to the Physics thread).

**Not done:** problem-set wrong answers (PR #116) carry no stored answer in Practice evidence yet; no Physics probes (so a suspicion shows nothing on Today); Python mutants (D) and maths beliefs plus exam `explainMisses` (E). Overlaps PR #120 in `evidence.mjs`.

**Resume with:** after #119 merges, retarget this PR to main; then PR D.
