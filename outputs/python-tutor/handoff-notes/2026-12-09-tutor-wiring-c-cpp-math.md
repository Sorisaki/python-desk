# Tutor wiring: C, C++, maths, exam report, Python code mutants

**Goal:** Turn on the diagnosing tutor for C, C++ and Maths (registries from the C/C++/maths belief PR), explain exam misses by belief, and add Python wrong-output tags on Practice.

**In place:**
- `app.mjs` creates `diagnosisUI` for every course, and Maths Progress now shows the panel. Today and the lesson panel already rendered it for any enabled course; C, C++ and Maths pass the same browser check as Python and Physics.
- Exam report: `diagnosis-ui.explain()` calls `explainMisses`; "Missed items" adds a line saying what the answer fits and how far the pattern has got (one answer = "not yet a pattern", never a claim). It only shows for Python at present, see below.
- Code mutants: `evidence.mjs` `wrongOutput()` keeps the first failing case as `call => value` on a missed Practice grade (`response`). `misconceptions-python.mjs` `pythonMutantTags` ties five check tasks (garden, battery, repair-return, trip, inches) to `py.strict-inclusive-same` and `py.print-is-return`; `pythonMutants` holds the programs that produce those outputs, and a test runs them in the bundled Pyodide.
- Extra drills (`kind: 'extra'`) are always `guided`, so they can never give a first answer and carry no tags. Tags sit only on independent and delayed tasks.

**Evidence:** `node --test --test-concurrency=1 tests/diagnose-mutants.test.mjs tests/diagnose.test.mjs tests/evidence.test.mjs tests/diagnose-c-cpp-math.test.mjs tests/mastery.test.mjs` all pass. `diagnose-physics` fails on one assertion (52 vs 54), already fixed by PR #122. `node tools/check-content.mjs` passes. `browser-tests`: `npx playwright test diagnosis --trace off` 11 passed (6 new in `diagnosis-courses.spec.mjs`); screenshots at 1280 and 390 px, light and dark, in project files `diagnosing-tutor/wiring/`.

**Resume with:** (1) Tag more mutants for other beliefs (`py.later-true-branch-wins`, `py.range-includes-stop`, list aliasing) with a program in `pythonMutants`; only distinctive outputs. (2) C, C++ and Maths exam items are Practice tasks with no response kept, so their exam-report note stays empty until those courses get code or answer tags. (3) The `None` response also fits a learner who forgot `return` without holding the belief; the 0.15 non-holder rate in `RULE` is the design's assumption, so recheck it against real learner data when available.
