# Intelligent UI in Maths and Physics

**Pilot guide · 2026-12-19** · [Figure kit](public/figure-kit.mjs) · [Live inventory](tools/figure-inventory.mjs) · [Browser checks](../../browser-tests/figure-follow-ups.spec.mjs)

**Start with a learner's question.** A student expects the tank to drain. At their chosen depth it fills. A useful response is to let them find the depth where their prediction works, keeping the first reading on the same axes. Then ask them to predict the outcome at a depth the control doesn't offer.

This is Python Desk's offline interpretation of [How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/) and [interactive learning for math and science](https://help.openai.com/en/articles/6825453-chatgpt-release-notes). The ideas we borrow are to choose a representation for the question, compose familiar controls with the explanation, preserve local state as the response changes and let the learner act immediately. ChatGPT can generate an interface at runtime. Here authors write small, testable decisions against the course's physical and mathematical models. No model service, generated code, tracking, network or new dependencies are involved.

## Try the three pilots

Use these paths after starting [Python Desk](README.md). The same figures appear in the textbook via their existing section IDs. All three are unscored.

| Lesson and implementation | Try this | Evidence to look for |
| --- | --- | --- |
| [Matrix order](public/study-figures.mjs) · `orders` · `/math#learn/math-linear@1/math-compose-order` | From (2, 0), choose **Move up one square**. Set y to −3, then restore. | The original point stays ringed. The square and dot change from coincident to one unit apart, then swap sides. The difference between the final x values is y. Try a different starting x on paper. |
| [Tank stability](public/math-figures-dynamics.mjs) · `dyn-stability` · `/math#learn/math-physics@1/mp-dyn-stability` | At 1 cm predict **It falls**. Reveal, then choose **Find that depth**. Retry from 4 cm with a correct prediction. | At 1 cm the rate is +1 cm/min. At 9 cm it is −1 cm/min. The first waterline and rate stay visible. Predicting balance at 4 cm leads to a 6 L disturbance instead. The horizontal axis gives depth. |
| [Weight on a ramp](public/physics-weight.mjs) · `physWeightAxes` · `/physics#learn/physics-forces@1/physics-components` | At 30° predict equal magnitudes. Compare at 45°. Predict again and choose the downhill component. | The second suggestion is now 60°. The projected lengths swap while the downward vector stays 40 N. Slider changes preserve the first pair as ticks. The [Maths basis model](public/math-figures-physics-linear.mjs) supplies both projections. This is separate from the level-floor rope pull. |

[Matrix comparison](../design-review/intelligent-ui/orders.png) · [Tank comparison](../design-review/intelligent-ui/tank.png) · [Ramp on a phone](../design-review/intelligent-ui/ramp.png)

## What the scan found

At `65c5cfa`, all 86 Maths blocks and all 48 Physics parts had at least one registered lesson figure. Only 10 Maths blocks and 22 Physics parts had a figure with a built-in prediction. Three Physics parts offered continued exploration after that prediction. These counts describe the figure kit alone. Lessons also have written prompts, runnable examples, diagnostics, investigations and Physics stages. A count cannot establish whether the learner gained understanding.

Rerun `node tools/figure-inventory.mjs --list` here to join the live Maths strands and Physics units to figure placements. Each row below counts blocks once per feature **with these pilots**. The additional weight figure gives Mechanics 20 placements in 19 parts.

| Area | Blocks | Predict | Explore after a fixed guess | Contextual follow-up |
| --- | ---: | ---: | ---: | ---: |
| Linear Algebra | 8 | 1 | 0 | 1 |
| Numerical Calculus | 7 | 0 | 0 | 0 |
| Discrete Mathematics | 14 | 0 | 0 | 0 |
| Number Theory and Cryptography | 11 | 0 | 0 | 0 |
| Mathematics for physics | 46 | 9 | 0 | 1 |
| Mechanics | 19 | 11 | 1 | 1 |
| Wave mechanics | 14 | 6 | 2 | 0 |
| Electricity and magnetism | 15 | 6 | 1 | 0 |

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
- With `predict.explore`, changing a slider keeps the investigation open and retry restores the fixed setup. In an ordinary prediction figure, manually changing a control starts a fresh prediction. A suggested comparison is an explicit exception that keeps the observation visible. Navigating away discards this transient state.
- Keep figure placement in `places.lesson` and `places.parts`. Use `afterProse` if the question needs the opening explanation. Add any new browser module to the app allowlist in [start.mjs](start.mjs). Keep the runner isolated.

The existing kit already gave these cases local state, MathML, SVG geometry, keyboard controls, two themes and lesson placement. A static pair cannot follow a freely chosen y or angle. A separate plotting package would add packaging and accessibility work for these few marks. Revisit a geometry library if a future task requires constrained dragging, with the same keyboard path and an offline prototype.

## Where to go next

Prioritise a case where the current display permits two interpretations. Reuse the present model before adding a panel.

| Order | Existing lesson | Response to try | What counts as transfer |
| --- | --- | --- | --- |
| 1 | `math-signed-accumulation` and `physics-samples` | When a learner trusts the same three samples, pin their displacement and change only the interpolation in `cart`. Keep the sampled points fixed. | Explain why a different log cannot determine exact displacement without an assumption between readings. |
| 2 | `math-secant-refinement` and `physics-graphs` | After narrowing a window, offer the opposite approach to a corner. Keep the first slope visible. | Explain how a symmetric estimate can be zero when the derivative fails to exist. |
| 3 | `physics-shm-ode` and `mp-calc-exp-trig` | Reverse only initial velocity and mark the first point on the state plane. Reuse the [spring investigation](public/physics-spring.mjs) and preserve each course's labelled phase sign. | Sketch a new release with unchanged amplitude and justify the reflection. |
| 4 | `physics-magnetic-flux` and `physics-faraday-lenz` | When high flux is confused with high emf, compare a static field with a changing field at the same instant and flux. | Predict the sign when the rate reverses while the flux stays positive. |
| 5 | `math-topological-order` | If the queue stalls, reveal the remaining dependencies and ask which single edge would restore progress. | Diagnose a different blocked build before viewing its queue trace. |

### Evidence before expansion

Use [the library findings](../../library/FINDINGS.md) §§15–18 and 26 as motivation. The subject references are `interactive-linear-algebra`, `active-calculus-single`, `openstax-university-physics` and `mit-8.01sc` from the [catalog](../../library/catalog.mjs). No restricted-source claim is needed. [OpenStax University Physics Vol. 1 §6.2, Example 6.11](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction) works through a skier on an incline with friction. The pilot adds a reversible angle change chosen from the prediction with the earlier projections still visible. The figure isolates weight. The full free-body diagram and derivation still belong in the lesson.

Compare the previous figure and the pilot with different learners or counterbalanced equivalent tasks. First record the prediction, then ask for the first discrepancy in their own words. Later hide the figure and ask for an unfamiliar case. For example, take a 50 N load on a ramp with uphill unit vector (0.6, 0.8). Ask for both signed projections and a check in ground coordinates. With the outward normal (−0.8, 0.6), expect (−40, −30) N and a reconstruction of (0, −50) N. Record whether they chose the axes, explained the signs and checked the length unaided. If learners just repeat the marked angle or cannot explain the change, revise the cue before expanding it. Software tests establish behaviour only. No learner trial has been run.

### Verify a change

From this directory run `node tools/check-content.mjs`, `node tools/lesson-audit.mjs` and `node --test tests/figure-follow-ups.test.mjs tests/study-figures.test.mjs tests/http.test.mjs`. From [browser-tests](../../browser-tests/README.md) run `npx playwright test figure-follow-ups.spec.mjs`. Check Learn and reading, both themes, phone width, focus, reduced motion, retry, restore, no answer before reveal and no progress writes. See the [forum record](../../agent-forum/threads/2026-12-16-visual-spot-audit.md) for earlier evidence.
