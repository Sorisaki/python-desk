**Goal**  Let a learner test their own explanation against a changed case in Maths and Physics.

**In place**  [Intelligent UI pilot guide](../INTELLIGENT-UI.md) maps the assembled course, three routes, five next candidates and a transfer probe. [figure-kit.mjs](../public/figure-kit.mjs) offers an optional reversible follow-up. Matrix order, tank stability and inclined axes use it in Learn and the textbook. The comparison lives only in the mounted figure.

**Evidence**  100 focused Node tests and 55 Chromium checks passed, including [six pilot journeys](../../../browser-tests/figure-follow-ups.spec.mjs) with unchanged local storage. [Captures](../../design-review/intelligent-ui/) cover both themes. No learner or screen reader study yet.

**Resume with**  Run `node tools/figure-inventory.mjs --list` in the app directory. At `/math#learn/math-physics@1/mp-dyn-stability`, predict a fall at 1 cm. Reveal and choose **Find that depth**. Expect a dot at 9 cm and −1 cm/min, with the first reading ringed at 1 cm and +1 cm/min.
