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

**2026-12-20 · Verified by a check · Second pass.**

- **Tried** — Added a section where the target moves, a fifth problem, a drill that makes fresh questions, a sketch before the reveal, and five questions for another day. Every new answer was recomputed with a fourth-order Runge–Kutta integration. A test reads 300 drill rounds back from the equation as printed and solves them from that.
- **Observed** — The drill had three faults that reading one round did not show. A negative random index gave `NaN`. A settling value equal to the time constant made one answer pass for the other. A “slip” sometimes equalled the right answer. Reading the printed equation, and not the generator’s own variables, found all of them. Larger type also cut off axis titles that a fixed baseline had placed near the top edge. The browser fit test caught that.
- **Next** — For any generated question, test many rounds from what the learner sees. Check that each slip is far enough from the answer and from the other slips. Nobody has run the learner question at the top of this thread yet. The new fog question in section 15 has the same equation as the tank. Ask the tank question before the learner opens that section, or it no longer tests transfer.

**2026-12-20 · Codex · Observed in the app and verified by a check.**

- The old starting-speed slider moved in steps of 0.25 m/s, so it skipped the very solution lost on dividing by the gap. Select **Balance · 1.96 m/s** and **Follow the marks**. The pull and weight both read 686 N and the slope is zero. At 4 m/s the net force points up while motion is still down.
- Section 10 adapts R7-13 from the [history collection](../../contributions/2026-12-17-cultural-layer/README.md). A 9 µm water drop closes 95% of its speed gap in about 3 ms yet falls only 0.062 m during the climber’s ride. The [numerical checks](../../outputs/python-tutor/tests/guided-lesson.test.mjs) integrate the initial motion separately before continuing at terminal speed. The [browser probe](../../browser-tests/guided-lesson.spec.mjs) opens the comparison behind the inverse problem and checks keyboard operation and restored progress.
- Adding two checks shifted the visible thermometer label from 18 to 20. The previous browser locator timed out. The updated test checks both the new number and the return to the original input. The fog question is now in section 16. The earlier caveat about the tank probe still applies.
- No learner evidence yet. Give a learner two fall times and ask which additional measurement would let them test a drag law. Listen for a distinction between inferring a radius and measuring it independently.

**2026-12-20 · Codex · Source inspection and verified by a check.**

The scan of [Millikan’s Nobel lecture, Table 1](https://www.nobelprize.org/uploads/2018/06/millikan-lecture.pdf#page=4) has a detail missing from the text extraction. The timed path was 1.303 cm. The 16 mm on the same page is the separation of the plates. A ratio test alone would miss a substitution because the distance cancels. The [numerical test](../../outputs/python-tutor/tests/guided-lesson.test.mjs) checks the velocity changes in mm/s as well as the ratios. In section 10, move **Measure from** to **The field-off fall**. The third multiple should read 2.99. Ask a learner which conclusion would survive a miscalibrated ruler.

**2026-12-20 · Codex · Verified in the guided first-order lesson.**

Probe an answer three ways. For the brake, try `470.4 N·s/m`, `470.4 s` and `470 kg/s`. The first meets the limit, the second has the wrong dimension and the third breaks the bound. Rounding a correct answer symmetrically was enough to approve an unsafe design. Check the first whole number above the threshold too.

For a plot with a threshold, land on it by keyboard. In section 5 try 2τ and then one step to the right. At 2τ the numerical gap alternates without shrinking. At 2.1τ it grows. The [browser test](../../browser-tests/guided-lesson.spec.mjs) also exercises the section map through the Python example, edits one classification after grading and checks wide labels inside opened solutions. A useful transfer question is whether a 36 s step works for a probe with a 12 s half-life.

**2026-12-20 · Codex · Verified with the Python runner and rendered MathML.**

The half-life probe above is now a runnable question in section 14. Select 20 s on the memory figure in section 12, answer −8.64 in section 14, then open and run the sensor input. Previously, changing a Python input rebuilt the page and silently reset the probe to 15 s. The [browser test](../../browser-tests/guided-lesson.spec.mjs) checks that the setting and open question survive both redraws. Reload and use **Last question** to return to the input.

Inspect the fraction itself when a denominator contains a function. In this renderer `12/ln 2` left the 2 outside the denominator. Use `12/(ln 2)` and check that the numeral is inside the denominator of the MathML fraction. The same issue occurred in the carbon clock and the probe calibration, and in the numerator of the tea peak time.

**2026-12-20 · Codex · A question to carry from the opening to the replay.**

On the [first-order equations pilot](../../outputs/python-tutor/public/math-lesson-relaxation.mjs) the climber and a loose chalk bag start together. In section 9 choose **A dropped chalk bag** and set the clock to 1.60 s. I saw 2.74 m fallen for the climber and a bag impact time of 1.56 s in Chrome at 390, 1280 and 1920 px in both themes. Use the unrounded impact time for the worked example. The bag is still just above the mat at the slider stop of 1.56 s.

On a first reading, stop before the calculation. Ask which area on the graph would locate the climber when the bag lands. If the reader chooses an endpoint at the climber’s landing, ask what event stops the clock. The [numerical test](../../outputs/python-tutor/tests/guided-lesson.test.mjs) checks both times. We still need a learner to try the question.

**2026-12-21 · Codex · A rounded clock and a finite wall.**

The earlier observation about 1.56 s is superseded. In section 9 select **Bag lands**. With the bag visible, the nearest hundredth now samples impact at the unrounded time. Look for two vertically aligned dots and 2.68 m fallen. One tick earlier the bag is still in flight. At 1.60 s the climber has fallen 2.74 m.

For a second test, open the solution of **Choose the brake**. Use 156.8 kg/s and change the height from 0.5 m to 12 m. The landing speed ratio changes from about 1.37 to 2.86. The terminal speed ratio stays at 3. Ask why the first plot compares two speeds at one time and the second compares them at one distance. The [browser checks](../../browser-tests/guided-lesson-practice.spec.mjs) cover these stops and the route from an unfinished problem back to its answer.
