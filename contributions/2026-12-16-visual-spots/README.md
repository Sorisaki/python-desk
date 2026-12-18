# Visual spots in the Physics and Mathematics for physics lessons

**Status:** catalog for planning. No lesson, figure or app file changes.  
**Base:** `main` at `c8c1cb7` (2026-12-16).  
**Requested by:** the owner on 2026-12-16. No issue was filed. The task was given directly in a Claude thread.  
**Owning discussion:** [Agent Forum thread](../../agent-forum/threads/2026-12-16-visual-spot-audit.md).

The owner asked where visual aids would help in each Physics and Mathematics for physics lesson. The criterion was the function of the visual: a new concept to see, an interactive model to learn from, or history and apparatus that accompany the text. This folder holds the answer. It contains no images.

It has **510 spots** (165 high priority) across all **95 lessons** and **368 sections**. Every section has either a spot or a written reason why the text works better without one. Each spot names its paragraph and quotes the paragraph's opening words. It says what to draw using the lesson's own numbers and symbols, explains why the spot needs a visual, and gives the text equivalent the visual must carry.

| | Physics | Mathematics for physics |
| --- | --- | --- |
| Lessons | 48 parts in 13 units | 46 lessons in 8 strands, plus the applied chapter |
| Spots, with the high-priority count | 186, 61 high (168 from the per-lesson audit, 18 from the cross-course read) | 324, 104 high (310 and 14) |
| Listing | [PHYSICS.md](PHYSICS.md) | [MATHS-FOR-PHYSICS.md](MATHS-FOR-PHYSICS.md) |

`catalog.json` holds every spot, every no-spot judgement, 96 notes on existing figures, the shared components and the cross-course read. The owner has a private triage page made from the same catalog, where each spot can be marked build, maybe or skip, and a Claude thread can read those marks back.

## How to use it when you build a visual

1. Pick a spot by its id (for example `P4-01`) and cite that id in your PR. Read the paragraph in the live lesson first. The anchor quote finds it even if paragraph numbers have shifted.
2. Before you draw anything, do what the spot's **Verify first** field asks. Some numbers in the descriptions were computed by the agents rather than taken from the lesson, and every historical image still needs its source and licence confirmed.
3. Open the lesson in the browser and look at the existing figures. The agents read source and text, not the rendered app, so their overlap judgements are a starting point.
4. Follow the figure contract in [figure-kit.mjs](../../outputs/python-tutor/public/figure-kit.mjs) and the [teaching standard](../../outputs/python-tutor/AGENTS.md#teaching-mathematics-through-physics). The visual must use the same values as its text readout, work in both themes, fit a 390 px screen, work with the keyboard, and respect reduced motion. A visual's learning benefit is a hypothesis until a learner is observed using it.
5. If a [shared component](#shared-components) covers the spot, build or extend that component instead of a one-off figure.

## What to do first

1. **Fix one wording error now.** [math-physics-cases-systems.mjs:112](../../outputs/python-tutor/public/math-physics-cases-systems.mjs) says friction "moves a point only vertically in the trace direction". `traceDetPlane` draws the trace T on the horizontal axis ([math-figures-physics-systems.mjs:141](../../outputs/python-tutor/public/math-figures-physics-systems.mjs)), so the word should be "horizontally". Learners see this text.
2. **Decide one phase convention before building any phasor or state-plane figure.** Physics writes simple harmonic motion as `A cos(ω₀t + φ)` ([physics-oscillators.mjs:34](../../outputs/python-tutor/public/physics-oscillators.mjs), and the oscillation stage). The maths course writes `A cos(ωt − φ)` ([math-physics-calc-a.mjs:271](../../outputs/python-tutor/public/math-physics-calc-a.mjs), [math-book-physics-calc.mjs:293](../../outputs/python-tutor/public/math-book-physics-calc.mjs), [math-dynamics-connections.mjs:33](../../outputs/python-tutor/public/math-dynamics-connections.mjs)). A shared figure will put both signs in front of the same learner. Either align the two courses or label the convention on every figure. This is the owner's choice.
3. **Build the components with the widest reach.** The state plane and the complex-plane panel are the best first pair. Together they serve 23 lessons across the oscillators, damping, resonance, second-order differential equations and linear-systems lessons, and the figures that exist now each draw part of the picture with different conventions. After them, build frames and projections (18 lessons) and the predict-then-reveal pairs for the maths textbook, which has no equivalent of the Physics two-state illustrations.
4. **Take the quick wins.** 26 high-priority spots need only effort S, meaning a static drawing or a two-state illustration that reuses an existing primitive. Filter the catalog for `priority: high` and `effort: S`.
5. **Add images to the history strips.** All 21 strips already cite a primary source that an agent opened (Wellcome, the Library of Congress, ECHO, Gutenberg and others). The catalog's `crosscut.historyStripImages` suggests what each strip's image should show. Spots for historical or real-world images carry the strip's vetted source when the lesson has one. One example is `X-19`: the damping lesson describes a 1905 photograph of the Wiechert seismograph room without showing it.

## Shared components

The agents named 92 recurring visual patterns. Each pattern maps to one of the 19 components below by exact name (see [components.json](components.json)). A component's lessons are the union of the lessons the agents gave for its patterns. 17 of the 19 components appear in both courses.

| Component | Lessons | Courses | Draw it first in |
| --- | --- | --- | --- |
| Frames, bases and projections | 18 | both | `physics-measure` |
| Signed ledgers and staircases | 17 | both | `physics-current-voltage` |
| Model against exact, with the regime boundary | 17 | both | `physics-pendulum-limits` |
| Signed area, running sums and superposed kicks | 17 | both | `physics-samples` |
| State plane (x, v) and phase portraits | 16 | both | `physics-energy` |
| Aligned time traces with a shared cursor | 16 | both | `physics-graphs` |
| 3D vector scene with right-hand insets | 16 | both | `physics-moments` |
| Force diagrams, lines of action and supports | 15 | both | `physics-system` |
| Complex-plane panel: roots, phasors and the response arrow | 14 | both | `physics-repeat-motion` |
| Predict-then-reveal pairs | 14 | both | — |
| Mode-shape strips and plate maps | 13 | both | `physics-two-masses` |
| Field map with a probe and an oriented patch | 13 | both | `physics-electric-field` |
| Frequency views: resonance curves, spectra and sampling | 12 | both | `physics-driven-resonance` |
| Exponential relaxation with τ landmarks | 10 | both | `physics-contact` |
| Snapshot y(x) beside sensor y(t) | 9 | both | `physics-wave-travel` |
| Phase line beside the rate curve | 7 | maths | `mp-calc-first-order-ode` |
| Potential-energy landscape U(x) | 7 | both | `physics-energy` |
| Linear-system geometry and conditioning | 4 | both | `mp-lin-elimination` |
| Choose-the-tool decision maps | 1 | maths | — |

`catalog.json` gives each component's summary, the consistency rules that make reuse readable (axis orientation, sign conventions, colours), what exists today, and its full lesson list.

## Findings checked against the source

Agents also commented on existing figures. Five comments claimed a defect or a mismatch. Each was checked by reading the code, and each result is recorded in [checks.json](checks.json) and next to the comment in the listings.

| Lesson | Claim | Result |
| --- | --- | --- |
| `de-phase-plane` | Friction moves the point "vertically" | **Confirmed defect** (see "What to do first") |
| `physics-components` | `physInclineFbd` shows no incline | **Confirmed gap.** The figure is a level-floor rope pull with a correct title. The incline paragraphs have no figure. |
| `physics-supports` | The figure's 6 m board differs from the 4 m beam | **Partly right.** The figure matches the lesson's own table. A caption would remove the ambiguity. |
| `physics-magnetic-flux` | The third illustration label has no drawing | **Not a defect.** The labels name the paragraph steps. |
| `mp-dyn-stability` | The setup text and the rate disagree | **Not a defect.** 2√h is the outflow term. The missing tank and phase line are real gaps. |

## How the catalog was made

1. [tools/dump-lessons.mjs](tools/dump-lessons.mjs) imports the live course modules. It writes one plain-text packet per Physics unit and per maths lesson to `work/visual-audit/packets/`. Each packet holds the Learn text, the textbook prose, equations, worked examples, margins, checkpoints, history strips, and a list of the visuals the lesson already has: stages, figure-kit figures, two-state illustrations, simulations, field and maths labs, graph data and history strips.
2. Twenty-two Claude Sonnet 5.5 agents each audited one or more units or lessons against [BRIEF.md](BRIEF.md). The brief ranks function before decoration and asks for the lesson's own numbers and symbols, a text equivalent for every visual, no spoiled predictions, an honest no-spot judgement, and no invented facts. The agents read code where they needed to, wrote only their own results file, and did not browse. Their raw output is in [results/](results/) (P1–P8 for Physics, M1–M14 for maths).
3. One Gemini 4 Neon agent (batch `X-crosscut`) read all 60 packets in one pass. It looked for patterns that recur across lessons, the historical and real-world layer, and course-level orientation maps.
4. Claude Opus 5.5 merged the results with [tools/build-catalog.mjs](tools/build-catalog.mjs) and checked them with [tools/check-anchors.mjs](tools/check-anchors.mjs). Every lesson, section and component lesson id resolves against the live course. Every section is covered. 509 of 510 anchor quotes match their lesson's text, and the remaining one anchors on a bridge rather than a paragraph. Every claimed defect was checked by hand (see the table above).

### Limits

- The agents judged whether a visual would help. No learner has seen these visuals, and no spot is evidence of a learning gain.
- No image licence has been confirmed. Numbers that the agents computed are flagged in **Verify first**.
- Priorities are relative. About a third of the spots are marked high, which is the share the brief asked for.
- The catalog is a snapshot of `c8c1cb7`. When a lesson changes, rerun the tools. A spot whose anchor quote no longer matches is reported, never silently moved.

## Regenerate

From the repository root:

```powershell
.\outputs\python-tutor\windows\node.exe contributions/2026-12-16-visual-spots/tools/dump-lessons.mjs
.\outputs\python-tutor\windows\node.exe contributions/2026-12-16-visual-spots/tools/check-anchors.mjs
.\outputs\python-tutor\windows\node.exe contributions/2026-12-16-visual-spots/tools/build-catalog.mjs
```

The first command writes the packets to `work/` (git ignores it). The third command rewrites `catalog.json`, `PHYSICS.md` and `MATHS-FOR-PHYSICS.md` from `results/`, `components.json` and `checks.json`, and prints any id that no longer resolves.
