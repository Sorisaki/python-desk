// C++ misconceptions: wrong beliefs the C++ course's Learn distractors (and the
// probes below) can reveal. Same shape as misconceptions-c.mjs.
//
// Several beliefs are Python habits carried into C++ ("false carryover" in
// Tshukudu and Cutts 2020): constructs that look the same in both languages
// but mean something different. Most learners here meet Python first, so the
// `appeal` of those entries names the Python behaviour they are carrying over.
//
// Probes with a deterministic answer carry a `check` program that
// tests/diagnose-c-cpp.test.mjs builds and runs with the bundled Clang.
//
// Checked against the full text of Tshukudu and Cutts 2020 and Qian and
// Lehman 2017 on 2026-12-09. `basis: 'research'` means a cited study reports
// the belief or the same error; `'reference'` means only the correct rule is
// documented, and the belief is the one the item's distractor was written for.
// Tshukudu and Cutts studied Python and Java. The strongest direct evidence is
// for integer division; the Python habits below are the same kind of transfer
// but are not results of that study. Sorva 2013 and Fincher 2020 are still
// read from summaries.

export const cppMisconceptions = {
  'cpp.int-division-keeps-fraction': {
    belief: 'Dividing two ints keeps the fraction, at least when the result is stored in a double.',
    appeal: 'In Python 3, `7 / 2` is 3.5, and `double` on the left looks as if it should make the division exact.',
    breaker: '`int d = 7, t = 2; double s = d / t;` prints 3. The division finishes as int division before the result is converted for s.',
    model: 'The operand types choose the operation. int / int truncates toward zero; the result is converted only afterwards. Convert an operand first: `static_cast<double>(d) / t`.',
    sources: ['tshukudu-cutts-2020-transfer', 'qian-lehman-2017-misconceptions', 'stroustrup-tour-cpp-3e'], basis: 'research', kind: 'belief',
    confront: 'cpp-values-divide', prereq: []
  },
  'cpp.strict-inclusive-same': {
    belief: 'A strict comparison and its inclusive form (`>` and `>=`) treat the boundary value the same way.',
    appeal: 'The two operators agree on every value except one, so they feel interchangeable.',
    breaker: 'For a limit of 9, `9 > 9` is false and `9 >= 9` is true. The boundary is the only input that tells them apart.',
    model: 'Only the inclusive form is true at the boundary value itself. Decide which side the boundary belongs to, then pick the operator.',
    sources: ['stroustrup-tour-cpp-3e'], basis: 'reference', kind: 'belief',
    confront: 'cpp-branches-compare', prereq: []
  },
  'cpp.later-true-branch-wins': {
    belief: 'In an `if` / `else if` chain, a later condition that is also true replaces the earlier branch.',
    appeal: 'Reading top to bottom, the last matching rule feels like the most specific one, and it is the last thing seen.',
    breaker: 'With `delay = 16`, the chain `if (delay >= 5) … else if (delay >= 15) …` prints only the first branch: once it runs, the rest of the chain is skipped.',
    model: 'C++ runs the first branch whose condition is true and skips every `else if` after it. Put the narrower test first.',
    sources: ['qian-lehman-2017-misconceptions'], basis: 'reference', kind: 'belief',
    confront: 'cpp-branches-order', prereq: []
  },
  'cpp.args-bind-by-name': {
    belief: 'Arguments are matched to parameters with the same variable name, not by position.',
    appeal: 'When the caller\'s variables share the parameters\' names, matching by name looks like the obvious intent.',
    breaker: '`missing(used, total)` with `int missing(int total, int used)` binds used to total: the names at the call site are never compared with the parameter names.',
    model: 'Arguments fill parameters in order. The caller\'s names have no link to the parameter names.',
    sources: ['qian-lehman-2017-misconceptions'], basis: 'reference', kind: 'belief',
    confront: 'cpp-functions-parameters', prereq: []
  },
  'cpp.print-is-return': {
    belief: 'A function that writes its result to `std::cout` has given that value to its caller.',
    appeal: 'The number appears on screen at the right moment, which looks like the function produced it.',
    breaker: '`int twice(int n) { std::cout << n * 2; return 0; }` then `std::cout << twice(4) + 1;` prints 81: the 8 is text on the screen, and the caller received 0.',
    model: 'Output only shows text. A caller receives a value only through `return`.',
    sources: ['lister-2004-reading-tracing', 'qian-lehman-2017-misconceptions'], basis: 'research', kind: 'belief',
    confront: 'cpp-functions-return', prereq: []
  },
  'cpp.value-param-shares': {
    belief: 'A parameter or loop variable declared without `&` refers to the caller\'s object, so changes made through it reach the caller.',
    appeal: 'In Python every parameter and loop variable is another name for the same object, so changing a list inside a function changes the caller\'s list.',
    breaker: 'A helper taking `Entry row` sets `row.priority = 2`; the caller\'s record still holds 6. `for (auto row : rows)` likewise changes copies and leaves rows untouched.',
    model: 'In C++ a plain parameter or `auto` loop variable is a new object initialised by copying. Only a reference (`&`) names the caller\'s object.',
    sources: ['sorva-2013-notional-machines', 'fincher-2020-notional-machines'], basis: 'reference', kind: 'belief',
    confront: 'cpp-param-value', prereq: ['lists-shared-state']
  },
  'cpp.map-read-no-insert': {
    belief: 'Reading `m[key]` for a missing key only looks; it leaves the map unchanged.',
    appeal: 'Square brackets read a value in a Python dict, and a read does not usually change anything.',
    breaker: 'After `std::cout << counts["Oak"];` on an empty map, `counts.size()` is 1: `operator[]` inserted "Oak" with the value 0.',
    model: '`m[key]` inserts a default value when the key is missing, then returns it. Use `count`, `find` or `contains` to test without inserting.',
    sources: ['stroustrup-tour-cpp-3e'], basis: 'reference', kind: 'belief',
    confront: 'records-map', prereq: []
  },
  'cpp.map-keeps-insertion-order': {
    belief: 'A `std::map` gives back its keys in the order they were inserted.',
    appeal: 'A Python dict keeps insertion order, and both are written as key–value tables.',
    breaker: 'Insert "pine", then "ash", then "oak". A range loop visits ash, oak, pine: sorted by key.',
    model: '`std::map` keeps its keys sorted by `<`, so loops and `begin()` follow key order. Keep a separate vector if arrival order matters.',
    sources: ['stroustrup-tour-cpp-3e'], basis: 'reference', kind: 'belief',
    confront: 'records-tally', prereq: ['records-map']
  },
  'cpp.extraction-reads-line': {
    belief: '`std::cin >> text` reads the rest of the line, spaces included.',
    appeal: 'Python\'s `input()` returns a whole line, and the variable is a string, which can hold spaces.',
    breaker: 'With input "West Bench", `std::cin >> label` stores only "West"; " Bench" waits for the next read.',
    model: '`>>` skips leading white space and reads one token, stopping at the next white space; it leaves the newline behind. `std::getline` reads a whole line.',
    sources: ['stroustrup-tour-cpp-3e'], basis: 'reference', kind: 'belief',
    confront: 'records-lines', prereq: []
  },
  'cpp.names-checked-at-run-time': {
    belief: 'A misspelled name or a wrong call is only found when that line runs, so the lines before it still produce output.',
    appeal: 'Python runs a program line by line and stops at the first NameError, after printing everything before it.',
    breaker: 'A program that prints "start" and then uses an undeclared name prints nothing at all: Clang refuses to build it, so it never runs.',
    model: 'C++ is compiled first. Undeclared names and calls with the wrong arguments are compile errors; no executable exists, so no line runs.',
    sources: ['stroustrup-tour-cpp-3e', 'python-3.14-docs'], basis: 'reference', kind: 'belief',
    confront: 'cpp-debug-phase', prereq: []
  }
}

export const cppTags = {
  // Integer division keeps the fraction
  'q-cpp-fraction@1': { 0: 'cpp.int-division-keeps-fraction' },
  // Strict and inclusive comparisons agree at the boundary
  'cp-cpp-compare@1': { big: 'cpp.strict-inclusive-same' },
  'q-cpp-staff@1': { 0: 'cpp.strict-inclusive-same' },
  'u1-cpp-capacity@1': { 0: 'cpp.strict-inclusive-same' },
  'u2-cpp-coverage@1': { 1: 'cpp.strict-inclusive-same' },
  'q-cpp-empty-visit@1': { 1: 'cpp.strict-inclusive-same' },
  // Later true branch wins
  'q-cpp-late-bus@1': { call: 'cpp.later-true-branch-wins' },
  // Arguments bind by name
  'q-cpp-argument-order@1': { '10': 'cpp.args-bind-by-name' },
  // Printing returns
  'q-cpp-return-v-print@1': { 0: 'cpp.print-is-return' },
  // Value parameters share the caller's object
  'cp-cpp-param-value@1': { '9': 'cpp.value-param-shares' },
  'q-cpp-param-copy@1': { '2': 'cpp.value-param-shares' },
  'q-cpp-unit-copy@1': { '7': 'cpp.value-param-shares' },
  'q-cpp-param-void@1': { 0: 'cpp.value-param-shares' },
  'q-cpp-param-element@1': { 0: 'cpp.value-param-shares' },
  'q-cpp-algo-copy@1': { 0: 'cpp.value-param-shares' },
  // m[key] only reads
  'cp-records-map@1': { 0: 'cpp.map-read-no-insert' },
  'q-tallies-insert@1': { '0': 'cpp.map-read-no-insert' },
  // std::map keeps insertion order
  'q-tallies-order@1': { 0: 'cpp.map-keeps-insertion-order' },
  // >> reads a whole line
  'cp-records-lines@1': { 0: 'cpp.extraction-reads-line' },
  'q-records-input@1': { 1: 'cpp.extraction-reads-line' },
  // Errors found only when the line runs
  'q-cpp-misspelled@1': { 2: 'cpp.names-checked-at-run-time' },
  'u2-cpp-typo@1': { 2: 'cpp.names-checked-at-run-time' }
}

const probe = (id, objective, misconception, prompt, snippet, options, correct, tagged, explanation, mistakes, check) => ({
  id, version: 1, kind: 'choice', probe: true, objective, prompt, snippet, options, correct, explanation, mistakes,
  misconceptions: { [tagged]: misconception }, ...(check ? { check } : {})
})

const program = (body, includes = ['iostream']) => includes.map(name => `#include <${name}>`).join('\n') + '\n\n' + body + '\n'

export const cppProbes = [
  probe('probe-cpp-half', 'cpp-functions-return', 'cpp.int-division-keeps-fraction', 'Predict what is printed.',
    'double half(int n) { return n / 2; }\n\nint main() { std::cout << half(5); }', ['2', '2.5', '3'], 0, 1,
    '`n / 2` divides two ints, giving 2. The return type converts that 2 to 2.0 afterwards, and it prints as 2.',
    { 1: 'The double return type comes too late: the int division has already dropped the .5.', 2: 'Integer division truncates toward zero; it never rounds up.' },
    { program: program('double half(int n) { return n / 2; }\n\nint main() { std::cout << half(5); }'), output: '2' }),

  probe('probe-cpp-ticket-limit', 'cpp-branches-compare', 'cpp.strict-inclusive-same', 'Predict what is printed.',
    'int load = 20;\nif (load > 20) { std::cout << "overload"; }\nelse { std::cout << "ok"; }', ['ok', 'overload', 'okoverload'], 0, 1,
    '20 > 20 is false, because a strict comparison excludes its boundary. The else branch runs. With `>=` the same input would print overload.',
    { 1: '`>` is true only above 20. At exactly 20 the strict test fails.', 2: 'An if/else runs exactly one branch.' },
    { program: program('int main() {\n    int load = 20;\n    if (load > 20) { std::cout << "overload"; }\n    else { std::cout << "ok"; }\n}'), output: 'ok' }),

  probe('probe-cpp-average', 'cpp-values-state', 'cpp.int-division-keeps-fraction', 'Predict what is printed.',
    'int total = 7, count = 2;\ndouble mean = total / count;\nstd::cout << mean * 2;', ['6', '7', '3.5'], 0, 1,
    '`total / count` is int division: 3. mean holds 3.0, and 3.0 × 2 prints 6.',
    { 1: 'Seven would need mean to be 3.5. The fraction was already gone when the division finished.', 2: 'That is the mean you might expect, but the code never prints it, and the stored mean is already 3.' },
    { program: program('int main() {\n    int total = 7, count = 2;\n    double mean = total / count;\n    std::cout << mean * 2;\n}'), output: '6' }),

  probe('probe-cpp-grade-chain', 'cpp-branches-order', 'cpp.later-true-branch-wins', 'Predict what is printed.',
    'int score = 95;\nif (score >= 50) { std::cout << "pass"; }\nelse if (score >= 90) { std::cout << "merit"; }\nelse { std::cout << "fail"; }', ['pass', 'merit', 'passmerit'], 0, 1,
    '95 >= 50 is true, so the first branch runs and the rest of the chain is skipped. The merit test is never reached.',
    { 1: 'The merit condition is true too, but an else-if is only tested when every earlier condition was false.', 2: 'A chain runs at most one branch.' },
    { program: program('int main() {\n    int score = 95;\n    if (score >= 50) { std::cout << "pass"; }\n    else if (score >= 90) { std::cout << "merit"; }\n    else { std::cout << "fail"; }\n}'), output: 'pass' }),
  probe('probe-cpp-guard-order', 'cpp-functions-guard', 'cpp.later-true-branch-wins', 'Predict what is printed.',
    'int fee(int age) {\n    if (age < 65) { return 10; }\n    else if (age < 18) { return 5; }\n    return 6;\n}\n\nint main() { std::cout << fee(12); }', ['10', '5', '6'], 0, 1,
    '12 < 65 is true, so the first branch returns 10. The child rate is never reached: its test would have to come first.',
    { 1: '12 < 18 is true, but the earlier test already matched and returned.', 2: '6 is returned only when neither test is true.' },
    { program: program('int fee(int age) {\n    if (age < 65) { return 10; }\n    else if (age < 18) { return 5; }\n    return 6;\n}\n\nint main() { std::cout << fee(12); }'), output: '10' }),

  probe('probe-cpp-swap-names', 'cpp-functions-parameters', 'cpp.args-bind-by-name', 'Predict what is printed.',
    'int code(int row, int col) { return row * 10 + col; }\n\nint main() {\n    int row = 2, col = 7;\n    std::cout << code(col, row);\n}', ['72', '27', '9'], 0, 1,
    'The first argument, col (7), fills the first parameter, row. So the function computes 7 × 10 + 2 = 72.',
    { 1: '27 matches arguments to parameters by name. C++ matches by position only.', 2: 'The function multiplies the first parameter by 10 before adding.' },
    { program: program('int code(int row, int col) { return row * 10 + col; }\n\nint main() {\n    int row = 2, col = 7;\n    std::cout << code(col, row);\n}'), output: '72' }),
  probe('probe-cpp-remaining', 'cpp-functions-return', 'cpp.args-bind-by-name', 'Predict what is printed.',
    'int remaining(int total, int spent) { return total - spent; }\n\nint main() {\n    int spent = 3, total = 10;\n    std::cout << remaining(spent, total);\n}', ['-7', '7', '13'], 0, 1,
    'spent (3) is the first argument, so it fills total; total (10) fills spent. The function returns 3 − 10 = −7.',
    { 1: 'Seven would need the names to be matched. Arguments fill parameters in order.', 2: 'The function subtracts; nothing is added.' },
    { program: program('int remaining(int total, int spent) { return total - spent; }\n\nint main() {\n    int spent = 3, total = 10;\n    std::cout << remaining(spent, total);\n}'), output: '-7' }),

  probe('probe-cpp-print-then-return', 'cpp-functions-return', 'cpp.print-is-return', 'Predict exactly what is printed.',
    'int twice(int n) {\n    std::cout << n * 2;\n    return 0;\n}\n\nint main() { std::cout << twice(4) + 1; }', ['81', '9', '8'], 0, 1,
    'twice prints 8 itself, then returns 0. main then prints 0 + 1. Together the screen shows 81.',
    { 1: 'Nine treats the printed 8 as the returned value. The caller receives only the 0 from `return 0;`.', 2: 'After twice returns, main still prints its own result, 0 + 1.' },
    { program: program('int twice(int n) {\n    std::cout << n * 2;\n    return 0;\n}\n\nint main() { std::cout << twice(4) + 1; }'), output: '81' }),
  probe('probe-cpp-print-guard', 'cpp-functions-guard', 'cpp.print-is-return', 'Predict exactly what is printed.',
    'int safe_ratio(int a, int b) {\n    if (b == 0) { std::cout << -1; return 0; }\n    return a / b;\n}\n\nint main() {\n    int r = safe_ratio(6, 0);\n    std::cout << " " << r + 1;\n}', ['-1 1', '-1 0', '0 1'], 0, 1,
    'The guard prints −1 and returns 0, so r is 0 and main prints " 1".',
    { 1: 'The −1 only appeared on screen. r holds the returned 0, so r + 1 is 1.', 2: 'The guard\'s own output, −1, is printed first.' },
    { program: program('int safe_ratio(int a, int b) {\n    if (b == 0) { std::cout << -1; return 0; }\n    return a / b;\n}\n\nint main() {\n    int r = safe_ratio(6, 0);\n    std::cout << " " << r + 1;\n}'), output: '-1 1' }),

  probe('probe-cpp-loop-copy', 'cpp-param-mutate', 'cpp.value-param-shares', 'Predict what is printed.',
    'std::vector<int> v{1, 2, 3};\nfor (auto x : v) { x = x * 10; }\nstd::cout << v[0] + v[1] + v[2];', ['6', '60', '30'], 0, 1,
    '`auto x` is a fresh copy of each element, so x * 10 changes only the copy. v still holds 1, 2, 3 and the sum is 6. `auto& x` would change v.',
    { 1: 'Sixty would need x to be the element itself. Without `&`, each x is a copy that is discarded after the pass.', 2: 'Thirty is 10 × 3 for the last element only; no element changes.' },
    { program: program('int main() {\n    std::vector<int> v{1, 2, 3};\n    for (auto x : v) { x = x * 10; }\n    std::cout << v[0] + v[1] + v[2];\n}', ['iostream', 'vector']), output: '6' }),
  probe('probe-cpp-helper-copy', 'cpp-param-value', 'cpp.value-param-shares', 'Predict what is printed.',
    'void bump(int n) { n += 5; }\n\nint main() {\n    int level = 2;\n    bump(level);\n    std::cout << level;\n}', ['2', '7', '5'], 0, 1,
    'bump receives a copy of level. Adding 5 changes the copy, which disappears when bump returns.',
    { 1: 'Seven would need bump to change the caller\'s variable, which takes `int& n`.', 2: 'Five is the amount added to the copy; level never receives it.' },
    { program: program('void bump(int n) { n += 5; }\n\nint main() {\n    int level = 2;\n    bump(level);\n    std::cout << level;\n}'), output: '2' }),

  probe('probe-cpp-map-check', 'records-tally', 'cpp.map-read-no-insert', 'Predict what is printed.',
    'std::map<std::string, int> totals{{"Bay", 9}};\nif (totals["Ash"] > 0) { std::cout << "found "; }\nstd::cout << totals.size();', ['2', '1', 'found 1'], 0, 1,
    '`totals["Ash"]` inserts "Ash" with 0 before the comparison. 0 > 0 is false, and the map now has 2 keys.',
    { 1: 'The test looked like a read, but operator[] added "Ash". Use `totals.count("Ash")` to test without inserting.', 2: 'The inserted value is 0, so the test is false and "found" is not printed.' },
    { program: program('int main() {\n    std::map<std::string, int> totals{{"Bay", 9}};\n    if (totals["Ash"] > 0) { std::cout << "found "; }\n    std::cout << totals.size();\n}', ['iostream', 'map', 'string']), output: '2' }),

  probe('probe-cpp-map-loop', 'records-map', 'cpp.map-keeps-insertion-order', 'Predict what is printed.',
    'std::map<std::string, int> seen;\nseen["pine"] = 1;\nseen["ash"] = 2;\nseen["oak"] = 3;\nfor (const auto& [name, n] : seen) std::cout << name << " ";', ['ash oak pine', 'pine ash oak', 'oak ash pine'], 0, 1,
    'A std::map keeps its keys sorted, so the loop visits them alphabetically.',
    { 1: 'That is the insertion order, which a Python dict would keep. std::map sorts by key.', 2: 'The map neither reverses insertion order nor sorts by value.' },
    { program: program('int main() {\n    std::map<std::string, int> seen;\n    seen["pine"] = 1;\n    seen["ash"] = 2;\n    seen["oak"] = 3;\n    for (const auto& [name, n] : seen) std::cout << name << " ";\n}', ['iostream', 'map', 'string']), output: 'ash oak pine' }),
  probe('probe-cpp-map-first', 'records-tally', 'cpp.map-keeps-insertion-order', 'A `std::map<std::string, int> totals` received lines for Pit, then Bay, then Elm. What is `totals.begin()->first`?',
    null, ['Bay', 'Pit', 'Elm'], 0, 1,
    'begin() is the smallest key. Of Bay, Elm and Pit, Bay comes first alphabetically.',
    { 1: 'Pit arrived first, but a map does not remember arrival order.', 2: 'Elm arrived last; begin() is the smallest key, not the newest.' }),

  probe('probe-cpp-extract-space', 'records-split', 'cpp.extraction-reads-line', 'The input line is `West Bench 12`. What happens after `std::cin >> name >> n;` with `std::string name; int n;`?',
    null, ['name is "West", and reading n fails at "Bench"', 'name is "West Bench" and n is 12', 'name is "West Bench 12" and n is never set'], 0, 1,
    '`>>` into a string stops at the first space, so name is "West". The next read expects a number and finds "Bench", so it fails.',
    { 1: '`>>` cannot know that "Bench" belongs to the name; it stops at white space. Use getline and split the line yourself.', 2: '`>>` reads one token, not the whole line. getline would read the whole line.' }),

  probe('probe-cpp-typo-after-print', 'cpp-values-input', 'cpp.names-checked-at-run-time', 'What happens when this program is built and run?',
    'int main() {\n    int width = 4;\n    std::cout << "start\\n";\n    std::cout << widht * 2;\n}', ['Nothing prints: the build fails on the misspelled name', '"start" prints, then an error is reported', '"start" prints, then 0'], 0, 1,
    'widht is undeclared, so Clang stops with a compile error and produces no program. The first line never runs.',
    { 1: 'Python would print "start" first. C++ checks every name before anything runs, so there is no program to start.', 2: 'An undeclared name has no value at all, not 0; the build fails.' },
    { program: program('int main() {\n    int width = 4;\n    std::cout << "start\\n";\n    std::cout << widht * 2;\n}'), compileError: true }),
  probe('probe-cpp-wrong-arg-count', 'cpp-functions-parameters', 'cpp.names-checked-at-run-time', 'What happens when this program is built and run?',
    'int area(int w, int h) { return w * h; }\n\nint main() {\n    std::cout << "go\\n";\n    std::cout << area(3);\n}', ['Nothing prints: the build fails because area needs two arguments', '"go" prints, then an error when area(3) runs', '"go" prints, then 0, with h taken as 0'], 0, 1,
    'Every call is checked against the function\'s parameters while compiling. area(3) is one argument short, so the program is never built.',
    { 1: 'The call is rejected while compiling, before any line runs.', 2: 'A missing argument has no default unless the declaration gives one; here it is a compile error.' },
    { program: program('int area(int w, int h) { return w * h; }\n\nint main() {\n    std::cout << "go\\n";\n    std::cout << area(3);\n}'), compileError: true })
]
