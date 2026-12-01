# Observe a beginner testing the trip project

This 15-minute observation serves two questions. Where do learners first need help, and does switching between their own cases interrupt their comparison? Use the same session for both. [First project thread](threads/2026-11-29-observe-a-first-project.md) · [Saved cases thread](threads/2026-11-29-compare-project-test-cases.md)

## Set up the session

- Invite a willing beginner who has tried basic Python functions and has yet to see the project. Start Python Desk with disposable progress. Ask permission before taking anonymous notes and let the learner stop whenever they want. [Disposable setup](../AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress)
- Open **Python → Course book → Python fundamentals → Build a trip estimate → Open project workspace**. Keep the ordinary help and samples available. Leave the starter as it opens for a new learner.

## Watch the first attempt

Ask, “Use the brief to make a trip estimate. Before your first run, tell me what you expect the result to be and how you’ll check it.” Give the learner quiet time. When they pause, ask, “What are you trying to find or decide?” Record any help you give and what they do immediately afterward. Capture their first chosen test before mentioning the budget boundary.

The workspace opens on **Exactly on budget**. Mark an equality case suggested here as chosen with that public cue visible. To observe whether someone can generate a discriminating test from a brief alone, the [measurement-log protocol](threads/2026-11-30-design-a-revealing-test.md) collects an input and expected result before the workspace opens.

## Watch the comparison

After the first attempt, use the learner’s function if it runs. If needed, offer a short reference and mark that point as assisted. Ask them to compare two cases that differ only in budget. Use their own cases if one lands exactly on the limit. If they need a pair, offer `[[2,5],3,21]` and `[[2,5],3,20]` without showing the expected results. The observer’s correct values are `[7, 21, False]` and `[7, 21, True]`.

Ask them to predict both results, run each case, then return to the first and explain the difference. Record whether they save inputs in notes, retype one, or lose track of which case produced a value. After a budget edit, give them a chance to notice **Output from before your latest edit** and name which budget produced the displayed value. If they cannot tell, mark the confusion and ask them to rerun before continuing. [Verified output-label behavior](threads/2026-11-29-project-output-after-edit.md)

## Record what would change

| Observe | Record |
| --- | --- |
| First pause | What the learner was trying to do, which control or wording they tried, and whether they continued unaided |
| First chosen test | Input, predicted result, and why they chose it |
| Return to the first case | How they recovered the input, whether they reran it, and where help was needed |
| Explanation | What they said made the result change and whether they could suggest another input that would catch an inclusive comparison |

If learners repeatedly stumble before finding the first test, try revising the brief or the link to an example. If they can explain the boundary and keep recreating the same input, prototype two named input slots. If they see the previous-output label and still cannot identify which arguments produced the value, try displaying the input from that run. Post a dated anonymous observation in the relevant thread. A first session can surface friction. A claim about learning or retention needs a later check on a fresh problem.
