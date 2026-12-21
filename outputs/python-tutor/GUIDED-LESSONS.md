# Guided lessons

A guided lesson is a long lesson that a learner can work through alone. It asks for something every few minutes, replies to the mistake that was made, and hands over more of the work as it goes on. The pilot is [first-order equations](public/math-lesson-relaxation.mjs), at `/math#learn/math-physics@1/mp-calc-first-order-ode`.

Length is not a limit. Cut a sentence because it does no work, never because the page is long.

## The order of a lesson

The pilot has 16 sections. Keep the order of ideas. Merge or split sections to suit the topic.

| Stage | What the learner does | Why it is there |
| --- | --- | --- |
| Question | Meets one physical decision, commits to a guess and sketches it | The mathematics needs a reason to exist. A written prediction before the reveal helped explanations where watching alone did not ([finding 26](../../library/FINDINGS.md)). |
| Ready | Retrieves the two or three skills the lesson will use | A gap shows up here instead of in the middle of a derivation. Each check links to the lesson that repairs it. |
| Balance | Turns a picture and a table of readings into an equation | The equation comes from measurements, so every symbol has a meaning and a unit. |
| Read | Says what the equation predicts, with no solving | This is the habit that Boyce, DiPrima and Meade build first. It also gives a later answer something to agree with. |
| By hand | Works a few concrete steps and spots the pattern | The general method arrives as the explanation of something already seen. |
| Solve | Follows a derivation with a reason beside every line | Reasons sit next to the line they explain ([finding 24](../../library/FINDINGS.md), split attention). |
| Meaning | Gives the new quantity a picture, a table and a rule of thumb | A formula is easier to use when its parts can be read. |
| Test | Checks units, limits and substitution | Morin's first chapter treats these as routine. They catch most slips without repeating the algebra. |
| Examples | Reads one, decides then uncovers one, finishes one | Support is taken away in stages (findings 23 and 24). |
| Investigation | Reconstructs a historical problem, predicts a measurement and tests a rival explanation | Stokes’s cloud drops use the climber’s equation. Timing two sizes gives the learner a reason to ask which quantities were measured independently. |
| Slip | Finds the wrong line in someone else's work | Errors are easier to see in work that is not your own, and the same check then applies to it. |
| Extend | Lets one assumption go, and reads the new equation with the same habits | The pilot lets the target move. The learner meets a harder case without a new method, and a link leads to the lesson that has one. |
| Problems | Solves a few medium problems with hints, then a stretch | New settings, one design question, and one case where the model fails. |
| Computer | Repeats the hand method with a program | The existing Python example fits here. |
| Keep | Sorts mixed cases, reviews the method, returns to the guess, explains it to someone | Choosing the method is a separate skill from carrying it out. |
| Later | Answers five new questions after a day or two, without notes | In a study of prose passages, recalling the material kept more of it than rereading did when the test came later ([finding 18](../../library/FINDINGS.md)). Whether that holds for this lesson is untested. |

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
- **More of the same, on request.** One exercise is rarely enough for a skill that has to become automatic. A drill makes fresh questions until the learner has had enough.
- **Second tries.** List the answers that went wrong once the lesson is over, when the learner knows more than at the first try.

## Give the reader something to wonder about

Read the opening aloud. Could a learner ask the next question before you do? On the wall, the brake pulls with zero force at release. The climber and a loose chalk bag start with the same acceleration. Where is the climber when the bag lands? Leave room for a guess. Bring the bag back when the area under a speed curve can answer the question, then let the reader stop the replay and check.

Let the reader make a small discovery before giving it a name. Cover the last column of the test stand table. Freeze the film at a speed above balance. Ask which way the climber moves and which way the speedometer needle moves. The distinction between velocity and acceleration now has a job to do.

## Turn a story into an investigation

Give the reader the question the experimenter faced. In the pilot, the gallery at St Paul’s gives you a height and a clock. What else would you need to distinguish two laws of resistance? Let the question survive the anecdote.

- Start with a [project story](../../contributions/2026-12-17-cultural-layer/README.md) where one fits. Check the historical claims and original units. Match it to the current lesson, since an old anchor may now belong to a different example. Verify the model against the assigned readings. Separate the original author's predictions, recorded observations and numbers invented for the exercise.
- Change something the learner thought was fixed. A climber can change mass and keep the same brake. Shrinking a drop changes both. Ask for the direction or the factor before giving the calculation.
- Draw what the learner must compare. The drop's speed changes over milliseconds while its fall takes minutes. Give each its own labelled scale, let both views share a radius control and make the equal case reachable. Keep the numeric comparison available as text.
- End with an observation that could contradict the model. A radius inferred from a fall time cannot independently confirm the law used to infer it. Ask how to break that circle before opening the worked comparison.

When adding a question, preserve saved IDs and verify the visible numbering too. Test the route from a wrong answer through Loose ends and back to its input. Open conditional artwork before checking the bounds of its labels.

## Make a comparison visible

Start with a question the learner can answer by moving one control. In section 4, reverse the rate law without moving its zero. In section 5, hold the physical law fixed and change the time step. Include exact boundary settings, especially when the behaviour there differs from either neighbour. Euler at twice the time constant alternates indefinitely. A slider that skips this value hides the distinction between bounded motion and convergence.

Use the same clock and ruler for competing predictions. Problem 6 matches terminal speeds and starting accelerations, then shows the log of the remaining fraction because the speed traces become hard to distinguish. To compare different physical units, section 15 instead shares elapsed time in units of each system’s own time constant. Keep each reading in its original units and expose the comparison as text.

The section map follows headings through the host page’s example and sandbox to the next heading and then the scored checkpoint. Keep introductory links ahead of the first section and the recap ahead of the closing sections. Check both scroll directions. Give optional checks a descriptive `label` to preserve the numbers on later checks. Each worked example numbers its own turns. A retry link must open any enclosing disclosure and focus the intended control.

Give a second representation a job of its own. Section 12 holds the duration and temperature of a gust fixed. The upper graph answers when it happened. The lower graph shows how much of it the probe still remembers. Check the start of the clock, both switches and the recovery. The initial reading and all the later contributions must account for the entire reading.

Follow a paper prediction with a program that can challenge it. In section 14, every run ends at 36 seconds. A learner who fixes the sign of the error can still see why that falls short of accuracy. When the runner redraws the page, keep open investigations and slider positions. After reloading, **Last question** returns to the saved answer, even inside a folded investigation.

## Write a check

Put a check after each new idea, and ask about that idea only.

- A number check needs `answer`, `tol`, `right`, `wrong` and `hint`. Set `tol` so that the answer rounded to the precision you asked for is accepted.
- `wrong` lists predictable slips as `[value, reply, tolerance]`. Work out the value that each slip produces. Name the step that went wrong in the reply, and leave the correct answer out.
- `hint` is the reply to any other wrong number.
- Every option of a choice needs its own reply. Three options with real misconceptions are enough ([finding 20](../../library/FINDINGS.md)). Vary the position of the right one.
- Learners may type a calculation, such as `2.2 ln 3` or `1.96(1 − e^−1.5)`, and the reply says what it came to. They may also use another unit of the same kind. [guided-answers.mjs](public/guided-answers.mjs) parses the text and never runs it. Register equivalent units in the same scale row there. A bare value uses the requested unit. A typed unit must be compatible. Try a correct number with a wrong dimension as well as a correct conversion. A comma in a group of three digits is a thousands separator. Use a point for a three-place decimal.
- For a minimum that must hold after rounding, set `tol: 0` and `roundUp: true` to accept the exact threshold and its ceiling. Diagnose the unsafe lower integer explicitly. A known slip takes precedence over the general precision hint.
- Give each matching row a fourth field with a question about that row’s likely misconception. Editing one row leaves feedback on the others available.
- `right` explains why, because a learner may have guessed. It is also what **Show the working** displays.

Answers are practice. They are saved as one draft for each lesson and never count as evidence. The scored checkpoint keeps its own ID, version and record.

## The format

A lesson is data. Put maths between `$` signs and key terms between `**`. Everything else is plain text.

| Part | Use |
| --- | --- |
| `text`, with an optional `gloss` or `link` | A paragraph, a short note in the margin beside it, and `[address, label]` for a link at its end |
| `ask` | The question that drives the lesson |
| `small` | A caution or a footnote |
| `eq`, with `unit`, `gloss` or `key` | A displayed equation. `key: true` boxes the one result to remember |
| `list`, with `ordered` | A list |
| `table` | `caption`, `columns`, `rows`, and `mark` for the row to highlight |
| `derive` | `title`, `lines` as `[equation, reason]`, and `key` for the index of the line that matters. `numbered: true` leaves out the reasons |
| `art`, with `caption` | A picture from the lesson's `art` functions |
| `beside`, with `parts` | A tall picture next to the text |
| `split` | Two parts side by side, such as a table and its graph |
| `figure` | An interactive figure from the catalog. Mark it `guided: true` so that the page does not draw it twice. `play` adds a button that runs one slider in real time |
| `experiment`, with `label` | Opens the matching `teaching.experiment.inputs` entry by ID. The learner decides when to run it. |
| `aside` | `title` and `parts`, folded. Use it for a question that only some readers will have |
| `predict`, then `revisit` | The guess at the start, and the reply to it at the end. A lesson has one of each. `predict.sketch` adds axes to draw on, and the true curve joins the sketch at the end |
| `check` | `kind: 'number'`, `'choice'` or `'match'` |
| `after`, with `parts` | Content that appears once the named check is right or its working is shown |
| `example` | `tag`, `title`, `question`, `steps`, `remark`. `uncover: true` hides each step behind its `ask` |
| `drill` | `id`, `title` and `make(round)`, which returns a `story` and its checks. The same round must always give the same questions, because a reload draws it again |
| `problemIndex: true` | Use once before a long set. Lists the lesson’s problems with their current counts and gives each problem a way back. |
| `problem` | `title`, `story`, `art`, `parts` (checks), `hints` and `solution`. The solution opens after every part has been tried |
| `explain` | A prompt to explain the idea, and a model answer to compare with. `points` lists its ideas as `[idea, section]`, so that a missing one leads back to its section |
| `loose` | The list of answers that were wrong or shown, each with a way back. Put it at the end of the last working section |
| `later` | `button`, `wait` and `parts`. The questions stay folded until the learner opens them or comes back on another day |

`opening` sections come before the Python example and `closing` sections come after it. `symbols` is a list of `[symbol, meaning]`, shown beside the lesson for a reader who has lost track of a letter.

## How the page looks

The owner chose this layout on 2026-12-20, and it is the default for every Mathematics for physics lesson, guide and textbook page. It is set once in [reading.css](public/reading.css), on the pages that contain that section's index, so a new lesson gets it without any styles of its own.

- The main text is centred. Its size is `--body-size`, about 5 % smaller than in the first version of the pilot.
- The text, margin notes and pictures together use most of a wide window. Notes sit in the right margin and fold into the text on a narrow screen.
- The text is set in Palatino, from a system font stack. The app works offline and its security policy blocks web fonts.
- Colours are the app's own tokens. A parchment scroll, a handwriting font for the problems, and a warmer page colour were all built, and the owner turned each of them down. Do not bring them back unasked.

The topic list marks a guided lesson in bold, and the textbook chapter on the same block links to it. Both read `guidedLessons`, so neither needs an edit for a new lesson.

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

The [browser checks](../../browser-tests/guided-lesson.spec.mjs) cover replies, hints, restored answers, the sketch, the drill, the later questions, the keyboard, both themes, Verdana label bounds and collisions at 390, 1280 and 1920 px, and text that stays centred from 390 px to 2560 px.
