import { block, chapter, choice, exercise, practice, short } from './studio-defs.mjs'
import { cppCase } from './cpp-bank.mjs'

// Second chapter of the Text and records unit: split "label,minutes" lines and tally them by label in a std::map.
// It mirrors the Python bridge's dictionary counts and prepares the record work in the References and algorithms unit.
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

const split = {
  ...block('records-split', 'Split a line at its comma', [
    'Trace how line.find(\',\') splits "Blue Room,4" into its label and minutes—and watch what goes wrong when a line has no comma and line.substr(comma + 1) executes without checking std::string::npos first! Because npos is the largest std::size_t value, adding 1 wraps modulo 2³² right back to 0 (ES.107), making line.substr(comma + 1) quietly copy the entire line instead of skipping the comma.',
    'Think of a std::string as a zero-indexed character array (SL.str.1–SL.str.2). line.find(\',\') returns the zero-based position of the first comma, or std::string::npos when none exists. Crucially, unlike Python slicing s[start:end], C++ line.substr(pos, count) takes a starting offset and a character COUNT: substr(0, comma) copies the comma characters strictly before the comma (indices 0 .. comma - 1), and substr(comma + 1) copies from one past the comma to the end.',
    'Passing std::stoi(line.substr(comma + 1)) converts the trailing digits into an int. Always check if (comma == std::string::npos) before comma + 1 or std::stoi—notice line.substr(0, line.find(\',\')) still safely returns the whole line when comma == npos!'
  ], { code: program('std::string line = "Blue Room,4";\nstd::size_t comma = line.find(\',\');\nstd::string label = line.substr(0, comma);\n' +
    'int minutes = std::stoi(line.substr(comma + 1));\nstd::cout << label << " " << minutes + 1;'), observed: 'Blue Room 5' },
  short('cp-records-split', 'records-split', 'What index does std::string("Lab,12").find(\',\') return?', 3, 'Indexes start at 0, so L, a and b use 0 to 2 and the comma is at 3.')),
  teaching: {
    predict: 'Before running, find the index of \',\' in "Blue Room,4". What does substr(0, comma) keep, and why does minutes + 1 print 5?',
    subgoals: [
      { lines: [7, 8], label: 'Locate first comma index in "Blue Room,4" (index 9)' },
      { lines: [9, 10], label: 'Slice prefix substr(0, 9) and parse suffix substr(10) with std::stoi' },
      { lines: [11, 11], label: 'Print label and numeric minutes + 1 ("Blue Room 5")' }
    ],
    columns: ['Expression', 'Value', 'Meaning'],
    rows: [
      ['line.find(\',\')', '9', 'Index of comma after "Blue Room" (9 chars)'],
      ['line.substr(0, 9)', '"Blue Room"', '9 characters starting at 0'],
      ['line.substr(10)', '"4"', 'Remainder starting 1 past comma'],
      ['std::stoi("4") + 1', '5', 'Converted to int before arithmetic']
    ],
    experiment: {
      prompt: 'Test std::string::npos + 1 wraparound on a comma-free line and contrast substr(pos, count) against Python slicing.',
      inputs: [
        {
          id: 'npos-plus-one-wrap',
          label: 'Unguarded npos + 1 wraps to 0 while guarded npos skips safely',
          code: program('std::string noComma = "Workshop";\nstd::size_t comma = noComma.find(\',\');\nstd::cout << "is_npos=" << (comma == std::string::npos) << " npos+1=" << (comma + 1) << "\\n";\nstd::cout << "whole=[" << noComma.substr(0, comma) << "] wrapped=[" << noComma.substr(comma + 1) << "]\\n";'),
          observed: 'is_npos=1 npos+1=0\nwhole=[Workshop] wrapped=[Workshop]',
          explanation: 'npos + 1 wraps modulo 2^32 to 0, so unguarded substr(comma + 1) copies the entire line "Workshop" instead of detecting the missing comma.'
        },
        {
          id: 'substr-pos-count-vs-end',
          label: 'substr(pos, count) uses length rather than end index',
          code: program('std::string s = "Bay 3,25,ok";\nstd::size_t c1 = s.find(\',\'), c2 = s.find(\',\', c1 + 1);\nstd::cout << "[" << s.substr(c1 + 1, c2 - (c1 + 1)) << "] [" << s.substr(c1 + 1, c2) << "]\\n";'),
          observed: '[25] [25,ok]',
          explanation: 'The second argument to substr is character count (c2 - (c1 + 1) = 2), NOT exclusive end index c2 (8) like Python s[c1+1:c2].'
        }
      ]
    },
    reflection: {
      question: 'Why does line.substr(0, line.find(\',\')) return the entire string when no comma exists, whereas line.substr(line.find(\',\') + 1) does something dangerous?',
      answer: 'With count = npos starting at 0, substr copies through the end of the string safely; adding 1 to npos wraps to 0 and makes substr(0) copy the whole string as if it were the suffix!'
    }
  }
}

const counting = {
  ...block('records-map', 'Count labels in a std::map', [
    'Suppose counts holds {"Elm": 1, "Oak": 2} and you print counts["Ash"] just to check whether "Ash" arrived. Unlike Python’s counts["Ash"] (which raises KeyError), C++ std::map::operator[] silently INSERTS ("Ash", 0) and grows counts.size() from 2 to 3—and refuses to compile at all on a const std::map& (Con.1–Con.4)!',
    'Model std::map<std::string, int> as an ordered tree of unique keys sorted ascending lexicographically (SL.con.1–SL.con.4), NOT in insertion order like a Python dict. Writing ++counts[label] leverages insertion on missing keys deliberately: it creates a 0 entry if missing and increments it in one step.',
    'For pure read-only queries or const map parameters, always use counts.count(label) (returns 0 or 1) or auto it = counts.find(label); compared with counts.end() before reading it->second. Traverse sorted pairs cleanly via for (const auto& [label, count] : counts).'
  ], { code: program('std::map<std::string, int> counts;\nfor (std::string label : {"Oak", "Elm", "Oak"}) ++counts[label];\n' +
    'std::cout << counts.count("Ash") << " " << counts.size() << " ";\nfor (const auto& [label, count] : counts) std::cout << label << ":" << count << " ";'),
    observed: '0 2 Elm:1 Oak:2' },
  { ...choice('cp-records-map', 'records-map', 'counts has no "Ash" entry. Which expression leaves counts.size() unchanged?',
    ['counts["Ash"]', 'counts.count("Ash")'], 1, 'count only asks. [] inserts "Ash" with the value 0.'),
    mistakes: { 0: 'operator[] inserts ("Ash", 0) whenever "Ash" is missing, growing counts.size() by 1.' } }),
  teaching: {
    predict: 'Notice "Oak" is inserted before "Elm". In what order does the final range loop print Elm and Oak, and what is counts.size() after counts.count("Ash") ?',
    subgoals: [
      { lines: [7, 8], label: 'Insert and increment counts via ++counts[label] in sorted map' },
      { lines: [9, 9], label: 'Check missing key "Ash" read-only with count() without growing size()' },
      { lines: [10, 10], label: 'Iterate pairs in ascending key order ("Elm:1 Oak:2")' }
    ],
    columns: ['Statement', 'Map contents (key order)', 'size()', 'Note'],
    rows: [
      ['++counts["Oak"]', '{"Oak": 1}', '1', 'Inserted default 0, incremented to 1'],
      ['++counts["Elm"]', '{"Elm": 1, "Oak": 1}', '2', '"Elm" sorts before "Oak"'],
      ['++counts["Oak"]', '{"Elm": 1, "Oak": 2}', '2', 'Updates existing "Oak"'],
      ['counts.count("Ash")', '{"Elm": 1, "Oak": 2}', '2', 'Returns 0 without inserting "Ash"']
    ],
    walkthrough: {
      id: 'walk-records-map',
      title: 'Compare sorted std::map insertion, count/find lookup, and [] mutation',
      purpose: 'Watch sorted key order ("Elm" before "Oak") and see why count()/find() leaves size() unchanged.',
      code: [
        'std::map<std::string, int> counts;',
        'for (std::string label : {"Oak", "Elm", "Oak"}) ++counts[label];',
        'std::cout << counts.count("Ash") << " " << counts.size();',
        'auto it = counts.find("Elm");'
      ],
      steps: [
        { title: 'Start with empty ordered map', line: 1,
          memory: [{ label: 'counts', value: '{} (size=0)', tag: 'updated' }],
          note: 'std::map<std::string, int> keeps all keys sorted ascending.',
          predict: 'After inserting "Oak" then "Elm", which key comes first in the map?' },
        { title: 'Tally "Oak", "Elm", "Oak" in sorted key order', line: 2,
          memory: [{ label: 'counts', value: '{"Elm": 1, "Oak": 2}', tag: 'updated' }, { label: 'size()', value: '2' }],
          note: '"Elm" is stored ahead of "Oak" alphabetically even though "Oak" arrived first.',
          predict: 'Does counts.count("Ash") grow size() from 2 to 3?' },
        { title: 'Query missing "Ash" with count()', line: 3,
          memory: [{ label: 'counts.count("Ash")', value: '0' }, { label: 'counts', value: '{"Elm": 1, "Oak": 2} (size=2)', tag: 'changed' }],
          note: 'count() checks membership without inserting, so size() stays 2 (whereas counts["Ash"] would insert "Ash":0!).',
          predict: 'What does counts.find("Elm") return?' },
        { title: 'Locate "Elm" safely via const-friendly find()', line: 4,
          memory: [{ label: 'it != end()', value: 'true' }, { label: 'it->first, it->second', value: '"Elm", 1', tag: 'updated' }],
          note: 'find() works on both mutable and const maps without risking insertion; always check it != counts.end() before reading it->second.' }
      ]
    },
    experiment: {
      prompt: 'Expose operator[] inserting a missing key vs find()/count(), and check lexicographical key sorting.',
      inputs: [
        {
          id: 'brackets-inserts-vs-find',
          label: 'counts.find("Ash") keeps size=2 while counts["Ash"] inserts ("Ash", 0)',
          code: program('std::map<std::string, int> counts{{"Elm", 1}, {"Oak", 2}};\nauto it = counts.find("Ash");\nstd::cout << "after find: found=" << (it != counts.end()) << " size=" << counts.size() << "\\n";\nint x = counts["Ash"];\nstd::cout << "after []: val=" << x << " size=" << counts.size() << "\\n";'),
          observed: 'after find: found=0 size=2\nafter []: val=0 size=3',
          explanation: 'find() returns counts.end() without changing size(); reading counts["Ash"] silently creates ("Ash", 0) and bumps size to 3.'
        },
        {
          id: 'lexicographical-map-order',
          label: 'Keys sort as strings ("Room 10" before "Room 2")',
          code: program('std::map<std::string, int> rooms;\nrooms["Room 2"] = 15;\nrooms["Room 10"] = 1;\nfor (const auto& [k, v] : rooms) std::cout << k << ":" << v << " ";'),
          observed: 'Room 10:1 Room 2:15',
          explanation: 'std::map orders keys lexicographically rather than numerically or by insertion order, so \'1\' precedes \'2\'.'
        }
      ]
    },
    reflection: {
      question: 'Why does writing return counts[label]; inside int countOf(const std::map<std::string, int>& counts, const std::string& label) fail to compile?',
      answer: 'std::map::operator[] can insert a missing key, so it is a non-const method and cannot be called on a const std::map; use counts.find(label) compared with counts.end() instead.'
    }
  }
}

const tally = {
  ...block('records-tally', 'Total minutes per label and pick a leader', [
    'Suppose lines contains {"Zone,0"} or {"Pit,4", "Bay,4"} and a leader loop starts int most = 0; or updates with if (total >= most). Initializing most = 0 skips "Zone,0" completely (0 > 0 is false!), and >= overwrites "Bay" with "Pit", violating alphabetical tie-breaking!',
    'Combine stream splitting and map accumulation in one clean pass (SL.con.*, ES.70): skip line.empty() first, split at comma, and accumulate totals[label] += minutes;—since missing keys initialize to 0, the first line for any label requires no special case.',
    'To pick the busiest label, walk the finished std::map once with int most = -1; (below any nonnegative duration) and update ONLY on strict total > most. Because std::map already visits keys alphabetically, strict > automatically preserves "Bay" ahead of "Pit" on equal totals.'
  ], { code: program('std::vector<std::string> lines{"Lab,10", "Bench,5", "Lab,4", ""};\n' + tallyLoop +
    'std::cout << totals["Bench"] << " " << totals["Lab"];'), observed: '5 14' },
  short('cp-records-tally', 'records-tally', 'The lines "Pit,3", "Pit,4" and "Bay,9" go into a map of totals. What is totals["Pit"]?', 7, 'Both Pit lines add to the same entry: 3 + 4.')),
  teaching: {
    predict: 'Predict totals["Bench"] and totals["Lab"], and check whether the trailing empty string "" creates an entry in totals.',
    subgoals: [
      { lines: [7, 8], label: 'Bind record lines and initialize sorted totals map' },
      { lines: [9, 13], label: 'Skip empty lines, split at comma, and add minutes into totals[label]' },
      { lines: [14, 14], label: 'Read combined totals for Bench (5) and Lab (14)' }
    ],
    columns: ['Line', 'Action', 'totals map after'],
    rows: [
      ['"Lab,10"', 'totals["Lab"] += 10', '{"Lab": 10}'],
      ['"Bench,5"', 'totals["Bench"] += 5', '{"Bench": 5, "Lab": 10}'],
      ['"Lab,4"', 'totals["Lab"] += 4', '{"Bench": 5, "Lab": 14}'],
      ['""', 'line.empty() -> continue', '{"Bench": 5, "Lab": 14}']
    ],
    experiment: {
      prompt: 'Test zero-minute winner with most = -1 vs most = 0, and compare strict > vs >= on alphabetical ties.',
      inputs: [
        {
          id: 'zero-minute-leader-most-minus-one',
          label: 'most = -1 accepts "Zone,0" while most = 0 returns ""',
          code: program('std::map<std::string, int> totals{{"Zone", 0}};\nstd::string bestZero, bestNeg1;\nint m0 = 0, m1 = -1;\nfor (const auto& [k, t] : totals) {\n    if (t > m0) { bestZero = k; m0 = t; }\n    if (t > m1) { bestNeg1 = k; m1 = t; }\n}\nstd::cout << "[" << bestZero << "] [" << bestNeg1 << "]\\n";'),
          observed: '[] [Zone]',
          explanation: 'Starting most = 0 ignores a valid 0-minute entry because 0 > 0 is false; starting at -1 lets "Zone" win.'
        },
        {
          id: 'map-tie-gt-vs-ge',
          label: 'Strict > preserves alphabetical tie winner "Bay" while >= picks "Pit"',
          code: program('std::map<std::string, int> totals{{"Pit", 4}, {"Bay", 4}};\nstd::string gtBest, geBest;\nint m1 = -1, m2 = -1;\nfor (const auto& [k, t] : totals) {\n    if (t > m1) { gtBest = k; m1 = t; }\n    if (t >= m2) { geBest = k; m2 = t; }\n}\nstd::cout << "gt=" << gtBest << " ge=" << geBest << "\\n";'),
          observed: 'gt=Bay ge=Pit',
          explanation: 'std::map iterates "Bay" then "Pit"; strict > keeps "Bay" on ties, whereas >= overwrites it with "Pit".'
        }
      ]
    },
    reflection: {
      question: 'Why does skipping blank lines BEFORE line.find(\',\') matter when tallying records?',
      answer: 'An empty line has no comma (comma == npos), so skipping empty lines avoids passing npos + 1 and empty text to std::stoi.'
    }
  }
}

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
  { ...choice('q-tallies-npos', split.id, 'line.find(\',\') returned std::string::npos. What does that tell you?',
    ['The line has no comma', 'The comma is the last character', 'The line is empty'], 0, 'npos means the search found no match anywhere in the line.'),
    mistakes: { 1: 'If the comma were the last character, find would return line.size() - 1, not npos.', 2: 'An empty line returns npos too, as does any comma-free non-empty line like "Workshop".' } },
  short('q-tallies-insert', counting.id, 'counts is an empty std::map<std::string, int>. After std::cout << counts["Oak"]; what is counts.size()?', 1, 'Reading through [] inserted "Oak" with the value 0.'),
  quizTask,
  { ...choice('q-tallies-order', tally.id, 'A std::map<std::string, int> of totals received Pit first and Bay second. In what order does a range loop visit them?',
    ['Pit, then Bay, in insertion order', 'Bay, then Pit, in key order'], 1, 'A std::map keeps its keys sorted, whatever order they arrived in.'),
    mistakes: { 0: 'Unlike Python dicts, C++ std::map keeps keys sorted ascending rather than preserving insertion order.' } }
])
