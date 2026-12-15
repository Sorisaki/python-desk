# Physics problem generator · 2026-12-15

Open **Physics → Practice → Physics problem generator** or `/physics#practice/generator`. Learn and individual Practice pages link there too. By default the generator offers a random data set from the easiest unseen scenario. Students can select a level, setting and union or intersection of topics, shuffle, open the library directly or return to an unfinished set.

## Design and review

- Thirteen original scenarios with three fixed data sets each. Every first attempt asks for a modelling decision and three to six quantities. Notes are for self-explanation. Scores cover the model and quantities only. The Physics export includes individual sets and a reset removes them. These attempts have no effect on mastery, gateways or review scheduling.
- The approach draws on conceptual choices in *Thinking Physics*, separate hints and solutions in *200 More Puzzling Physics Problems*, and estimation under uncertainty in *Guesstimation*. The questions and measurements are original. Historical contexts describe applications, with synthetic measurements for practice. Grounding includes the Physics domain guide, `openstax-college-physics-2e`, `openstax-university-physics`, `mit-8.01sc` and `mit-8.03sc`. No restricted excerpts or unverified restricted-source details are required.
- A second agent independently solved all 39 variants, reviewed the model choices and checked assumptions, units, signs and times. Revisions clarified which body receives the landing force, the frame of the docking problem and what a binary spectrum measures. The revised mass spectra and reaction heats use plausible laboratory values. The test file retains 162 independently calculated numerical targets. If changing a measured quantity or a question, review every affected case and version the saved key when answers change.
- Time ranges centre on a budget for modelling, computation and checking by a prepared student. They have not been validated with students. The first reported time for each set appears in the library. For calibration, compare unaided first attempts with these ranges separately by scenario and prior preparation.

## Verification and follow-up

In the app run `node tools/check-content.mjs` and `node --test --test-concurrency=2 tests/physics*.test.mjs tests/http.test.mjs tests/startup.test.mjs`. In browser-tests use `npm test -- physics-fieldwork.spec.mjs physics-problems.spec.mjs`. See the [desktop library](../../design-review/physics-fieldwork/library-1440.jpg) and [phone problem](../../design-review/physics-fieldwork/hall-390.jpg).

At `/physics#practice/generator/hall/1`, decide whether 20 kW is enough. The nominal value is just below the rating, but the allowed interval crosses it. Next, ask how a continuing internal source of CO₂ would change the inference. A learner who explains why the decay model fails has gone beyond reproducing the arithmetic.
