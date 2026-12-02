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

const byValue = block('cpp-param-value', 'Trace the copy made by a value parameter', [
  'A parameter such as Entry row receives a copy when the caller passes a named record. A parameter of type std::vector<Entry> likewise receives its own vector of entries. Editing that copy leaves the caller’s vector intact.',
  'Trace one record called Lamp. The helper starts with a copy at priority 3, sets the copy to 8, and returns it. The caller can keep both original and revised records.'
], example('Entry revised(Entry row) {\n    row.priority = 8;\n    return row;\n}',
  'Entry original{"Lamp", 3};\nEntry changed = revised(original);\nstd::cout << original.priority << " " << changed.priority;', '3 8'),
short('cp-cpp-param-value', 'cpp-param-value', 'A value parameter starts with priority 2. The helper sets its local priority to 9 and returns void. What priority remains in the caller?', 2, 'The change was made to the copy.'))

const byConst = block('cpp-param-const', 'Read a caller’s collection through a const reference', [
  'Use const std::vector<Entry>& rows for a read-only view of the caller’s vector. The ampersand marks a reference and const prevents changes through that parameter. Use const auto& row in a loop to read each record without copying it.',
  'The helper adds priorities as it reads them. Its running total changes but the records remain available to the caller. A caller may pass a const vector to this signature.'
], example('int total(const std::vector<Entry>& rows) {\n    int result = 0;\n    for (const auto& row : rows) result += row.priority;\n    return result;\n}',
  'const std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 5}};\nstd::cout << total(rows) << " " << rows.front().priority;', '8 3'),
choice('cp-cpp-param-const', 'cpp-param-const', 'A function counts rows without changing them. Which signature also works with a const vector without copying it?',
  ['int count(std::vector<Entry> rows)', 'int count(const std::vector<Entry>& rows)', 'int count(std::vector<Entry>& rows)'], 1, 'A const reference reads a const vector and avoids a copy.'))

const byReference = block('cpp-param-mutate', 'Mutate a caller’s record intentionally', [
  'Use Entry& or std::vector<Entry>& when changing the caller’s object is part of the function’s purpose. A mutable reference requires a mutable argument. A void helper can change the caller while returning no value.',
  'Notice both ampersands. The parameter refers to the caller’s vector, and auto& row refers to each element inside it. If the loop used auto row, each change would affect only an element copy.'
], example('void raise(std::vector<Entry>& rows) {\n    for (auto& row : rows) ++row.priority;\n}',
  'std::vector<Entry> rows{{"Lamp", 3}, {"Fan", 5}};\nraise(rows);\nstd::cout << rows[0].priority << " " << rows[1].priority;', '4 6'),
choice('cp-cpp-param-mutate', 'cpp-param-mutate', 'Your parameter is std::vector<Entry>&, but for (auto row : rows) changes no stored priorities. What should replace auto row?',
  ['const auto& row', 'auto& row', 'Entry row'], 1, 'Use a mutable reference to each element as well as to the vector.'))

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
  choice('q-cpp-param-inspect', byConst.id, 'Why use const Entry& in a read-only helper?', ['It can read the same record without copying it.', 'It makes a second mutable record.', 'It allows the caller’s fields to be changed.'], 0, 'The reference refers to the original, and const restricts writes through it.'),
  choice('q-cpp-param-void', byReference.id, 'Which signature can directly update the caller’s record and return no value?', ['void clean(Entry row)', 'Entry clean(const Entry& row)', 'void clean(Entry& row)'], 2, 'The mutable reference makes the caller’s record available for updates.'),
  choice('q-cpp-param-element', byReference.id, 'Which loop declaration changes stored elements when it assigns to row.priority?', ['auto row : rows', 'auto& row : rows', 'const auto& row : rows'], 1, 'The reference is required to update the stored element.'),
  functionTask('q-cpp-param-clear', byReference.id, 'Complete clearNegative(rows). Set negative priorities to 0 in the caller’s vector. Leave zero and positive priorities alone.',
    'void clearNegative(std::vector<Entry>& rows)', 'for (auto& row : rows) {\n    if (row.priority < 0) row.priority = 0;\n}',
    [['3 Eli -2 Mia 0 Ana 3', 'Eli:0 Mia:0 Ana:3', 'Negative and unchanged fields'], ['0', '', 'Empty list'], ['2 Eli -1 Eli -3', 'Eli:0 Eli:0', 'Both duplicates change']],
    'Loop with auto& and assign only when the old value is negative.', mutate('clearNegative(rows)'), '// Revise qualifying records.')
]

const find = block('cpp-algo-find', 'Find a record and handle no match', [
  'Include <algorithm> for std::find_if. Give it begin(), end(), and a predicate, a small function that returns true for a match. The lambda [](const Entry& row) { return row.priority >= 5; } checks one row without capturing outside variables.',
  'find_if returns an iterator to the first match, or end() when it finds none. Compare with end() first. The arrow in match->name reads a field through the iterator after that check. For a vector, match - rows.begin() gives the zero-based position of a match.'
], example('', 'std::vector<Entry> rows{{"Bench", 2}, {"Lathe", 5}, {"Press", 8}};\nauto match = std::find_if(rows.begin(), rows.end(), [](const Entry& row) { return row.priority >= 5; });\nif (match != rows.end()) std::cout << match->name;', 'Lathe'),
short('cp-cpp-algo-find', 'cpp-algo-find', 'For the same rule, what name is found first in A with 3, B with 7, then C with 9?', 'B', 'find_if stops at the first match. It does not search for the highest priority.'))

const sort = block('cpp-algo-compare', 'Order by priority and break ties by name', [
  'std::sort rearranges the vector in place. Its comparison lambda answers “should a come before b?” Return true for larger priorities. When priorities match, use name < to put the earlier name first.',
  'A comparator must return false when the keys are equal. Two identical records cannot both come before one another. Use strict comparisons such as > and <. Sorting keeps duplicate records.'
], example('', 'std::vector<Entry> rows{{"Zoe", 4}, {"Ali", 4}, {"Mia", 6}};\nstd::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n    if (a.priority != b.priority) return a.priority > b.priority;\n    return a.name < b.name;\n});\nfor (const auto& row : rows) std::cout << row.name << " ";', 'Mia Ali Zoe'),
choice('cp-cpp-algo-compare', 'cpp-algo-compare', 'Two records have the same priority and same name. What must the comparator return?', ['true', 'false', 'It depends on their original positions'], 1, 'Equal keys do not order either record before the other.'))

const chained = block('cpp-algo-compose', 'Search the ordered copy', [
  'When a caller needs to preserve arrival order, accept a vector by value and sort the copy. You can search that copy using find_if. Capture a local threshold as [minimum] to use its value inside the predicate.',
  'This search returns the alphabetical first name with a qualifying priority. It sorts by name, then finds the first qualifying record. If the copy is empty or nothing qualifies, the function returns an empty string.'
], example('std::string firstReady(std::vector<Entry> rows, int minimum) {\n    std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) { return a.name < b.name; });\n    auto match = std::find_if(rows.begin(), rows.end(), [minimum](const Entry& row) { return row.priority >= minimum; });\n    return match == rows.end() ? "" : match->name;\n}',
  'std::vector<Entry> rows{{"Zoe", 5}, {"Ari", 2}, {"Kai", 4}};\nstd::cout << firstReady(rows, 4) << " " << rows.front().name;', 'Kai Zoe'),
short('cp-cpp-algo-compose', 'cpp-algo-compose', 'With the same rule and minimum 4, which name is returned for Lou with 9, Ana with 2, and Ben with 4?', 'Ben', 'Sort by name before searching. Ana is below the minimum and Ben is the first eligible name.'))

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
  choice('q-cpp-algo-end', find.id, 'What does find_if return when no row matches?', ['An iterator equal to end()', 'An iterator to the last row', 'The integer -1'], 0, 'end is the signal for no match.'),
  short('q-cpp-algo-first', find.id, 'The records are Elm with 2, Ash with 5, Pine with 9. find_if checks priority > 3. Which name is found?', 'Ash', 'Ash is the first qualifying record.'),
  choice('q-cpp-algo-strict', sort.id, 'Why is a.priority >= b.priority invalid as the only condition in a sort comparator?', ['It treats both orders of equal keys as preceding each other.', 'It rejects negative numbers.', 'It removes duplicate records.'], 0, 'Equal keys must compare false in both directions.'),
  choice('q-cpp-algo-copy', chained.id, 'What happens to the original vector when a value parameter is sorted?', ['The original is also sorted', 'The original keeps its order', 'The original becomes empty'], 1, 'The algorithm rearranges the copy.'),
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
      choice('q-cpp-unit-reader', byConst.id, 'Which function can accept a const collection and read it without making a copy?', ['inspect(std::vector<Entry>& rows)', 'inspect(const std::vector<Entry>& rows)', 'inspect(std::vector<Entry> rows)'], 1, 'A const reference accepts the caller’s const vector and does not copy it.'),
      choice('q-cpp-unit-writer', byReference.id, 'You need to change the caller’s last record when the vector is nonempty. Which parameter type fits?', ['const std::vector<Entry>&', 'std::vector<Entry>', 'std::vector<Entry>&'], 2, 'The mutable reference allows changing the original vector.'),
      choice('q-cpp-unit-access', find.id, 'Before reading match->name after find_if, which condition must hold?', ['match != rows.end()', 'match == rows.end()', 'rows.size() > 1'], 0, 'Only a matching iterator can be used to read a record.'),
      short('q-cpp-unit-find', find.id, 'K with 1, L with 4, and M with 6 appear in that order. What name is found first by a predicate checking priority > 3?', 'L', 'L is the first record matching the predicate.'),
      short('q-cpp-unit-tie', sort.id, 'Which record comes first when sorting descending priority then ascending name, Yara with 8 or Arun with 8?', 'Arun', 'Equal priorities defer to the ascending name comparison.'),
      choice('q-cpp-unit-equal', sort.id, 'What should a comparator say about two identical ordering keys?', ['They must be ordered in both directions', 'Neither comes before the other', 'The first one is removed'], 1, 'A strict comparator returns false for equal keys.'),
      choice('q-cpp-unit-order', chained.id, 'You need the alphabetical first eligible name and must keep the caller’s order. Which plan fits?', ['Find in original order, then sort the remaining original rows', 'Sort a copy by name, then find the first match', 'Use a mutable reference and sort the original by priority'], 1, 'Searching the copy after sorting gives the required order while preserving the caller’s records.'),
      unitTask
    ]
  }) }
}
