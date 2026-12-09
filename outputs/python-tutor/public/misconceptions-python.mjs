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
// Restricted or unheld sources (qian-lehman-2017-misconceptions,
// sorva-2013-notional-machines) are cited from their catalog summaries; the
// exact wording of each belief still needs checking against the papers.

export const pythonMisconceptions = {
  'py.range-includes-stop': {
    belief: '`range(start, stop)` produces the stop value as its last item.',
    model: 'A range stops before its stop value; the last item is the final step that stays short of it.',
    sources: ['qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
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
    sources: ['qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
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
    sources: ['qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
    confront: 'conditionals-branches', prereq: []
  },
  'py.strict-inclusive-same': {
    belief: 'A strict comparison and its inclusive form (`>` and `>=`) treat the boundary value the same way.',
    model: 'Only the inclusive form is true at the boundary value itself; the two agree everywhere else.',
    sources: ['qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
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
