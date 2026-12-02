import { block, short, choice, exercise, practice, chapter, unit } from './studio-defs.mjs'
import { cppProgram, cppCase } from './cpp-bank.mjs'
import { cppTallySkill } from './cpp-bridge-tallies.mjs'

export const pythonBridgeSkill = { id: 'python-text', title: 'Text and dictionary counts', summary: 'Normalize labels and count occurrences with dictionary keys.', requires: ['loops', 'functions', 'lists'] }
export const cppBridgeSkill = { id: 'cpp-records', title: 'Text and record collections', summary: 'Read whole lines and scan vectors of named record fields.', requires: ['cpp-functions', 'cpp-vectors'] }
const py = pythonBridgeSkill.id
const cpp = cppBridgeSkill.id
const example = (code, observed, execution) => ({ code, observed, execution })
const pyCase = (fn, args, want, label) => ({ fn, args, want, label, category: 'return' })
const pyTask = (id, kind, title, objective, prompt, fn, signature, body, cases, explanation, starter = '    pass') =>
  practice(id, py, kind, title, {
    ...exercise(id, objective, prompt, 'def ' + signature + ':\n' + starter, 'def ' + signature + ':\n' + body, cases.map(c => pyCase(fn, ...c)), explanation),
    kind, hints: [explanation]
  })

export const pythonBridgeBank = [
  pyTask('python-text-count-known', 'guided', 'Update counts for prepared labels', 'text-count',
    'Complete count_known(labels). The caller supplies a list of nonempty labels that are already normalized. Return a dictionary counting each label across the entire list. Return an empty dictionary for no labels.',
    'count_known', 'count_known(labels)', '    counts = {}\n    for key in labels:\n        counts[key] = counts.get(key, 0) + 1\n    return counts',
    [[[['oak', 'elm', 'oak']], { oak: 2, elm: 1 }, 'Repeated key across an intervening visit'],
     [[['ash']], { ash: 1 }, 'First visit to a key'], [[[]], {}, 'No keys']],
    'Look up the previous value for the current key, then update that one entry.',
    '    counts = {}\n    for key in labels:\n        # Update the count for this visit.\n        pass\n    return counts'),
  pyTask('python-text-tally', 'independent', 'Tally labels on returned tools', 'text-count',
    'Write tally(labels). The caller passes a list of strings. Strip outside whitespace and casefold each label. Skip labels that are empty after stripping. Return a dictionary from normalized labels to occurrence counts.',
    'tally', 'tally(labels)', '    counts = {}\n    for label in labels:\n        key = label.strip().casefold()\n        if key:\n            counts[key] = counts.get(key, 0) + 1\n    return counts',
    [[[[' Saw ', 'SAW', 'drill', ' ']], { saw: 2, drill: 1 }, 'Mixed labels'],
     [[[' vise', 'vise ', 'MALLET']], { vise: 2, mallet: 1 }, 'Different labels'],
     [[[]], {}, 'No labels'], [[[' Straße ', 'file', 'STRASSE']], { strasse: 2, file: 1 }, 'Caseless match across a different label']],
    'Normalize before looking up the existing count and skip the empty key.'),
  pyTask('python-text-words', 'delayed', 'Count words in a dispatch note', 'text-count',
    'Write words(note). Split on whitespace, casefold each token, and return a dictionary of counts. Keep punctuation in a token.',
    'words', 'words(note)', '    counts = {}\n    for word in note.casefold().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts',
    [[['Go go  wait'], { go: 2, wait: 1 }, 'Repeated words'], [['  '], {}, 'Blank dispatch'],
     [['UP up! up'], { up: 2, 'up!': 1 }, 'Punctuation retained']],
    'split() with no separator skips runs of whitespace. Use one dictionary entry per normalized token.'),
  pyTask('python-text-inventory', 'transfer', 'Find the most frequent supply label', 'text-count',
    'Write leader(labels). Strip and casefold each label, ignore blanks, and return the most frequent normalized label. Break ties alphabetically. Return an empty string when nothing remains.',
    'leader', 'leader(labels)', '    counts = {}\n    for label in labels:\n        key = label.strip().casefold()\n        if key:\n            counts[key] = counts.get(key, 0) + 1\n    best = ""\n    best_count = 0\n    for key in counts:\n        count = counts[key]\n        if count > best_count or (count == best_count and key < best):\n            best = key\n            best_count = count\n    return best',
    [[[['Tape', ' tape ', 'GLUE']], 'tape', 'Clear leader'], [[['Zinc', ' bolt ']], 'bolt', 'Alphabetical tie'],
     [[[' ']], '', 'No usable labels']],
    'Build counts first. Compare by descending count and then ascending label.'),
]
const pyQuiz = exercise('q-text-matches', 'text-count',
  'Write matches(labels, target). Count labels equal to the stripped, casefolded target. Return 0 for a blank target.',
  'def matches(labels, target):\n    pass',
  'def matches(labels, target):\n    target = target.strip().casefold()\n    return sum(label.strip().casefold() == target for label in labels) if target else 0',
  [pyCase('matches', [['Blue', ' BLUE ', 'pink'], 'blue'], 2, 'Normalized matches'),
    pyCase('matches', [[' ', ''], ' '], 0, 'Blank target'), pyCase('matches', [['ink'], 'wax'], 0, 'Absent target')],
  'Normalize both sides and guard a blank target before counting.')
export const pythonBridge = chapter(pythonBridgeSkill, [
  block('text-normalize', 'Normalize text at the input boundary', [
    'Use strip() to remove whitespace at the ends. Use casefold() when case should not distinguish labels. Keep interior spaces unless the task explicitly asks you to collapse them.'
  ], example('label = "  Brass Plate  "\nprint(label.strip().casefold())', 'brass plate'),
  short('cp-text-normalize', 'text-normalize', 'What does "   Green Tea ".strip().casefold() produce?', 'green tea', 'Only whitespace at the ends is removed.')),
  block('text-dict', 'Read a dictionary entry with a default', [
    'A dictionary maps keys to values. Access counts[key] when the key is known to exist. counts.get(key, 0) gives zero for a key you have never seen.'
  ], example('counts = {"tea": 3}\nprint(counts.get("tea", 0), counts.get("coffee", 0))', '3 0'),
  short('cp-text-dict', 'text-dict', 'What does counts.get("water", 0) return when water has no entry?', 0, 'get returns its default and leaves the dictionary unchanged.')),
  block('text-count', 'Accumulate counts by normalized key', [
    'For each input, make a key, decide whether to keep it, then add one to its current count. Initializing the dictionary before the loop keeps earlier counts.',
    'Casefold handles some matches that lower misses. For example, both "Straße".casefold() and "STRASSE".casefold() produce "strasse".',
    'After counting, for key in counts visits each distinct key. To find a leader, keep the best key and its count so far. On a tie, key < best chooses the alphabetically earlier key even when it arrived later.'
  ], example('counts = {}\nfor label in ["A ", "", "a", " b"]:\n    key = label.strip().casefold()\n    if key:\n        counts[key] = counts.get(key, 0) + 1\nprint(counts["a"], len(counts))', '2 2'),
  short('cp-text-count', 'text-count', 'If the same nonblank key appears three times, what count should it have?', 3, 'Each occurrence adds one to the same entry.'))
], pythonBridgeBank, [
  short('q-text-inner', 'text-normalize', 'What does "  navy blue ".strip().casefold() produce?', 'navy blue', 'The space inside the label stays.'),
  choice('q-text-default', 'text-dict', 'Which lookup gives 0 for a missing key?', ['counts[key]', 'counts.get(key, 0)', 'len(counts)'], 1, 'get uses the default only if the key is absent.'),
  short('q-text-repeat', 'text-count', 'How many keys come from ["Oak", " oak ", "elm"] after normalization?', 2, 'The first two items contribute to a single key.'),
  pyQuiz,
  choice('q-text-blank', 'text-normalize', 'Which input should be ignored after stripping for a nonblank tally?', ['" tea "', '"green tea"', '"   "'], 2, 'Stripping the last input leaves an empty string.')
])

const records = '#include <iostream>\n#include <string>\n#include <vector>\nstruct Entry { std::string label; int minutes; };\n'
const driver = (fn, target) => 'int main() {\n    std::string label, number;\n    std::vector<Entry> entries;\n' +
  (target ? '    std::string target;\n    std::getline(std::cin, target);\n' : '') +
  '    while (std::getline(std::cin, label) && std::getline(std::cin, number)) {\n        entries.push_back({label, std::stoi(number)});\n    }\n' +
  '    std::cout << ' + fn + '(entries' + (target ? ', target' : '') + ');\n}\n'
const cppTask = (id, kind, title, objective, prompt, signature, fn, body, cases, explanation, target = false) =>
  practice(id, cpp, kind, title, {
    ...exercise(id, objective, prompt, records + signature + ' {\n    return {};\n}',
      records + signature + ' {\n' + body + '\n}', cases.map(c => cppCase(...c)), explanation, { input: cases[0][0], driver: driver(fn, target) }),
    kind, hints: [explanation]
  })
export const cppBridgeBank = [
  cppTask('cpp-records-total', 'independent', 'Sum minutes for a project', 'records-scan',
    'Complete totalFor. Add minutes from entries whose label equals target. The sample starts with the target, then alternating label and minutes lines.',
    'int totalFor(const std::vector<Entry>& entries, const std::string& target)', 'totalFor',
    '    int total = 0;\n    for (const auto& entry : entries) { if (entry.label == target) total += entry.minutes; }\n    return total;',
    [['Blue Room\nBlue Room\n4\nRed Room\n9\nBlue Room\n3', 7, 'Repeated matching labels'], ['Blue Room\nRed Room\n2', 0, 'No match'], ['Workshop\nWorkshop\n6', 6, 'Different target']],
    'Compare the complete label field, then add the minutes field for every match.', true),
  cppTask('cpp-records-count', 'delayed', 'Count long bookings', 'records-scan',
    'Complete longBookings. Count records with at least 30 minutes. Input is alternating label and minutes lines.',
    'int longBookings(const std::vector<Entry>& entries)', 'longBookings',
    '    int count = 0;\n    for (const auto& entry : entries) { if (entry.minutes >= 30) ++count; }\n    return count;',
    [['Evening Lab\n30\nMorning Lab\n29\nOpen Bench\n45', 2, 'Inclusive threshold'], ['One Room\n29', 0, 'Below threshold'], ['', 0, 'No records']],
    'The threshold includes 30. Examine each record before returning the count.'),
  cppTask('cpp-records-pick', 'transfer', 'Find the first booking with the longest duration', 'records-scan',
    'Complete longest. Return the label of the record with the greatest minutes. Keep the earliest record in a tie. Return an empty string for no records.',
    'std::string longest(const std::vector<Entry>& entries)', 'longest',
    '    if (entries.empty()) return "";\n    Entry best = entries.front();\n    for (const auto& entry : entries) { if (entry.minutes > best.minutes) best = entry; }\n    return best.label;',
    [['Room B\n30\nRoom A\n30\nRoom C\n20', 'Room B', 'First tied record'], ['Old Room\n2\nNew Room\n9', 'New Room', 'Later winner'], ['', '', 'No records']],
    'Keep the entire best record so its label stays with its duration. Replace it only on a strict improvement.')
]
const cppQuiz = cppTask('q-records-sum', 'code', 'Sum a collection', 'records-scan',
  'Complete minutesBooked. Sum the minutes of all records. The runner supplies main.',
  'int minutesBooked(const std::vector<Entry>& entries)', 'minutesBooked',
  '    int total = 0;\n    for (const auto& entry : entries) total += entry.minutes;\n    return total;',
  [['Main Lab\n2\nSide Lab\n5', 7, 'Two records'], ['Open Bench\n12', 12, 'One record'], ['', 0, 'No records']],
  'Add one record field per visit. An empty collection leaves the total at zero.')
export const cppBridge = chapter(cppBridgeSkill, [
  block('records-string', 'Store and compare complete labels', [
    'Include string and use std::string for text that may have spaces. Compare strings with == and inspect size() when counting characters in the ASCII examples here.'
  ], example(cppProgram('std::string label = "Room A";\nstd::cout << label.size();', ['string']), '6'),
  short('cp-records-string', 'records-string', 'How many characters are in "Lab 2", including the space?', 5, 'The space counts as one character.')),
  block('records-lines', 'Read a full line containing spaces', [
    'The >> operator for strings reads one whitespace-delimited token. Use std::getline(std::cin, label) to retain spaces through the end of the line. After a formatted number read, consume the rest of that line before reading the next full line.'
  ], example(cppProgram('std::string label;\nstd::getline(std::cin, label);\nstd::cout << label;', ['string']), 'West Bench', { input: 'West Bench\n' }),
  choice('cp-records-lines', 'records-lines', 'Which call reads all of "West Bench" in one operation?', ['std::cin >> label', 'std::getline(std::cin, label)'], 1, 'getline reads through the newline, keeping the space between words.')),
  block('records-scan', 'Scan a vector of records by named fields', [
    'A struct groups fields that belong to one record. A vector of Entry keeps each label paired with its duration. Access fields with a dot and use a range loop to visit the records.'
  ], example(records + 'int main() {\n    std::vector<Entry> entries{{"Room A", 12}, {"Room B", 5}};\n    int total = 0;\n    for (const auto& entry : entries) total += entry.minutes;\n    std::cout << total;\n}', '17'),
  short('cp-records-fields', 'records-scan', 'Which expression reads the label field of entry?', 'entry.label', 'The dot selects a named field on this record.'))
], cppBridgeBank, [
  short('q-records-size', 'records-string', 'What is the size of the ASCII string "Bay 3"?', 5, 'Each character and the space contributes one.'),
  choice('q-records-input', 'records-lines', 'You read a number with >> and then call getline on the same line. What may the first getline read?', ['The remainder of the current line, which could be empty.', 'The entire next record automatically.'], 0, 'The newline can still be waiting after formatted input.'),
  short('q-records-member', 'records-scan', 'Type the expression for the minutes field of record booking.', 'booking.minutes', 'Use the record variable, a dot, and the field name.'),
  cppQuiz,
  choice('q-records-together', 'records-scan', 'What does a vector<Entry> keep together?', ['Only labels', 'Each label and its minutes', 'Only durations'], 1, 'The fields travel together as one struct value.')
])

export const pythonBridgeUnit = unit('python-bridge-unit', 'Python bridge', [py])
export const cppBridgeUnit = unit('cpp-bridge-unit', 'C++ bridge', [cpp, cppTallySkill.id])

