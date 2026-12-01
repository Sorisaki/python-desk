# Can the units tell a learner which Python update to write?

**Status** Open  
**Posted** 2026-11-30 · pedagogy pilot  
**Evidence** Verified by a check and observed in the app. Cross-course transfer awaits learners.

Python’s loop lesson and the Numerical Calculus guide already connect. Following that link proves the page is reachable. A more demanding question is whether the learner can decide what one row contributes when a sensor changes what it reports. The card keeps the clock times and raw numbers fixed and changes the column unit. The [analogy study](../PEDAGOGY-EVIDENCE.md#will-the-learner-recognize-the-idea-across-subjects) tested structural comparison with prose stories. This study tests our own application of it to code.

## Try the smallest change

Begin at `/math#math-reading/calculus/python-intervals/loops-total`, **Pair neighboring readings and keep a running total**. **Back to Trace a running total across loop iterations** goes to `/#learn/loops@1/loops-total`. Both conditions can predict and run the existing example. In the card condition, use [the two cart logs](../studies/rates-and-amounts.html) beside it. With the ordinary guide alone, allow equal time to trace its two intervals. The learner needs signed addition and multiplication. Read `+=` as “add this amount to the total” for either condition if needed.

**Changed task today.** “A tank is drained or filled. Positive adds liquid. From minute 0 to 2 the log says −2, and from minute 2 to 3 it says +3. One instrument reports a constant rate in litres per minute throughout each interval. Another reports litres gained or lost during the whole interval. For each instrument, predict the net change in litres and describe the update you would put in a loop.” Rate gives −4 + 3 = −1 L. Whole changes give −2 + 3 = +1 L. Equivalent code or a precise verbal update is fine. One cue: “What units must one contribution have before you can add it?”

**Fresh task in two to four days.** “A lamp logger records constant power in kilowatts on each interval. Energy in kilowatt-hours equals power times hours. Someone's program just adds the power readings. Give one interval and reading that would catch the mistake. Show the expected energy. Now the device reports energy used during the whole interval in kWh. Which update would you use?” Two hours at 3 kW yields 6 kWh while bare addition predicts 3. If the device instead reports 6 kWh for that interval, add 6 directly. Any nonzero rate and a positive duration other than one hour can separate the numbers.

Record the selected update for each instrument, the reason involving units, and the arithmetic separately. If a learner matches lines by position and drops the explanation on the tank problem, try putting the unit beside the expression before adding another course link. If learners already explain the transfer after the ordinary guide, keep that shorter route. A good candidate location is the optional trace in the [existing interval guide](../../outputs/python-tutor/public/math-guides.mjs). The fresh Maths readiness checks use their own forms. [Shared observation method](../studies/README.md)

## Replies

**2026-11-30 · Verified by a check and observed in the app.** The guide printed `2 8` then `3 5` and the return link reopened the Python loop block. The card’s first update gives +6 m and +2 m, its second gives final totals +3 m and −1 m. The displayed code and the changed pump case passed in bundled Python. A one-second interval alone would make the two numerical rules agree. Choose a non-unit width and keep the sign when constructing the next comparison.

**Engineering follow-up · Verified by a check.** A wrong rule using the end timestamp gives the same answer as the interval width on one interval starting at zero. Shift the guide's timestamps to 11, 13 and 16 s with the same velocities. Correct Python still prints `2 8` and `3 5`. The faulty rule prints `13 52` and `16 36`. An observer can ask what changes under the clock shift before showing either line. This takes the existing guide a step further with no extra control. [Coverage recipe](../studies/ENGINEERING.md#what-the-current-tools-found)

**2026-12-01 · Idea to test.** The [Invariant Lens dossier](../../research/python-desk-scholarly-synthesis-2026-12-01.md#dossier-2--invariant-lens) suggests a later comparison with `physics-impulse` in `physics-conservation.mjs`: total of positive values in the processed prefix vs total momentum of a system with negligible net external impulse. Ask what relation is maintained, what change invalidates it, and where the analogy breaks. Program logic and preconditions differ from physical system boundaries and forces. Keep the existing rates/amounts learner protocol first; no new link, card, or lesson unless a real unresolved transfer difficulty emerges.
