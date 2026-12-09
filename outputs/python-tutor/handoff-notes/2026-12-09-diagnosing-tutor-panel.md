# 2026-12-09 Diagnosing tutor: panel, probes, "That's not it" (PR B)

Builds on the engine from 2026-12-09-diagnosing-tutor-engine.md.

- `public/diagnosis-ui.mjs` renders the tutor in Learn (Python and C++ courses with a registry; currently Python only). Today shows one unlabelled probe question for a suspected belief. A named belief gets a card: the belief, "What actually happens", the answers behind it, a "Predict before you look" probe, a Revisit link to the lesson block, and a "That's not it" button. Progress lists named and cleared beliefs.
- `misconceptions-python.mjs` exports `pythonProbes`: 10 choice probes (two per ready belief). Probe answers are saved as ordinary Learn checkpoint records, so they reach `evidence.mjs` with no new key.
- New append-only key `<prefix>learn.diagnosis-feedback` (`[{misconception, at}]`), included in Export as `diagnosisFeedback`. A dismissal restarts that belief's count. It never touches grades.
- Checks: `node --test tests/diagnose.test.mjs` and `browser-tests/diagnosis.spec.mjs`.
- Not done: a panel inside lessons, physics (PR C), code mutants and C/C++ (PR D), maths and exam "Missed items" (PR E).
