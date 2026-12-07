import { block, chapter, choice, exercise, practice, short, unit, versioned } from './studio-defs.mjs'
import { cppCase, cppProgram } from './cpp-bank.mjs'

const parameters = {
  id: 'cpp-parameter-modes', title: 'Choose value or reference parameters',
  summary: 'Choose when a function copies, reads, or changes the caller’s records.', requires: ['cpp-records']
}
const algorithms = {
  id: 'cpp-vector-algorithms', title: 'Find and order vector records',
  summary: 'Find a match safely and order records with explicit tie-breaks.', requires: [parameters.id]
}

const headers = '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\n\nstruct Entry { std::string name; int priority; };\n'
const read = 'int count{};\nstd::cin >> count;\nstd::vector<Entry> rows;\nfor (int i = 0; i < count; ++i) {\n    Entry row;\n    std::cin >> row.name >> row.priority;\n    rows.push_back(row);\n}\n'
const printRows = 'void printRows(const std::vector<Entry>& rows) {\n    for (const auto& row : rows) std::cout << row.name << ":" << row.priority << " ";\n}\n'
const drive = body => printRows + 'int main() {\n' + (read + body).split('\n').map(line => '    ' + line).join('\n') + '\n}'
const inspect = expression => drive('const auto& input = rows;\nstd::cout << ' + expression + ';')
const copy = expression => drive('printRows(' + expression + ');\nstd::cout << "| ";\nprintRows(rows);')
const mutate = call => drive(call + ';\nprintRows(rows);')
const source = (signature, body) => headers + '\n' + signature + ' {\n' + body.split('\n').map(line => '    ' + line).join('\n') + '\n}'
function functionTask(id, objective, prompt, signature, body, cases, explanation, driver, starter = 'return {};') {
  return exercise(id, objective, prompt, source(signature, starter), source(signature, body),
    cases.map(row => cppCase(...row)), explanation, { input: cases[0][0], driver })
}
const task = (skill, kind, title, item) => practice(item.id, skill.id, kind, title, { ...item, kind, hints: [item.explanation] })
const example = (definitions, body, observed) => ({ code: headers + '\n' + definitions + '\n' + cppProgram(body).replace('#include <iostream>\n\n', ''), observed })
const worked = (skill, lesson, why, reasoning) => practice(skill.id + '-example', skill.id, 'worked', lesson.objective, {
  objective: lesson.id, difficulty: 'intro', prompt: lesson.prose[0], example: { code: lesson.example.code, why, reasoning }
})

const lesson = (id, objective, prose, exampleObj, checkpoint, teaching) => ({
  ...block(id, objective, prose, exampleObj, checkpoint),
  teaching
})

const byValue = lesson('cpp-param-value', 'Trace the copy made by a value parameter', [
  'Trace one record called Lamp starting at priority 3 and passed by value to revised(Entry row)—and notice why a programmer expecting Python-style shared object references is surprised when original.priority stays 3! Even for a std::vector<Entry>, passing by value copies every slot into the helper’s own box.',
  'In C++, a non-reference parameter T param constructs a brand-new independent object inside the callee’s stack frame by copying the caller’s argument (Core Guidelines F.15–F.16, P.10). Mutations inside revised(Entry row) change only that local copy, which disappears when the function returns unless returned explicitly.',
  'Use value parameters whenever the helper needs to transform or reorder a copy without corrupting the caller’s original data (such as preview, promoteFirst, or sorting a copy). For large vectors read without modification, prefer const T& to avoid copying.'
], example('Entry revised(Entry row) {\n    row.priority = 8;\n    return row;\n}',
  'Entry original{"Lamp", 3};\nEntry changed = revised(original);\nstd::cout << original.priority << " " << changed.priority;', '3 8'),
short('cp-cpp-param-value', 'cpp-param-value', 'A value parameter starts with priority 2. The helper sets its local priority to 9 and returns void. What priority remains in the caller?', 2, 'The change was made to the copy.'), {
  predict: 'Before running, predict both printed integers: does row.priority = 8 inside revised change original.priority in main?',
  subgoals: [
    { lines: [8, 11], label: 'Copy argument into local row, set priority = 8, and return copy' },
    { lines: [13, 15], label: 'Keep original intact (3) alongside returned changed (8)' }
  ],
  columns: ['Step', 'main original.priority', 'revised row.priority', 'main changed.priority'],
  rows: [
    ['Entry original{"Lamp", 3};', '3', '—', '—'],
    ['revised(original) starts', '3', '3 (copied)', '—'],
    ['row.priority = 8; return row;', '3', '8 (copied back)', '8']
  ],
  experiment: {
    prompt: 'Compare a void value helper (mutation lost) against returning a modified vector copy while caller stays intact.',
    inputs: [
      {
        id: 'void-value-param-lost',
        label: 'void value parameter mutates only local copy',
        code: headers + '\nvoid tryRaise(std::vector<Entry> rows) {\n    for (auto& r : rows) r.priority += 2;\n}\nint main() {\n    std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 1}};\n    tryRaise(rows);\n    std::cout << rows[0].priority << " " << rows[1].priority << "\\n";\n}',
        observed: '3 1',
        explanation: 'Even though the loop used auto& r, rows itself was a value copy—when tryRaise returned, the copy vanished and caller stayed 3 1.'
      },
      {
        id: 'returned-copy-preserves-caller',
        label: 'Returning modified copy preserves original alongside preview',
        code: headers + '\nstd::vector<Entry> preview(std::vector<Entry> rows) {\n    for (auto& r : rows) r.priority += 2;\n    return rows;\n}\nint main() {\n    std::vector<Entry> rows{{"Lamp", 3}};\n    auto next = preview(rows);\n    std::cout << next[0].priority << " | " << rows[0].priority << "\\n";\n}',
        observed: '5 | 3',
        explanation: 'preview edits its local vector copy via auto& and returns it, yielding 5 while caller’s original stays 3.'
      }
    ]
  },
  reflection: {
    question: 'In std::vector<Entry> preview(std::vector<Entry> rows), why is for (auto& r : rows) valid and safe even though the caller’s vector must stay unchanged?',
    answer: 'rows is already a local copy belonging to preview; auto& mutates the elements of that local copy, never the caller’s vector.'
  }
})

const byConst = lesson('cpp-param-const', 'Read a caller’s collection through a const reference', [
  'Suppose main declares const std::vector<Entry> rows and calls total(rows) where total accidentally writes std::vector<Entry>& rows without const. Clang rejects the call immediately—yet switching to pass-by-value copies every std::string inside every Entry on every call! Even trickier, writing for (auto row : rows) inside a const& function silently drops the reference and copies each element!',
  'Declare read-only parameters as const std::vector<Entry>& rows (Core Guidelines F.16, Con.1–Con.4). The & binds rows directly as an alias to the caller’s vector in memory with zero allocation or copy, while const makes any accidental write a compile-time error. Pair it with for (const auto& row : rows) so each element is inspected without copying its string either.',
  'Because const T& promises read-only access, it accepts ordinary mutable vectors, const vectors, and empty temporaries ({}) alike while keeping caller storage intact.'
], example('int total(const std::vector<Entry>& rows) {\n    int result = 0;\n    for (const auto& row : rows) result += row.priority;\n    return result;\n}',
  'const std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 5}};\nstd::cout << total(rows) << " " << rows.front().priority;', '8 3'),
{ ...choice('cp-cpp-param-const', 'cpp-param-const', 'A function counts rows without changing them. Which signature also works with a const vector without copying it?',
  ['int count(std::vector<Entry> rows)', 'int count(const std::vector<Entry>& rows)', 'int count(std::vector<Entry>& rows)'], 1, 'A const reference reads a const vector and avoids a copy.'),
  mistakes: {
    0: 'Passing std::vector<Entry> by value works with a const vector, but it copies the entire vector and every string inside it.',
    2: 'A non-const reference std::vector<Entry>& cannot bind to a const vector—the compiler rejects it.'
  } }, {
  predict: 'Predict both printed numbers and why total(rows) compiles even though rows in main is marked const.',
  subgoals: [
    { lines: [8, 12], label: 'Bind read-only const& alias to caller vector and sum via const auto&' },
    { lines: [14, 15], label: 'Pass const caller vector and verify total (8) plus unchanged front (3)' }
  ],
  columns: ['Parameter mode', 'Copies vector?', 'Accepts const caller?', 'Can mutate caller?'],
  rows: [
    ['std::vector<Entry> rows', 'Yes (O(n))', 'Yes', 'No'],
    ['const std::vector<Entry>& rows', 'No (alias)', 'Yes', 'No (compile error)'],
    ['std::vector<Entry>& rows', 'No (alias)', 'No (compile error)', 'Yes']
  ],
  experiment: {
    prompt: 'Verify const& reading duplicates and handling empty input without copies or mutations.',
    inputs: [
      {
        id: 'const-ref-count-duplicates',
        label: 'Count qualifying duplicate records through const&',
        code: headers + '\nint urgent(const std::vector<Entry>& rows) {\n    int count = 0;\n    for (const auto& r : rows) if (r.priority >= 5) ++count;\n    return count;\n}\nint main() {\n    const std::vector<Entry> rows{{"Box", 5}, {"Box", 5}, {"Tray", 4}};\n    std::cout << urgent(rows) << " " << urgent({}) << "\\n";\n}',
        observed: '2 0',
        explanation: 'const& binds to both named const vectors and empty temporary {} while counting each duplicate >= 5 independently.'
      },
      {
        id: 'const-auto-ref-in-loop',
        label: 'auto row copies elements even out of a const vector&!',
        code: headers + '\nint probe(const std::vector<Entry>& rows) {\n    int seen = 0;\n    for (auto row : rows) { row.priority += 10; seen += row.priority; }\n    return seen;\n}\nint main() {\n    const std::vector<Entry> rows{{"Lamp", 3}};\n    std::cout << probe(rows) << " " << rows[0].priority << "\\n";\n}',
        observed: '13 3',
        explanation: 'auto row drops const& and makes a mutable local copy per element, leaving caller rows[0].priority at 3; write const auto& row to avoid copying.'
      }
    ]
  },
  reflection: {
    question: 'What two benefits do you gain by writing const std::vector<Entry>& rows and for (const auto& row : rows) together?',
    answer: 'Zero vector/element copying at both the function call and loop boundary, plus compiler-enforced read-only safety (F.16, Con.1).'
  }
})

const byReference = lesson('cpp-param-mutate', 'Mutate a caller’s record intentionally', [
  'A programmer wants raise to increment every priority in the caller’s vector, writes void raise(std::vector<Entry>& rows), and loops with for (auto row : rows) ++row.priority;. It compiles with zero warnings, runs cleanly, and leaves rows[0].priority stuck at 3!',
  'In-place element mutation requires TWO reference aliases (&) working together (F.17, Con.1–Con.4): first the parameter std::vector<Entry>& rows aliases the caller’s vector itself (no copy), and second the loop variable auto& row aliases each stored element inside that vector. Omitting the & on auto row copies each element into a loop-local temporary before incrementing.',
  'Because T& mutates caller storage directly, a mutable reference parameter rejects const caller vectors at compile time, and functions like exchangeEnds must still guard rows.size() < 2 before swapping front() and back().'
], example('void raise(std::vector<Entry>& rows) {\n    for (auto& row : rows) ++row.priority;\n}',
  'std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 5}};\nraise(rows);\nstd::cout << rows[0].priority << " " << rows[1].priority;', '4 6'),
{ ...choice('cp-cpp-param-mutate', 'cpp-param-mutate', 'Your parameter is std::vector<Entry>&, but for (auto row : rows) changes no stored priorities. What should replace auto row?',
  ['const auto& row', 'auto& row', 'Entry row'], 1, 'Use a mutable reference to each element as well as to the vector.'),
  mistakes: {
    0: 'const auto& row creates a read-only reference, so ++row.priority will not compile.',
    2: 'Entry row still copies each element by value, so changes only touch the temporary copy.'
  } }, {
  predict: 'Trace how BOTH vector& and auto& point back to main’s vector elements. What would print if auto& row were written auto row ?',
  subgoals: [
    { lines: [8, 10], label: 'Accept mutable vector& alias and bind mutable auto& to each element' },
    { lines: [12, 14], label: 'Call void raise(rows) and observe caller priorities mutated to 4 6' }
  ],
  columns: ['Parameter', 'Loop binding', 'Caller rows after ++row.priority'],
  rows: [
    ['std::vector<Entry>& rows', 'auto& row', 'Mutated in place (4, 6)'],
    ['std::vector<Entry>& rows', 'auto row', 'Unchanged (3, 5) — loop copied element!'],
    ['std::vector<Entry> rows', 'auto& row', 'Unchanged (3, 5) — parameter copied vector!']
  ],
  walkthrough: {
    id: 'walk-cpp-param-mutate',
    title: 'Follow dual-reference aliasing from callee loop back to caller memory',
    purpose: 'Contrast mutable & at both parameter and loop variable against dropping & in the loop.',
    code: [
      'void raise(std::vector<Entry>& rows) {',
      '    for (auto& row : rows) ++row.priority;',
      '}',
      'int main() {',
      '    std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 5}};',
      '    raise(rows);',
      '}'
    ],
    steps: [
      { title: 'Allocate caller vector in main', line: 5,
        memory: [{ label: 'main: rows[0]', value: 'Lamp:3', tag: 'updated' }, { label: 'main: rows[1]', value: 'Fan:5', tag: 'updated' }],
        note: 'main owns the two Entry elements in contiguous storage.',
        predict: 'Does raise(rows) copy the vector or bind an alias?' },
      { title: 'Bind parameter rows& as alias to caller vector', line: 1,
        memory: [{ label: 'raise: rows&', value: 'alias -> main::rows', tag: 'alias' }],
        note: 'No copy occurs; raise’s rows refers directly to main’s vector.',
        predict: 'On iteration 1, what does auto& row refer to?' },
      { title: 'Bind auto& row to main rows[0] and increment', line: 2,
        memory: [{ label: 'loop: row&', value: 'alias -> rows[0]', tag: 'alias' }, { label: 'main: rows[0]', value: 'Lamp:4', tag: 'changed' }],
        note: 'Because row is auto&, ++row.priority writes straight into main’s rows[0].',
        predict: 'What happens on iteration 2 before raise returns?' },
      { title: 'Advance auto& row to main rows[1] and return', line: 6,
        memory: [{ label: 'main: rows[0]', value: 'Lamp:4' }, { label: 'main: rows[1]', value: 'Fan:6', tag: 'changed' }],
        note: 'Both elements in main are now 4 and 6; omitting either & would leave them 3 and 5.' }
    ]
  },
  experiment: {
    prompt: 'Contrast auto& row vs auto row inside a mutable-reference function, and test size guard on swapping ends.',
    inputs: [
      {
        id: 'dual-ref-vs-missing-loop-amp',
        label: 'for (auto row : rows) is a silent no-op while for (auto& row : rows) mutates',
        code: headers + '\nvoid buggyRaise(std::vector<Entry>& rows) { for (auto row : rows) ++row.priority; }\nvoid fixedRaise(std::vector<Entry>& rows) { for (auto& row : rows) ++row.priority; }\nint main() {\n    std::vector<Entry> r{{"Lamp", 3}, {"Fan", 5}};\n    buggyRaise(r);\n    std::cout << "after buggy:" << r[0].priority << "," << r[1].priority << " ";\n    fixedRaise(r);\n    std::cout << "after fixed:" << r[0].priority << "," << r[1].priority << "\\n";\n}',
        observed: 'after buggy:3,5 after fixed:4,6',
        explanation: 'buggyRaise compiles cleanly yet increments only temporary element copies; fixedRaise mutates caller elements via auto&.'
      },
      {
        id: 'swap-ends-size-guard',
        label: 'exchangeEnds guards rows.size() < 2 before swapping priorities',
        code: headers + '\nvoid exchangeEnds(std::vector<Entry>& rows) {\n    if (rows.size() < 2) return;\n    std::swap(rows.front().priority, rows.back().priority);\n}\nint main() {\n    std::vector<Entry> one{{"Solo", 6}}, three{{"N", 7}, {"M", 2}, {"C", 1}};\n    exchangeEnds(one); exchangeEnds(three);\n    std::cout << one[0].priority << " | " << three[0].priority << "," << three[1].priority << "," << three[2].priority << "\\n";\n}',
        observed: '6 | 1,2,7',
        explanation: 'Size guard avoids swapping on 0 or 1 elements; on 3 elements, std::swap exchanges only priorities while keeping names and middle intact.'
      }
    ]
  },
  reflection: {
    question: 'Why does Clang compile void raise(std::vector<Entry>& rows) { for (auto row : rows) ++row.priority; } without an error even though it changes nothing in the caller?',
    answer: 'Mutating a local loop copy is completely valid C++; only a test asserting the caller’s vector catches the missing & on auto& row.'
  }
})

const parameterBank = [
  worked(parameters, byValue, 'Why can the caller display both priorities after the call?', 'The original keeps its value. The function changed and returned a copy.'),
  task(parameters, 'guided', 'Preview a priority increase', functionTask('cpp-params-preview', byValue.id,
    'Complete preview(rows) by value. Add 2 to every priority and return the changed copy. Keep every row in input order. Sample input starts with the row count, then name and priority pairs. The runner prints the result, then the original after |.',
    'std::vector<Entry> preview(std::vector<Entry> rows)', 'for (auto& row : rows) row.priority += 2;\nreturn rows;',
    [['2 Lamp 3 Fan 1', 'Lamp:5 Fan:3 | Lamp:3 Fan:1', 'Copy changes only'], ['0', '|', 'Empty input'], ['2 Fan 0 Fan 0', 'Fan:2 Fan:2 | Fan:0 Fan:0', 'Keep duplicate entries']],
    'Edit the local vector through references to its elements, then return it.', copy('preview(rows)'),
    'for (auto& row : rows) {\n    // Increase the element priority.\n}\nreturn rows;')),
  task(parameters, 'independent', 'Apply a priority floor', functionTask('cpp-params-floor', byReference.id,
    'Complete applyFloor(rows) using its mutable vector reference. Raise priorities below 4 to 4. Leave other records and their order as supplied. The runner prints the caller’s vector after the call.',
    'void applyFloor(std::vector<Entry>& rows)', 'for (auto& row : rows) {\n    if (row.priority < 4) row.priority = 4;\n}',
    [['3 Lamp 1 Fan 4 Vent 8', 'Lamp:4 Fan:4 Vent:8', 'Lower, equal, and above floor'], ['0', '', 'Empty vector'], ['2 Saw 0 Saw 2', 'Saw:4 Saw:4', 'Mutate both matching rows']],
    'The caller’s vector and each changed element need mutable references.', mutate('applyFloor(rows)'), '// Update qualifying elements.')),
  task(parameters, 'delayed', 'Count urgent orders without copying', functionTask('cpp-params-count', byConst.id,
    'Write urgent(rows) with its const reference parameter. Return the number of rows whose priority is at least 5. Each row counts separately.',
    'int urgent(const std::vector<Entry>& rows)', 'int count = 0;\nfor (const auto& row : rows) {\n    if (row.priority >= 5) ++count;\n}\nreturn count;',
    [['3 Box 5 Box 5 Tray 4', 2, 'Inclusive threshold with duplicates'], ['0', 0, 'Nothing to count'], ['2 Stitch 7 Sew 0', 1, 'One qualifying order']],
    'Count each qualifying row through a read-only reference.', inspect('urgent(input)'))),
  task(parameters, 'delayed', 'Preview a change to the first matching record', functionTask('cpp-params-first-priority', byValue.id,
    'Write promoteFirst(rows). In the returned vector, set the first entry named "Lamp" to priority 10. Stop at the first match, even if it already has priority 10. Keep the caller’s vector unchanged. The runner prints the result and then the caller’s vector after |.',
    'std::vector<Entry> promoteFirst(std::vector<Entry> rows)',
    'for (auto& row : rows) {\n    if (row.name == "Lamp") {\n        row.priority = 10;\n        break;\n    }\n}\nreturn rows;',
    [['3 Fan 4 Lamp 10 Lamp 2', 'Fan:4 Lamp:10 Lamp:2 | Fan:4 Lamp:10 Lamp:2', 'First match already has priority 10'],
      ['3 Lamp 1 Lamp 3 Tray 1', 'Lamp:10 Lamp:3 Tray:1 | Lamp:1 Lamp:3 Tray:1', 'One change in the copy'],
      ['1 Fan 4', 'Fan:4 | Fan:4', 'No match'], ['0', '|', 'Empty vector']],
    'Use references to elements of the copied vector. Stop once the name matches, regardless of its old priority.', copy('promoteFirst(rows)'))),
  task(parameters, 'delayed', 'Swap priorities in the original shift list', functionTask('cpp-params-swap-ends', byReference.id,
    'Write exchangeEnds(rows). Exchange only the priorities of the first and last entries in the caller’s vector. Leave their names and all other entries in place. A vector with fewer than two entries stays as it is. The runner prints the original vector after your call.',
    'void exchangeEnds(std::vector<Entry>& rows)', 'if (rows.size() < 2) return;\nstd::swap(rows.front().priority, rows.back().priority);',
    [['3 North 7 Mid 2 Coast 1', 'North:1 Mid:2 Coast:7', 'Swap fields, preserve names and middle entry'],
      ['2 Line 0 Line 9', 'Line:9 Line:0', 'Identical names are separate entries'], ['1 Solo 6', 'Solo:6', 'Single entry'], ['0', '', 'No entries']],
    'After a size check, use std::swap on the two priority fields or exchange them using a temporary integer.', mutate('exchangeEnds(rows)'), '// Swap the two priority fields.')),
  task(parameters, 'transfer', 'Plan overtime without changing the roster', functionTask('cpp-params-overtime', byValue.id,
    'Write overtime(rows). In its returned copy, double an entry’s priority if it is below 3. Keep all entries and their original order. The runner then prints the original roster after |.',
    'std::vector<Entry> overtime(std::vector<Entry> rows)', 'for (auto& row : rows) {\n    if (row.priority < 3) row.priority *= 2;\n}\nreturn rows;',
    [['3 Ari 2 Kim 3 Noor 5', 'Ari:4 Kim:3 Noor:5 | Ari:2 Kim:3 Noor:5', 'Correct copy and strict boundary'], ['0', '|', 'Empty roster'],
      ['2 Ari 1 Ari 2', 'Ari:2 Ari:4 | Ari:1 Ari:2', 'Retain duplicate names']],
    'Modify only the local vector, including each qualifying element.', copy('overtime(rows)')))
]

const parameterQuestions = [
  short('q-cpp-param-copy', byValue.id, 'A caller has a priority of 6. A helper accepting the record by value sets priority to 2. What priority remains in the original?', 6, 'The value parameter belongs to the helper.'),
  { ...choice('q-cpp-param-inspect', byConst.id, 'Why use const Entry& in a read-only helper?', ['It can read the same record without copying it.', 'It makes a second mutable record.', 'It allows the caller’s fields to be changed.'], 0, 'The reference refers to the original, and const restricts writes through it.'),
    mistakes: { 1: 'A reference shares the original object without making a copy, and const forbids mutation.', 2: 'const prevents any field modifications through that parameter.' } },
  { ...choice('q-cpp-param-void', byReference.id, 'Which signature can directly update the caller’s record and return no value?', ['void clean(Entry row)', 'Entry clean(const Entry& row)', 'void clean(Entry& row)'], 2, 'The mutable reference makes the caller’s record available for updates.'),
    mistakes: { 0: 'Entry row is passed by value, so changes never reach the caller’s variable.', 1: 'const Entry& forbids modification and returns a new Entry instead of void.' } },
  { ...choice('q-cpp-param-element', byReference.id, 'Which loop declaration changes stored elements when it assigns to row.priority?', ['auto row : rows', 'auto& row : rows', 'const auto& row : rows'], 1, 'The reference is required to update the stored element.'),
    mistakes: { 0: 'auto row copies each element before assigning, leaving stored elements untouched.', 2: 'const auto& row makes each element read-only so assignment fails to compile.' } },
  functionTask('q-cpp-param-clear', byReference.id, 'Complete clearNegative(rows). Set negative priorities to 0 in the caller’s vector. Leave zero and positive priorities alone.',
    'void clearNegative(std::vector<Entry>& rows)', 'for (auto& row : rows) {\n    if (row.priority < 0) row.priority = 0;\n}',
    [['3 Eli -2 Mia 0 Ana 3', 'Eli:0 Mia:0 Ana:3', 'Negative and unchanged fields'], ['0', '', 'Empty list'], ['2 Eli -1 Eli -3', 'Eli:0 Eli:0', 'Both duplicates change']],
    'Loop with auto& and assign only when the old value is negative.', mutate('clearNegative(rows)'), '// Revise qualifying records.')
]

const find = lesson('cpp-algo-find', 'Find a record and handle no match', [
  'Include <algorithm> for std::find_if—and notice two surprises when scanning rows for row.priority >= 5: first, std::find_if stops at the FIRST qualifying element (Lathe:5), NOT the highest priority (Press:8); second, reading match->name without checking match != rows.end() causes undefined behaviour whenever nothing qualifies or the vector is empty!',
  'Model [rows.begin(), rows.end()) as a half-open iterator range where begin() points at slot 0 and end() marks the sentinel one past the final element (Core Guidelines SL.con.1–SL.con.3). std::find_if walks forward evaluating [](const Entry& row) { return row.priority >= 5; }, returning an iterator to the first hit—or rows.end() instead of -1 so the same protocol works across non-indexed containers.',
  'Always verify if (match != rows.end()) before reading match->name or computing a zero-based index with static_cast<int>(match - rows.begin()) (ES.107), returning "none" or -1 cleanly on misses.'
], example('', 'std::vector<Entry> rows{{"Bench", 2}, {"Lathe", 5}, {"Press", 8}};\nauto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority >= 5; });\nif (match != rows.end()) std::cout << match->name;', 'Lathe'),
short('cp-cpp-algo-find', 'cpp-algo-find', 'For the same rule, what name is found first in A with 3, B with 7, then C with 9?', 'B', 'find_if stops at the first match. It does not search for the highest priority.'), {
  predict: 'Which element stops std::find_if first: Lathe (5) or Press (8)? What does match equal if every priority is below 5?',
  subgoals: [
    { lines: [10, 10], label: 'Initialize vector {"Bench":2, "Lathe":5, "Press":8}' },
    { lines: [11, 11], label: 'Scan [begin(), end()) with lambda row.priority >= 5' },
    { lines: [12, 12], label: 'Guard match != rows.end() before reading match->name' }
  ],
  columns: ['Slot', 'Element', 'row.priority >= 5', 'Iterator action'],
  rows: [
    ['0', 'Bench:2', 'false', 'Advance to slot 1'],
    ['1', 'Lathe:5', 'true', 'Stop and return iterator to slot 1'],
    ['2', 'Press:8', '(not visited)', 'Already stopped at first match'],
    ['end()', 'sentinel', '—', 'Returned only when no slot qualifies']
  ],
  experiment: {
    prompt: 'Test the end() guard on no-match/empty vectors and compute zero-based match indices with match - rows.begin().',
    inputs: [
      {
        id: 'end-guard-miss-and-empty',
        label: 'Guard match == rows.end() cleanly on no-match and empty inputs',
        code: headers + '\nstd::string ready(const std::vector<Entry>& rows) {\n    auto match = std::find_if(rows.begin(), rows.end(), [](const Entry& r) { return r.priority >= 5; });\n    return match == rows.end() ? "none" : match->name;\n}\nint main() {\n    std::cout << ready({{"Bench", 2}, {"Saw", 4}}) << " " << ready({}) << " " << ready({{"Lathe", 5}}) << "\\n";\n}',
        observed: 'none none Lathe',
        explanation: 'Both an empty vector and an all-below-5 vector return rows.end(), so checking == end() returns "none" without dereferencing.'
      },
      {
        id: 'iterator-index-offset',
        label: 'Compute zero-based position via static_cast<int>(match - rows.begin())',
        code: headers + '\nint firstNeg(const std::vector<Entry>& rows) {\n    auto m = std::find_if(rows.begin(), rows.end(), [](const Entry& r) { return r.priority < 0; });\n    return m == rows.end() ? -1 : static_cast<int>(m - rows.begin());\n}\nint main() {\n    std::cout << firstNeg({{"A", 0}, {"B", 2}, {"C", -3}}) << " " << firstNeg({{"A", 0}}) << "\\n";\n}',
        observed: '2 -1',
        explanation: 'Subtracting rows.begin() from match converts iterator distance into zero-based slot 2 after guarding m == rows.end().'
      }
    ]
  },
  reflection: {
    question: 'Why does std::find_if return rows.end() instead of -1 on a miss, and what must precede match->name?',
    answer: 'std::find_if works across all standard containers—not just indexed vectors—by returning an iterator; you must test match != rows.end() before dereferencing ->.'
  }
})

const sort = lesson('cpp-algo-compare', 'Order by priority and break ties by name', [
  'Suppose a comparator writes return a.priority >= b.priority; or return a.name <= b.name;. Both compile cleanly—and both violate C++’s strict weak ordering requirement, causing undefined behaviour when equal keys meet in std::sort!',
  'A std::sort comparator comp(a, b) must answer "must a come STRICTLY before b?" (F.15, Con.1). Specifically, comp(x, x) MUST return false (irreflexivity): two identical items cannot each precede the other! Compare the primary key only when unequal (if (a.priority != b.priority) return a.priority > b.priority;), and fall back to a strict secondary comparison (return a.name < b.name;) so equal rows always yield false.',
  'Remember that std::sort reorders the vector in place while keeping every duplicate entry intact. Always test identical records (Kay:2, Kay:2) to verify comp(x, x) == false.'
], example('', 'std::vector<Entry> rows{{"Zoe", 4}, {"Ali", 4}, {"Mia", 6}};\nstd::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n    if (a.priority != b.priority) return a.priority > b.priority;\n    return a.name < b.name;\n});\nfor (const auto& row : rows) std::cout << row.name << " ";', 'Mia Ali Zoe'),
{ ...choice('cp-cpp-algo-compare', 'cpp-algo-compare', 'Two records have the same priority and same name. What must the comparator return?', ['true', 'false', 'It depends on their original positions'], 1, 'Equal keys do not order either record before the other.'),
  mistakes: {
    0: 'Returning true for equal keys says a precedes b AND b precedes a, violating strict weak ordering and triggering UB in std::sort.',
    2: 'A strict weak ordering depends only on the keys of a and b, never their original positions—for identical keys it must return false.'
  } }, {
  predict: 'Trace how the comparator compares Mia (6) with Zoe (4), and how it resolves the priority-4 tie between Zoe and Ali.',
  subgoals: [
    { lines: [10, 10], label: 'Start with unsorted rows {Zoe:4, Ali:4, Mia:6}' },
    { lines: [11, 14], label: 'Sort descending priority first, breaking ties by strict a.name < b.name' },
    { lines: [15, 15], label: 'Print sorted names ("Mia Ali Zoe")' }
  ],
  columns: ['Pair (a, b)', 'a.priority != b.priority?', 'Compared check', 'comp(a, b)'],
  rows: [
    ['(Mia:6, Zoe:4)', 'Yes (6 != 4)', '6 > 4', 'true (Mia before Zoe)'],
    ['(Ali:4, Zoe:4)', 'No (4 == 4)', '"Ali" < "Zoe"', 'true (Ali before Zoe)'],
    ['(Ali:4, Ali:4)', 'No (4 == 4)', '"Ali" < "Ali"', 'false (irreflexive)']
  ],
  experiment: {
    prompt: 'Verify irreflexivity on equal keys (< returns 0 while <= returns 1) and duplicate retention after std::sort.',
    inputs: [
      {
        id: 'strict-weak-order-equal-keys',
        label: 'Strict < returns false on equal keys while <= violates irreflexivity',
        code: headers + '\nbool good(const Entry& a, const Entry& b) { return a.name != b.name ? a.name < b.name : a.priority < b.priority; }\nbool bad(const Entry& a, const Entry& b) { return a.name <= b.name; }\nint main() {\n    Entry kay{"Kay", 2};\n    std::cout << "good(x,x)=" << good(kay, kay) << " bad(x,x)=" << bad(kay, kay) << "\\n";\n}',
        observed: 'good(x,x)=0 bad(x,x)=1',
        explanation: 'A valid strict comparator returns 0 (false) for identical records; <= returns 1 (true), breaking strict weak ordering.'
      },
      {
        id: 'sort-keeps-duplicates',
        label: 'std::sort preserves duplicate records in full count',
        code: headers + '\nint main() {\n    std::vector<Entry> rows{{"Zoe", 4}, {"Ari", 4}, {"Zoe", 4}, {"Ken", 9}};\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n        return a.priority != b.priority ? a.priority > b.priority : a.name < b.name;\n    });\n    for (const auto& r : rows) std::cout << r.name << ":" << r.priority << " ";\n}',
        observed: 'Ken:9 Ari:4 Zoe:4 Zoe:4',
        explanation: 'Both Zoe:4 entries remain in the sorted output while Ken:9 moves first and Ari:4 precedes Zoe:4.'
      }
    ]
  },
  reflection: {
    question: 'Why must you check a.priority != b.priority before returning a.name < b.name, rather than simply writing a.priority > b.priority || a.name < b.name?',
    answer: 'With ||, when a has lower priority than b (e.g. a=("Ali", 2), b=("Zoe", 9)), a.priority > b.priority is false yet a.name < b.name returns true—putting a lower-priority item ahead of a higher-priority one!'
  }
})

const chained = lesson('cpp-algo-compose', 'Search the ordered copy', [
  'Suppose a function needs the alphabetically first name whose priority is at least minimum while preserving the caller’s arrival order. Passing std::vector<Entry>& rows and calling std::sort scrambles the caller’s vector in place—while calling std::find_if BEFORE std::sort returns the earliest arrival match ("Zoe") instead of the alphabetically earliest eligible record ("Kai")!',
  'Compose value semantics with STL algorithms in the right order (Core Guidelines F.16, P.10): accept std::vector<Entry> rows by VALUE so std::sort rearranges only the helper’s local copy while the caller’s vector stays untouched. Next, scan that sorted copy with std::find_if using lambda capture [minimum] so row.priority >= minimum can read the local threshold parameter.',
  'Always guard match == rows.end() so an empty vector or all-ineligible records cleanly return "" (or "later"). When you need to drop ineligible items and reorder the rest without mutating the caller, filter into a fresh local vector first and sort it.'
], example('std::string firstReady(std::vector<Entry> rows, int minimum) {\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\n    auto match = std::find_if(rows.begin(), rows.end(), [minimum](const Entry& row) { return row.priority >= minimum; });\n    return match == rows.end() ? "" : match->name;\n}',
  'std::vector<Entry> rows{{"Zoe", 5}, {"Ari", 2}, {"Kai", 4}};\nstd::cout << firstReady(rows, 4) << " " << rows.front().name;', 'Kai Zoe'),
short('cp-cpp-algo-compose', 'cpp-algo-compose', 'With the same rule and minimum 4, which name is returned for Lou with 9, Ana with 2, and Ben with 4?', 'Ben', 'Sort by name before searching. Ana is below the minimum and Ben is the first eligible name.'), {
  predict: 'After firstReady(rows, 4) sorts by name and searches priority >= 4, what does it return and what does rows.front().name in main print?',
  subgoals: [
    { lines: [8, 9], label: 'Copy rows by value and std::sort the copy alphabetically by name' },
    { lines: [10, 11], label: 'Capture [minimum] in find_if and guard match == rows.end()' },
    { lines: [14, 15], label: 'Observe "Kai" returned while caller rows.front() stays "Zoe"' }
  ],
  columns: ['Stage', 'Local copy in firstReady', 'Caller rows in main'],
  rows: [
    ['Call firstReady(rows, 4)', '{Zoe:5, Ari:2, Kai:4}', '{Zoe:5, Ari:2, Kai:4}'],
    ['After std::sort by name', '{Ari:2, Kai:4, Zoe:5}', '{Zoe:5, Ari:2, Kai:4} (intact)'],
    ['find_if priority >= 4', 'Skips Ari:2 -> matches Kai:4', 'rows.front().name == "Zoe"']
  ],
  experiment: {
    prompt: 'Contrast sorting a value copy vs a reference parameter, and test empty / all-ineligible vectors.',
    inputs: [
      {
        id: 'value-copy-vs-ref-scramble',
        label: 'Value parameter preserves caller front() while & scrambles caller',
        code: headers + '\nstd::string byVal(std::vector<Entry> rows) {\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\n    return rows.empty() ? "" : rows.front().name;\n}\nstd::string byRef(std::vector<Entry>& rows) {\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\n    return rows.empty() ? "" : rows.front().name;\n}\nint main() {\n    std::vector<Entry> rows{{"Zoe", 5}, {"Ari", 2}};\n    byVal(rows);\n    std::cout << "after val:" << rows.front().name << " ";\n    byRef(rows);\n    std::cout << "after ref:" << rows.front().name << "\\n";\n}',
        observed: 'after val:Zoe after ref:Ari',
        explanation: 'Sorting a value parameter leaves caller’s first element "Zoe" intact; sorting via & permanently reorders caller’s vector.'
      },
      {
        id: 'empty-and-none-qualify',
        label: 'Empty vector and no qualifying entry both return fallback cleanly',
        code: headers + '\nstd::string firstReady(std::vector<Entry> rows, int minimum) {\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\n    auto m = std::find_if(rows.begin(), rows.end(), [minimum](const Entry& r) { return r.priority >= minimum; });\n    return m == rows.end() ? "none" : m->name;\n}\nint main() { std::cout << firstReady({}, 4) << " " << firstReady({{"Ari", 2}, {"Ben", 3}}, 4) << "\\n"; }',
        observed: 'none none',
        explanation: 'Both {} and {{"Ari", 2}, {"Ben", 3}} cause find_if to return rows.end(), safely producing "none".'
      }
    ]
  },
  reflection: {
    question: 'Why must std::sort run BEFORE std::find_if in firstReady, instead of calling std::find_if first?',
    answer: 'Finding first would return "Zoe" (first in arrival order with priority >= 4) instead of the alphabetically earliest eligible entry "Kai".'
  }
})

const prioritySort = 'std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n    if (a.priority != b.priority) return a.priority > b.priority;\n    return a.name < b.name;\n});'
const algorithmBank = [
  worked(algorithms, find, 'Why compare the iterator with end before accessing the name?', 'An empty vector and a vector without matches both produce end, which does not point to a record.'),
  task(algorithms, 'guided', 'Locate the first ready bench', functionTask('cpp-algo-benches', find.id,
    'Complete ready(rows). Return the name of the first record with priority at least 4, or "none" when there is no match. The runner reads a row count and then name and priority pairs.',
    'std::string ready(const std::vector<Entry>& rows)',
    'auto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority >= 4; });\nreturn match == rows.end() ? "none" : match->name;',
    [['3 Bench 3 Lathe 4 Press 9', 'Lathe', 'First qualifying record, not highest'], ['0', 'none', 'Empty input'], ['2 Bench 1 Saw 3', 'none', 'None qualify']],
    'The predicate checks a single priority. Test the returned iterator before using its name.', inspect('ready(input)'),
    'auto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) {\n    // Test the minimum.\n    return false;\n});\nreturn match == rows.end() ? "none" : match->name;')),
  task(algorithms, 'independent', 'Order the dispatch queue', functionTask('cpp-algo-dispatch', sort.id,
    'Write dispatch(rows). Return all rows ordered by descending priority and then ascending name. Keep duplicates. The runner prints the ordered copy, then the original after |.',
    'std::vector<Entry> dispatch(std::vector<Entry> rows)', prioritySort + '\nreturn rows;',
    [['4 Zoe 4 Ari 4 Zoe 4 Ken 9', 'Ken:9 Ari:4 Zoe:4 Zoe:4 | Zoe:4 Ari:4 Zoe:4 Ken:9', 'Tie, duplicate, and original order'],
      ['0', '|', 'No dispatches'], ['3 A 2 Z 7 B 1', 'Z:7 A:2 B:1 | A:2 Z:7 B:1', 'Priority before name']],
    'On a tie compare names, using strict less-than. Sort the copy and return it.', copy('dispatch(rows)'))),
  task(algorithms, 'delayed', 'Find an available station', functionTask('cpp-algo-stations', find.id,
    'Write available(rows). Return the first station whose priority is exactly 0. Return "busy" if none is available.',
    'std::string available(const std::vector<Entry>& rows)',
    'auto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority == 0; });\nreturn match == rows.end() ? "busy" : match->name;',
    [['4 West -1 North 2 East 0 South 0', 'East', 'Exact zero and first match'], ['0', 'busy', 'No stations'], ['1 West 1', 'busy', 'No match']],
    'Check equality with zero, and guard against end before accessing the match.', inspect('available(input)'))),
  task(algorithms, 'delayed', 'Report the position of the first failed reading', functionTask('cpp-algo-failed-index', find.id,
    'Write failedIndex(rows). Find the first row with negative priority and return its zero-based position. Return -1 if there is no such row. Priority 0 is valid, and the earliest match wins even when a later priority is lower.',
    'int failedIndex(const std::vector<Entry>& rows)',
    'auto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority < 0; });\nif (match == rows.end()) return -1;\nreturn static_cast<int>(match - rows.begin());',
    [['4 A 0 B 2 C -3 D -8', 2, 'First failing position, zero is valid'], ['2 S -4 T -9', 0, 'Match in the first slot'], ['2 A 0 B 1', -1, 'No match'], ['0', -1, 'Empty vector']],
    'Check for end first. Subtract the iterator at the start of the vector from the matching iterator.', inspect('failedIndex(input)'))),
  task(algorithms, 'delayed', 'Repair a comparison for the parts queue', functionTask('cpp-algo-parts-order', sort.id,
    'Repair comesBefore(a, b). In this parts queue, earlier names come first. For equal names, smaller priorities come first. Return false when both fields match. The runner supplies exactly two rows and prints 1 if the first comes before the second, or 0 otherwise.',
    'bool comesBefore(const Entry& a, const Entry& b)', 'if (a.name != b.name) return a.name < b.name;\nreturn a.priority < b.priority;',
    [['2 Ada 9 Bea 1', 1, 'Name is primary'], ['2 Bea 1 Ada 9', 0, 'Reverse names'], ['2 Kay 2 Kay 7', 1, 'Smaller priority when names tie'],
      ['2 Kay 7 Kay 2', 0, 'Reverse priorities'], ['2 Kay 2 Kay 2', 0, 'Identical fields never precede each other']],
    'Compare names before priorities. Use a strict comparison for the tie case.', inspect('comesBefore(input[0], input[1])'),
    'if (a.priority != b.priority) return a.priority < b.priority;\nreturn a.name <= b.name;')),
  task(algorithms, 'transfer', 'Choose a maintenance visit', functionTask('cpp-algo-visit', chained.id,
    'Write visit(rows). Return the earliest alphabetical name among entries with priority at least 2. If no entry qualifies, return "later". Preserve arrival order in the original vector.',
    'std::string visit(std::vector<Entry> rows)',
    'std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\nauto selected = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority >= 2; });\nreturn selected == rows.end() ? "later" : selected->name;',
    [['4 Zoe 9 Ari 1 Kim 2 Noor 6', 'Kim | Zoe:9 Ari:1 Kim:2 Noor:6', 'Alphabetical eligible name and original'],
      ['0', 'later |', 'No entries'], ['2 A 1 B 0', 'later | A:1 B:0', 'No qualifying visits']],
    'Sort a copy by name before finding the first eligible record.', drive('std::cout << visit(rows) << " | ";\nprintRows(rows);')))
]

const algorithmQuestions = [
  { ...choice('q-cpp-algo-end', find.id, 'What does find_if return when no row matches?', ['An iterator equal to end()', 'An iterator to the last row', 'The integer -1'], 0, 'end is the signal for no match.'),
    mistakes: { 1: 'An iterator to the last row would look like a match there; end() is one past the end.', 2: 'find_if always returns an iterator, not an integer index.' } },
  short('q-cpp-algo-first', find.id, 'The records are Elm with 2, Ash with 5, Pine with 9. find_if checks priority > 3. Which name is found?', 'Ash', 'Ash is the first qualifying record.'),
  { ...choice('q-cpp-algo-strict', sort.id, 'Why is a.priority >= b.priority invalid as the only condition in a sort comparator?', ['It treats both orders of equal keys as preceding each other.', 'It rejects negative numbers.', 'It removes duplicate records.'], 0, 'Equal keys must compare false in both directions.'),
    mistakes: { 1: '>= works cleanly with negative numbers; the bug is returning true when a.priority == b.priority.', 2: 'std::sort never removes duplicates; violating irreflexivity causes undefined sorting behaviour.' } },
  { ...choice('q-cpp-algo-copy', chained.id, 'What happens to the original vector when a value parameter is sorted?', ['The original is also sorted', 'The original keeps its order', 'The original becomes empty'], 1, 'The algorithm rearranges the copy.'),
    mistakes: { 0: 'Sorting a value parameter edits only the callee’s copy.', 2: 'Value copying duplicates the elements into the helper without clearing the caller’s vector.' } },
  functionTask('q-cpp-algo-ranking', sort.id, 'Complete ranking(rows). Sort the copied vector by ascending priority, then ascending name. Return all records. The runner prints the output and the original.',
    'std::vector<Entry> ranking(std::vector<Entry> rows)', prioritySort.replace('a.priority > b.priority', 'a.priority < b.priority') + '\nreturn rows;',
    [['3 Max 2 Ari 2 Bea 0', 'Bea:0 Ari:2 Max:2 | Max:2 Ari:2 Bea:0', 'Ascending priority with a name tie'],
      ['3 C 3 C 3 A 3', 'A:3 C:3 C:3 | C:3 C:3 A:3', 'Keep identical rows'], ['0', '|', 'No rows']],
    'Use strict less-than for ascending priority and for the name tie-break.', copy('ranking(rows)'))
]

const unitTask = functionTask('q-cpp-unit-triage', chained.id,
  'Complete triage(rows) by value. Exclude rows with priority below 3 and sort the remaining rows by descending priority and then ascending name. The runner prints the result and the unchanged input after |. Keep duplicate entries.',
  'std::vector<Entry> triage(std::vector<Entry> rows)',
  'std::vector<Entry> kept;\nfor (const auto& row : rows) {\n    if (row.priority >= 3) kept.push_back(row);\n}\n' +
    prioritySort.replace('rows.begin(), rows.end()', 'kept.begin(), kept.end()') + '\nreturn kept;',
  [['5 Mina 5 Ana 1 Eli 3 Ada 5 Eli 3', 'Ada:5 Mina:5 Eli:3 Eli:3 | Mina:5 Ana:1 Eli:3 Ada:5 Eli:3', 'Combined filter, tie, boundary, and duplicates'],
    ['2 A 0 B 2', '| A:0 B:2', 'Nothing qualifies'], ['0', '|', 'No input'], ['2 Z 3 A 6', 'A:6 Z:3 | Z:3 A:6', 'Original order survives']],
  'Build a qualifying vector or erase excluded rows from the copy, then apply the two-part ordering rule.', copy('triage(rows)'))
export const cppPractical = {
  skills: [parameters, algorithms],
  chapters: [chapter(parameters, [byValue, byConst, byReference], parameterBank, parameterQuestions),
    chapter(algorithms, [find, sort, chained], algorithmBank, algorithmQuestions)],
  bank: [...parameterBank, ...algorithmBank],
  unit: { ...unit('cpp-practical-unit', 'Practical C++', [parameters.id, algorithms.id]), quiz: versioned('cpp-practical-quiz', {
    title: 'Practical C++ unit quiz', items: [
      short('q-cpp-unit-copy', byValue.id, 'A value parameter adds 4 to the input priority 3. What is the priority of the original record after the call?', 3, 'The input is copied, regardless of the new value in the helper.'),
      { ...choice('q-cpp-unit-reader', byConst.id, 'Which function can accept a const collection and read it without making a copy?', ['inspect(std::vector<Entry>& rows)', 'inspect(const std::vector<Entry>& rows)', 'inspect(std::vector<Entry> rows)'], 1, 'A const reference accepts the caller’s const vector and does not copy it.'),
        mistakes: { 0: 'A mutable reference refuses const vectors at compile time.', 2: 'A value parameter copies the whole collection.' } },
      { ...choice('q-cpp-unit-writer', byReference.id, 'You need to change the caller’s last record when the vector is nonempty. Which parameter type fits?', ['const std::vector<Entry>&', 'std::vector<Entry>', 'std::vector<Entry>&'], 2, 'The mutable reference allows changing the original vector.'),
        mistakes: { 0: 'const& forbids changing any element of the caller’s vector.', 1: 'Passing by value changes only a local copy.' } },
      { ...choice('q-cpp-unit-access', find.id, 'Before reading match->name after find_if, which condition must hold?', ['match != rows.end()', 'match == rows.end()', 'rows.size() > 1'], 0, 'Only a matching iterator can be used to read a record.'),
        mistakes: { 1: 'match == rows.end() means no match was found—dereferencing end() is undefined behaviour.', 2: 'Even a 100-element vector can return rows.end() if nothing matches, and a 1-element vector can match.' } },
      short('q-cpp-unit-find', find.id, 'K with 1, L with 4, and M with 6 appear in that order. What name is found first by a predicate checking priority > 3?', 'L', 'L is the first record matching the predicate.'),
      short('q-cpp-unit-tie', sort.id, 'Which record comes first when sorting descending priority then ascending name, Yara with 8 or Arun with 8?', 'Arun', 'Equal priorities defer to the ascending name comparison.'),
      { ...choice('q-cpp-unit-equal', sort.id, 'What should a comparator say about two identical ordering keys?', ['They must be ordered in both directions', 'Neither comes before the other', 'The first one is removed'], 1, 'A strict comparator returns false for equal keys.'),
        mistakes: { 0: 'Ordering equal keys in both directions violates strict weak ordering.', 2: 'A comparator only compares elements and never removes duplicates.' } },
      { ...choice('q-cpp-unit-order', chained.id, 'You need the alphabetical first eligible name and must keep the caller’s order. Which plan fits?', ['Find in original order, then sort the remaining original rows', 'Sort a copy by name, then find the first match', 'Use a mutable reference and sort the original by priority'], 1, 'Searching the copy after sorting gives the required order while preserving the caller’s records.'),
        mistakes: { 0: 'Finding in original order returns the first arrival instead of alphabetical first, and sorting the original destroys caller order.', 2: 'Using a mutable reference mutates the caller’s vector and sorts by priority instead of name.' } },
      unitTask
    ]
  }) }
}
