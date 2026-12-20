# Intelligent UI in Maths and Physics

**Pilot guide · updated 2026-12-20** · [Figure kit](public/figure-kit.mjs) · [Live inventory](tools/figure-inventory.mjs) · [Browser checks](../../browser-tests/figure-follow-ups.spec.mjs)

**Start with a learner's question.** A student expects the tank to drain. At their chosen depth it fills. A useful response is to let them find the depth where their prediction works, keeping the first reading on the same axes. Then ask them to predict the outcome at a depth the control doesn't offer.

This is Python Desk's offline interpretation of [How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/) and [interactive learning for math and science](https://help.openai.com/en/articles/6825453-chatgpt-release-notes). The ideas we borrow are to choose a representation for the question, compose familiar controls with the explanation, preserve local state as the response changes and let the learner act immediately. ChatGPT can generate an interface at runtime. Here authors write small, testable decisions against the course's physical and mathematical models. No model service, generated code, tracking, network or new dependencies are involved.

## Visual direction for future work

The owner’s December 2026 references are PhET for hands-on exploration and 3Blue1Brown for visual mathematical reasoning. Aim for a polished simulation where moving a physical or mathematical object makes the explanation visible. Keep the apparatus, graph and calculation in sync. Use motion to show a relationship, preserve stable colours and scales, and make it possible to pause and inspect an instant. Give learners a way to explore before opening the derivation.

See [The turning point](../../contributions/2026-12-20-turning-point/README.md) for a standalone design study of the secant lesson. Move its overhead sensor, then narrow the time interval and switch shapes. The study includes desktop and phone views, a model comparison and an integration plan. The seven examples below are still the shipped figures.

## Try the first three pilots

Use these paths after starting [Python Desk](README.md). The same figures appear in the textbook via their existing section IDs. All three are unscored.

| Lesson and implementation | Try this | Evidence to look for |
| --- | --- | --- |
| [Matrix order](public/study-figures.mjs) · `orders` · `/math#learn/math-linear@1/math-compose-order` | From (2, 0), choose **Move up one square**. Set y to −3, then restore. | The original point stays ringed. The square and dot change from coincident to one unit apart, then swap sides. The difference between the final x values is y. Try a different starting x on paper. |
| [Tank stability](public/math-figures-dynamics.mjs) · `dyn-stability` · `/math#learn/math-physics@1/mp-dyn-stability` | At 1 cm predict **It falls**. Reveal, then choose **Find that depth**. Retry from 4 cm with a correct prediction. | At 1 cm the rate is +1 cm/min. At 9 cm it is −1 cm/min. The first waterline and rate stay visible. Predicting balance at 4 cm leads to a 6 L disturbance instead. The horizontal axis gives depth. |
| [Weight on a ramp](public/physics-weight.mjs) · `physWeightAxes` · `/physics#learn/physics-forces@1/physics-components` | At 30° predict equal magnitudes. Compare at 45°. Predict again and choose the downhill component. | The second suggestion is now 60°. The projected lengths swap while the downward vector stays 40 N. Slider changes preserve the first pair as ticks. The [Maths basis model](public/math-figures-physics-linear.mjs) supplies both projections. This is separate from the level-floor rope pull. |

[Matrix comparison](../design-review/intelligent-ui/orders.png) · [Tank comparison](../design-review/intelligent-ui/tank.png) · [Ramp on a phone](../design-review/intelligent-ui/ramp.png)

## Linked motion experiments · 2026-12-20

The next four figures target three questions. A useful moment to change the interface is when two plausible explanations give the same observation. Ask what would distinguish them. Keep the learner's original situation available while they test that idea.

| Start in Learn | Try this | Look for |
| --- | --- | --- |
| [Cart](public/study-figures.mjs) · `/math#learn/math-calculus@1/math-signed-accumulation` | Predict **Back at the start**. Run the cart, add a two-second wait and choose **Continue in Physics**. Drag to 2 s and back to 5 s. | The straight segments and the wait coincide through 2 s. They produce +4 m and 0 m at 5 s with identical sensor readings. A leftward prediction instead offers the hold model, which gives −4 m. |
| [Secants](public/math-figures.mjs) · `/math#learn/math-calculus@1/math-secant-refinement` | Pick **Sharp turn**, compare the other side and narrow the window. Change the curve to **Rounded**. | The slope across both halves stays zero. For the sharp turn the two slopes stay −1 and +1 m/s. For the rounded turn they shrink to zero. Ask which limit a velocity sensor would need. |
| [Spring](public/physics-spring.mjs) · `/physics#learn/physics-oscillators@1/physics-shm-ode` | Check the turn and reverse the push. Drag across the displacement graph. Try **Release from rest** after restoring. | The square stays at the first release. Changing +0.3 to −0.3 m/s keeps the amplitude at 2.5 cm and energy at 0.0625 J. Both motions next meet at half a period. A zero velocity offers a push instead. |
| [Oscillator](public/math-figures-physics-calculus.mjs) · `/math#learn/math-physics@1/mp-calc-exp-trig` | Reverse the initial velocity and compare the time curves with the two radii. Change the frequency. | Changing only the sign of b reflects the release in the horizontal axis. Changing ω can change the radius as well. Physics adds its phase in the cosine and Maths subtracts its phase. Both use [the same coefficients](public/study-planes.mjs). At equilibrium with zero velocity the phase is undefined. |

[Cart arriving in Physics](../design-review/linked-experiments/cart.png) · [Phone comparison](../design-review/linked-experiments/secant.png) · [Spring](../design-review/linked-experiments/spring.png) · [Maths oscillator](../design-review/linked-experiments/oscillator.png)

### What to reuse

- **Move the quantity itself.** `scrub: { index, values(x) }` takes an SVG x coordinate on the chosen plot (default index 0). Convert to the same bounded, stepped values as the native controls. The kit handles scaled plots, taps, horizontal dragging and pointer capture across redraws. Leave vertical scrolling available and verify the same result by keyboard. The cart and spring use one clock for both cases. Restoring also restores the original time.
- **Remove the worked example for a moment.** After accepting a comparison, **Try a fresh case** calls `transfer(state)`. Return `{ question, choices: [[label, explanation], …], answer }` with a zero-based answer. Give each plausible error a reason and another attempt. For example, after predicting a return to the start, the next cart question asks for distance during a reversal. The learner can press Escape or **Back to experiment** to recover the controls and diagram. These are authored, repeatable questions. They give no credit or evidence of mastery.
- **Offer another course only when the quantities mean the same thing.** [study-links.mjs](public/study-links.mjs) pairs the cart with `physics-samples` and the secant with `physics-graphs`. Learn carries to Learn and reading to reading. In Physics Learn, open **Explore further with another figure** for a direct visit. Arrival through **Continue** opens the disclosure, focuses the figure and asks a question from the destination subject. Use **Continue** again to bring back edits.
- **Preserve the boundaries.** Only an explicit switch writes the current controls, original controls and prediction index to tab storage with a destination and timestamp. The next page consumes the entry once. Expired (over 60 seconds), malformed, out-of-range or wrong-route entries are discarded. No saved URL is followed. Normal reload starts fresh. Contextual links with an existing return path keep that path and offer no switch. The spring activities share a model only. Their scales, units and allowed controls differ.
- **Measure the smallest useful addition.** The cart uses a third admissible interpolation to explain a specific guess. The rounded curve supplies a counterexample to the idea that a zero symmetric slope identifies a stop. The spring uses an extra state plane in Maths only during comparison. Keep a single view if the learner can already make the decision from it.

### How to check understanding later

[OpenStax University Physics Vol. 1 §3.2, Example 3.2](https://openstax.org/books/university-physics-volume-1/pages/3-2-instantaneous-velocity-and-speed) asks for a velocity graph from a piecewise position graph. The linked secants add a controlled comparison of turns with identical symmetric readings. The textbook asks the learner to construct the whole graph, a skill the figure alone does not test.

Give the earlier figure and the linked version to different learners or counterbalance the order with equivalent problems. After a delay, hide the graph. A cart’s positions at 2, 3 and 4 s are 5, 4 and 5 m. Ask whether it stopped at 3 s, what the data establish and which extra reading could distinguish two proposed models. Both 4 + |t − 3| and 4 + (t − 3)² fit. At 3.5 s they predict 4.5 m and 4.25 m. Only the quadratic has zero instantaneous velocity at 3 s. One extra sample can separate these candidates without proving a unique path. Record the explanation and the first independently chosen check. If learners rely on the button wording, revise it before widening the pilot.

The [visual audit](../../contributions/2026-12-16-visual-spots/PHYSICS.md) motivated the interpolation and phase work (P1-14 and P5-02). The corner is a separate test of the slope idea near P1-06. The [rates and amounts card](../../agent-forum/studies/rates-and-amounts.html) is a useful follow-on when a learner adds velocity readings directly. No learner trial has been run.


## What the scan found

At `65c5cfa`, all 86 Maths blocks and all 48 Physics parts had at least one registered lesson figure. Only 10 Maths blocks and 22 Physics parts had a figure with a built-in prediction. Three Physics parts offered continued exploration after that prediction. These counts describe the figure kit alone. Lessons also have written prompts, runnable examples, diagnostics, investigations and Physics stages. A count cannot establish whether the learner gained understanding.

Rerun `node tools/figure-inventory.mjs --list` here to join the live Maths strands and Physics units to figure placements. Each row counts blocks once per feature. Mechanics has 22 lesson figures in 19 parts. The cart used to be borrowed from the textbook in Physics Learn. The cart and secant now have explicit lesson placements. The four new comparisons appear in six lessons across the two courses.

| Area | Blocks | Predict | Explore after a fixed guess | Contextual follow-up | Drag on graph | Fresh case |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Linear Algebra | 8 | 1 | 0 | 1 | 0 | 0 |
| Numerical Calculus | 7 | 1 | 1 | 2 | 2 | 2 |
| Discrete Mathematics | 14 | 0 | 0 | 0 | 0 | 0 |
| Number Theory and Cryptography | 11 | 0 | 0 | 0 | 0 | 0 |
| Mathematics for physics | 46 | 9 | 0 | 2 | 0 | 1 |
| Mechanics | 19 | 12 | 2 | 3 | 2 | 2 |
| Wave mechanics | 14 | 6 | 2 | 1 | 1 | 1 |
| Electricity and magnetism | 15 | 6 | 1 | 0 | 0 | 0 |

The [earlier visual audit](../../contributions/2026-12-16-visual-spots/README.md) has 510 candidate spots in Physics and Mathematics for physics, including the applied reading. Its population differs from this scan. Rechecking its anchors covered all 368 sections, with one known unmatched bridge quote (P3-24). The tank draws on M6-01 and M6-02. The ramp addresses P2-07. The matrix example extends the foundational course outside that audit.

## How to author another response

1. **Name the decision and a plausible alternative.** Write down two learner actions that deserve different responses. If changing the response would add no information, leave the passage or figure alone. Check the actual lesson and book first. In Physics an existing stage may already do the work.
2. **Use the smallest useful representation.** Superimpose two outputs when separation matters. Pair apparatus and graph when their correspondence is the hurdle. For an algorithm, highlight the first diverging step. Keep the question, quantities, units and action together. Reserve a large simulation for a question that needs it.
3. **Compute the response from the same state as the picture.** Use a pure model. Ask for a prediction only where the reveal would teach something. Keep the result and any revealing control out of the visible and accessible output until then. A wrong guess can become a testable case. A correct answer should lead to a boundary or a changed assumption.
4. **Change one thing and keep the original recoverable.** A comparison is local to one mounted figure. The learner can decline it, adjust a slider, restore the exact controls, or predict again. Avoid inferring a persistent weakness from a single click. Keep grades, mastery, drafts and review schedules separate.
5. **End with a fresh decision.** Use the reflection to vary something unavailable on the current controls. Return to the lesson's existing code, Maths repair route and independent Practice. Preserve exact return links if adding navigation.

### Smallest implementation

Add an optional `followUp` to an existing figure in [the registry](public/study-figures.mjs) or its owning module. Here is the zero-input branch of the matrix example.

```js
if (y === 0) return {
  question: 'Would the two orders agree one row higher?',
  label: 'Move up one square',
  values: { y: 1 },
  reflect: 'Would starting at (10, 1) change the gap?'
}
```

- `followUp(state)` receives the current control keys, `values`, `prediction` and `revealed`. Return a question, button label, partial control values and transfer prompt, or return null to offer nothing. A select takes its zero-based index. Stay inside the native ranges and steps.
- [bindFigure](public/figure-kit.mjs) runs this after reveal or immediately for open exploration. It snapshots the controls on acceptance, applies the change using the preset machinery and keeps the same button focused. The transfer prompt remains tied to that comparison. The button now restores the snapshot.
- `draw({ reference, ... })` receives the earlier control values during comparison. Recompute both cases, draw the old marks with a distinct shape or line style and name their values in the text equivalent. Use the existing status region. Return plain text for prompts and results. Only trusted drawing code emits markup.
- With `predict.explore`, changing a slider keeps the investigation open and retry restores the fixed setup. In an ordinary prediction figure, manually changing a control starts a fresh prediction. A suggested comparison is an explicit exception that keeps the observation visible. Ordinary navigation discards this transient state. The explicit switch described above is the sole exception.
- Keep figure placement in `places.lesson` and `places.parts`. Use `afterProse` if the question needs the opening explanation. Add any new browser module to the app allowlist in [start.mjs](start.mjs). Keep the runner isolated.

The existing kit already gave these cases local state, MathML, SVG geometry, keyboard controls, two themes and lesson placement. A static pair cannot follow a freely chosen y or angle. A separate plotting package would add packaging and accessibility work for these few marks. The new one-dimensional gestures map directly to native inputs using SVG coordinates. Revisit a geometry library if a future task requires constrained movement in two dimensions.

## Where to go next

Prioritise a case where the current display permits two interpretations. Reuse the present model before adding a panel.

| Order | Existing lesson | Response to try | What counts as transfer |
| --- | --- | --- | --- |
| 1 | `physics-samples` | Predict an extra timestamp that separates the two models. Let the learner inspect their predicted velocities there. | Name a pair of times that would fail to separate the waiting model from straight segments, and explain why. |
| 2 | `physics-graphs` | Ask for a velocity sketch before showing slopes on a new piecewise curve. | Distinguish a jump in velocity from a segment at rest. |
| 3 | `physics-shm-ode` | Ask for the first meeting time with both traces hidden. Include an equilibrium case. | Explain what happens if damping is added and time reversal fails. |
| 4 | `physics-magnetic-flux` and `physics-faraday-lenz` | When high flux is confused with high emf, compare a static field with a changing field at the same instant and flux. | Predict the sign when the rate reverses while the flux stays positive. |
| 5 | `math-topological-order` | If the queue stalls, reveal the remaining dependencies and ask which single edge would restore progress. | Diagnose a different blocked build before viewing its queue trace. |

### Evidence before expansion

Use [the library findings](../../library/FINDINGS.md) §§15–18 and 26 as motivation. The subject references are `interactive-linear-algebra`, `active-calculus-single`, `openstax-university-physics` and `mit-8.01sc` from the [catalog](../../library/catalog.mjs). No restricted-source claim is needed. [OpenStax University Physics Vol. 1 §6.2, Example 6.11](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction) works through a skier on an incline with friction. The pilot adds a reversible angle change chosen from the prediction with the earlier projections still visible. The figure isolates weight. The full free-body diagram and derivation still belong in the lesson.

Compare the previous figure and the pilot with different learners or counterbalanced equivalent tasks. First record the prediction, then ask for the first discrepancy in their own words. Later hide the figure and ask for an unfamiliar case. For example, take a 50 N load on a ramp with uphill unit vector (0.6, 0.8). Ask for both signed projections and a check in ground coordinates. With the outward normal (−0.8, 0.6), expect (−40, −30) N and a reconstruction of (0, −50) N. Record whether they chose the axes, explained the signs and checked the length unaided. If learners just repeat the marked angle or cannot explain the change, revise the cue before expanding it. Software tests establish behaviour only. No learner trial has been run.

### Verify a change

From this directory run `node tools/check-content.mjs`, `node tools/lesson-audit.mjs` and `node --test tests/linked-experiments.test.mjs tests/figure-follow-ups.test.mjs tests/study-figures.test.mjs tests/http.test.mjs`. From [browser-tests](../../browser-tests/README.md) run `npx playwright test linked-experiments.spec.mjs figure-follow-ups.spec.mjs`. Check Learn and reading, both themes, phone width, focus, reduced motion, retry, restore, no answer before reveal and no progress writes. See the [forum record](../../agent-forum/threads/2026-12-16-visual-spot-audit.md) for earlier evidence.
