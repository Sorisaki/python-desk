# Candidate intervention: make the name/object model required

Status: candidate only. No live file was edited. This is the one intervention the commission asked for, and it is deliberately small: it promotes an existing, already-written model into the required path instead of adding a second lesson beside it.

## 1. Why this intervention

The verified gap is not missing content. `positions-and-aliases` already contains the model, a runnable example, a trace, the nested boundary, and the topic `rebind-mutate-or-copy`. The problem is that a learner can finish the lists chapter without opening it, and no required item asks for the prediction the model exists to support. Two optional sentences also contradict the model by using copy language.

So the intervention has four parts:

1. one required block, `lists-names`, immediately after `lists-index`;
2. one required chapter-quiz prediction and one required chapter-quiz explanation;
3. one practice task that fails when the caller's list is mutated;
4. three wording corrections.

## 2. Learning objectives

After the intervention, a learner can:

- **O1.** Given two names bound to one list, predict the list contents after an item assignment or `append` through either name.
- **O2.** Given a rebinding (`b = [7]`), state which name still refers to the old list.
- **O3.** Explain, in their own words, why `b = a` does not copy a list, using "name", "object", and "refers to".
- **O4.** Choose `a.copy()` or `a[:]` before mutating when the caller's list must survive, and explain why a shallow copy does not protect nested items.

O1 and O2 are the minimum. O3 is the bridge to the debugging chapter. O4 is the transfer target already implied by the `lists-index` practice contract.

## 3. Prerequisites

- `expressions-values` and `expressions-update`: assignment evaluates the right side, then binds the name.
- `lists-index`: index assignment and `append` change a list.
- `functions-inputs` and `u2-bind` are helpful but not required; the block uses only module-level names.

## 4. Conceptual explanation, in learner words

> A name is bound to an object. `scores = [4, 8]` creates one list object and binds `scores` to it. `backup = scores` binds a second name to that same object; it does not create a second list.
>
> Changing an item through either name changes the one shared list. Rebinding a name with `scores = [7]` points that name at a new list and leaves the old list, and every other name bound to it, unchanged.
>
> Ask two questions before editing a list: how many names refer to this object, and does this line change the object or rebind the name? A slice `scores[:]` or `scores.copy()` creates a separate outer list when the old arrangement must survive.

The model omits memory addresses, reference counts, and list capacity. That omission should be stated once, in the block or the deeper reading, not left implicit. See [PYTHON-SEMANTICS.md](PYTHON-SEMANTICS.md) section 3.

## 5. Sequenced worked examples

The block example is one program with three stages, so the learner sees alias, copy, and rebinding in the same trace rather than as three disconnected rules.

```python
scores = [4, 8]
backup = scores
backup[1] = 9
print(scores, backup)              # [4, 9] [4, 9]

copy_of_scores = scores[:]
copy_of_scores.append(1)
print(scores, copy_of_scores)      # [4, 9] [4, 9, 1]

scores = [7]
print(scores, backup)              # [7] [4, 9]
```

Suggested narration, in order:

1. "One list object, two names. The assignment through `backup` changes the object, so both reads agree."
2. "The slice makes a new outer list. Appending to it changes only that list. The original still ends at 9."
3. "Rebinding `scores` does not undo the earlier change. `backup` still refers to the old list, and that list still contains the 9."

The third stage is the one most lessons omit, and it is the one that separates rebinding from mutation. Keep it.

Optional trace table for `lessonStudy['lists-names']`:

| Line | Names bound to the list | List contents |
| --- | --- | --- |
| `backup = scores` | `scores`, `backup` | `[4, 8]` |
| `backup[1] = 9` | `scores`, `backup` | `[4, 9]` |
| `copy_of_scores = scores[:]` | `scores`, `backup`; `copy_of_scores` separate | `[4, 9]` |
| `scores = [7]` | `backup`; `scores` separate | `[4, 9]` for `backup`, `[7]` for `scores` |

## 6. Misconception-sensitive prediction

The block checkpoint is a choice item, not a short answer, because the wrong answers are the evidence. Each distractor maps to a named model.

```js
choice('cp-lists-names', 'lists-names', 'Predict what the last line prints.',
  ['[4, 9]', '[4, 8]', '[9, 8]'], 0,
  'b = a binds both names to one list object. b[1] = 9 changes that object, so reading through a also shows [4, 9].',
  { snippet: 'a = [4, 8]\nb = a\nb[1] = 9\nprint(a)',
    mistakes: {
      1: 'b = a does not copy the list. Both names refer to the same object.',
      2: 'The assignment replaces only index 1. Index 0 still holds 4.'
    } })
```

- `[4, 9]` - the object model.
- `[4, 8]` - the copy model; the learner believes `b = a` duplicates the list.
- `[9, 8]` - the assignment model is wrong; the learner thinks the right-hand value replaces the whole list or shifts positions.

The quiz adds a second, transfer-flavoured prediction with a rebinding:

```js
choice('q-lists-names', 'lists-names', 'After these lines run, which statement is true?',
  ['scores and backup refer to the same list, which now holds [7].',
   'scores refers to [7]; backup still refers to the original [4, 8].',
   'scores and backup refer to two separate lists that both hold [7].'], 1,
  'scores = [7] binds the name scores to a new list. It does not change the old list, and backup still refers to that old list.',
  { snippet: 'scores = [4, 8]\nbackup = scores\nscores = [7]',
    mistakes: {
      0: 'Rebinding scores does not change the object backup refers to.',
      2: 'Only one new list was created, and backup was never rebound to it.'
    } })
```

## 7. Explanation task

`explain` items are self-review in the current model (`evaluateItem` returns `{ ok: null, selfReview: true }`), so this item is recorded and shown with a model answer but is not scored as correct. That is the right treatment for a first explanation: it makes the learner produce the mechanism without pretending a keyword match is a grade.

```js
explain('q-lists-names-explain', 'lists-names',
  'A classmate says b = a copies the list, so changing b[1] cannot affect a. In your own words, explain what the line actually does and why the classmate\'s prediction is wrong.',
  'b = a binds the name b to the same list object that a is bound to; it does not create a new list. Because both names refer to one object, b[1] = 9 changes that object, and reading a[1] shows 9.')
```

If a scored explanation is wanted later, it needs a rubric and a human or LLM grader, not keyword overlap. Pelchen and Lister's word frequencies are descriptive, not a rubric.

## 8. Practice task

```js
['lists-names', 'Debug and test', 'Add a missing label without changing the caller\'s list',
  'add_if_missing(values, item)',
  'Return a list containing every item of values, then item at the end, but only when item is not already present. Leave values unchanged either way. When item is already present, returning values itself is fine because nothing is changed.',
  'if item in values:\n    return values\nvalues.append(item)\nreturn values',
  'if item in values:\n    return values\nresult = values.copy()\nresult.append(item)\nreturn result',
  [[[[2, 4], 4], [2, 4], 'Already present', 'Return the existing list without changing it.'],
   [[[2, 4], 9], [2, 4, 9], 'Appended', 'Copy before appending so the caller keeps its list.'],
   [[[], 1], [1], 'Empty input', 'An empty list has no item to find, so the copy is appended to.']],
  ['Decide whether the item is already there before changing anything.', 'When you must add, copy first and append to the copy.'],
  'Returning the same list is safe when the function does not change it. Appending changes the caller\'s object, so copy before appending.',
  true]
```

The starter returns the right values but mutates the caller's list, so the harness reports the `mutation` category rather than a wrong result. That is the diagnostic moment: the learner must explain why a correct-looking return still failed. The `true` flag is `preserveArgs`.

This is deliberately not `cp-list-copy-study`. That optional exercise returns `[values, expanded]`; this one keeps the single-list interface and adds the "returning the same object is safe when unchanged" nuance.

## 9. Exact integration

All paths are relative to `outputs/python-tutor/`. The ready-to-paste objects are in [candidate.mjs](candidate.mjs).

### 9.1 `public/curriculum.mjs`

1. After the `lists-index` block closes (line 215, the `cp-lists-index` checkpoint), insert the `listsNamesBlock` object. The block's `checkpoint` field must be the object, not a call, because the helper signature takes one.
2. At the end of the lists chapter quiz array (after `q-lists-empty`, before the closing `])` at line 251), append the two `listsNamesQuizItems` objects.
3. Replace the `cp-lists-index` explanation text with "The assignment stores the value 6 in the last position. Position 1 still holds 4."
4. Replace the `u2-position` explanation text with "The assignment stores the old last item, 8, in the first position. After append, the new last item is 1."

### 9.2 `public/python-textbook-programs.mjs`

Change line 75 from `blocks: ['lists-index']` to `blocks: ['lists-index', 'lists-names']`. This satisfies the content checker's rule that every main block is covered by exactly one textbook section, and it means the new block's "Read deeper" link opens the section that already teaches the model.

### 9.3 `public/python-course-book.mjs`

Add the `lists-names` comparison entry:

```js
'lists-names': ['Does the old list survive?', 'Begin with a = [4, 8]. Set b as shown, then rebind a. Predict b.',
  'b = a\na = [7]', 'b = a\na[0] = 7', '[4, 8]', '[7, 8]',
  'Rebinding a points that name at a new list. Assigning a[0] changes the one shared object, so b sees [7, 8].'],
```

The chapter already has a comparison, so this is optional; it gives the new block its own revealable case.

### 9.4 `public/python-practice-foundations.mjs`

Append the `lists-names` drill tuple to the `drills('lists', [...])` call, before the closing `]),` at line 126. `drills` sorts by mode, so position in the source does not matter.

### 9.5 `public/python-study.mjs`

Add `lessonStudy['lists-names']` with the table from section 5. Optional but cheap; without it the block simply has no teaching table. Do not add a `studyPaths` entry unless two tasks are chosen deliberately; the existing path for `lists-build` is unrelated.

### 9.6 `public/extensions.mjs`

Replace line 76 with: "Assigning one list name to another binds a second name to the same list object. No new list is created, so appending through the new name still changes the shared list."

### 9.7 Documentation counts

`README.md:20` and `HANDOFF.md:9` say "44 main lesson blocks". After integration they are 45. Update both, and record the change in the handoff.

## 10. Integration cost and checks

Expected touch points: six source files plus two documentation counts. No task ID, version, storage key, route, or grading rule changes. The new block and items have new IDs, so existing evidence stays readable and the new evidence is separate.

Run, in order:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/learn.test.mjs tests/continuity.test.mjs
.\windows\node.exe --test tests/extra-practice.test.mjs tests/study.test.mjs tests/textbook.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/*.test.mjs
```

Then, on a disposable origin, open `lists-index`, follow to `lists-names`, answer the checkpoint wrongly on purpose to see the mapped feedback, submit the chapter quiz, and run the practice task with the starter to see the `mutation` message. The optional browser smoke test is not required because no Practice rendering or persistence code changes.

## 11. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Adding a block breaks a hard-coded count or a test that assumes block order | The content checker derives coverage from the data; run it first. Update the two documentation counts. |
| Learners read "b = a does not copy" as "copying is never needed" | The third example and O4 keep copy in view; the practice task requires it. |
| The `mutation` feedback is too terse to teach the model | The practice task's hints and explanation name the cause. If the live `mutation` message is generic, add a task-specific `feedback` line in the study entry. |
| The new quiz item duplicates `q-lists-corner` | `q-lists-corner` tests append-and-length; the new item tests rebinding. Keep both. |
| A teacher treats the explanation item as graded | It is self-review by design; say so in the quiz UI copy or the handoff. |

## 12. Rollback

The intervention is additive except for three sentences and two counts. To roll back, remove the block, the two quiz items, the practice drill, the comparison entry, the study entry, and the textbook block id; restore the three sentences and the two counts. No stored learner record becomes unreadable, because removed IDs simply stop resolving and existing records keep their own keys.

## 13. What this intervention does not do

- It does not add a scope lesson. Scope is already covered as far as the course needs.
- It does not add `copy.deepcopy`, default-argument aliasing, or class attributes. Those are later topics, listed in [PYTHON-SEMANTICS.md](PYTHON-SEMANTICS.md) section 7.
- It does not change the `lists-index` practice contract or its `preserveArgs` flag.
- It does not claim a learning gain. That requires the protocol in [LEARNER-EVALUATION.md](LEARNER-EVALUATION.md).
