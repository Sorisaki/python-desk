# Guided lessons

A guided lesson is a long lesson that a learner can work through alone. It asks for something every few minutes, replies to the mistake that was made, and hands over more of the work as it goes on. The pilot is [first-order equations](public/math-lesson-relaxation.mjs), at `/math#learn/math-physics@1/mp-calc-first-order-ode`.

Length is not a limit. Cut a sentence because it does no work, never because the page is long.

## The order of a lesson

The pilot has 13 sections. Keep the order of ideas. Merge or split sections to suit the topic.

| Stage | What the learner does | Why it is there |
| --- | --- | --- |
| Question | Meets one physical decision and commits to a guess | The mathematics needs a reason to exist. A written prediction before the reveal helped explanations where watching alone did not ([finding 26](../../library/FINDINGS.md)). |
| Ready | Retrieves the two or three skills the lesson will use | A gap shows up here instead of in the middle of a derivation. Each check links to the lesson that repairs it. |
| Balance | Turns a picture and a table of readings into an equation | The equation comes from measurements, so every symbol has a meaning and a unit. |
| Read | Says what the equation predicts, with no solving | This is the habit that Boyce, DiPrima and Meade build first. It also gives a later answer something to agree with. |
| By hand | Works a few concrete steps and spots the pattern | The general method arrives as the explanation of something already seen. |
| Solve | Follows a derivation with a reason beside every line | Reasons sit next to the line they explain ([finding 24](../../library/FINDINGS.md), split attention). |
| Meaning | Gives the new quantity a picture, a table and a rule of thumb | A formula is easier to use when its parts can be read. |
| Test | Checks units, limits and substitution | Morin's first chapter treats these as routine. They catch most slips without repeating the algebra. |
| Examples | Reads one, decides then uncovers one, finishes one | Support is taken away in stages (findings 23 and 24). |
| Slip | Finds the wrong line in someone else's work | Errors are easier to see in work that is not your own, and the same check then applies to it. |
| Problems | Solves a few medium problems with hints, then a stretch | New settings, one design question, and one case where the model fails. |
| Computer | Repeats the hand method with a program | The existing Python example fits here. |
| Keep | Sorts mixed cases, reviews the method, returns to the guess, explains it to someone | Choosing the method is a separate skill from carrying it out. |

The stages draw on published studies and on how the assigned books teach. Nobody has yet tested this format with learners. Treat the order as a good starting point, and record what learners actually do.

## Teaching moves that were missing before

Check a new lesson against this list. The older Mathematics for physics lessons are short and leave many of these out.

- **A decision.** Open with something a person has to decide, and answer it by the end.
- **Meaning before method.** Let the learner answer part of the question before any algebra.
- **Numbers before letters.** Work a small concrete case by hand first.
- **A reason for every line.** If a line has no reason beside it, a beginner will invent one.
- **The case that breaks the rule.** The pilot's cyclist obeys an equation that looks similar and behaves differently.
- **Reading backwards.** Ask which brake gives a required result, as well as what a given brake does.
- **The limits of the model.** Say where it stops being true.
- **Recognising the problem.** Mix kinds together. A page of identical exercises never asks which method to use.
- **A way back.** Link every prerequisite check to its lesson.

## Write a check

Put a check after each new idea, and ask about that idea only.

- A number check needs `answer`, `tol`, `right`, `wrong` and `hint`. Set `tol` so that the answer rounded to the precision you asked for is accepted.
- `wrong` lists predictable slips as `[value, reply, tolerance]`. Work out the value that each slip produces. Name the step that went wrong in the reply, and leave the correct answer out.
- `hint` is the reply to any other wrong number.
- Every option of a choice needs its own reply. Three options with real misconceptions are enough ([finding 20](../../library/FINDINGS.md)). Vary the position of the right one.
- `right` explains why, because a learner may have guessed. It is also what **Show the working** displays.

Answers are practice. They are saved as one draft for each lesson and never count as evidence. The scored checkpoint keeps its own ID, version and record.

## The format

A lesson is data. Put maths between `$` signs and key terms between `**`. Everything else is plain text.

| Part | Use |
| --- | --- |
| `text`, with an optional `gloss` | A paragraph, and a short note in the margin beside it |
| `ask` | The question that drives the lesson |
| `small` | A caution or a footnote |
| `eq`, with `unit`, `gloss` or `key` | A displayed equation. `key: true` boxes the one result to remember |
| `list`, with `ordered` | A list |
| `table` | `caption`, `columns`, `rows`, and `mark` for the row to highlight |
| `derive` | `title`, `lines` as `[equation, reason]`, and `key` for the index of the line that matters. `numbered: true` leaves out the reasons |
| `art`, with `caption` | A picture from the lesson's `art` functions |
| `beside`, with `parts` | A tall picture next to the text |
| `split` | Two parts side by side, such as a table and its graph |
| `figure` | An interactive figure from the catalog. Mark it `guided: true` so that the page does not draw it twice |
| `aside` | `title` and `parts`, folded. Use it for a question that only some readers will have |
| `predict`, then `revisit` | The guess at the start, and the reply to it at the end. A lesson has one of each |
| `check` | `kind: 'number'`, `'choice'` or `'match'` |
| `after`, with `parts` | Content that appears once the named check is right or its working is shown |
| `example` | `tag`, `title`, `question`, `steps`, `remark`. `uncover: true` hides each step behind its `ask` |
| `problem` | `title`, `story`, `parts` (checks), `hints` and `solution`. The solution opens after every part has been tried |
| `explain` | A prompt to explain the idea, and a model answer to compare with |

`opening` sections come before the Python example and `closing` sections come after it.

## Add a lesson

1. Run `node library/tools/reading.mjs <topic>` for each topic you teach, and read the matching sections. Hold anything you cannot verify. Write your own setting, numbers and problems.
2. Write `public/math-lesson-<topic>.mjs`, and its figures if it needs any. Use an existing block ID. Leave that block's prose, checkpoint and example as they are, because the textbook and saved records use them.
3. Add the lesson to `guidedLessons` in [guided-lesson.mjs](public/guided-lesson.mjs), and add each new module to the list in [start.mjs](start.mjs).
4. Extend [guided-lesson.test.mjs](tests/guided-lesson.test.mjs). Recompute the answers by a different route from the one the lesson uses. The pilot integrates each equation numerically.
5. Read the whole page at 1280 px and 390 px, in both themes. Type the wrong answers you predicted, and some you did not.
6. Raise `version` only when old saved answers would no longer fit the questions.

```powershell
.\windows\node.exe --test tests/guided-lesson.test.mjs tests/study-figures.test.mjs tests/http.test.mjs
.\windows\node.exe tools/check-content.mjs
```

The [browser checks](../../browser-tests/guided-lesson.spec.mjs) cover replies, hints, restored answers, the keyboard, both themes and phone width.
