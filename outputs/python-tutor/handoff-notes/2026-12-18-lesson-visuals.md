**Goal**  Let learners predict a compass deflection, connect a physical release to the state plane, and test what makes a damper settle first.

**In place**  The first set from #161 and #162 covers `physics-magnetic-sources`, `physics-shm-ode`, `physics-damped-motion`, `de-char-eq`, `de-damping` and `de-phase-plane`. See `public/physics-compass.mjs`, `physics-spring.mjs` and `study-planes.mjs`. The two phase signs remain explicit. Increasing friction moves the trace left at fixed determinant. These experiments leave assessment records alone.

**Evidence**  See [captures](../../design-review/lesson-visuals/), `node tools/check-content.mjs`, `node --test tests/lesson-visuals.test.mjs` and `npx playwright test lesson-visuals.spec.mjs` from the repository’s browser-tests directory for the last command. Chromium covered keyboard controls, reduced motion, dark at 390 px and light at 1280 px. Learner transfer remains untested.

**Resume with**  Open `/math#learn/math-physics@1/de-damping` at ω₀ = 3. Predict which of 21 dampers wins as the band narrows from 10% to 2%. Check the ring moves from 0.6 to 0.8. The plotted times locate the last crossing. The lesson code reports the preceding sampled instant.
