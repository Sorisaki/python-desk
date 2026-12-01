# Candidate assessment collection

Ten items for the lists/aliasing model. They are written to be usable before and after the candidate intervention, and to stand alone as a diagnostic if the intervention is not adopted. None is wired into the app; the integration proposal uses only `q-lists-names` and `q-lists-names-explain` from this set (items 1 and 6).

All code outputs were run in CPython 3.13.17. The language rules are unchanged in 3.14.

Conventions:

- "Correct" is the expected answer, not necessarily the only acceptable wording.
- "Wrong" lists the plausible answers that diagnose a model, with the model named.
- Scoring is per item unless a rubric is given. Explanation items use a 0-3 rubric.
- Limitations are about what the item can and cannot establish, not about the topic.

---

## Item 1 - Prediction: mutation through an alias

**Objective.** O1, predict the effect of mutating through a second name.
**Prerequisites.** Index assignment; `append`; assignment binds a name.

**Task.**

```python
a = [4, 8]
b = a
b[1] = 9
print(a)
```

What is printed?

**Correct.** `[4, 9]`

**Explanation.** `b = a` binds `b` to the same list object as `a`. `b[1] = 9` changes that object at index 1. Reading through `a` shows the change.

**Wrong.**
- `[4, 8]` - copy model: believes `b = a` duplicates the list.
- `[9, 8]` - replacement model: believes the assigned value replaces the list or shifts positions.
- `[4, 9, 9]` - append model: confuses index assignment with appending.

**Interpretation.** `[4, 8]` is the target misconception. `[9, 8]` suggests the learner has not separated "position" from "value". The other answers suggest a prior topic gap, not an aliasing model.

**Feedback.** "`b = a` does not copy the list. Both names refer to one object, so a change through `b` is visible through `a`."

**Scoring.** 1 if exactly `[4, 9]`; 0 otherwise.

**Limitations.** A correct answer can come from memorising the example. Pair with item 5 or 8, which require the rule in a new setting.

---

## Item 2 - Prediction: rebinding is not mutation

**Objective.** O2, distinguish rebinding from changing the object.
**Prerequisites.** Item 1's model.

**Task.**

```python
scores = [4, 8]
backup = scores
scores = [7]
print(backup)
```

What is printed?

**Correct.** `[4, 8]`

**Explanation.** `scores = [7]` binds the name `scores` to a new list. It does not change the old list, and `backup` still refers to it.

**Wrong.**
- `[7]` - "assignment changes the shared list" model; the learner treats rebinding as mutation.
- `[4, 8, 7]` - append model.
- An error - believes `backup` was overwritten or undefined.

**Interpretation.** `[7]` is the key error. It often coexists with a correct item 1: the learner has learned "names share" but not "rebinding breaks the sharing".

**Feedback.** "Rebinding `scores` points that name at a new list. `backup` was never rebound, so it still shows the old list."

**Scoring.** 1 for `[4, 8]`; 0 otherwise.

**Limitations.** The item uses no function call. A learner may answer correctly here and still misread a parameter rebinding (item 4).

---

## Item 3 - Prediction: shallow copy and a nested item

**Objective.** O4, predict the limit of a shallow copy.
**Prerequisites.** Items 1 and 2; the idea that a list holds references.

**Task.**

```python
a = [[1], [2]]
b = a[:]
b[0].append(9)
print(a)
```

What is printed?

**Correct.** `[[1, 9], [2]]`

**Explanation.** `a[:]` creates a new outer list. Its slots refer to the same inner lists. `b[0]` is the same inner list as `a[0]`, so appending through `b` is visible through `a`.

**Wrong.**
- `[[1], [2]]` - deep-copy model: believes the slice copied the inner lists too.
- `[[1, 9], [2, 9]]` - "all inner items are shared" overgeneralisation.
- `[[1], [2], 9]` - confuses the inner append with an outer append.

**Interpretation.** The deep-copy answer is the common one. It shows the learner has a copy rule but no model of what a slot contains.

**Feedback.** "A slice copies the outer list, not the lists inside it. Both outer lists still point at the same inner list."

**Scoring.** 1 for the exact list; 0 otherwise.

**Limitations.** This is the hardest item in the set and depends on nesting, which the main lists chapter does not require. Use it as a transfer item, not a first diagnostic.

---

## Item 4 - Mechanism explanation: why the alias changes

**Objective.** O3, explain the name/object relation.
**Prerequisites.** Items 1 and 2.

**Task.** A classmate says: "`b = a` copies the list, so `b.append(3)` cannot change `a`." In two or three sentences, explain what `b = a` actually does and why the prediction is wrong. Use the words *name*, *object*, and *refers to*.

**Correct.** `b = a` binds the name `b` to the same list object that `a` refers to; it does not create a new list. Because both names refer to one object, `b.append(3)` changes that object, and `a` shows the change.

**Explanation.** The mechanism is identity, not copying. A complete answer names the object and says that both names refer to it. An answer that only says "lists are mutable" is incomplete: mutability explains why the change is possible, not why it is visible through `a`.

**Wrong.**
- "It copies the reference" - implementation phrasing; usually hides the same copy model.
- "Lists are passed by reference" - wrong level; this is a local assignment, not a call.
- "Because `a` and `b` are the same variable" - names are not the same; they are bound to the same object.

**Interpretation.** Score the presence of the object and the shared binding, not the vocabulary. A learner who says "both names point to one list" has the model even without "object".

**Feedback.** "Say what `b` is bound to, then say what `append` changes. If both sentences name the same list, the prediction follows."

**Scoring (0-3).**
- 3: names the shared object and concludes that the append is visible through `a`.
- 2: names the shared object but is vague about the append, or gives the right conclusion with a weak mechanism.
- 1: says "no copy" or "same list" without explaining the append.
- 0: restates the code, says "copies the reference", or gives the copy model.

**Limitations.** Self-review or human-scored. Keyword matching would reward "same list" without the mechanism, which is why the app treats `explain` as unscored.

---

## Item 5 - Misconception diagnostic: the copy model

**Objective.** Diagnose and correct the copy model.
**Prerequisites.** Item 1.

**Task.** A learner writes:

> "`b = a` makes a copy of the list, so after `b[0] = 1`, `a` is unchanged. My program printed `[1, 8]` for `a`, so Python must have a bug."

The program was `a = [4, 8]; b = a; b[0] = 1; print(a)`. Identify the false belief, give the actual output, and state the rule in one sentence.

**Correct.** The false belief is that `b = a` copies the list. The actual output is `[1, 8]`. The rule: `b = a` binds a second name to the same list object, so a change through either name is visible through both.

**Explanation.** The learner's prediction and observation conflict. The productive move is to revise the model, not the observation. "Python has a bug" is evidence that the model is being protected.

**Wrong.**
- "Python does copy, but `print` shows the old value" - invents a display rule to save the model.
- "`b[0] = 1` changes `a` because lists are global" - right conclusion, wrong mechanism.
- "You need `b = a.copy()`" - correct repair, but does not diagnose the belief.

**Interpretation.** A learner who accepts the output but cannot state the rule needs item 4. A learner who denies the output needs a concrete trace with `id()` or a two-column table, used as evidence, not as a definition.

**Feedback.** "Your prediction and the run disagree. Which one would you change if `a` and `b` are two labels on one list?"

**Scoring.** 1 for naming the copy belief and the correct output; 0.5 for the output with a weak rule; 0 for defending the copy model.

**Limitations.** Written diagnosis is easier than noticing the belief in one's own code. Pair with item 9.

---

## Item 6 - Misconception diagnostic: "passed by reference"

**Objective.** Diagnose the call-by-reference model and separate it from mutation.
**Prerequisites.** Functions; item 1.

**Task.** A learner says: "Python passes lists by reference, so a function can make my variable point to a different list." Is the conclusion right? Explain what a function actually receives, and what it can and cannot change in the caller.

**Correct.** The conclusion is wrong. A function receives a new local name bound to the caller's object (arguments are passed by assignment). It can mutate that object, which the caller sees. It cannot rebind the caller's name, because the parameter is a separate local name.

**Explanation.** "By reference" predicts that rebinding a parameter changes the caller's variable. Python does not do that. "By value" predicts that mutation is impossible, which is also false. The correct model is a new local name bound to the same object.

**Wrong.**
- "Yes, by reference" - the target misconception.
- "No, by value, so the function gets a copy" - the opposite error; predicts no mutation.
- "It depends on whether the list is mutable" - confuses mutability with parameter passing.

**Interpretation.** This item separates two models that both produce some correct predictions. A learner can pass item 1 and still hold this one.

**Feedback.** "Ask two questions: can the function change the object, and can it change which object your name refers to? The answers are different."

**Scoring (0-2).** 2: rejects the conclusion and states both the mutation and the rebinding limit. 1: rejects it but explains only one side. 0: accepts "by reference" or substitutes "by value".

**Limitations.** The phrase "passed by reference" is widespread; a learner may use it loosely while holding a correct model. Ask for a prediction before scoring the label.

---

## Item 7 - Transfer: write a function that preserves the caller's list

**Objective.** O4, apply copy-before-mutate in new code.
**Prerequisites.** Items 1-3; writing a small function.

**Task.** Write `snapshot_append(values, item)` that returns `[original, extended]`, where `original` is the caller's list unchanged and `extended` is a new list with `item` appended. Do not change `values`.

**Correct.**

```python
def snapshot_append(values, item):
    extended = values.copy()
    extended.append(item)
    return [values, extended]
```

**Explanation.** `values.copy()` creates a new outer list. Appending to the copy leaves `values` unchanged. Returning both lets the caller and a test see the difference.

**Wrong.**
- `extended = values; extended.append(item)` - alias; both entries are the same list.
- `extended = values + [item]` - correct result, but the learner may not be able to explain why it works; accept it if the explanation is sound.
- `values.append(item); return [values, values]` - mutation plus alias.

**Interpretation.** The first wrong answer is the target. The second is a legitimate alternative; do not mark it wrong. Ask the learner why `+` does not change `values`.

**Feedback.** "If the two returned lists are the same object, changing one changes the other. Make the new list before appending."

**Scoring.** 2 for a correct implementation with an explanation; 1 for correct code without explanation; 0 for a mutating or aliasing version.

**Limitations.** A learner can copy the pattern from the lesson. Use item 8 for a setting where the pattern is not given.

---

## Item 8 - Transfer: diagnose a growing list across calls

**Objective.** O1 and O4 in a debugging setting.
**Prerequisites.** Items 1, 2, and 7.

**Task.** A report function grows its input on every call:

```python
def report(readings, extra):
    readings.extend(extra)
    return sum(readings)

data = [1, 2]
print(report(data, [3]))   # 6
print(report(data, [3]))   # 9, expected 6
```

Explain why the second call differs, and give two repairs with different trade-offs.

**Correct.** `readings.extend(extra)` mutates the caller's list, so `data` becomes `[1, 2, 3]` after the first call and `[1, 2, 3, 3]` after the second. Repair 1: copy inside, `combined = readings + extra; return sum(combined)`, which preserves the caller's list at the cost of a new list. Repair 2: keep the mutation but make it explicit in the interface and reset or document it, which avoids the copy but makes the caller responsible for the growing state.

**Explanation.** The bug is an interface mismatch, not arithmetic. The function's name suggests a report; its body treats the argument as an accumulator. Both repairs are valid if the contract is stated.

**Wrong.**
- "The sum is wrong" - mislocates the bug in arithmetic.
- "`sum` remembers the previous result" - invents state in `sum`.
- "Add `readings = []` at the start" - fixes the growth by discarding the caller's data, a different bug.

**Interpretation.** A learner who proposes only the copy repair has O4. A learner who also sees the interface choice has the broader debugging model.

**Feedback.** "Print `data` after each call. Which line changed it, and who else can see that change?"

**Scoring (0-3).** 3: explains the mutation and gives two repairs with a trade-off. 2: explains it and gives one correct repair. 1: identifies mutation but the repair is incomplete. 0: mislocates the bug.

**Limitations.** The two-repair requirement is demanding. Accept one repair plus a stated trade-off as 2.

---

## Item 9 - Debugging and repair: the accidental alias

**Objective.** O4 in a repair task.
**Prerequisites.** Items 1, 3, and 7.

**Task.** `with_header(rows)` should return a new list with `"header"` at the front and leave `rows` unchanged. It currently changes the caller's list. Repair it and name the line that caused the change.

```python
def with_header(rows):
    result = rows
    result.insert(0, "header")
    return result
```

**Correct.**

```python
def with_header(rows):
    result = rows.copy()
    result.insert(0, "header")
    return result
```

The line `result = rows` binds `result` to the caller's list. `insert` then changes that list.

**Explanation.** `result = rows` is a rebinding, not a copy. The name `result` now refers to the same object as `rows`. `insert` mutates the object, so the caller sees the header.

**Wrong.**
- `result = rows[:]` then `insert` - correct; accept.
- `result = []; result.extend(rows)` - correct; accept.
- `rows.insert(0, "header"); return rows` - changes the contract to mutation; not a repair unless the interface is renegotiated.
- `result = rows + []` - correct but obscure; ask why.

**Interpretation.** Naming `result = rows` as the cause is the evidence. A learner who only changes the code without naming the line has pattern-matched.

**Feedback.** "Which line made `result` and `rows` the same object? Copy at that line, not after the change."

**Scoring.** 2 for the repair plus the named line; 1 for the repair alone; 0 for a mutating "fix".

**Limitations.** The item is close to the optional `cp-list-copy-study`. Do not use it as a post-test if that exercise was assigned.

---

## Item 10 - Explanation: the shallow-copy boundary

**Objective.** O4, explain what a shallow copy does and does not protect.
**Prerequisites.** Items 3 and 7.

**Task.** A classmate says: "I copied the list with `a[:]`, so changing `b[0][0]` cannot affect `a`." Is the classmate right? Explain what the slice copied and what it did not.

**Correct.** The classmate is wrong. `a[:]` creates a new outer list whose slots refer to the same inner objects. Changing an inner list through `b` is visible through `a`. The slice protects the outer positions, not the items inside them.

**Explanation.** Two levels: the outer list is new, the inner objects are shared. A complete answer separates them.

**Wrong.**
- "Yes, a slice is a deep copy" - the target error.
- "No, because lists are mutable" - right conclusion, missing the two-level mechanism.
- "No, a slice does not copy anything" - opposite error; the outer list is new.

**Interpretation.** The answer distinguishes a copy rule from a model of what a slot holds.

**Feedback.** "Draw two outer lists and the inner lists they point at. Which boxes are new, and which are shared?"

**Scoring (0-3).** 3: separates outer copy from shared inner objects. 2: right conclusion with a partial mechanism. 1: "not a deep copy" with no explanation. 0: claims a deep copy.

**Limitations.** Requires nesting, which is a deepening topic. Use only if the learner has met nested lists.

---

## Coverage and use

| Construct | Items |
| --- | --- |
| Alias mutation prediction | 1, 8 |
| Rebinding prediction | 2 |
| Shallow-copy boundary | 3, 10 |
| Mechanism explanation | 4, 10 |
| Copy-model diagnosis | 5 |
| Call-by-reference diagnosis | 6 |
| Copy-before-mutate production | 7, 9 |
| Debugging an interface mismatch | 8, 9 |

Suggested forms:

- **Short diagnostic (10 minutes):** items 1, 2, 5.
- **Pre/post test (25 minutes):** items 1, 2, 3, 4, 6, 7, 9.
- **Transfer-only form (15 minutes):** items 3, 8, 10.

Do not sum the 0-3 explanation scores with the 0-1 prediction scores into one number. Report prediction accuracy and explanation quality separately; they measure different things and can diverge.
