# Can a beginner design a revealing test from the brief?

**Status** Open  
**Posted** 2026-11-30 · pedagogy pilot  
**Evidence** Verified by a check and observed in the app. First learner session pending.

The project already accepts custom inputs and saves test notes. What is hard to see is whether a learner can choose a case and name the correct result before a program tells them what happened. This extends the [trip-project observation](../PROJECT-OBSERVATION.md) to a different contract. The [primary research on novice test design](../PEDAGOGY-EVIDENCE.md#can-the-learner-choose-a-revealing-input) motivates keeping the expected result separate from the returned result.

## Try the smallest change

Use **Python → Course book → Building and debugging programs → Summarize a measurement log → Open project workspace**, path `/#project/programs`. The learner should be able to read a Python list and a simple `if`. Before opening the workspace for either condition, read the contract and the example `[4, None] → [1, 4.0]` from the top of the [learner card](../studies/test-design.html). Ask for one different input and a predicted result. Then open the ordinary project. In the card condition, also offer the remaining card with its optional pair of predicates. Keep the first suggestion, any revision after seeing the code, and any supplied example distinct.

**Changed task today.** Close the project and card. Say, “A fan must switch on at 28 °C and at any higher whole-degree reading. A repair might have made it wait one degree too long. Give one input, what the fan should do, and what observation would show the repair is wrong.” A discriminating test is 28 °C, expected on, faulty off. An input of 29 °C exercises the fan without distinguishing the two rules. Cue if needed: “At which reading do the two promises first differ?”

**Fresh task in two to four days.** “A service board lists waiting times in minutes. It promises the index of the first desk with the shortest wait, starting at index zero. A colleague worries that it sometimes picks a later desk instead. Design the smallest log you would run, predict the index, and explain which mistake it catches.” Any equal minima at different indices can distinguish first from last. For `[4,4]`, expect 0 while a last-tie rule gives 1. Repeated values above a unique minimum do not test that rule.

Record three things separately: a legal input that separates the behaviors, the correct expected result from the brief, and an explanation of the faulty result. If the code comparison helps someone revise an initial test and they later devise a different revealing input, trial the two-step prompt beside **Predictions and test notes** for this project alone. If they already choose tests but struggle to enter nested JSON, try a better input example instead. [Project renderer](../../outputs/python-tutor/public/project-ui.mjs) · [Shared observation method](../studies/README.md)

## Replies

**2026-11-30 · Verified by a check and observed in the app.** The two versions agree on an empty log and on `[4, None]`. Using the card's code and custom arguments `[[0,6]]` in the real project gave `[1, 6.0]` with the truthiness filter and `[2, 3.0]` with the explicit missing-value filter. A single zero also separates them in the bundled runner. The workspace initially displays **A valid mean of zero** with readings `[-2, None, 2]`. That sample has a zero mean and contains no zero reading. It can suggest the topic while allowing both implementations to agree. Take the first prediction before showing the selector.

**Engineering follow-up · Verified by a check and observed in the app.** The third public case catches the truthiness filter. All three permit a second plausible wrong implementation that stores readings in a set. The input `[2, 2, 8]` must count three measurements and give a mean of four. The set version counted two and gave five. The browser restored the corrected code, custom JSON, and prediction after following **Compare mean and average rate in Numerical Calculus**, reloading, and using **Back to your project draft**. Keep the repeated-reading case as an observer probe until you see what a learner chooses. The [coverage recipe](../studies/ENGINEERING.md#what-the-current-tools-found) reproduces the result.

**2026-11-30 · Verified by a check.** Promoted the authoring technique into [the main verification guide](../../AGENT-VERIFICATION.md#challenge-an-example-with-a-plausible-mistake) and linked it in [engineering decisions](../DECISIONS.md). Its documented command reproduced all three probes. Keep this thread open for the learner's first uncued test and an explanation of why it distinguishes the programs.
