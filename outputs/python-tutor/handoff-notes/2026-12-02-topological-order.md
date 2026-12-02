# Discrete Maths: topological order lesson (issue #44, PR #46)

- **Goal:** a tenth Discrete lesson, `math-topological-order`: strict partial orders, Kahn's algorithm, cycle detection and parallel rounds, built as a Claude spec → Codex build split.
- **In place:** lesson block and reading in `public/math-discrete.mjs`; chapter in `public/math-book-discrete.mjs` with `topoPractice` (`math-book-discrete-topo-order`, smallest-first `topo_order`); `topo` figure, `buildAdj`, `topoPresets`, `kahnTrace` in `public/math-figures.mjs`; bank wiring in `public/math-model.mjs`; browser check in `browser-tests/discrete-figures.spec.mjs`. `tools/codex-dispatch.mjs` runs Codex on the PC in one command.
- **Evidence:** `node --test --test-concurrency=1 tests/math-book.test.mjs tests/study-figures.test.mjs tests/roadmap-locate.test.mjs tests/math.test.mjs` 50/50 and `node tools/check-content.mjs` pass (cloud, Node 22). Screenshots in both themes and at 390 px in the project files (`topo-lesson/`).
- **Resume with:** after merge, open `/math#learn/math-discrete@1/math-topological-order`, set the slider to 6 and expect "Order so far: fetch, compile, docs, test, package, release."
