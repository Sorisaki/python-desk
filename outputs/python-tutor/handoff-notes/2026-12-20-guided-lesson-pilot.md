**Goal**  Rework the style and teaching of the Mathematics for physics lessons, starting with one lesson taken as far as it will go, so that later lessons can follow it.

**In place**  The [first-order equations lesson](../public/math-lesson-relaxation.mjs) now runs from a climber on a magnetic brake to the general solution in 13 sections, with 37 practice checks, three worked examples that fade, five problems with hints, and a prediction that returns at the end. [guided-lesson.mjs](../public/guided-lesson.mjs) draws any lesson written in this [format](../GUIDED-LESSONS.md). Practice answers are one unscored draft. The block's prose, Python example, figure, checkpoint ID and version are unchanged, and the old prose is folded near the end of the page.

**Evidence**  [Unit tests](../tests/guided-lesson.test.mjs) recompute the answers by numerical integration. [Browser tests](../../../browser-tests/guided-lesson.spec.mjs) cover replies, hints, restored answers, the keyboard, both themes and phone width. Nobody has worked through the lesson yet.

**Resume with**  Watch one learner work through the lesson without help. Note where they stop, which replies they misread, and whether they can do the thermometer problem. Use that to change the [format](../GUIDED-LESSONS.md) before converting a second lesson.
