# Human learner evaluation protocol

Status: protocol only. No learner was recruited, observed, or simulated. No learning gain is claimed.

Purpose: decide whether the candidate intervention improves learners' ability to predict and explain name/object behaviour in Python lists, without overreading a small study.

## 1. Design

A two-arm, blocked-randomised, delayed post-test design.

- **Arm A (intervention):** the lists chapter with `lists-names` as a required block, plus the new quiz items and practice task.
- **Arm B (active control):** the same chapter with the current optional reading available but not required, and the same amount of time on task. The control should not be a no-treatment group; time on task is the obvious confound.

If 40 learners cannot be recruited, run a single-arm pre/post case series and label it as such. Do not report a single-arm result as evidence that the intervention beats the existing course.

Blocking variable: the learner's existing lists quiz result (0-2 correct vs 3-5 correct) or, for a new learner, the pre-test score. Randomise within blocks.

## 2. Participants and consent

- Target: 40 learners who have completed the expressions and loops chapters and have not yet done the lists chapter. Minimum useful: 24 (12 per arm); below that, report descriptives only.
- Exclusion: prior formal teaching of aliasing or references in another language; paid professional Python experience.
- Consent: purpose, time, what is recorded, right to withdraw, and how data are stored. No audio or video unless separately consented.
- Data: a study code, not a name, in the analysis file. Keep the code-to-person link offline and destroy it after analysis.

## 3. Materials

| Instrument | Content | Time |
| --- | --- | --- |
| Pre-check | Items 1, 2, 5 from [ASSESSMENT.md](ASSESSMENT.md), plus a one-line confidence rating per item | 10 min |
| Diagnostics | Item 6 (call model) and item 4 (explanation), unscored warm-up | 8 min |
| Intervention | The `lists-names` block, its checkpoint, the quiz items, and the practice task | 25 min |
| Immediate post-test | Items 1, 2, 7, 9 | 15 min |
| Transfer | Items 3, 8, 10 | 15 min |
| Delayed test | Items 1, 2, 7, 8, plus a new isomorphic item | 15 min, 7-10 days later |

The delayed isomorphic item should use different names and a different list length, for example:

```python
prices = [12, 5, 8]
alias = prices
alias[2] = 0
print(prices)
```

Correct: `[12, 5, 0]`. It is not in the assessment collection, so it cannot leak.

Do not reuse item 9 in the delayed test if the practice task or `cp-list-copy-study` was assigned; the repair is too close.

## 4. Procedure

**Session 1 (about 45 minutes).**

1. Consent and study code.
2. Pre-check, no feedback, no runner. Collect written answers before any code is run.
3. Diagnostics, with a think-aloud prompt only if the learner agrees: "say what you expect before you press Run."
4. Arm allocation by pre-blocked randomisation.
5. Intervention or control. Both arms get the same 25 minutes and the same chapter. Arm A cannot skip `lists-names`; Arm B may open the optional reading.
6. Immediate post-test, no feedback.
7. Transfer items, no feedback.
8. Short exit question: "Which line in the lesson, if any, changed how you think about `b = a`?" Record verbatim.

**Session 2 (about 15 minutes, 7-10 days later).**

1. Delayed test, no feedback, no access to the lesson.
2. One confidence rating per item.

No feedback during the study. The app's normal feedback is part of the intervention, not part of the test.

## 5. Recording

One row per learner per item:

| Field | Values |
| --- | --- |
| `learner` | study code |
| `arm` | `intervention` / `control` |
| `block` | pre-test score band |
| `phase` | `pre` / `post` / `transfer` / `delayed` |
| `item` | item number or `delayed-isomorph` |
| `answer` | verbatim for explanations; option index or printed value for predictions |
| `score` | per the item's rule |
| `confidence` | 1-5 |
| `seconds` | time on item |
| `notes` | code run, help used, interruptions |

For explanations, keep the verbatim text. Two raters score a random 25% independently; report simple agreement and resolve disagreements by discussion. If agreement is below 80%, revise the rubric before scoring the rest.

## 6. Analysis

Primary outcome: item 2 (rebinding) and item 7 (copy-before-mutate), scored 0/1, plus item 1 (alias mutation).

Secondary: item 3 (shallow copy), item 8 (interface diagnosis), item 10 (explanation rubric), and the delayed isomorph.

Report, for each arm and phase:

- proportion correct with a 95% Wilson interval;
- median explanation score with the range;
- mean confidence, to check whether confidence tracks accuracy;
- time on task.

With 20 per arm, do not run significance tests as the main analysis. Report the difference in proportions with a bootstrap interval and say plainly that the study is underpowered. A confidence interval that spans zero is a "not yet known", not a "no effect".

Pre-register one comparison before collecting data: intervention minus control on the immediate post-test composite (items 1, 2, 7). Everything else is exploratory.

## 7. Interpretation rules

- **Model acquired:** at least 70% of the intervention arm answers item 2 correctly and item 7 correctly, and the delayed isomorph stays above 60%. This is a criterion, not proof.
- **Prediction without mechanism:** prediction items improve but item 4 or 10 stays low. Report it as a split outcome; do not call the intervention a success.
- **No separation from control:** the control arm improves as much. The likely cause is time on task or the pre-test. Revise the design before revising the content.
- **Harm signal:** the intervention arm does worse on item 1 or 7 than the control. Stop and inspect the wording; a "copy" sentence may still be priming the wrong model.

## 8. Revision criteria

Revise the intervention if any of these occurs:

1. Fewer than 60% of the intervention arm answer item 2 correctly. The rebinding example is probably too compressed; add a second trace with a different name.
2. Item 3 is at floor in both arms (under 20%). Move the nested case to the deepening chapter and stop using it as a transfer outcome for this chapter.
3. Explanation scores do not move while predictions do. Add a worked explanation and a compare-two-answers task; do not add more prediction items.
4. Learners cite the "copies the reference" sentence in the exit question. The wording correction did not take; check the rendered text, not the source.
5. Time on task in Arm A exceeds Arm B by more than 20%. The comparison is confounded; equalise the reading or shorten the block.

## 9. Threats and limits

- **Small sample.** The study can detect only a large difference. Report intervals, not just point estimates.
- **Novelty.** A new block may attract attention regardless of content. The active control and equal time are the mitigation.
- **Test-teaching.** The pre-test uses items 1, 2, and 5, which are close to the post-test. Accept this for a diagnostic, but do not use the pre-test as a baseline for a causal claim about those items; use the delayed isomorph.
- **Researcher allegiance.** The author of the intervention should not be the only rater.
- **Transfer is narrow.** Items 3, 8, and 10 are near transfer within Python lists. Do not generalise to other languages or to program design.
- **No claim about the app as a whole.** This protocol tests one block and four items, not Python Desk.

## 10. What would change the recommendation

If the intervention arm shows a clear, delayed advantage on items 1, 2, and 7, and the explanation scores move in the same direction, recommend adoption and keep the assessment items as the chapter's evidence. If the advantage disappears by the delayed test, keep the wording corrections but treat the block as optional until a spacing or retrieval-practice change is tested. If the control arm does as well, the content is not the active ingredient; investigate the pre-test and the time on task before adding more material.
