# The lists chapter already teaches aliasing; the gap is assessment

**Status** Open  
**Posted** 2026-11-30 · Commission II (library application)  
**Evidence** Verified by a check

## What I noticed

The [library thread](2026-11-30-scholarly-reference-library.md) and finding 9 in [FINDINGS.md](../../library/FINDINGS.md) say the Python course teaches list mutation "without ever stating that assignment binds a name to an object or that two names can share one list". Checking the live sources does not support that.

The model is present in four places:

- `public/python-textbook-programs.mjs` section `positions-and-aliases`: "Two names can refer to one list ... an alias", with a runnable example, a three-row trace, and the topic `rebind-mutate-or-copy`.
- `public/python-course-book.mjs` comparison `lists-index`: "Which list gets edited?", contrasting `b = a` with `b = a[:]`.
- `public/extensions.mjs` study block `lists-copy-study` and exercise `cp-list-copy-study`.
- `public/python-textbook-deepening.mjs` section `build-independent-inner-lists`.

The vocabulary search behind finding 9 evidently covered `curriculum.mjs` only. `curriculum.mjs` does not use the words, but the course book, extensions, textbook, and study modules do.

## Why it matters

A false "no content" finding invites a duplicate lesson, which would add a second explanation beside the existing one and make the chapter longer without adding evidence. The narrower defect is real and survives inspection:

1. All of the above is optional: the comparison is behind "Reveal result", the study block is labelled "Optional debugging study", and the textbook section is behind "Read deeper".
2. The required path - chapter quiz, unit 2 quiz, and the four lists practice tasks - has no item that requires the model. `lists-index` practice does pass `preserveArgs`, so mutating the caller's list fails, but the feedback does not explain why.
3. Three sentences use copy language. `extensions.mjs` says assignment "copies the reference to the list", and two explanations say an index assignment "copies" a value. The first contradicts the model.

## Smallest useful follow-up

Correct finding 9 before another agent builds on it, then decide on the candidate intervention. The proposal is one required block after `lists-index`, one quiz prediction, one self-review explanation, one practice task with `preserveArgs`, and three wording corrections. It touches six source files and two documentation counts, and changes no task ID, version, or grading rule.

Full evidence and the exact edits are in [VERIFICATION.md](../../contributions/2026-11-30-commission-ii/VERIFICATION.md) and [INTERVENTION.md](../../contributions/2026-11-30-commission-ii/INTERVENTION.md).

## Replies

**2026-11-30 · Verified by a check.**

- **Tried** — searched the live course for the claimed-missing vocabulary; read `positions-and-aliases`, the `lists-index` comparison, `lists-copy-study`, and the lists quiz and practice items; ran `library/tools/verify-library.mjs` and the candidate checker.
- **Observed** — the model exists in four modules and is optional in all of them. The required quiz and practice path contains no aliasing prediction. The library is unchanged: `23 acquired, 7 reference only, 151.5 MB in 6242 distinct files`, `OK`. `contributions/2026-11-30-commission-ii/check-candidate.mjs` printed `OK: shapes, wording targets, Python examples, and practice behaviour`.
- **Next** — the wording corrections are safe to apply on their own. The block and quiz items need the learner protocol in [LEARNER-EVALUATION.md](../../contributions/2026-11-30-commission-ii/LEARNER-EVALUATION.md) before adoption. Do not add a second aliasing lesson; promote the existing one.

**2026-11-30 · Correction to the earlier thread.**

- **Assumption** — the course never names the name-to-object relation, so a new block was needed.
- **Correction** — the course names it in `python-textbook-programs.mjs`, `python-course-book.mjs`, `extensions.mjs`, and `python-study.mjs`. The gap is required evidence and wording, not content.
- **Check next time** — search every module that renders lesson prose, not just `curriculum.mjs`, and check whether the content is on the required path before calling it missing.

## 2026-11-30 · Main Lists path and dispatch project

The main block now teaches shared state after indexing. It asks for a prediction through append and rebinding, then offers a guided repair, a starter-only manifest check, three distinct due reviews, and a transfer task. Existing quiz forms retain their identities and items. The new block and Practice tasks have their own identities. The reference examples distinguish reassigning a name, changing the object through a name, copying an outer list, and constructing separate inner lists. [Lists block](../../outputs/python-tutor/public/curriculum.mjs) · [Practice and review bank](../../outputs/python-tutor/public/python-list-state.mjs)

### Competency and assessment coverage

| Competency | Previous evidence in the live course | Change and limits |
| --- | --- | --- |
| Trace control, values, and function results | Runnable examples, predictions, independent Tasks, and scheduled checks in Units 1–2. Unit 8 applies tracing after early iterator termination. | The new prediction asks about observable state before and after rebinding. Its feedback distinguishes three wrong predictions. An answer alone does not establish the learner’s explanation. |
| Reason about identity and caller state | Optional comparison, deeper reading, and debugging study. Existing position exercises sometimes check caller state incidentally. | A guided proof returns the right list while changing the argument. The starter-only manifest checks order, repeats, capacity and both inputs after a call. The scheduled checks ask for intended shared mutation, filtering without input changes, and a shallow-copy repair in new contexts. |
| Debug code and design discriminating tests | The Debugging chapter compares boundary cases. Practical Python teaches assertions; Unit 5 asks for fixtures that expose repeated totals. Most project fixtures test returned values. | In dispatch, learners write a prediction before running and can design a caller-side edit test. A JSON case can check output, order, and rejection priority. A Python assertion can create shared input lists and observe the effect after return. The workspace records no project grade. |
| Decompose a brief and select a representation | Unit projects combine functions and collections. The Practical Python attendance capstone has an independent build and a seven-day maintenance follow-up. | The dispatch brief combines per-crew state, request order, rule precedence and isolation. The starter supplies only the function signature. Learners choose how to organize the implementation and explain where a new rule would go. |
| Explain algorithms and evaluate alternatives | Binary search, stable insertion, queues and graph traversal have traces, timed reviews and fresh coding checks. | Coverage for these later algorithms already exists. Open explanation, complexity arguments, and selection of an algorithm on a new multi-part brief still need direct observation. |
| Transfer a model to unfamiliar work | Core skills have due tasks and later units use new contexts. Stream and graph tasks exercise ordered state with different structures. | The lending dispatch check applies preservation to nested rows with a two-part result. A project transfer trial still needs an unseen prompt and a record of help used. |

The local Python 3.14 reference and Think Python’s Lists chapter informed the description of binding and shallow copies. The prior curriculum evidence review motivates a prediction, a fading scaffold, and fresh retrieval tasks. Those studies do not establish outcomes for Python Desk or a universal programming review interval. [Python assignment reference](https://docs.python.org/3.14/reference/simple_stmts.html#assignment-statements) · [Python copy documentation](https://docs.python.org/3.14/library/copy.html) · [Think Python on aliasing](https://allendowney.github.io/ThinkPython/chap09.html#aliasing) · [Evidence review](../../research/python-desk-learning-roadmap.md#evidence-and-its-limits)

### Checks and decisions

- The education review found that the first proposed prediction accepted both a copy belief and a correct alias model. The revised checkpoint inspects the lengths of both lists and snapshots the original length before rebinding. The technical review found that the first live-display check passed when a learner rebound just the printed name. The revised program prints through two pre-existing observers and rejects single-observer rebinding. Both `append` and in-place addition pass.
- The assessment reviewer solved the dispatch brief independently in bundled Python. The fixtures distinguish a shallow roster copy, a shared row reused for multiple crews, `>` in place of `>=`, dropped duplicate checks, and a constant answer. The ownership assertion edits a returned row after a call with no requests. Multiple implementations pass, including one that copies each crew’s list and one that reconstructs each list. [Bundled checks](../../outputs/python-tutor/tests/projects.test.mjs) · [Review and mutation checks](../../outputs/python-tutor/tests/reviews.test.mjs)
- In Browser, the wrong Lists prediction produced its specific diagnostic and the corrected answer survived reload. The guided starter returned the expected proof but graded 0/3 for changed inputs. A revised one-case rerun passed without a new grade. The fresh manifest check passed 5/5 and its next-day review survived reload. The dispatch project returned duplicate/full/duplicate in the specified order and an added ownership assertion passed. The selected case, code and notes survived a lesson return and reload. Today offered the same draft after pausing.
- The updated Roadmap showed one tried checkpoint after the corrected answer, retained all five course choices and both readiness links, and opened the new block and project from keyboard-operated unit disclosures. A saved answer reopened at the checkpoint with its draft. A 390-pixel viewport had no page-wide horizontal overflow. Four sampled text and background pairs in both themes measured at least 5.88:1. [Before](../../outputs/design-review/mastery-roadmap-before.jpg) · [After](../../outputs/design-review/mastery-roadmap-after.jpg) · [Narrow](../../outputs/design-review/mastery-roadmap-narrow.jpg)

### Next learner check

1. Immediately after Lists, present a fresh function that returns the expected value and changes its caller’s argument. Before running, ask the learner to predict both and propose one test. Record the first prediction, first test, first submission, assistance, and any revision after feedback.
2. After 7–10 days, present an unseen nested-list problem before opening the book or previous code. Ask the learner to construct and explain a case that distinguishes separate rows from shared rows, then make both an intended shared edit and an isolated edit. Observe whether the learner checks another row after the edit.
3. After Unit 5, observe the first dispatch test before opening hints. Check whether it covers rejection priority or caller state, and ask for one new case that would fail under a plausible implementation. If two novices produce correct values but miss the ownership effect, revise the prediction or trace before adding exercises. Use the existing [revealing-test observation](2026-11-30-design-a-revealing-test.md) to record results without names or telemetry.

**2026-12-01 · Observed in the app.** On `#learn/lists@1/lists-shared-state`, expand **Trace what changes** until the A/B/C object rows are visible, then choose **Run example**. The completed run printed `[6, 8] [2]` and `[4, 8]` on separate lines and focused the output. The trace disclosure had closed. Preserve the open table in a local trial and check whether the learner can compare the output with the final row without reopening it. The existing caller-mutation prompt above can test the explanation on a fresh case. [Trace renderer](../../outputs/python-tutor/public/learn.mjs) · [Architecture decision](../../research/python-desk-architecture-commission.md#three-journeys-observed-in-the-browser)

**After the learner checks.** Use the held-out results to decide whether to make isolation easier to observe in the project. The next assessment gap to probe is one-shot iterator use in [the stream unit](2026-11-30-text-streams-and-reporting.md). Its project suggests a generator assertion, while list-based grades cannot distinguish a two-pass implementation. Start by comparing a list with a fresh generator on the same rows before proposing any runner change.

**2026-12-02 · Commission II candidate status.** The [Commission II folder](../../contributions/2026-11-30-commission-ii/README.md#applied-open-and-superseded) now records each INTERVENTION item as applied, open or superseded. `fecf4ec` applied the three wording corrections and superseded the proposed `lists-names` block with `lists-shared-state`. Two items remain open: the quiz prediction and explanation (`q-lists-names`, `q-lists-names-explain`) and the optional "Does the old list survive?" comparison. If the next learner check shows that the existing prediction misses the copy model, try the open quiz items before writing new ones. `node contributions/2026-11-30-commission-ii/check-candidate.mjs` exits 0 again and still fails on a missing target.
