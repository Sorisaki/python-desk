import { block, short, choice, exercise, practice, chapter, unit } from './studio-defs.mjs'
import { cppProgram, cppCase } from './cpp-bank.mjs'
import { cppTallySkill } from './cpp-bridge-tallies.mjs'

export const pythonBridgeSkill = { id: 'python-text', title: 'Text and dictionary counts', summary: 'Normalize labels and count occurrences with dictionary keys.', requires: ['loops', 'functions', 'lists'] }
export const cppBridgeSkill = { id: 'cpp-records', title: 'Text and record collections', summary: 'Read whole lines and scan vectors of named record fields.', requires: ['cpp-functions', 'cpp-vectors'] }
const py = pythonBridgeSkill.id
const cpp = cppBridgeSkill.id
const example = (code, observed, execution) => ({ code, observed, execution })
const lesson = (id, objective, prose, exampleObj, checkpoint, teaching) => ({
  ...block(id, objective, prose, exampleObj, checkpoint),
  teaching
})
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
  lesson('text-normalize', 'Normalize text at the input boundary', [
    'Suppose a workshop receives "  Brass Plate  " from one form and "brass plate" from another, and a line writes label.strip().casefold() without assigning it back. Because Python strings are immutable objects, calling a method leaves label unchanged and discards the cleaned copy!',
    'In Python’s execution model, string methods such as .strip() and .casefold() always allocate and return a brand-new string object; you must bind or pass that returned value. .strip() removes whitespace (spaces, tabs, newlines) strictly from the two outer ends while keeping interior spaces intact.',
    'Use .casefold() rather than .lower() at the normalization boundary: .casefold() applies full Unicode caseless matching so pairs like "Straße" and "STRASSE" normalize to the same "strasse", and "   " strips cleanly to the empty string "".'
  ], example('label = "  Brass Plate  "\nprint(label.strip().casefold())', 'brass plate'),
  short('cp-text-normalize', 'text-normalize', 'What does "   Green Tea ".strip().casefold() produce?', 'green tea', 'Only whitespace at the ends is removed.'), {
    predict: 'Before running, predict whether .strip().casefold() removes the single space between "Brass" and "Plate".',
    subgoals: [
      { lines: [1, 1], label: 'Bind raw string with leading and trailing spaces' },
      { lines: [2, 2], label: 'Strip ends, casefold letters, and print returned string' }
    ],
    columns: ['Step', 'Expression', 'Result', 'Why'],
    rows: [
      ['Start', 'label', '"  Brass Plate  "', 'Original string object'],
      ['Outer strip', 'label.strip()', '"Brass Plate"', 'Inner space preserved'],
      ['Casefold', '"Brass Plate".casefold()', '"brass plate"', 'Lowercased into new string']
    ],
    experiment: {
      prompt: 'Expose discarded method results and compare .casefold() vs .lower() plus whitespace-only inputs.',
      inputs: [
        {
          id: 'discarded-strip-result',
          label: 'Calling label.strip().casefold() without rebinding leaves label raw',
          code: 'label = "  Brass Plate  "\nlabel.strip().casefold()\nprint(repr(label))\nclean = label.strip().casefold()\nprint(repr(clean))',
          observed: "'  Brass Plate  '\n'brass plate'",
          explanation: 'Strings are immutable; .strip().casefold() returns a new string that is lost unless bound to a name like clean.'
        },
        {
          id: 'casefold-and-blank-strip',
          label: 'Casefold matches "Straße" == "STRASSE" and strips whitespace-only to ""',
          code: 'print("Straße".casefold(), "STRASSE".casefold(), "Straße".lower() == "STRASSE".lower())\nprint(repr("  \\t\\n ".strip()))',
          observed: "strasse strasse False\n''",
          explanation: '.casefold() maps both spellings to "strasse" while .lower() fails; stripping whitespace-only text yields "".'
        }
      ]
    },
    reflection: {
      question: 'Why does "  navy   blue ".strip() preserve all three spaces in the middle of the string?',
      answer: '.strip() only trims whitespace characters from the start and end of a string; interior whitespace stays untouched unless you explicitly split and rejoin tokens.'
    }
  }),
  lesson('text-dict', 'Read a dictionary entry with a default', [
    'Suppose a tally loop sees "water" for the first time and executes counts["water"] += 1, or checks if not counts.get("water"): to decide whether "water" exists when a stored count might legitimately be 0. The first line crashes immediately with KeyError, while truthiness mistakes a stored 0 for an absent key!',
    'Model a Python dict as a lookup table mapping unique keys to value objects. Square-bracket lookup counts[key] demands that key already exists and raises KeyError when absent. By contrast, counts.get(key, 0) looks up key without mutating the dictionary and supplies 0 when missing.',
    'Always use counts.get(key, 0) when accumulating counts on keys that may not exist yet, and use explicit membership (key in counts or key not in counts) whenever 0 is a meaningful stored value.'
  ], example('counts = {"tea": 3}\nprint(counts.get("tea", 0), counts.get("coffee", 0))', '3 0'),
  short('cp-text-dict', 'text-dict', 'What does counts.get("water", 0) return when water has no entry?', 0, 'get returns its default and leaves the dictionary unchanged.'), {
    predict: 'Predict both printed numbers and whether calling counts.get("coffee", 0) adds "coffee" as a key in counts.',
    subgoals: [
      { lines: [1, 1], label: 'Initialize dictionary with existing key "tea": 3' },
      { lines: [2, 2], label: 'Look up present and missing keys safely with .get(key, 0)' }
    ],
    columns: ['Lookup', 'Key present?', 'Returned', 'Dict mutated?'],
    rows: [
      ['counts.get("tea", 0)', 'Yes', '3', 'No'],
      ['counts.get("coffee", 0)', 'No', '0 (default)', 'No (len stays 1)']
    ],
    experiment: {
      prompt: 'Contrast counts.get(key, 0) against KeyError on missing brackets and test explicit membership on stored 0.',
      inputs: [
        {
          id: 'get-does-not-insert-vs-keyerror',
          label: 'counts.get leaves dict untouched while counts["water"] raises KeyError',
          code: 'counts = {"tea": 3}\nprint("get:", counts.get("water", 0), "len:", len(counts))\ntry:\n    print(counts["water"])\nexcept KeyError as err:\n    print("KeyError:", err)',
          observed: "get: 0 len: 1\nKeyError: 'water'",
          explanation: '.get("water", 0) returns 0 without creating a key (len remains 1), whereas counts["water"] raises KeyError.'
        },
        {
          id: 'membership-vs-zero-truthiness',
          label: 'Distinguish stored 0 from missing key with in',
          code: 'counts = {"tea": 0}\nprint("truthy:", bool(counts.get("tea")), "in_dict:", "tea" in counts, "missing_in:", "coffee" in counts)',
          observed: 'truthy: False in_dict: True missing_in: False',
          explanation: 'A stored value 0 is falsy, so bool(counts.get("tea")) looks identical to absent; key in counts tests presence accurately.'
        }
      ]
    },
    reflection: {
      question: 'How does Python’s counts.get("coffee", 0) differ from C++ std::map::operator[] (counts["coffee"]) when "coffee" is absent?',
      answer: 'Python’s .get() returns 0 and leaves the dictionary length unchanged, whereas C++ std::map’s [] inserts ("coffee", 0) into the map.'
    }
  }),
  lesson('text-count', 'Accumulate counts by normalized key', [
    'Counting raw labels such as ["A ", "", "a", " b"] puts "A " and "a" into separate buckets and creates an unwanted "" bucket! Even switching to .lower() still splits "Straße" and "STRASSE" across two keys.',
    'Follow the three-step normalization tally: (1) create an empty dict once before the loop; (2) for each raw string, build key = label.strip().casefold() and guard if key: so whitespace-only entries are skipped; (3) increment counts[key] = counts.get(key, 0) + 1.',
    'Since Python 3.7, dictionaries preserve first-seen key insertion order (whereas C++ std::map sorts keys alphabetically). When selecting a single winner with alphabetical tie-breaking, check count > best_count or (count == best_count and key < best) so a smaller alphabetical key like "bolt" wins even if "zinc" arrived earlier.'
  ], example('counts = {}\nfor label in ["A ", "", "a", " b"]:\n    key = label.strip().casefold()\n    if key:\n        counts[key] = counts.get(key, 0) + 1\nprint(counts["a"], len(counts))', '2 2'),
  short('cp-text-count', 'text-count', 'If the same nonblank key appears three times, what count should it have?', 3, 'Each occurrence adds one to the same entry.'), {
    predict: 'Predict how many keys exist after the blank label. Which key changes when the lowercase a arrives?',
    subgoals: [
      { lines: [1, 1], label: 'Initialize empty counts dict once before loop' },
      { lines: [2, 5], label: 'Strip/casefold each label, skip empty key, and increment bucket' },
      { lines: [6, 6], label: 'Read combined count for "a" (2) and distinct key count (2)' }
    ],
    columns: ['Raw label', 'Normalized key', 'Counts after the visit'],
    rows: [
      ['"A "', '"a"', '{"a": 1}'],
      ['""', 'Skipped', '{"a": 1}'],
      ['"a"', '"a"', '{"a": 2}'],
      ['" b"', '"b"', '{"a": 2, "b": 1}']
    ],
    experiment: {
      prompt: 'Compare .lower() vs .casefold() with blank-skipping, and verify alphabetical tie-breaking on leader selection.',
      inputs: [
        {
          id: 'casefold-vs-lower-tally',
          label: 'Tally [" Straße ", " ", "STRASSE"] with .casefold() vs .lower()',
          code: 'def tally(items, fold):\n    c = {}\n    for x in items:\n        k = x.strip().casefold() if fold else x.strip().lower()\n        if k:\n            c[k] = c.get(k, 0) + 1\n    return c\n\nsample = [" Straße ", " ", "STRASSE"]\nprint("casefold:", tally(sample, True), "lower:", tally(sample, False))',
          observed: "casefold: {'strasse': 2} lower: {'straße': 1, 'strasse': 1}",
          explanation: 'if k: drops the blank entry in both, while .casefold() merges "Straße" and "STRASSE" that .lower() splits.'
        },
        {
          id: 'leader-alphabetical-tie',
          label: 'Tie-break key < best beats earlier insertion order',
          code: 'counts = {"zinc": 2, "bolt": 2}\nbest, best_count = "", 0\nfor key in counts:\n    cnt = counts[key]\n    if cnt > best_count or (cnt == best_count and key < best):\n        best, best_count = key, cnt\nprint("leader:", best)',
          observed: 'leader: bolt',
          explanation: 'Even though "zinc" entered counts first, key < best selects "bolt" when counts tie at 2.'
        }
      ]
    },
    reflection: {
      question: 'Why must you normalize (label.strip().casefold()) and check if key: BEFORE updating counts, rather than normalizing only at lookup time?',
      answer: 'Normalizing before insertion merges "A " and "a" into one bucket "a" and prevents blank strings from entering the dictionary at all.'
    }
  })
], pythonBridgeBank, [
  short('q-text-inner', 'text-normalize', 'What does "  navy blue ".strip().casefold() produce?', 'navy blue', 'The space inside the label stays.'),
  { ...choice('q-text-default', 'text-dict', 'Which lookup gives 0 for a missing key?', ['counts[key]', 'counts.get(key, 0)', 'len(counts)'], 1, 'get uses the default only if the key is absent.'),
    mistakes: { 0: 'Square brackets raise KeyError whenever key is not in counts.', 2: 'len(counts) returns the total number of keys in the dictionary, not a lookup value.' } },
  short('q-text-repeat', 'text-count', 'How many keys come from ["Oak", " oak ", "elm"] after normalization?', 2, 'The first two items contribute to a single key.'),
  pyQuiz,
  { ...choice('q-text-blank', 'text-normalize', 'Which input should be ignored after stripping for a nonblank tally?', ['" tea "', '"green tea"', '"   "'], 2, 'Stripping the last input leaves an empty string.'),
    mistakes: { 0: 'Stripping " tea " leaves "tea", which is a valid nonblank label.', 1: '"green tea" strips to "green tea", which is nonblank.' } }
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
  lesson('records-string', 'Store and compare complete labels', [
    'Why does "Lab 2" have size 5 instead of 4 in C++, and why does comparing two raw C character pointers like "Lab 2" compare memory addresses instead of characters? Unlike Python’s single str type, C++ distinguishes low-level C arrays from the value-owning std::string class.',
    'Including <string> gives you std::string, a resizable sequence that owns its characters (Core Guidelines SL.str.1–SL.str.2). With std::string, == compares text contents character by character regardless of how each string was constructed, and < orders labels lexicographically—so "Room 10" precedes "Room 2" because character \'1\' has a smaller ASCII code than \'2\' at index 5.',
    'For plain ASCII text, label.size() counts every byte at indices 0..size()-1 including spaces ("Room A" has size 6; " " has size 1 and empty() == false), whereas "" alone has size() == 0 and empty() == true.'
  ], example(cppProgram('std::string label = "Room A";\nstd::cout << label.size();', ['string']), '6'),
  short('cp-records-string', 'records-string', 'How many characters are in "Lab 2", including the space?', 5, 'The space counts as one character.'), {
    predict: 'Count every character inside "Room A" including the space. What does label.size() print?',
    subgoals: [
      { lines: [5, 5], label: 'Construct std::string owning "Room A" (6 bytes)' },
      { lines: [6, 6], label: 'Query label.size() and print 6' }
    ],
    columns: ['String', 'Characters at 0..size-1', 'size()', 'empty()?'],
    rows: [
      ['"Room A"', 'R, o, o, m, space, A', '6', 'false'],
      ['"Lab 2"', 'L, a, b, space, 2', '5', 'false'],
      ['""', '(none)', '0', 'true']
    ],
    experiment: {
      prompt: 'Compare == content equality, lexicographical < ordering, and empty string sizes.',
      inputs: [
        {
          id: 'string-equality-and-order',
          label: 'Content equality == and lexicographical "Room 10" < "Room 2"',
          code: cppProgram('std::string a = "Room ";\na += "A";\nstd::string b = "Room A";\nstd::cout << (a == b) << " " << (std::string("Room 10") < std::string("Room 2")) << "\\n";', ['string']),
          observed: '1 1',
          explanation: 'std::string == compares character contents even when built separately (1), and < compares byte-by-byte so "Room 10" < "Room 2".'
        },
        {
          id: 'spaces-and-empty-size',
          label: 'Measure " " vs "" with size() and empty()',
          code: cppProgram('std::string space = " ", blank = "";\nstd::cout << space.size() << ":" << space.empty() << " " << blank.size() << ":" << blank.empty() << "\\n";', ['string']),
          observed: '1:0 0:1',
          explanation: 'A single space has size 1 and is NOT empty; only "" has size 0 and empty() == true.'
        }
      ]
    },
    reflection: {
      question: 'Why does "Room 10" sort before "Room 2" under std::string < comparison?',
      answer: 'Lexicographical comparison inspects characters left to right until the first mismatch: at index 5, character \'1\' has a smaller ASCII code than \'2\'.'
    }
  }),
  lesson('records-lines', 'Read a full line containing spaces', [
    'Suppose input contains "West Bench" and you write std::cin >> label;—C++ reads only "West" and leaves " Bench" waiting in the stream! Even trickier: reading std::cin >> count; followed immediately by std::getline(std::cin, label); reads an empty string "" instead of the next line.',
    'Model std::cin as an unread byte cursor over an input buffer (SL.io.3). Formatted extraction (>>) skips leading whitespace and stops at the VERY FIRST space or newline, leaving the trailing \'\\n\' sitting right in front of the cursor. std::getline(std::cin, label) reads every character—including spaces—up through the next \'\\n\', consuming and discarding that \'\\n\'.',
    'Because >> stops before \'\\n\', mixing >> and getline causes getline to swallow the leftover newline as an empty line. Consume remaining whitespace first with std::cin >> std::ws before calling std::getline.'
  ], example(cppProgram('std::string label;\nstd::getline(std::cin, label);\nstd::cout << label;', ['string']), 'West Bench', { input: 'West Bench\n' }),
  { ...choice('cp-records-lines', 'records-lines', 'Which call reads all of "West Bench" in one operation?', ['std::cin >> label', 'std::getline(std::cin, label)'], 1, 'getline reads through the newline, keeping the space between words.'),
    mistakes: { 0: 'std::cin >> label stops at the first whitespace character, reading only "West" and leaving " Bench" unread.' } }, {
    predict: 'Given input "West Bench\\n", where does std::getline stop compared to std::cin >> ?',
    subgoals: [
      { lines: [5, 6], label: 'Declare std::string label and read entire line through \\n' },
      { lines: [7, 7], label: 'Print complete label with internal space preserved' }
    ],
    columns: ['Operation on "West Bench\\n"', 'label holds', 'Left in stream'],
    rows: [
      ['std::cin >> label', '"West"', '" Bench\\n"'],
      ['std::getline(std::cin, label)', '"West Bench"', '(empty — \\n consumed)']
    ],
    experiment: {
      prompt: 'Compare >> vs std::getline on "West Bench" and see how >> count traps getline unless std::ws skips the newline.',
      inputs: [
        {
          id: 'extract-vs-getline-spaces',
          label: 'std::cin >> stops at space while std::getline reads "West Bench"',
          code: cppProgram('std::string first, rest;\nstd::cin >> first;\nstd::getline(std::cin >> std::ws, rest);\nstd::cout << "[" << first << "]|[" << rest << "]\\n";', ['string']),
          execution: { input: 'West Bench\n' },
          observed: '[West]|[Bench]',
          explanation: '>> stops at the space after "West", leaving " Bench\\n" in the buffer for the rest of the line.'
        },
        {
          id: 'mixed-newline-trap-vs-ws',
          label: '>> count leaves \\n for getline unless std::ws clears it',
          code: cppProgram('int count{};\nstd::string trapped, fixed;\nstd::cin >> count;\nstd::getline(std::cin, trapped);\nstd::getline(std::cin >> std::ws, fixed);\nstd::cout << count << " trapped=[" << trapped << "] fixed=[" << fixed << "]\\n";', ['string']),
          execution: { input: '2\nWest Bench\n' },
          observed: '2 trapped=[] fixed=[West Bench]',
          explanation: 'The first getline immediately hit the leftover \\n after 2 and read ""; std::ws skipped any whitespace/newline before reading "West Bench".'
        }
      ]
    },
    reflection: {
      question: 'If a file alternates a label line ("Blue Room") and an integer line ("4"), why is reading BOTH lines with std::getline + std::stoi safer than mixing getline and >> ?',
      answer: 'Using std::getline for every line keeps the stream cursor cleanly advancing line by line, never leaving trailing newlines behind between records.'
    }
  }),
  lesson('records-scan', 'Scan a vector of records by named fields', [
    'Keeping labels in one vector and minutes in a second parallel vector looks simple until sorting or deleting from one leaves the other out of sync! And calling entries.front() on an empty collection invokes undefined behaviour.',
    'A C++ struct bundles heterogeneous fields into one typed value: struct Entry { std::string label; int minutes; }; locks each label to its duration inside a single std::vector<Entry> slot (SL.con.1–SL.con.3). Read fields with dot notation (entry.label, entry.minutes), and scan read-only via for (const auto& entry : entries) so strings are never copied per iteration (F.16).',
    'Before calling front() or indexing [0], guard with if (entries.empty()) return ...;. When finding the earliest tied maximum, store the whole Entry best = entries.front(); and update only on strict entry.minutes > best.minutes.'
  ], example(records + 'int main() {\n    std::vector<Entry> entries{{"Room A", 12}, {"Room B", 5}};\n    int total = 0;\n    for (const auto& entry : entries) total += entry.minutes;\n    std::cout << total;\n}', '17'),
  short('cp-records-fields', 'records-scan', 'Which expression reads the label field of entry?', 'entry.label', 'The dot selects a named field on this record.'), {
    predict: 'Trace entry.minutes across {"Room A", 12} and {"Room B", 5}. What happens if entries is empty?',
    subgoals: [
      { lines: [6, 7], label: 'Build vector of Entry structs and initialize total = 0' },
      { lines: [8, 8], label: 'Read entry.minutes via const auto& without copying strings' },
      { lines: [9, 9], label: 'Print summed minutes (17)' }
    ],
    columns: ['Entry', 'entry.label', 'entry.minutes', 'total after'],
    rows: [
      ['entries[0]', '"Room A"', '12', '12'],
      ['entries[1]', '"Room B"', '5', '17'],
      ['entries{} (empty)', '(0 visits)', '—', '0']
    ],
    experiment: {
      prompt: 'Test empty-vector guarding and strict > tie preservation for earliest longest record.',
      inputs: [
        {
          id: 'empty-records-guard',
          label: 'Guard empty vector before front() while returning "" or 0',
          code: records + 'std::string longest(const std::vector<Entry>& entries) {\n    if (entries.empty()) return "";\n    Entry best = entries.front();\n    for (const auto& e : entries) if (e.minutes > best.minutes) best = e;\n    return best.label;\n}\nint main() {\n    std::cout << "[" << longest({}) << "] [" << longest({{"Room B", 30}, {"Room A", 30}}) << "]\\n";\n}',
          observed: '[] [Room B]',
          explanation: 'empty() avoids UB on {}, and strict > preserves the earliest tied winner "Room B" over "Room A".'
        },
        {
          id: 'tie-gt-vs-ge',
          label: 'Strict > keeps first tie while >= overwrites with later tie',
          code: records + 'int main() {\n    std::vector<Entry> e{{"Room B", 30}, {"Room A", 30}};\n    Entry first = e[0], last = e[0];\n    for (const auto& r : e) { if (r.minutes > first.minutes) first = r; if (r.minutes >= last.minutes) last = r; }\n    std::cout << first.label << " vs " << last.label << "\\n";\n}',
          observed: 'Room B vs Room A',
          explanation: 'Using >= replaces "Room B" when "Room A" ties at 30; strict > keeps the earliest record.'
        }
      ]
    },
    reflection: {
      question: 'Why is for (const auto& entry : entries) preferred over for (Entry entry : entries) when scanning Entry records?',
      answer: 'Each Entry contains a std::string; const auto& reads each element in place without allocating string copies on every pass (F.16).'
    }
  })
], cppBridgeBank, [
  short('q-records-size', 'records-string', 'What is the size of the ASCII string "Bay 3"?', 5, 'Each character and the space contributes one.'),
  { ...choice('q-records-input', 'records-lines', 'You read a number with >> and then call getline on the same line. What may the first getline read?', ['The remainder of the current line, which could be empty.', 'The entire next record automatically.'], 0, 'The newline can still be waiting after formatted input.'),
    mistakes: { 1: '>> leaves the trailing newline behind, so the next getline stops at that newline before ever reaching the next record.' } },
  short('q-records-member', 'records-scan', 'Type the expression for the minutes field of record booking.', 'booking.minutes', 'Use the record variable, a dot, and the field name.'),
  cppQuiz,
  { ...choice('q-records-together', 'records-scan', 'What does a vector<Entry> keep together?', ['Only labels', 'Each label and its minutes', 'Only durations'], 1, 'The fields travel together as one struct value.'),
    mistakes: { 0: 'Each Entry struct carries both label and minutes fields together.', 2: 'Each Entry struct carries both label and minutes fields together.' } }
])

export const pythonBridgeUnit = unit('python-bridge-unit', 'Python bridge', [py])
export const cppBridgeUnit = unit('cpp-bridge-unit', 'C++ bridge', [cpp, cppTallySkill.id])

