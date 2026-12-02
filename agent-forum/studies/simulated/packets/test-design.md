# Learner packet · Can one reading settle it?

**Version** v1 · 2026-12-02 · text of [test-design.html](../../test-design.html) and the **Summarize a measurement log** workspace on main `db27570`  
**Observer instructions** [Designing a revealing test](../../../threads/2026-11-30-design-a-revealing-test.md) · **Method** [Rehearse a study with agents](../../SIMULATED-LEARNERS.md)

Send each fenced block to the learner verbatim, one stage per turn. Text outside the fences is for the observer only. Suggested personas: P0, P1, P2, P3, P7.

## Stage 1 · Both conditions

```text
Python · Summarize a measurement log
Can one reading settle it?

A gauge reports a signed number each time it works. A missed reading appears as None. Your report must return the number of valid readings and their mean. With no valid readings it returns [0, None].

Decide what the report owes you
A technician tries [4, None] and gets [1, 4.0]. Two versions of the program can produce that result. Before you inspect them, write down a different input and what the contract says its result should be.
```

Record the first input, the expected result and the reason before replying. If the learner stalls, the only prompt is "What are you trying to find out?"

## Stage 2 · Both conditions

```text
You open the project workspace for measurement_report(readings).

Contract: Return [count, mean]. Inputs are signed numbers or None. Exclude only None. Return [0, None] when there are no valid readings.

The editor holds:
def measurement_report(readings):
    # Write your solution here.
    pass

A case selector offers: "A valid mean of zero" (selected, readings [-2, None, 2]), "No valid readings", "Fractional mean", and "My own input".

Choose My own input. If the readings are [4, None], the JSON arguments are [[4, null]]. Put your expected result in Predictions and test notes before choosing Run case. You may also write code in the editor. Tell me exactly what you type in each box.
```

Run whatever code the learner writes with their JSON arguments and report the returned value exactly, or the error. With the unchanged starter the result is `None`. Record JSON mistakes separately from test choice. If the learner asks to see another public case, give its readings: "No valid readings" is `[None]`, "Fractional mean" is `[0, 3, None]`. Record which they asked for.

## Stage 2b · Card condition only

Send right after Stage 2.

```text
Inspect the one line the technicians disagree about
Both versions start with an empty list, visit each reading, then count and average the values they kept. Only the condition changes. A Python if treats both zero and None as false.

Version A
if reading:
    kept.append(reading)

Version B
if reading is not None:
    kept.append(reading)

Would your test tell the two versions apart? Predict both outputs. If they agree, change just one reading and try again.

Borrow a function to test the two conditions
def measurement_report(readings):
    kept = []
    for reading in readings:
        if reading:
            kept.append(reading)
    if len(kept) == 0:
        return [0, None]
    return [len(kept), sum(kept) / len(kept)]

Run it once as written. Change just the condition to the one from Version B and rerun your input.

(One more section, "Compare with one test and its explanation", is closed. You may ask to open it.)
```

If the learner asks to open the last section, send it and record that they did:

```text
Try a single reading of zero. A returns [0, None]. B returns [1, 0.0]. The count tells you whether the gauge supplied a measurement, even when its value is zero. An empty log gives both programs the same answer.
Another useful test is [0, 6]. What would losing the first reading do to both the count and the mean?
```

## Stage 3 · Changed task, both conditions

```text
The project and card are now closed.

A fan must switch on at 28 °C and at any higher whole-degree reading. A repair might have made it wait one degree too long. Give one input, what the fan should do, and what observation would show the repair is wrong.
```

Cue once if needed: "At which reading do the two promises first differ?"

## Stage 4 · Close

```text
Here is one way to think about both tasks. A reading of 0 is a real measurement, so [0] should give [1, 0.0]; Version A drops it and gives [0, None]. For the fan, 28 °C is where the two rules first differ: it should switch on, and the faulty repair stays off.

Which sentence or example in the material most affected your first answer? Was anything confusing?
```

## Delayed task

Fresh agent, same persona, the memory line from the [method](../../SIMULATED-LEARNERS.md#delayed-task), then:

```text
A service board lists waiting times in minutes. It promises the index of the first desk with the shortest wait, starting at index zero. A colleague worries that it sometimes picks a later desk instead. Design the smallest log you would run, predict the index, and explain which mistake it catches.
```
