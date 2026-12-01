# Python semantics for the lists chapter

Sources are the acquired Python 3.14 documentation at `library/sources/python-3.14-docs/python-3.14-docs-text/`. Line numbers refer to the plain-text files. The goal is a model that is correct, small enough to teach, and explicit about what it leaves out.

## 1. What the language guarantees

These are not implementation choices. They are stated in the reference documentation and are stable across conforming implementations.

**Assignment binds a name to an object.**

> "Assignment statements are used to (re)bind names to values and to modify attributes or items of mutable objects"
> - `reference/simple_stmts.txt:50-51`

The same sentence names the two operations a learner must separate: rebinding a name, and modifying an object. They are different actions with different effects.

**Every object has identity, type, and value.**

> "Every object has an identity, a type and a value. An object's *identity* never changes once it has been created"
> - `reference/datamodel.txt:12-14`

> "The *value* of some objects can change. Objects whose value can change are said to be *mutable*"
> - `reference/datamodel.txt:27-29`

**Two names can be bound to one object, and this is observable for mutable objects.**

> "can be bound to the same object. This is known as aliasing in other languages. This is usually not appreciated on a first glance at Python ... However, aliasing has a possibly surprising effect on the semantics of Python code involving mutable objects such as lists"
> - `tutorial/classes.txt:45-50`

**`b = a` does not create a list; `c = []; d = []` does create two.**

> "after 'c = []; d = []', *c* and *d* are guaranteed to refer to two different, unique, newly created empty lists. (Note that 'e = f = []' assigns the *same* object to both *e* and *f*.)"
> - `reference/datamodel.txt:90-93`

**Arguments are passed by assignment, which is not call-by-reference.**

> "Remember that arguments are passed by assignment in Python. Since assignment just creates references to objects, there's no alias between an argument name in the caller and callee, and consequently no call-by-reference."
> - `faq/programming.txt:520-523`

This is the sentence that resolves the common "Python passes lists by reference" claim. A function receives a new local name bound to the caller's object. Mutating through that name is visible to the caller. Rebinding the local name is not.

**Repetition replicates references, not objects.**

> "replicating a list with '*' doesn't create copies, it only creates references to the existing objects. The '*3' creates a list containing 3 references to the same list of length two."
> - `faq/programming.txt:1311-1313`

**Slicing and `.copy()` create a new outer list.**

> "Create a shallow copy of *sequence*. This is equivalent to writing ..."
> - `builtins/stdtypes.txt:1061` (the mutable-sequence `copy()` method)

The slice table at `builtins/stdtypes.txt:837` defines `s[i:j]` as a slice of `s`, and the list documentation states that a slice of a list is a new list. So `a[:]` and `a.copy()` produce a new list whose slots refer to the same items. This is a shallow copy: a guarantee about the new outer object, not about the items inside it.

## 2. What is CPython-specific

These are true of the reference implementation and should not be taught as language rules.

- `id(x)` returns the memory address (`reference/datamodel.txt:18-19`, marked "CPython implementation detail").
- Small integers and some strings may be reused, so `a = 1; b = 1` may or may not make `a is b` true (`reference/datamodel.txt:84-90`).
- Lists over-allocate and grow in amortised constant time; the growth factor is not specified.
- Reference counting frees most objects immediately, but cyclic garbage collection is not guaranteed at a particular moment (`reference/datamodel.txt:47-53`).

None of this belongs in a first lists lesson. All of it can mislead if a learner generalises from `id()` output to "the number is the variable".

## 3. What is a teaching simplification

A notional machine is allowed to omit detail, but the omission must be stated (Berry and Kölling, `sources/berry-kolling-2013-notional-machine/paper.pdf`, section 1). The proposed learner model is:

```
name ----+
         +--> one list object: [ item0, item1, item2, ... ]
name ----+         each slot refers to an item object
```

Three rules, in learner words:

1. A name is a label bound to an object. It is not a box that contains a copy.
2. `b = a` ties a second label to the same object. `b = [4, 8]` ties `b` to a new object and leaves the old one alone.
3. `b[1] = 9` and `b.append(9)` change the object. Every name bound to that object sees the change.

What the model deliberately leaves out: memory addresses, reference counts, the interpreter's name table, list capacity, and the difference between a slot and the object it refers to at the C level. Say so in one sentence, once: "This picture leaves out how CPython stores the objects; it keeps only what you need to predict what a line does."

The model is not "variables are boxes". Boxes imply that assignment copies contents into a container. The label model predicts the observed behaviour of `b = a` without a special case.

## 4. Worked traces (verified)

Run with CPython 3.13.17; the semantics above are unchanged in 3.14. Outputs were captured, not written from memory.

```python
scores = [4, 8]
backup = scores
backup[1] = 9
print(scores, backup)        # [4, 9] [4, 9]

copy_of_scores = scores[:]
copy_of_scores.append(1)
print(scores, copy_of_scores)  # [4, 9] [4, 9, 1]

scores = [7]
print(scores, backup)        # [7] [4, 9]
```

The third line pair is the one most lessons omit. `scores = [7]` does not undo the earlier mutation; it binds `scores` to a new list. `backup` still shows the old list, including the `9`.

Two more cases that separate the models:

```python
def add(readings):
    readings.append(9)
scores = [4, 8]
add(scores)
print(scores)                # [4, 8, 9]

def add(readings):
    readings = readings + [9]
scores = [4, 8]
add(scores)
print(scores)                # [4, 8]
```

The only textual difference is `append` versus `readings + [9]`. The first mutates the shared object; the second rebinds the local name to a new list and the caller never sees it.

Nested case:

```python
a = [[1], [2]]
b = a[:]
b[0].append(9)
print(a)                     # [[1, 9], [2]]
```

A shallow copy protects the outer slots, not the inner objects. This is the boundary that makes "just copy it" an incomplete rule.

## 5. Wrong models and the observation that separates them

| Wrong model | Prediction it makes | Observation that refutes it |
| --- | --- | --- |
| Assignment copies the list | `b = a; b[0] = 1` leaves `a` unchanged | `a` changes |
| A name is a box holding a value | `b = a` gives `b` its own contents | both names show the same later mutation |
| Python passes lists by reference | a function can rebind the caller's name | rebinding inside the function has no effect on the caller |
| Python passes everything by value | a function cannot change the caller's list | `append` inside the function is visible |
| `a[:]` is a deep copy | changing `a[0][0]` leaves `b` unchanged | the inner change is visible through both |
| `*` copies the elements | `[[]] * 3` gives three independent rows | all three rows are one object |

The last row is already covered by `python-textbook-deepening.mjs` section `build-independent-inner-lists`.

## 6. Wording rules for Python Desk

Use:

- "binds the name to the object", "refers to", "the same list object", "changes the object", "rebinds the name", "a new list", "a shallow copy".

Avoid:

- "copies the reference" (implementation talk; invites "the list was copied"),
- "stores the list in the variable" (box model),
- "passes by reference" and "passes by value" without the assignment explanation,
- "copies" for assigning an immutable value such as an integer, unless the sentence is about an actual copy operation.

Two live sentences need changing. Both are quoted in [CURRICULUM-TRACE.md](CURRICULUM-TRACE.md) and corrected in [INTERVENTION.md](INTERVENTION.md).

## 7. Scope boundary

This model does not yet cover:

- default arguments (`def f(items=[])`) - a real aliasing trap, documented at `faq/programming.txt:343-372`, but later than the lists chapter;
- class attributes versus instance attributes - belongs to the objects chapter;
- closures and `nonlocal` - belongs to scope, not mutation;
- `copy.deepcopy` - only needed once nesting is taught, which the deepening section already introduces.

Record these as deliberate omissions so a later author does not read the model as complete.
