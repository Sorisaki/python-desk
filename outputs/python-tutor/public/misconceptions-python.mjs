// Python misconceptions: wrong beliefs (not symptoms) that existing Learn
// distractors can reveal. Each entry states the belief, the correct model,
// the catalog sources it comes from, and the lesson block that confronts it.
//
// `basis` says where the belief itself is documented:
//   research   the belief appears in the cited misconception research
//   reference  only the correct model is documented (the cited reference);
//              the belief is the one the item's distractor was written for
// `kind` is `belief` (a held wrong model, answered by refutation) or `gap`
// (missing earlier knowledge, answered by sending the learner back to `prereq`).
//
// `pythonTags` ties existing items (id@version) to beliefs without editing the
// course files: a choice option index or a short answer (trimmed, lowercased)
// maps to a misconception id. Retagging never changes an item's identity, so
// no saved evidence moves.
//
// Qian and Lehman 2017 does not report range stops, if/elif order, comparison boundaries or arguments
// matched by name (checked against the paper, 2026-12-09), so those four are distractor-led: `reference`.
//
// Restricted or unheld sources (qian-lehman-2017-misconceptions,
// sorva-2013-notional-machines) are cited from their catalog summaries; the
// exact wording of each belief still needs checking against the papers.

export const pythonMisconceptions = {
  'py.range-includes-stop': {
    belief: '`range(start, stop)` produces the stop value as its last item.',
    model: 'A range stops before its stop value; the last item is the final step that stays short of it.',
    sources: ['python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'loops-range', prereq: []
  },
  'py.assignment-links-names': {
    belief: 'After `b = a`, a later assignment to `a` (or to one list slot) also changes `b`.',
    model: 'Assignment binds a name to the value it has now. Rebinding one name later leaves every other name where it was.',
    sources: ['inquisitive-editor-2021', 'sorva-2013-notional-machines'], basis: 'research', kind: 'belief',
    confront: 'expressions-update', prereq: []
  },
  'py.assignment-copies-object': {
    belief: 'Assigning an existing list or generator to a second name makes an independent copy.',
    model: 'Assignment never copies. Both names refer to the same object, so a change made through one is seen through the other.',
    sources: ['sorva-2013-notional-machines', 'qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
    confront: 'lists-shared-state', prereq: ['expressions-update']
  },
  'py.iterator-restarts': {
    belief: 'A generator that has been read starts again from its first item when looped over again.',
    model: 'A generator is a one-way cursor. Each item is produced once; a later loop continues from where the last one stopped.',
    sources: ['python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'py-stream-exhaustion', prereq: ['loops-range']
  },
  'py.args-bind-by-name': {
    belief: 'Arguments are matched to parameters with the same variable name, not by position.',
    model: 'Positional arguments fill parameters in order. Names in the caller have no link to the parameter names.',
    sources: ['python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'functions-inputs', prereq: []
  },
  'py.print-is-return': {
    belief: 'A function that prints its result has given that value to the caller.',
    model: '`print` only shows text. A caller, an expression or an `assert` receives a value only through `return`; a printing function returns `None`.',
    sources: ['lister-2004-reading-tracing', 'qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
    confront: 'functions-return', prereq: []
  },
  'py.later-true-branch-wins': {
    belief: 'In an `if`/`elif` chain, a later condition that is also true replaces the earlier branch.',
    model: 'Python runs the first branch whose condition is true and skips the rest of the chain.',
    sources: ['python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'conditionals-branches', prereq: []
  },
  'py.strict-inclusive-same': {
    belief: 'A strict comparison and its inclusive form (`>` and `>=`) treat the boundary value the same way.',
    model: 'Only the inclusive form is true at the boundary value itself; the two agree everywhere else.',
    sources: ['python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'conditionals-boundary', prereq: []
  },
  'py.interior-tests-find-boundary': {
    belief: 'Any input near a limit will expose a wrong comparison at that limit.',
    model: 'Only the boundary value itself separates `<` from `<=`; values on either side give the same result under both.',
    sources: ['bijlsma-2021-student-testing'], basis: 'research', kind: 'belief',
    confront: 'py-test-boundary', prereq: ['conditionals-boundary']
  },
  'py.errors-by-salience': {
    belief: 'Python reports the most obvious problem on a line, not the first step that fails as it evaluates.',
    model: 'Python evaluates step by step, left to right and inside out, and stops at the first operation that fails.',
    sources: ['sorva-2013-notional-machines'], basis: 'research', kind: 'belief',
    confront: 'debugging-errors', prereq: []
  }
}

export const pythonTags = {
  // Ranges include their stop value
  'cp-loop-stop@1': { '12': 'py.range-includes-stop' },
  'q-loops-cursor@1': { '1': 'py.range-includes-stop' },
  'q-loops-deductions@1': { '1': 'py.range-includes-stop' },
  'q-loops-interval@1': { 0: 'py.range-includes-stop' },
  'u1-total@1': { '23': 'py.range-includes-stop' },
  // Names stay linked after assignment
  'q-expr-battery@1': { '14': 'py.assignment-links-names' },
  'cp-lists-shared-state@1': { '3 1 1': 'py.assignment-links-names', '2 1 3': 'py.assignment-copies-object' },
  'u2-position@1': { '2': 'py.assignment-links-names' },
  // Assignment copies an object
  'qu-py-stream-source@1': { 1: 'py.assignment-copies-object' },
  'q-py-stream-fresh@1': { 0: 'py.iterator-restarts', 2: 'py.assignment-copies-object' },
  // Generators restart
  'cp-py-stream-exhaustion@1': { '4': 'py.iterator-restarts' },
  'q-py-stream-loop-again@1': { '5': 'py.iterator-restarts' },
  'q-py-stream-when-read@1': { 1: 'py.iterator-restarts' },
  'qu-py-stream-first-remaining@1': { '5': 'py.iterator-restarts' },
  'cp-py-stream-resume@1': { 0: 'py.iterator-restarts' },
  // Arguments bind by name
  'q-fn-difference@1': { '5': 'py.args-bind-by-name' },
  'u2-bind@1': { '3': 'py.args-bind-by-name' },
  // Printing returns
  'q-fn-store@1': { 0: 'py.print-is-return' },
  'u2-result@1': { 0: 'py.print-is-return' },
  'q-py-unit-isolation@1': { 1: 'py.print-is-return' },
  'q-py-test-contract@1': { 0: 'py.print-is-return' },
  // Later true branch wins
  'q-cond-roster@1': { full: 'py.later-true-branch-wins' },
  // Strict and inclusive comparisons agree at the boundary
  'cp-cond-boundary@1': { heavy: 'py.strict-inclusive-same' },
  'q-cond-meter@1': { 0: 'py.strict-inclusive-same' },
  'u1-border@1': { 0: 'py.strict-inclusive-same' },
  // Interior tests catch boundary bugs
  'cp-py-test-boundary@1': { 0: 'py.interior-tests-find-boundary', 2: 'py.interior-tests-find-boundary' },
  'q-debug-guard@1': { 0: 'py.interior-tests-find-boundary', 2: 'py.interior-tests-find-boundary' },
  'u2-prereq-border@1': { 0: 'py.interior-tests-find-boundary', 2: 'py.interior-tests-find-boundary' },
  'q-py-unit-missed-edge@1': { 0: 'py.interior-tests-find-boundary', 2: 'py.interior-tests-find-boundary' },
  // Errors reported by salience
  'cp-debug-error@1': { 2: 'py.errors-by-salience' },
  'q-debug-first@1': { 2: 'py.errors-by-salience' },
  'u2-debug-type@1': { 1: 'py.errors-by-salience' }
}

// Probes: short choice items, one context away from where the belief was
// first seen. The tutor offers one after a first tagged answer, and inside a
// named diagnosis as "predict before you look". Answers are saved as ordinary
// Learn checkpoint records, so they reach the shared evidence stream without a
// new storage key. Only the option the belief predicts is tagged.
const probe = (id, objective, misconception, prompt, snippet, options, correct, tagged, explanation, mistakes) => ({
  id, version: 1, kind: 'choice', probe: true, objective, prompt, snippet, options, correct, explanation, mistakes,
  misconceptions: { [tagged]: misconception }
})

export const pythonProbes = [
  probe('probe-range-sum', 'loops-total', 'py.range-includes-stop', 'Predict the number printed.',
    'total = 0\nfor k in range(1, 4):\n    total += k\nprint(total)', ['6', '10', '3'], 0, 1,
    '`range(1, 4)` gives 1, 2 and 3. Their sum is 6.',
    { 1: 'Ten would need k to reach 4, but a range stops before its stop value.', 2: 'The loop adds every value of k, not only the last one.' }),
  probe('probe-range-count', 'lists-index', 'py.range-includes-stop', 'How many items does `list(range(2, 8, 2))` contain?',
    null, ['3', '4', '6'], 0, 1,
    'The range starts at 2 and steps by 2: 2, 4, 6. The next step would be 8, which is the stop value, so it is left out.',
    { 1: 'Four items would include 8, the stop value. A range never produces its stop.', 2: 'Six counts the gap from 2 to 8, but the step of 2 skips every other number.' }),
  probe('probe-links-price', 'expressions-values', 'py.assignment-links-names', 'Predict what is printed.',
    'price = 5\ncost = price\nprice = 8\nprint(cost)', ['5', '8', '13'], 0, 1,
    '`cost = price` binds cost to the value 5. Rebinding price to 8 later does not touch cost.',
    { 1: 'cost was bound to 5 at the moment of assignment. Changing price afterwards does not reach back.', 2: 'Only one name is printed, so nothing is added.' }),
  probe('probe-links-limit', 'loops-total', 'py.assignment-links-names', 'Predict what is printed.',
    'start = 10\nlimit = start\nfor n in range(3):\n    start = start + 1\nprint(limit)', ['10', '13', '11'], 0, 1,
    'limit keeps the 10 it was given. The loop rebinds start three times and never touches limit.',
    { 1: 'Thirteen is the final value of start. limit was bound before the loop and stays at 10.', 2: 'The loop runs three times, but neither one nor three updates reaches limit.' }),
  probe('probe-copy-append', 'lists-build', 'py.assignment-copies-object', 'Predict what is printed.',
    'a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))', ['2', '3', 'An error'], 1, 0,
    '`b = a` gives the same list a second name. Appending through b changes that one list, so a has three items.',
    { 0: 'Two would mean b was a separate copy. Assignment never copies: a and b name the same list.', 2: 'Appending to a list through any of its names is allowed.' }),
  probe('probe-copy-argument', 'functions-inputs', 'py.assignment-copies-object', 'Predict what is printed.',
    'def add_tag(tags):\n    tags.append("new")\n\nmine = ["old"]\nadd_tag(mine)\nprint(len(mine))', ['1', '2', 'An error'], 1, 0,
    'Calling add_tag(mine) binds the parameter tags to the same list as mine, just as an assignment would. The append changes that list.',
    { 0: 'One would mean the function got a copy. A parameter is another name for the same object.', 2: 'The function changes the list in place and returns None, which the program never uses.' }),
  probe('probe-iter-next', 'py-stream-resume', 'py.iterator-restarts', 'Predict what is printed.',
    'g = (n * n for n in [1, 2, 3])\nfirst = next(g)\nprint(list(g))', ['[4, 9]', '[1, 4, 9]', '[]'], 0, 1,
    '`next(g)` takes the first square, 1. `list(g)` continues from there and collects 4 and 9.',
    { 1: 'The 1 was already taken by next(g). A generator does not start again for list().', 2: 'Only one item was read, so two remain.' }),
  probe('probe-iter-break', 'py-stream-file-boundary', 'py.iterator-restarts', 'Predict the number printed.',
    'rows = iter(["a", "b", "c"])\nfor row in rows:\n    break\nprint(len(list(rows)))', ['2', '3', '0'], 0, 1,
    'The loop reads "a" and breaks. The iterator keeps its place, so list(rows) collects "b" and "c".',
    { 1: 'Three would mean the iterator started over. "a" was consumed by the loop before it broke.', 2: 'break stops the loop, not the iterator. Two items are still waiting.' }),
  probe('probe-print-none', 'functions-inputs', 'py.print-is-return', 'What does the last line print?',
    'def area(w, h):\n    print(w * h)\n\nresult = area(3, 4)\nprint(result)', ['12', 'None', 'Nothing at all'], 1, 0,
    'area prints 12 itself, but it has no return, so it returns None. result is None, and the last line prints None.',
    { 0: '12 is shown by the print inside area. The caller receives only what area returns, and it returns None.', 2: 'print always shows something. Here it shows None.' }),
  probe('probe-print-assert', 'py-test-rule', 'py.print-is-return', 'What happens when this runs?',
    'def tax(x):\n    print(x // 10)\n\nassert tax(50) == 5', ['The assertion passes', 'The assertion fails', 'Python refuses to print inside a function'], 1, 0,
    'tax prints 5 but returns None, and None == 5 is false, so the assertion fails. A test sees only the returned value.',
    { 0: 'The 5 appears on screen, but assert compares the returned value, which is None.', 2: 'A function may print. The problem is that it returns nothing.' })
]

// Code mutants: Practice tasks where a wrong program written from a belief gives a distinctive wrong
// value on the first failing case. The key is the Practice task key (id@version@variant); the answer is
// 'call => value' as evidence.mjs keeps it (a script task shows its bound values or the line
// 'Uses the values in the exercise.' in place of the call). Only check tasks can carry tags: extra drills
// are always guided, so their answers never count as a first answer. `None` after a call means the
// function printed or fell through instead of returning; a boundary tag is allowed only at the exact-edge
// case that a wrong comparison fails first.
export const pythonMutantTags = {
  'conditionals-garden@1@original': { "{'moisture': 30} => water": 'py.strict-inclusive-same' },
  'conditionals-battery@1@original': { 'uses the values in the exercise. => ready': 'py.strict-inclusive-same' },
  'functions-repair-return@1@original': { 'coupon(9) => none': 'py.print-is-return' },
  'functions-trip@1@original': { 'trip_fare(6, 3) => none': 'py.print-is-return' },
  'functions-inches@1@original': { 'inches(2, 3) => none': 'py.print-is-return' }
}

// The wrong programs behind those tags. tests/diagnose-mutants.test.mjs runs each in the Python runner and
// checks it gives the keyed response, so a tag can never name a program nobody wrote.
export const pythonMutants = [
  { task: 'conditionals-garden@1@original', misconception: 'py.strict-inclusive-same',
    code: 'moisture = 30\nif moisture <= 30:\n    print("water")\nelse:\n    print("wait")' },
  { task: 'conditionals-battery@1@original', misconception: 'py.strict-inclusive-same',
    code: 'battery = 15\nif battery < 15:\n    print("charge")\nelse:\n    print("ready")' },
  { task: 'functions-repair-return@1@original', misconception: 'py.print-is-return',
    code: 'def coupon(price):\n    print(price - 2)' },
  { task: 'functions-trip@1@original', misconception: 'py.print-is-return',
    code: 'def trip_fare(single, fee):\n    print(single * 2 + fee)' },
  { task: 'functions-inches@1@original', misconception: 'py.print-is-return',
    code: 'def inches(feet, extra):\n    print(12 * feet + extra)' }
]
