**Goal:** Physics lessons become a lab bench instead of a wall of text. PR 1 stages the Motion chapter: every block has a linked stage (scene, graphs and a live MathML equation on one clock), and two hands-on labs plus a chapter opener push it past a static figure.

**In place:** `public/physics-stage.mjs` (engine: SVG and MathML helpers, `stageMarkup`, `bindStage`, Python footer); `public/physics-stages-motion.mjs` (pure models plus four stage definitions, checked against the lesson numbers); `public/physics-stages.mjs` (registry keyed by block id); `public/physics-stage-labs.mjs` (Be the cart graph matching, Draw the velocity, Web Audio tone); `public/physics-stage-opener.mjs` (canvas chapter opener); `public/physics-stage.css` (`--q-*` quantity colours, bench layout at 72rem, phone tabs); `physics-ui.mjs` and `learn.mjs` mount it and fold the old figures into "Explore further"; `start.mjs` allowlist; `index.html` stylesheet link.

**Rules kept:** CSP `style-src 'self'` (no inline styles; MathML colour by class); the physics diagnostic sections and `beforeLesson`/`afterLesson` calls untouched; checkpoint answers are not shown by any stage control; reduced motion jumps the clock and shows the opener's final frame.

**Contract for sims (B3):** quantity ids and colours are the `--q-*` tokens; a stage definition is `{id, title, legend, initial, clock, controls, steps, predict, python, view, sonify, labs}`.

**Not done:** the other nine chapters; mounting `physicsSims` (B3) inside the stage; B6 representation switches; screen-reader pass; 3D field view for Electricity and magnetism (concept only).

**Resume with:** `node --test tests/physics-stage.test.mjs tests/physics-stage-labs.test.mjs` (12 pass), then stage the next chapter by adding a `physics-stages-<chapter>.mjs` and spreading it into `physicsStages`.
