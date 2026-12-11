# Electricity and magnetism stages · 2026-12-11

Codex, based on v0.1.50. Four existing lesson parts now use the shared stage. Each has five steps, a fixed prediction on the second step, an explanation checklist, Python parameter editing and a history strip with primary and secondary sources.

| Lesson route | Check on the bench |
| --- | --- |
| `/physics#learn/physics-electric-fields@1/physics-electric-potential` | Reverse the right source at the midpoint. The voltage falls from +18 kV to zero while the field rises from zero to +9 kV/m. A negative test charge reverses the force. |
| `/physics#learn/physics-circuits@1/physics-capacitor-time` | Step 4 compares the first 1.5τ Euler estimate of 13.5 V with the ideal 6.992 V. The circuit always reads the exact solution. |
| `/physics#learn/physics-magnetic-fields@1/physics-magnetic-paths` | Step 3 combines a front view, a spatial projection and an oblique view. The bead advances 60.32 cm in one turn. |
| `/physics#learn/physics-induction@1/physics-faraday-lenz` | Step 4 crosses zero flux without changing emf. Step 5 doubles duration. Opening the circuit removes current while preserving emf. |

The models use the existing electricProbe and intervalSlopes helpers, the stage clock and offline Python runner. Only named settings on the slider or menu domain return from Python. The editor can explicitly take a fresh copy of the controls. The solutions, clock and plots are calculated in JavaScript. No grading, saved data, prerequisite, course count or launch changes beyond allowlisting the new module.

Grounding used the Physics guide, library findings 15, 16 and 26, and openstax-university-physics vol. 2 §§7.4, 10.5, 11.3 and 13.1. No restricted-source details needed. The animation and self-explanation supports are unscored. Learning gains and screen-reader usability need direct observation.

Recheck with `node --test tests/physics-stage*.test.mjs tests/physics-history.test.mjs` in the app and `npx playwright test physics-stage-em` in browser-tests. [Light and dark captures](../../design-review/physics-em/) show the desktop and phone layouts.

## Illustrated prediction and reasoning · 2026-12-11

All 15 lesson blocks in these four chapters now pair a concrete question with a diagram. Open **Check your prediction** for the annotated view, three reasoning steps and a typeset relation. Close it to revisit the givens. The follow-up trace changes an assumption or asks for a fresh comparison. No answers are recorded.

- On `/physics#learn/physics-electric-fields@1/physics-capacitance`, compare the [prompt](../../design-review/physics-em/capacitor-question.png) with the [worked graph](../../design-review/physics-em/capacitor-answer.png). Trace why a battery supplies 360 μJ while only 180 μJ reaches the field. Later the disconnected example uses a separate 2 μF capacitor.
- On `/physics#learn/physics-induction@1/physics-magnetic-flux`, compare the angle to the plane with the angle to the normal [on a phone](../../design-review/physics-em/flux-angle-phone.png). Then try the same loop with the field grazing its face.
- On the Faraday lesson, the two-pulse example uses 50 turns. The existing lab and trace ask a different question with 10 turns and a plateau.

The course modules own the lesson text. `physics-lesson-illustrations.mjs` keys the two SVG views, caption alternatives, step labels and MathML relation by existing part ID. Keep the cue at the start of the prediction paragraph and the three following paragraphs in order. The renderer reuses the stage primitives and the native disclosure. The chapter book and Learn share the short additional worked examples, so each prompt now gives the initial values it needs.

Recheck with `node --test tests/physics-lesson-illustrations.test.mjs` in the app and `npx playwright test physics-illustrations` in browser-tests. The new checks cover scaled areas and widths, accessible image names, keyboard toggling, and visible labels at 1280 and 390 px. Assistive technology and learning outcomes still need human observation.
