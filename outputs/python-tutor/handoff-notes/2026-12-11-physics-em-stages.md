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
