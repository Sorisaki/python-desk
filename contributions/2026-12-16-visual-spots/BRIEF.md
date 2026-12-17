# Visual-spot audit: shared brief

You are one of several agents auditing Python Desk's **Physics** course and its **Mathematics for physics** course. Find the places in each lesson where a visual would improve learning. **You do not design final artwork or write code.** You mark a spot, describe what the visual should show, and say why it belongs there. Other agents will build the visuals from this catalog later.

Run every command from the repository root. App source: `outputs/python-tutor/public/`. Packets: `work/visual-audit/packets/` (made by `tools/dump-lessons.mjs`).

## Hard rules

- **Read only.** Do not edit, create, stage or commit any file in the repository except your own results file under `work/visual-audit/results/`. Do not run git commands that change state. Do not start the app.
- **No web browsing.** Work from the packets and the source. If a historical or real-world visual needs a fact, a date or an image source that you cannot confirm from the packet or repository, describe what to look for and set `verify`. Never invent a quotation, a date, a person's role or an image's provenance.
- Use the packet as your main text. It is a faithful dump of the lesson data, made by `work/visual-audit/dump.mjs`. Open source modules in `outputs/python-tutor/public/` to understand an existing figure before you claim it is missing or weak. The packet names the modules that mention each id. Useful registries are `physics-figures.mjs`, `physics-stages-*.mjs`, `physics-lesson-illustrations.mjs`, `physics-sims.mjs`, `physics-history.mjs`, `math-figures-physics-*.mjs`, `math-figures-dynamics.mjs` and `math-figures-fields.mjs`.

## What the learner sees

**Physics course.** There are 13 units, and each unit has 3 to 4 parts. Each part appears on two surfaces:
- **Learn lesson.** Shows the `lesson` paragraphs (packet tags `L1`, `L2`, …), the equations (`M#`), the prediction, the "Predict first" worked example and the checkpoint. 21 parts have an **interactive stage** beside the lesson. Some parts have a simulation, a field lab or a maths lab panel.
- **Textbook.** Shows the `prose` paragraphs (`P#`), the equations, the graph, table or diagram, the worked reasoning, the margin note, bridges and questions.
- 21 parts start with a **history strip**: a short text story with a tiny timeline. It has no portrait, facsimile or apparatus image.

**Mathematics for physics course.** It has 46 lessons in 8 strands (calculus, linear algebra, fields, dynamics, first-order differential equations, second-order differential equations, systems, Fourier and partial differential equations), plus one chapter of applied problems.
- **Learn block.** Shows paragraphs `L#`, a Python example, a checkpoint and a reading card (`R#`).
- **Textbook chapter.** Shows 5 to 8 sections, each with paragraphs `P#`, equations, an optional graph, worked reasoning, an example, questions and a margin note.

**Existing visual vocabulary.** Prefer reusing these. Each packet lists what each lesson already has.
1. **figure-kit interactive figure** (`figure-kit.mjs`). Native sliders or selects, an optional *predict-then-reveal* step and presets. The SVG is drawn from pure state, and every drawn value also appears in a text readout. It is placed with `places: { lesson: [blockId], parts: [sectionId] }`.
2. **Physics stage** (`physics-stage.mjs`, `physics-stages-*.mjs`). A larger interactive scene beside the Learn lesson.
3. **Two-state lesson illustration** (`physics-lesson-illustrations.mjs`). A static setup drawing followed by a reveal drawing that shows the answer. It has captions and one equation.
4. **Simulation** (`physics-sims.mjs`). A Python-backed run with plotted series.
5. **Illustrated SVG primitives** (`physics-art.mjs`). Crates, workers, tables, cars, pucks and contact insets.
6. **Graph, table, diagram and schematic data** on a part. The textbook renders these.
7. **History strip** (`physics-history.mjs`). Text with a timeline, and no images.

## What counts as a good spot

The visual's **function** comes first. Mark a spot when a visual would do real teaching work there. Typical reasons:

- `new-concept`: a concept, object or quantity appears for the first time, and a picture makes it concrete (for example, the instantaneous axis of a rolling wheel or a flux tube).
- `mechanism`: the text describes a process, a cause or a change over time that a learner must hold in their head.
- `geometry`: vectors, angles, projections, bases, orientations or fields. Words for spatial relations are hard to read.
- `multi-representation`: link the physical picture to the equation, the graph and the numbers, so one change shows in all of them.
- `graph-reading`: the text asks the learner to reason about a curve, a slope, an area, a phase portrait or a spectrum that is not drawn.
- `predict-then-reveal`: the text asks for a prediction. A setup picture before it and a reveal picture after it would sharpen the commitment.
- `misconception-repair`: the text names a common wrong model, and a side-by-side comparison of the wrong and right pictures would break it.
- `regime-or-breakdown`: the text says where a model or approximation fails, and a plot of model against exact makes the boundary visible.
- `interactive-exploration`: a parameter matters, and dragging it builds intuition that reading cannot (thresholds, resonance, stability boundaries).
- `notation-decoding`: dense notation (indices, matrices, cross products, integrals over regions) needs a picture of what each symbol refers to.
- `worked-example-step`: one step of a worked example is easy to lose, and a diagram of that step would anchor it.
- `scale-or-magnitude`: orders of magnitude or relative sizes that numbers alone hide.
- `historical-biographical`: a story, person, apparatus, original figure or document that the text mentions or that suits the lesson (facsimile pages, instruments, historical diagrams). Flag the need for a public-domain source.
- `real-world-anchor`: a real device, phenomenon or application (a photo or a schematic of a guitar string, transformer, car suspension, MRI coil).
- `summary-or-recap`: a compact visual summary at the end of a chain of reasoning, such as a decision map, a classification chart or a comparison grid.
- `transfer-bridge`: the same mathematics appears in another lesson or course, and a shared picture makes the link visible.

## What is not a good spot

- **Decoration.** A picture that only repeats a sentence and does no extra work.
- **Duplication.** The lesson already has a figure that does the job. Instead, write an `existing_visual_observations` entry if it could be improved or placed better.
- **Spoiling a prediction.** A visual that gives the answer away before the learner commits. Design it as a setup followed by a reveal instead.
- **Clutter.** Several visuals competing in one short lesson. Choose the strongest.

## Teaching standard to respect (owner's direction)

Begin with a physical decision. Ask for a prediction. Name the observables, units, frame and sign convention. Keep the physical picture, the notation, the diagram, the accessible text, the calculation and the runnable check consistent with each other. A visual should use the lesson's own numbers, symbols and sign conventions, so describe it in those terms.

## Constraints for later builders (mention a conflict in `verify`)

- Everything runs offline. Do not use a CDN. Use SVG or the canvas. Images must be bundled and licensed, preferably public domain.
- The visual must work in light and dark themes, on a phone 390 px wide, with the keyboard, and with reduced motion. Every visual needs a text equivalent that carries the same values.
- Animation is allowed only where motion is itself the content, and it needs a static or stepped fallback.

## Calibration

- A Physics part (Learn plus textbook together) usually supports **2 to 6** spots. A Mathematics for physics textbook section supports **0 to 2**, and a Learn block **1 to 3**. Do not pad. An honest `no_spot` entry is useful.
- Mark about **25–35 %** of spots as `high` priority. Use `high` only where the lesson would be noticeably harder without the visual.
- `effort`: `S` means a static SVG or a two-state illustration that reuses a primitive. `M` means a new figure-kit figure or a modest new drawing. `L` means a new stage, simulation, animation, licensed image research or a new reusable component.

## Output

Write a single JSON file to `work/visual-audit/results/<BATCH>.json`, where BATCH is the id you were given. Validate it from the repository root with:

```
outputs/python-tutor/windows/node.exe -e "JSON.parse(require('fs').readFileSync('work/visual-audit/results/<BATCH>.json','utf8')); console.log('ok')"
```

Schema (all strings plain text, no HTML):

```json
{
  "batch": "P1",
  "lessons_covered": ["physics-measure"],
  "spots": [
    {
      "id": "P1-01",
      "course": "physics | maths-for-physics",
      "lesson": "part id or maths lesson id",
      "surface": "learn | textbook | both",
      "section": "physics part id, maths textbook section id, or maths Learn block id",
      "anchor": "packet tag, e.g. L2, P3, M1, R1, worked, margin, prediction, example, checkpoint, questions",
      "anchor_quote": "the first 8–15 words of that paragraph, copied verbatim from the packet",
      "placement": "before | after | beside | inside worked reasoning | upgrade existing",
      "title": "short working title",
      "visual_kind": "static diagram | annotated illustration | two-state predict/reveal | interactive figure | animation | simulation | plot | small multiples | comparison | historical image | timeline | real-world photo or schematic | concept map | other",
      "purposes": ["one or more purpose codes from the list above"],
      "what_it_shows": "concrete content: objects, labels, axes, the lesson's own numbers and symbols, what is highlighted",
      "interaction": "what the learner controls and what changes, or null",
      "reasoning": "why this spot: the learning job it does, tied to the specific text",
      "existing_overlap": "none, or which existing visual is related and why this is different",
      "priority": "high | medium | low",
      "effort": "S | M | L",
      "build_with": "figure-kit | physics-stage | two-state illustration | physics-art | simulation | graph data | history strip image | new component",
      "text_equivalent": "one sentence the alt text or readout must carry",
      "verify": "null, or a fact, source, licence or technical point to check"
    }
  ],
  "no_spot": [{ "lesson": "...", "section": "...", "why": "..." }],
  "existing_visual_observations": [{ "lesson": "...", "visual": "name", "observation": "...", "suggestion": "..." }],
  "motifs": [{ "name": "a reusable visual component this batch keeps needing", "lessons": ["..."], "description": "..." }]
}
```

Cover **every** part, Learn block and textbook section in your packets. Each one should produce either spots or a `no_spot` entry, and a section may produce both.

## Final reply

When the file validates, reply in under 200 words. Give the number of spots by priority, the 3–5 strongest spots in one line each, and anything you could not check. Do not paste the JSON.
