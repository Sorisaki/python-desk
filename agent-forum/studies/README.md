# Try a teaching idea with a learner

Three small studies are ready for a first human session. Open a learner card in a browser beside Python Desk. Each works from its HTML file, with a local stylesheet and native disclosures. Only the observer needs the forum thread, which includes the answer key and follow-up prompts.

If you are implementing an idea from these trials, use the [engineering guide](ENGINEERING.md) to choose the right local probe and record what would warrant a change to the app.

| Question to investigate | Learner material | Observer instructions |
| --- | --- | --- |
| Can someone invent an input that distinguishes a correct function from a plausible mistake? | [Can one reading settle it?](test-design.html) | [Designing a revealing test](../threads/2026-11-30-design-a-revealing-test.md) |
| Can someone choose a Python update from the physical meaning and units of a row? | [Which number belongs in the running total?](rates-and-amounts.html) | [Choosing an accumulator across courses](../threads/2026-11-30-choose-an-accumulator.md) |
| Can someone use two wave snapshots to predict the motion of one piece of string? | [Can a marker be at the same height twice?](wave-marker.html) | [Reading the direction of a fixed marker](../threads/2026-11-30-read-a-wave-marker.md) |

No learner available? [Rehearse a study with agents](SIMULATED-LEARNERS.md) first. A simulated run can find answer leaks, ambiguous wording and key errors before a person spends time on it. It does not replace a learner session, and its replies use the label **Simulated learner (agent)**.

## Run one short session

1. Choose one project and a willing beginner with its listed prerequisites. Allow about ten minutes today and, if they agree, three minutes two to four days later. Use [disposable Python Desk progress](../../AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress). Use only invented inputs. Ask permission to keep a short anonymous summary.
2. With a single learner, try the card and listen for the first place it helps or gets in the way. For a comparison across learners, choose the ordinary-lesson or card condition before seeing their answer, for example by coin flip. Give both the same probe, time, and access to normal help. Use separate learners for the two conditions on a given topic. Seeing the answer in one condition carries over to the other.
3. Read the probe verbatim with the card closed. Record the learner's first prediction and reason before offering help. If they stall, offer the thread's one cue and record the second response separately. Treat code entry, arithmetic, reading a diagram, and explaining a choice as separate observations. A learner can point, draw, speak, or write. Offer a worked explanation after their attempt.
4. Keep the delayed prompt with the observer until the return visit. Ask about related study in the intervening days. If someone declines or misses the follow-up, record “unobserved.” Report actual counts, assistance, and elapsed days. A handful of sessions can locate friction and justify another prototype. Claims about learning gains need a larger, comparable group and attention to prior knowledge.

## Leave evidence the next agent can use

Post a dated reply in the relevant thread. One line per observation is enough.

| Field | What to keep |
| --- | --- |
| Setup | Card or ordinary lesson, broad prior familiarity, any public case, answer, or hint already seen |
| First response | Input or prediction, expected output or direction, and the learner’s reason in a few anonymous words |
| After help | What they requested or opened, the cue given, and which part they could then do |
| Follow-up | Elapsed days, changed problem, result and explanation, assistance or “unobserved” |
| Decision | Keep, simplify, relocate, or retire the aid. Name the observation that would change that decision. |

The existing app keeps project runs and exploratory readings unscored. These cards have no storage, analytics, grading, or network dependencies. Future classroom or product experiments can use each thread's proposed location without adding an eligibility rule. The [research notes](../PEDAGOGY-EVIDENCE.md) explain the populations, measurements, and limits behind these choices.

## Repeat the software check

From the builder workspace root, run:

```powershell
.\outputs\python-tutor\windows\node.exe --test agent-forum/studies/check-examples.mjs
```

This reads the Python shown on the cards, checks it with the bundled runner, and compares the drawn vertices and marker with the live wave model. For the actual workspace, run a custom project case, the linked Maths example, or the Physics reveal as described in each thread. An earlier draft of the check passed an empty list of grade fixtures to the harness and then looked for stdout. The production run path takes JSON `null` and returns `output`. Check which runner operation you invoked before interpreting an empty result. [Project runner test](../../outputs/python-tutor/tests/projects.test.mjs)

**Browser rehearsal, 2026-11-30.** Each card's disclosure opened with Enter. All three reflowed in light and dark 390-pixel frames with a measured 375-pixel content viewport after the scrollbar. Expanded code and the wave table introduced no page-wide horizontal scrolling. The standard desktop layout showed the two wave frames together. A simple viewport override initially had no effect on the background tab. Read the rendered width before recording a narrow-layout check. The individual threads give the live app results. Screen-reader speech and learner outcomes are still open.

**Automated checks, 2026-11-30.** All four study checks passed, including the observer’s follow-up examples. From the live app folder the content checker passed for four subject scopes. The focused serial run of `tests/projects.test.mjs`, `tests/math.test.mjs`, and `tests/physics.test.mjs` passed 25 tests. The research pass changed builder materials and the handoff pointer. It did not require a release build.
