# Curriculum trace: names, assignment, mutation, aliasing, scope

Live source: `outputs/python-tutor/public/`. Line numbers are from the current files. This trace was made before accepting or rejecting finding 9, as the commission required.

## 1. Where the ideas appear, in course order

| Course position | File and location | What it teaches | Required? |
| --- | --- | --- | --- |
| Unit 1, `expressions-values` | `curriculum.mjs:31` | "A variable is a name bound to a value. Python evaluates the right side of an assignment, then binds that result to the name on the left." | Yes - main block |
| Unit 1, `expressions-update` | `curriculum.mjs:42-46` | An assignment reads the old value, then rebinds the name to the result. | Yes - main block |
| Unit 1 quiz, `q-expr-battery` | `curriculum.mjs` expressions quiz | `reading` keeps its value when `charge` is rebound. | Yes - quiz |
| Unit 2, `functions-inputs` | `curriculum.mjs` functions chapter | Arguments bind by position; parameter names are local names. | Yes - main block |
| Unit 2 quiz, `u2-bind` | `curriculum.mjs:341-343` | "Arguments bind by position. Inside the function, owed receives 9 and paid receives 6, regardless of their names in the caller." | Yes - unit quiz |
| Lists, `lists-index` | `curriculum.mjs:209-215` | Index assignment and `append` change a list; one worked trace. | Yes - main block |
| Lists, `lists-index` comparison | `python-course-book.mjs:7` | `b = a` versus `b = a[:]`, with the explanation "Assignment shares the list. The slice creates a new outer list. With nested lists, the inner objects can still be shared." | No - results behind "Reveal result" |
| Lists, `positions-and-aliases` reading | `python-textbook-programs.mjs:75-93` | Two names, one list; `mirror = shelf`; `shelf.copy()`; a runnable example and a three-step trace; the nested boundary. | No - behind "Read deeper" |
| Lists, `rebind-mutate-or-copy` topic | `python-textbook-programs.mjs:95-113` | Rebinding, shared mutation, shallow copy, a nested comparison, and a three-row trace table. | No - inside the deeper reading |
| Lists, `lists-copy-study` | `extensions.mjs:75-85` | "Trace an alias and a separate list", plus exercise `cp-list-copy-study` requiring `.copy()` and checking both lists. | No - "Optional debugging study" |
| Lists, `build-independent-inner-lists` | `python-textbook-deepening.mjs` | `[[]] * 3` versus a comprehension. | No - deepening section |
| Lists, teaching note | `python-study.mjs:98-101` | Shallow copies keep shared inner items. | No - a "history" disclosure |
| Unit 2 quiz, `u2-position` | `curriculum.mjs:350-352` | Index assignment and append, asking for one number. | Yes - unit quiz |
| Debugging, `debugging-trace` | `curriculum.mjs` debugging chapter | Find the first line whose value differs from the intended trace. | Yes - main block |
| Debugging, `debugging-cases` | `curriculum.mjs` debugging chapter | Test a repair on an ordinary input and a boundary. | Yes - main block |

Scope is taught only as far as local parameter names (`functions-inputs`, `u2-bind`). There is no lesson on `global`, `nonlocal`, closures, or class attributes. That is appropriate for this course and outside the lists chapter.

## 2. What the required evidence path actually asks

The required path is the chapter's main blocks and checkpoints, the chapter quiz, the unit quiz, and the four lists practice tasks.

**Lists chapter quiz** (`curriculum.mjs:232-251`):

| Item | Kind | What it requires |
| --- | --- | --- |
| `q-lists-corner` | predict | append an item read from the same list, then add the last item and the length |
| `q-lists-repeats` | choice | filter into a fresh list, preserving duplicates and order |
| `q-lists-scan` | predict | count visits up to a `break` |
| `q-lists-transform` | coding | build a fresh transformed list |
| `q-lists-empty` | choice | choose a safe empty-list guard |

**Unit 2 quiz** (`curriculum.mjs:337-374`): `u2-position` asks for one printed number after `notes[0] = notes[-1]` and an append. It rewards tracing, not a model of two names.

**Lists practice tasks** (`python-practice-foundations.mjs:101-126`):

| Task | Mode | What it checks |
| --- | --- | --- |
| `lists-index` | Modify | replace the centre item; passes `preserveArgs: true`, so mutating the input fails |
| `lists-build` | Build | adjacent differences in a new list |
| `lists-empty` | Debug and test | stop after two consecutive safe readings |

So there is one *implicit* aliasing-adjacent check: `lists-index` requires the input to survive, and a learner who writes `result = values` then mutates fails with the `mutation` category. But nothing asks the learner to predict that behaviour, explain it, or distinguish it from rebinding. A learner can satisfy `lists-index` by copying a pattern without knowing why.

## 3. Verdict on finding 9

The claim "never names the name-to-object relation" is false. The claim "a learner can pass the lists chapter while believing that `b = a` copies a list" is true, because the model lives only in optional disclosures and is never assessed.

The defensible statement is:

> The course teaches the name-to-object model in optional reading, an optional study block, and one revealable comparison, but the required evidence path contains no item that requires the model. One practice task checks input preservation without explaining it, and three sentences use copy language in ways that can reinforce a copy model.

## 4. Specific risks found

1. `extensions.mjs:76`: "Assigning one list name to another copies the reference to the list." This is the most direct contradiction of the intended model. It describes a reference count, not what the learner needs.
2. `curriculum.mjs` `cp-lists-index` explanation: "The replacement copies the first value, 6, into the last position." Assigning an integer is not a copy operation in the learner model.
3. `curriculum.mjs` `u2-position` explanation: "The assignment copies the old last item, 8, into the first position." Same problem, in a required unit quiz.
4. The `lists-index` comparison and the `positions-and-aliases` section are both behind disclosures. A learner following the default path never opens either.
5. The `lists-copy-study` block is attached to `lists-build`, not `lists-index`, so the alias content appears after the learner has already built a result list and may have settled on a model.

## 5. What not to change

- Do not renumber or rename existing blocks, quiz items, task IDs, or versions. Existing evidence is keyed by `contentKey` and `taskKey`.
- Do not move `cp-list-copy-study` or change its tests; it already checks both lists and is a good optional exercise.
- Do not add a second comparison to the lists chapter; one is required by the content checker and already exists.
- Do not change the `lists-index` practice contract or its `preserveArgs` flag; it is the one existing preservation check and should stay.
