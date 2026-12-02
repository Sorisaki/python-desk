import { block, chapter, choice, exercise, practice, short } from './studio-defs.mjs'
import { cppCase } from './cpp-bank.mjs'

// Second chapter of the C++ bridge unit: split "label,minutes" lines and tally them by label in a std::map.
// It mirrors the Python bridge's dictionary counts and prepares the record work in Practical C++.
export const cppTallySkill = {
  id: 'cpp-record-tallies', title: 'Split and tally text records',
  summary: 'Split label,minutes lines and total them by label in a std::map.', requires: ['cpp-records']
}

export const tallyHeaders = '#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n'
const indent = text => text.split('\n').map(line => line ? '    ' + line : line).join('\n')
const program = body => tallyHeaders + '\nint main() {\n' + indent(body) + '\n}\n'
const source = (signature, body) => tallyHeaders + '\n' + signature + ' {\n' + indent(body) + '\n}'
const readLines = 'std::vector<std::string> lines;\nfor (std::string line; std::getline(std::cin, line);) lines.push_back(line);\n'
const drive = body => 'int main() {\n' + indent(readLines + body) + '\n}\n'
const printValue = expression => drive('std::cout << ' + expression + ';')
const printText = expression => drive('std::cout << "[" << ' + expression + ' << "]";')
const printMap = expression => drive('for (const auto& [label, value] : ' + expression + ') std::cout << label << ":" << value << " ";')
const lookup = drive('std::map<std::string, int> counts;\nfor (std::size_t i = 1; i < lines.size(); ++i) ++counts[lines[i]];\n' +
  'std::cout << countOf(counts, lines.at(0)) << " " << counts.size();')

function functionTask(id, objective, prompt, signature, body, cases, explanation, driver, starter = 'return {};') {
  return exercise(id, objective, prompt, source(signature, starter), source(signature, body),
    cases.map(row => cppCase(...row)), explanation, { input: cases[0][0], driver })
}
const task = (kind, title, item) => practice(item.id, cppTallySkill.id, kind, title, { ...item, kind, hints: [item.explanation] })

const tallyLoop = 'std::map<std::string, int> totals;\nfor (const auto& line : lines) {\n    if (line.empty()) continue;\n' +
  '    std::size_t comma = line.find(\',\');\n    totals[line.substr(0, comma)] += std::stoi(line.substr(comma + 1));\n}\n'

const split = block('records-split', 'Split a line at its comma', [
  'A line such as "Blue Room,4" holds two fields. line.find(\',\') returns the index of the first comma, or std::string::npos when the line has none. line.substr(0, comma) copies the characters before the comma, and line.substr(comma + 1) copies everything after it.',
  'std::stoi turns the digits after the comma into an int. Check for npos before you rely on the index: npos + 1 wraps around to 0, so substr(npos + 1) quietly copies the whole line instead of reporting a missing comma.'
], { code: program('std::string line = "Blue Room,4";\nstd::size_t comma = line.find(\',\');\nstd::string label = line.substr(0, comma);\n' +
  'int minutes = std::stoi(line.substr(comma + 1));\nstd::cout << label << " " << minutes + 1;'), observed: 'Blue Room 5' },
short('cp-records-split', 'records-split', 'What index does std::string("Lab,12").find(\',\') return?', 3, 'Indexes start at 0, so L, a and b use 0 to 2 and the comma is at 3.'))

const counting = block('records-map', 'Count labels in a std::map', [
  'std::map<std::string, int> keeps one int for each distinct label and stores its keys in sorted order. counts[label] creates a missing entry with the value 0, so ++counts[label] starts a new count and updates an existing one in the same step.',
  'Because [] inserts, ask about a label with counts.count(label) or counts.find(label) when you only want to know whether it is there. On a const map [] does not compile. Use find, compare the result with end(), and read the value through ->second.',
  'A range loop visits the entries in ascending key order. for (const auto& [label, count] : counts) names the key and value of each entry. The same fields are also called entry.first and entry.second.'
], { code: program('std::map<std::string, int> counts;\nfor (std::string label : {"Oak", "Elm", "Oak"}) ++counts[label];\n' +
  'std::cout << counts.count("Ash") << " " << counts.size() << " ";\nfor (const auto& [label, count] : counts) std::cout << label << ":" << count << " ";'),
  observed: '0 2 Elm:1 Oak:2' },
choice('cp-records-map', 'records-map', 'counts has no "Ash" entry. Which expression leaves counts.size() unchanged?',
  ['counts["Ash"]', 'counts.count("Ash")'], 1, 'count only asks. [] inserts "Ash" with the value 0.'))

const tally = block('records-tally', 'Total minutes per label and pick a leader', [
  'For each line, skip it if it is blank, split it at the comma, convert the minutes, and add them with totals[label] += minutes. A new label starts at 0, so the first line for a label needs no special case.',
  'To find the label with the most minutes, walk the finished map once and keep the best label and its total. Replace them only when a total is strictly greater. The map visits labels alphabetically, so a tie keeps the alphabetically earlier label.'
], { code: program('std::vector<std::string> lines{"Lab,10", "Bench,5", "Lab,4", ""};\n' + tallyLoop +
  'std::cout << totals["Bench"] << " " << totals["Lab"];'), observed: '5 14' },
short('cp-records-tally', 'records-tally', 'The lines "Pit,3", "Pit,4" and "Bay,9" go into a map of totals. What is totals["Pit"]?', 7, 'Both Pit lines add to the same entry: 3 + 4.'))

const linesInput = 'The runner reads every input line into lines.'
export const cppTallyBank = [
  practice('cpp-tallies-example', cppTallySkill.id, 'worked', split.objective, {
    objective: split.id, difficulty: 'intro', prompt: split.prose[0],
    example: { code: split.example.code, why: 'Why does the label stop before the comma while the minutes start after it?',
      reasoning: 'substr(0, comma) copies comma characters starting at index 0, which ends just before the comma. substr(comma + 1) starts one past the comma and runs to the end of the line.' }
  }),
  task('guided', 'Read the minutes from one booking line', functionTask('cpp-tallies-minutes', split.id,
    'Complete minutesOf(line). The line has the form label,minutes with exactly one comma. Return the minutes as an int. The runner passes the first input line and prints the result.',
    'int minutesOf(const std::string& line)', 'std::size_t comma = line.find(\',\');\nreturn std::stoi(line.substr(comma + 1));',
    [['Blue Room,4', 4, 'One booking'], ['Room 2,120', 120, 'Digits in the label'], ['Open Bench,0', 0, 'Zero minutes']],
    'Find the comma, then convert the text that starts one character after it.', printValue('minutesOf(lines.at(0))'),
    'std::size_t comma = line.find(\',\');\n// Convert the text after the comma and return it.\nreturn 0;')),
  task('independent', 'Read the label from one booking line', functionTask('cpp-tallies-label', split.id,
    'Complete labelOf(line). Return the text before the first comma, keeping any spaces. If the line has no comma, return the whole line. The runner prints the result inside brackets.',
    'std::string labelOf(const std::string& line)', 'return line.substr(0, line.find(\',\'));',
    [['Blue Room,4', '[Blue Room]', 'Label with a space'], ['Workshop', '[Workshop]', 'No comma'], [',5', '[]', 'Empty label'], ['Bay 3,25', '[Bay 3]', 'Digit before the comma']],
    'substr(0, comma) stops just before the comma. With npos as the length, substr copies to the end of the line.', printText('labelOf(lines.at(0))'))),
  task('independent', 'Count repeated labels', functionTask('cpp-tallies-count', counting.id,
    'Complete countLabels(lines). Each nonblank line is one label. Return a map from each label to the number of lines that hold it. Skip empty lines. Case matters. ' + linesInput + ' It prints label:count pairs in key order.',
    'std::map<std::string, int> countLabels(const std::vector<std::string>& lines)',
    'std::map<std::string, int> counts;\nfor (const auto& line : lines) {\n    if (!line.empty()) ++counts[line];\n}\nreturn counts;',
    [['Oak\nElm\nOak', 'Elm:1 Oak:2', 'Repeated label'], ['Ash\n\nAsh\n', 'Ash:2', 'Blank line skipped'], ['', '', 'No lines'], ['oak\nOak', 'Oak:1 oak:1', 'Case is part of the label']],
    'Create the map before the loop and add one to counts[line] for each nonblank line.', printMap('countLabels(lines)'))),
  task('delayed', 'Look up a count without adding a label', functionTask('cpp-tallies-lookup', counting.id,
    'Complete countOf(counts, label). Return the count stored for label, or 0 when label is absent. counts is const, so the lookup must not insert anything. The first input line is the label. The runner counts the remaining lines, then prints your result and the map size.',
    'int countOf(const std::map<std::string, int>& counts, const std::string& label)',
    'auto match = counts.find(label);\nreturn match == counts.end() ? 0 : match->second;',
    [['Oak\nOak\nElm\nOak', '2 2', 'Present label'], ['Ash\nOak', '0 1', 'Missing label'], ['Elm', '0 0', 'Empty map']],
    'Use find and compare with end() before reading ->second. [] does not compile on a const map.', lookup)),
  task('delayed', 'Total minutes by label', functionTask('cpp-tallies-totals', tally.id,
    'Complete totals(lines). Each nonblank line has the form label,minutes. Return a map from each label to the sum of its minutes. Skip empty lines. ' + linesInput + ' It prints label:total pairs in key order.',
    'std::map<std::string, int> totals(const std::vector<std::string>& lines)', tallyLoop + 'return totals;',
    [['Lab,10\nBench,5\nLab,4', 'Bench:5 Lab:14', 'Repeated label'], ['Lab,0\n\nLab,3', 'Lab:3', 'Blank line and zero minutes'],
      ['', '', 'No lines'], ['Room 2,15\nRoom 10,1', 'Room 10:1 Room 2:15', 'Labels sort as text']],
    'Split each nonblank line, then add its minutes to totals[label]. A new label starts at 0.', printMap('totals(lines)'))),
  task('delayed', 'Count the labels that repeat', functionTask('cpp-tallies-repeated', counting.id,
    'Complete repeatedLabels(lines). Each nonblank line is one label. Return how many distinct labels appear on two or more lines. Skip empty lines. ' + linesInput + ' It prints the result.',
    'int repeatedLabels(const std::vector<std::string>& lines)',
    'std::map<std::string, int> counts;\nfor (const auto& line : lines) {\n    if (!line.empty()) ++counts[line];\n}\nint repeated = 0;\n' +
      'for (const auto& [label, count] : counts) {\n    if (count >= 2) ++repeated;\n}\nreturn repeated;',
    [['Oak\nElm\nOak\nAsh\nElm\nOak', 2, 'Two labels repeat'], ['Oak\nElm', 0, 'No repeats'], ['', 0, 'No lines'], ['Fir\n\nFir', 1, 'Blank line between repeats']],
    'Count every label first, then walk the map and count the entries with at least 2.', printValue('repeatedLabels(lines)'))),
  task('transfer', 'Find the label with the most minutes', functionTask('cpp-tallies-busiest', tally.id,
    'Complete busiest(lines). Each nonblank line has the form label,minutes with minutes of 0 or more. Return the label with the greatest total minutes across all its lines. Break a tie with the alphabetically earlier label. A label with 0 minutes still counts. Return an empty string when there are no records. The runner prints the result inside brackets.',
    'std::string busiest(const std::vector<std::string>& lines)',
    tallyLoop + 'std::string best;\nint most = -1;\nfor (const auto& [label, total] : totals) {\n    if (total > most) {\n        best = label;\n        most = total;\n    }\n}\nreturn best;',
    [['Lab,10\nBench,15\nLab,6', '[Lab]', 'Total beats a single long line'], ['Pit,4\nBay,4', '[Bay]', 'Alphabetical tie'], ['', '[]', 'No records'], ['Zone,0', '[Zone]', 'Only a zero-minute record']],
    'Total every label first. Then keep the best label and replace it only on a strictly greater total; start below 0 so a 0-minute label can win.', printText('busiest(lines)')))
]

const quizTask = functionTask('q-tallies-sum', tally.id,
  'Complete totalMinutes(lines). Each nonblank line has the form label,minutes. Return the sum of the minutes on every nonblank line. The runner supplies main.',
  'int totalMinutes(const std::vector<std::string>& lines)',
  'int total = 0;\nfor (const auto& line : lines) {\n    if (!line.empty()) total += std::stoi(line.substr(line.find(\',\') + 1));\n}\nreturn total;',
  [['Lab,10\nBench,5', 15, 'Two records'], ['Lab,7\n\n', 7, 'Blank lines'], ['', 0, 'No records']],
  'Skip blank lines, split each record at its comma, and add the minutes.', printValue('totalMinutes(lines)'))

export const cppTallyChapter = chapter(cppTallySkill, [split, counting, tally], cppTallyBank, [
  short('q-tallies-substr', split.id, 'What does std::string("Bay 3,25").substr(6) return?', '25', 'B, a, y, space, 3 and the comma use indexes 0 to 5, so index 6 starts the minutes.'),
  choice('q-tallies-npos', split.id, 'line.find(\',\') returned std::string::npos. What does that tell you?',
    ['The line has no comma', 'The comma is the last character', 'The line is empty'], 0, 'npos means the search found no match anywhere in the line.'),
  short('q-tallies-insert', counting.id, 'counts is an empty std::map<std::string, int>. After std::cout << counts["Oak"]; what is counts.size()?', 1, 'Reading through [] inserted "Oak" with the value 0.'),
  quizTask,
  choice('q-tallies-order', tally.id, 'A std::map<std::string, int> of totals received Pit first and Bay second. In what order does a range loop visit them?',
    ['Pit, then Bay, in insertion order', 'Bay, then Pit, in key order'], 1, 'A std::map keeps its keys sorted, whatever order they arrived in.')
])
