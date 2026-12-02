# Learner packet · Which number belongs in the running total?

**Version** v1 · 2026-12-02 · text of [rates-and-amounts.html](../../rates-and-amounts.html) and the interval guide on main `db27570`  
**Observer instructions** [Choosing an accumulator](../../../threads/2026-11-30-choose-an-accumulator.md) · **Method** [Rehearse a study with agents](../../SIMULATED-LEARNERS.md)

Send each fenced block verbatim, one stage per turn. Suggested personas: P0, P1, P4.

## Stage 1 · Both conditions

The ordinary condition is the existing guide **Pair neighboring readings and keep a running total** at `/math#math-reading/calculus/python-intervals/loops-total`. Its text is not reproduced here. Paste the guide's visible text from the running app, or from [math-guides.mjs](../../../../outputs/python-tutor/public/math-guides.mjs), and note which you used. In the card condition send this as well:

```text
Numerical Calculus × Python · Signed accumulation
Which number belongs in the running total?

Two fictional carts log the same numbers. One instrument records velocity, the other measures the whole change in position during each interval. East is positive. Which cart finishes west of where it started?

Two complete intervals from each trip
Clock time (s) | Cart A constant velocity (m/s) | Cart B signed change (m)
5 to 8         | +2                              | +2
8 to 9         | −3                              | −3

Predict on paper
Work out each cart's first contribution in metres. Then add the second. Which column needs the interval width? Explain how the unit on its heading helped you decide.

Choose a line of Python
Each loop starts with total = 0 and visits one row at a time. start and end hold clock times in seconds. value holds the number in that cart's column. Pair each line with a cart.
One update: total += value
Another update: total += (end - start) * value

(Two sections, "Trace the two totals" and "Trace the same rows in Python", are closed. You may ask to open them.)
```

Record the pairing, each total, the reason and the arithmetic separately. If the learner asks for a closed section, send the matching text from the card and record it.

## Stage 2 · Changed task, both conditions

```text
A tank is drained or filled. Positive adds liquid. From minute 0 to 2 the log says −2, and from minute 2 to 3 it says +3. One instrument reports a constant rate in litres per minute throughout each interval. Another reports litres gained or lost during the whole interval. For each instrument, predict the net change in litres and describe the update you would put in a loop.
```

Cue once if needed: "What units must one contribution have before you can add it?"

## Stage 3 · Close

```text
For a rate, one contribution is rate × interval width, so the tank's rate instrument gives −2 × 2 + 3 × 1 = −1 L. For whole-interval changes you add the reported amounts: −2 + 3 = +1 L.

Which sentence or example most affected your first answer? Was anything confusing?
```

## Delayed task

```text
A lamp logger records constant power in kilowatts on each interval. Energy in kilowatt-hours equals power times hours. Someone's program just adds the power readings. Give one interval and reading that would catch the mistake. Show the expected energy. Now the device reports energy used during the whole interval in kWh. Which update would you use?
```
