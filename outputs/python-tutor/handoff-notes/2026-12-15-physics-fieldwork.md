# Physics problem generator · 2026-12-15

Open **Physics → Practice → Physics problem generator** or `/physics#practice/generator`. Learn and individual Practice pages link there too. By default the generator offers a random data set from the easiest unseen scenario. Students can select a problem style, level, setting and union or intersection of topics, shuffle, open the library directly or return to an unfinished set.

## Design and review

- Thirteen real-world scenarios and six traditional exercises with three fixed data sets each. Every first attempt asks for a modelling decision and three to six quantities. Notes are for self-explanation. Scores cover the model and quantities only. The Physics export includes individual sets and a reset removes them. These attempts have no effect on mastery, gateways or review scheduling.
- The approach draws on conceptual choices in *Thinking Physics*, separate hints and solutions in *200 More Puzzling Physics Problems*, and estimation under uncertainty in *Guesstimation*. The questions and measurements are original. Historical contexts describe applications, with synthetic measurements for practice. Grounding includes the Physics domain guide, `openstax-college-physics-2e`, `openstax-university-physics`, `mit-8.01sc` and `mit-8.03sc`. No restricted excerpts or unverified restricted-source details are required.
- A second agent independently solved all 57 variants, reviewed the model choices and checked assumptions, units, signs and times. Revisions clarified which body receives the landing force, the frame of the docking problem and what a binary spectrum measures. The revised mass spectra and reaction heats use plausible laboratory values. The test file retains 246 independently calculated numerical targets. If changing a measured quantity or a question, review every affected case and version the saved key when answers change.
- Time ranges centre on a budget for modelling, computation and checking by a prepared student. They have not been validated with students. The first reported time for each set appears in the library. For calibration, compare unaided first attempts with these ranges separately by scenario and prior preparation.

## Verification and follow-up

In the app run `node tools/check-content.mjs` and `node --test --test-concurrency=2 tests/physics*.test.mjs tests/http.test.mjs tests/startup.test.mjs`. In browser-tests use `npm test -- physics-fieldwork.spec.mjs physics-problems.spec.mjs`. See the [desktop library](../../design-review/physics-fieldwork/library-1440.jpg) and [phone problem](../../design-review/physics-fieldwork/hall-390.jpg).

At `/physics#practice/generator/hall/1`, decide whether 20 kW is enough. The nominal value is just below the rating, but the allowed interval crosses it. Next, ask how a continuing internal source of CO₂ would change the inference. A learner who explains why the decay model fails has gone beyond reproducing the arithmetic.

## Traditional practice and hints

Select **Problem style → Traditional** to isolate the six textbook problems. Each of the four levels is represented. Switching to Traditional clears the real-world setting so it cannot silently exclude exercises. The small, medium and big hints can be opened independently and carry no penalty. The three expert problems also include a fourth hint for the final step. See the [pulley hints at 390 px](../../design-review/physics-fieldwork/pulley-hints-390.jpg).

At `/physics#practice/generator/string/1`, try 3.01 as the harmonic number. The grader requires an integer. The other inputs accept rounding within 0.5%. The reviewer checked the new solutions by independent methods including a time integration of the conducting rod’s motion and heat. In Chromium all 57 sets accepted three-significant-figure answers with hints open at 390 px.

## Accuracy audit

Rechecked the 19 problems across all 57 data sets. The tests now include physical consistency checks, estimates at both ends of the grading tolerance, rejection just outside it, every distractor, and the numbers printed in the worked answers. Four prompts or options now specify the relevant force, clock or reference point more closely. Ion radii are displayed without floating-point noise. No numerical keys changed.

The historical notes received a plausibility review. External reference retrieval was unavailable during this pass. The muon note identifies 1963 as the year of publication of Frisch and Smith’s “Measurement of the Relativistic Time Dilation Using μ-Mesons” in the American Journal of Physics, without assigning the fieldwork to that year.

## Future spaceflight

The twentieth problem adds three reviewed data sets, bringing the generator to 60 variants. Open `/physics#practice/generator/flyby/2` to check the difference between a message arriving in time and the onboard computer finishing in time. The independent calculations use the spacetime interval and the past light cone of the last permissible reception. Cases A, B and C distinguish success, a recoverable delay and a deadline that has already passed when Earth gets the alert.
