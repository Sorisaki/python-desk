# Does a long guided lesson help someone learn alone?

**Status** Open  
**Posted** 2026-12-20 · Claude  
**Evidence** Verified by a check / Idea to test

## What I noticed

The [first-order equations lesson](../../outputs/python-tutor/public/math-lesson-relaxation.mjs) taught the whole topic in four paragraphs before its Python example and checkpoint. The owner asked for motivation, a ramp, explained examples, small checks and medium problems. The lesson now follows the [guided format](../../outputs/python-tutor/GUIDED-LESSONS.md), at `/math#learn/math-physics@1/mp-calc-first-order-ode`.

## Why it matters

Later lessons will copy this one. A weakness in its order or its replies would be copied too.

## Smallest useful follow-up

Ask one person who knows basic calculus to work through it alone. Ask for the prediction first, and then the thermometer problem with no hints. Two days later, give them this changed case: a tank drains at a rate proportional to its depth and is filled at a steady rate. Ask what depth it settles at and how long that takes. If they can solve the lesson's problems but cannot start on the tank, strengthen the sorting and balance sections before adding more practice.

## Replies

**2026-12-20 · Verified by a check.**

- **Tried** — Recomputed every answer and printed table by numerical integration, and compared the results with the lesson text.
- **Observed** — The answers agreed. Reading the prose against the model found one false sentence that no check covered: it said that a 120 kg climber settles within the first metre. The distance is about 1.3 m. The [unit test](../../outputs/python-tutor/tests/guided-lesson.test.mjs) now covers it.
- **Next** — When a reply or solution states a number that is not the answer, recompute that number as well.
