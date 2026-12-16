# Differential equations D4: Fourier series and first PDEs · 2026-12-16

Six new lessons close the "Mathematics for physics" strand (`physics-maths`) with the tools the wave, heat and field chapters of Physics need: `de-function-inner-product`, `de-fourier-series`, `de-fourier-complex`, `de-wave-separation`, `de-heat`, `de-laplace`. Open **Maths → Mathematics for physics** and look for the group **Fourier modes and partial differential equations**. The plan is in `research/roadmap-plan/physics-de-specs.md`, tranche D4.

## In place

- Lessons, readings, notes, guides, starts: `public/math-physics-fourier*.mjs`. Each lesson has a prediction, an example run in Pyodide, two experiments that change one condition, a checkpoint with feedback for each wrong choice and a reflection.
- Six interactive figures: `public/math-figures-physics-fourier.mjs` (projection onto sine modes, square-wave partial sums and the Gibbs overshoot, a sampled tone and aliasing, a plucked string against d'Alembert's pulses, a cooling rod, relaxation on a plate).
- Book chapters, six optional Practice tasks (`math-book-de-*`) and two mixed problems: `public/math-book-physics-fourier*.mjs`, wired in `math-book-physics.mjs`. Each chapter has a prediction with a history margin, a model with two worked answers, the lesson's sections and a problem set. Six retrieval problems for the mixed review are in `math-methods-review.mjs`.
- Tests: `tests/physics-maths-fourier.test.mjs`. Count pins moved: math-book runs 144, study-figures and pedagogical blockCount 206, roadmap-locate 581, dynamics applied links 26, browser pins in `math-physics-chapters.spec.mjs` (9 groups of chapters in the lesson list, 29 reading links, 10 contents groups, 30 chapters).

## Evidence

All 36 programs (lesson, experiment, guide and book examples) print exactly what the page says in the bundled Pyodide. Figure models are compared with independent calculations: a fine-grid Gibbs peak, a 20 000-strip integral for the rms error, Parseval on the sampled tones, d'Alembert pulses against the mode series, a finite-difference rod, and relaxation against the series. That test found a real bug: the square-wave peak was scanned only out to x = 0.8, so N = 1 reported 0.91 instead of 1.27. Every Practice task passes its reference solution, fails the starter and fails 4 or 5 named wrong methods (for example cosine-only DFT, which a first fixture set let through until a pure-sine case was added).

Python harness note: `complex(...)` is not available in the learner harness. Write `a + b * 1j`.

## Textbook comparison

Boas and Strauss give the cleaner derivations of separation of variables, and MIT 18.03SC the better video route. This route differs by putting the function-as-vector step first, so a coefficient is the same projection used for frames, and by running every claim: the overshoot, aliasing, the stability limit r ≤ 1/2 and the N² sweep count are all observable. Gap: no problem yet mixes a damped or driven PDE with a source term, and there is no 2D Fourier or Bessel-mode lesson. A fresh problem that separates understanding from recall: a rod with one insulated end (use cos modes) and a different eigenvalue list.

## Not verified

Boas, Strauss and Haberman are not in the local library, so section numbers are chapter-level and flagged "to check locally". The retro-links from Physics wave parts to these ids (`physicsMathNeeds`) are not added; they belong with the Waves chapter work. The full suite was not run (it exceeds the sandbox limit): 226 unit tests, 129 Playwright checks and the content checker passed. `tests/http.test.mjs` fails on main too in this sandbox.

## Resume with

D1 to D3 (first-order, second-order, systems) are separate tranches in other threads. Block ids are listed above; if they merge first, keep the order D1, D2, D3, D4 in `math-physics-parts.mjs` and re-derive the pins from the actual counts.
