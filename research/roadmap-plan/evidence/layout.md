# Reviewed layout literals

**Verified.** This is a test oracle transcribed from `public/roadmap-graph.mjs` at the audit base. The tuple is [x, y, side, family] in 1120 × 608 map coordinates. Tests may freeze the existing positions as expectations. Production data must never be read from this document.

```text
linear: [111, 139, 'n', 'models'], calculus: [116, 250, 's', 'models'], physics: [280, 108, 'e', 'models'],
  discrete: [347, 213, 'n', 'theory'], python: [263, 350, 'w', 'code'], cpp: [112, 453, 's', 'code'],
  algorithms: [433, 319, 'n', 'theory'], structures: [437, 452, 'se', 'theory'], shell: [282, 530, 's', 'code'],
  c: [575, 365, 'n', 'systems'], architecture: [619, 173, 'n', 'systems'], systems: [631, 523, 's', 'systems'],
  os: [749, 336, 's', 'systems'], concurrency: [823, 178, 'n', 'systems'], kernel: [960, 299, 'e', 'systems'],
  performance: [838, 452, 'se', 'systems'], distributed: [979, 535, 's', 'systems']
```

**Verified · 2026-12-02 · reviewed change.** `discrete` moves its label side from `e` to `n` ([issue #17](https://github.com/Sorisaki/python-desk/issues/17)). When Discrete Mathematics became a live course, its east label at y≈219 sat directly above the Algorithms system title at y≈237, so the pair read as one two-line label. Its coordinates and family are unchanged. Before/after captures are in the issue's pull request.
