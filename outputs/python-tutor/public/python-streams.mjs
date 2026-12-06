import { chapter, choice, short } from './studio-defs.mjs'
import { activity, assessedUnit, coding, lesson, worked } from './python-cs-defs.mjs'
import { drills } from './python-practice-pilot.mjs'

const cursor = {
  id: 'python-stream-cursor', title: 'Follow an input stream',
  summary: 'Distinguish a reusable collection from one traversal, and trace a read through early stop and exhaustion.',
  requires: ['loops', 'lists']
}
const processing = {
  id: 'python-stream-processing', title: 'Turn text into a checked report',
  summary: 'Separate parsing from accumulation, recover from a malformed line, and verify what the report preserves.',
  requires: [cursor.id, 'python-testable-functions']
}
const exhaustId = 'py-stream-exhaustion'
const resumeId = 'py-stream-resume'
const boundaryId = 'py-stream-file-boundary'
const parseId = 'py-stream-parse'
const recoverId = 'py-stream-recover'
const reportId = 'py-stream-report'
const one = (input, want, label) => [[input], want, label]

const exhaustion = lesson(exhaustId, 'Tell a reusable source from a used-up iterator', [
  'Suppose a preview reads three entries from an incoming log, and a later report tries to read that same variable again. Looping twice over a Python list prints all three entries both times, yet looping twice over a generator prints the entries once and then silently hands the second loop an empty []. Why did the second pass vanish when nobody mutated the underlying rows list?',
  'Separate a replayable iterable from a one-way iterator. A list holds its elements in storage and gives each for loop a brand-new traversal cursor starting at index 0. By contrast, a generator expression such as (row for row in rows) is itself a single-use iterator: each step advances one shared cursor until no item remains, after which any further request hits exhaustion.',
  'Picture the cursor sitting between items rather than holding its own copy of the sequence. Assigning mirror = scan merely creates a second name for the exact same cursor, so exhausting mirror exhausts scan too—while rows stays untouched and an empty [] finishes cleanly on every pass.'
], `rows = ["north", "east", "west"]
scan = (row for row in rows)
print("first", list(scan))
print("second", list(scan))
print("source", rows)`, "first ['north', 'east', 'west']\nsecond []\nsource ['north', 'east', 'west']",
short('cp-py-stream-exhaustion', exhaustId, 'Start with one new generator over four rows. After list(scan) finishes, how many items will a for loop over the same scan visit?', 0,
  'The first traversal exhausted that iterator. Another traversal of the original list would start fresh.'),
'Predict the second output. Then change the last print to list(row for row in rows) and predict again.',
{
  subgoals: [
    { lines: [1, 2], label: 'Bind reusable list rows and one-shot generator scan', note: 'Generator expressions produce a single-pass iterator.' },
    { lines: [3, 4], label: 'Exhaust scan in list(scan), then inspect second pass' },
    { lines: [5, 5], label: 'Verify original list rows stays intact' }
  ],
  columns: ['Expression', 'Cursor before -> after', 'Result'],
  rows: [
    ['list(scan) (1st pass)', 'before index 0 -> past end', "['north', 'east', 'west']"],
    ['list(scan) (2nd pass)', 'past end -> past end', '[] (already exhausted)'],
    ['rows', 'reusable source list', "['north', 'east', 'west']"]
  ],
  walkthrough: {
    id: 'walk-py-stream-exhaustion',
    title: 'Track the one-way cursor across two passes and the original list',
    purpose: 'Contrast an exhausted generator cursor with the unchanged backing list.',
    code: [
      'rows = ["north", "east", "west"]',
      'scan = (row for row in rows)',
      'print("first", list(scan))',
      'print("second", list(scan))',
      'print("source", rows)'
    ],
    steps: [
      { title: 'Create list rows and generator scan', line: 2,
        memory: [{ label: 'rows', value: '["north", "east", "west"]' }, { label: 'scan cursor', value: 'before "north" (3 unread)' }],
        note: 'scan does not copy rows; it holds one forward cursor parked before the first item.' },
      { title: 'First pass drains scan to the end', line: 3,
        memory: [{ label: 'first', value: '["north", "east", "west"]', tag: 'updated' }, { label: 'scan cursor', value: 'exhausted (0 unread)', tag: 'changed' }],
        note: 'list(scan) pulls every item until StopIteration ends the traversal.' },
      { title: 'Second pass on scan receives []', line: 4,
        memory: [{ label: 'second', value: '[]', tag: 'updated' }, { label: 'scan cursor', value: 'still exhausted' }],
        note: 'An exhausted iterator never rewinds; the second loop starts at the end and sees zero items.' },
      { title: 'Original list rows remains reusable', line: 5,
        memory: [{ label: 'rows', value: '["north", "east", "west"]' }, { label: 'new gen', value: 'starts at "north"' }],
        note: 'rows can still supply a fresh iterator for any future loop or generator.' }
    ]
  },
  experiment: {
    prompt: 'Test aliased generator names, recreating a fresh generator per pass, and empty input.',
    inputs: [
      { id: 'aliased-generator', label: 'Two names bound to one generator share exhaustion',
        code: `rows = ["north", "east", "west"]
scan = (row for row in rows)
mirror = scan
print("via scan:", list(scan))
print("via mirror:", list(mirror))`,
        observed: "via scan: ['north', 'east', 'west']\nvia mirror: []",
        explanation: 'mirror = scan binds a second name to the same iterator object rather than copying it, so draining scan empties mirror too.' },
      { id: 'fresh-generator-each-pass', label: 'Rebuild a fresh generator vs reuse the exhausted one',
        code: `rows = ["north", "east", "west"]
print("pass 1:", list(row for row in rows))
print("pass 2:", list(row for row in rows))`,
        observed: "pass 1: ['north', 'east', 'west']\npass 2: ['north', 'east', 'west']",
        explanation: 'Evaluating (row for row in rows) a second time constructs a brand-new cursor starting before "north".' },
      { id: 'empty-source', label: 'Empty input finishes both passes cleanly',
        code: `rows = []
scan = (row for row in rows)
print("first:", list(scan), "second:", list(scan))`,
        observed: 'first: [] second: []',
        explanation: 'When the source is empty, both the first and second traversals return [] without raising an error.' }
    ]
  },
  reflection: {
    question: 'Why does writing mirror = scan fail to let mirror replay a generator after scan is exhausted?',
    answer: 'Assignment only binds another name to the exact same iterator object, so both names share one cursor. Only a replayable collection like rows or a newly constructed generator begins again at the start.'
  }
})

const resume = lesson(resumeId, 'Find the first unread item after an early stop', [
  'Suppose a preview function reads a generator until it spots the marker "BEGIN" and returns immediately so the caller can process the body. Surprisingly, the caller’s loop starts at "bay 2"—never seeing "BEGIN" at all, even though the preview broke before printing or saving a body row.',
  'Why did "BEGIN" disappear? A for loop asks the iterator for its next item before the loop body runs. Testing if row == "BEGIN": break happens only after "BEGIN" has already been pulled past the cursor, so breaking stops the first loop while leaving the shared cursor parked directly before "bay 2".',
  'Because two variable names or a helper parameter can share that exact iterator, document stream ownership in the function contract: state whether the helper consumes through the sentinel, pass a replayable list when two full scans are needed, and verify the edge case where the sentinel is absent and the first loop drains the entire stream.'
], `rows = ["header", "BEGIN", "bay 2", "bay 4"]
scan = (row for row in rows)
for row in scan:
    if row == "BEGIN":
        print("stopped at", row)
        break
for row in scan:
    print("remaining", row)`, 'stopped at BEGIN\nremaining bay 2\nremaining bay 4',
{ ...choice('cp-py-stream-resume', resumeId, 'Pass a generator over ["L", "CUT", "R"] to a helper that reads through CUT and returns. What is the next item available to its caller?', ['L', 'CUT', 'R', 'No item'], 2,
  'The helper has already received CUT. R is still unread on the same iterator.'),
mistakes: {
  0: 'L was the first item read and discarded before the helper reached CUT.',
  1: 'The helper loop had to consume CUT from the iterator before checking whether to break on it.',
  3: 'Stopping at CUT leaves the trailing item R unread on the iterator.'
} },
'Predict whether BEGIN appears under remaining. Try removing BEGIN from the input.',
{
  subgoals: [
    { lines: [1, 2], label: 'Construct one-way generator scan over header and body' },
    { lines: [3, 6], label: 'Consume rows through sentinel "BEGIN", then break early' },
    { lines: [7, 8], label: 'Continue reading unread suffix from the same iterator' }
  ],
  columns: ['After this action', 'Consumed in order', 'Still unread'],
  rows: [
    ['Create the generator', 'None', 'header, BEGIN, bay 2, bay 4'],
    ['Visit header', 'header', 'BEGIN, bay 2, bay 4'],
    ['Receive BEGIN and break', 'header, BEGIN', 'bay 2, bay 4'],
    ['Finish the second loop', 'header, BEGIN, bay 2, bay 4', 'None']
  ],
  experiment: {
    prompt: 'See what happens when the sentinel is missing, and watch a helper advance its caller’s iterator.',
    inputs: [
      { id: 'missing-sentinel', label: 'Absent sentinel drains entire stream in loop 1',
        code: `rows = ["header", "bay 2", "bay 4"]
scan = (row for row in rows)
for row in scan:
    if row == "BEGIN":
        print("stopped at", row)
        break
print("remaining after first loop:", list(scan))`,
        observed: 'remaining after first loop: []',
        explanation: 'Without "BEGIN", the first loop never breaks early and reads to exhaustion, leaving [] for the caller.' },
      { id: 'helper-advances-caller', label: 'Helper breaking on BEGIN advances caller iterator',
        code: `def skip_until_marker(stream, marker):
    for row in stream:
        if row == marker:
            return True
    return False

rows = ["header", "BEGIN", "bay 2", "bay 4"]
scan = (row for row in rows)
print("found marker:", skip_until_marker(scan, "BEGIN"))
print("caller sees:", list(scan))`,
        observed: "found marker: True\ncaller sees: ['bay 2', 'bay 4']",
        explanation: 'Passing scan shares the caller’s cursor: the helper consumes "header" and "BEGIN", so the caller resumes at "bay 2".' }
    ]
  },
  reflection: {
    question: 'When a helper reads an iterator until a marker and returns, what must its contract clarify so callers are not surprised?',
    answer: 'The contract must state that the helper consumes items from the caller’s iterator through the marker itself, leaving only strictly later items unread—or none if the marker never appeared.'
  }
})

const boundary = lesson(boundaryId, 'Keep a blank line separate from end of input', [
  'Why does stopping a file loop on a blank line "\\n" silently lose every reading that follows, while filtering blanks before numbering shifts later line numbers down? Opening a text file yields strings one physical line at a time, typically ending in "\\n". A blank line is still a yielded string item—often "\\n" or " \\t\\n"—whereas end of input is the absence of any further item from the iterator.',
  'Number physical lines first with enumerate(lines, 1) before deciding whether a line is blank using not line.strip(). An unterminated final line with no trailing newline still yields cleanly as its own line, and visible text such as "0" is nonblank because strip() leaves "0" intact.',
  'Outside this editor, wrap file reading in with open("readings.txt", encoding="utf-8") as lines: so Python closes the handle even on error and decodes UTF-8 bytes into characters (note UTF-8 byte count differs from character length). Writing functions against any iterable of line strings lets plain fixture lists test blank lines, empty input, and unterminated tails directly.'
], String.raw`lines = (line for line in ["bay 2\n", "\n", "bay 4"])
for number, line in enumerate(lines, 1):
    print(number, repr(line), "blank" if not line.strip() else "data")`,
String.raw`1 'bay 2\n' data
2 '\n' blank
3 'bay 4' data`,
short('cp-py-stream-file-boundary', boundaryId, 'A line source yields "a\\n", "\\n", then "b" and ends. How many times does the loop body run?', 3,
  'All three strings are items. End of iteration adds no fourth visit.'),
'The middle string has no visible letters. Predict whether enumerate counts it, and what number the last line gets.',
{
  subgoals: [
    { lines: [1, 1], label: 'Build line stream with newline, blank line, and unterminated tail' },
    { lines: [2, 3], label: 'Attach 1-based physical line number before testing line.strip()' }
  ],
  columns: ['Physical line #', 'Raw string', 'line.strip()', 'Meaning'],
  rows: [
    ['1', "'bay 2\\n'", "'bay 2'", 'Nonblank data line'],
    ['2', "'\\n'", "''", 'Blank item; continue, not EOF'],
    ['3', "'bay 4'", "'bay 4'", 'Unterminated final line still counts']
  ],
  experiment: {
    prompt: 'Expose the break-on-blank bug, premature filtering before enumerate, and visible "0" lines.',
    inputs: [
      { id: 'break-on-blank-trap', label: 'Bug: breaking on blank line drops trailing data',
        code: String.raw`lines = ["bay 2\n", "\n", "bay 4"]
kept = []
for number, line in enumerate(lines, 1):
    if not line.strip():
        break
    kept.append((number, line.strip()))
print("stopped at blank:", kept)`,
        observed: "stopped at blank: [(1, 'bay 2')]",
        explanation: 'Using break instead of continue treats line 2 ("\\n") as end of file and silently discards line 3 ("bay 4").' },
      { id: 'filter-before-enumerate', label: 'Bug: filtering blanks before enumerate shifts line numbers',
        code: String.raw`raw = ["bay 2\n", "\n", "bay 4"]
nonblank = (line for line in raw if line.strip())
for number, line in enumerate(nonblank, 1):
    print(number, line.strip())`,
        observed: '1 bay 2\n2 bay 4',
        explanation: 'Filtering before numbering renumbers physical line 3 ("bay 4") to 2, corrupting any line-number diagnostics.' },
      { id: 'zero-is-not-blank', label: 'String "0\\n" and empty [] edge cases',
        code: String.raw`for number, line in enumerate(["0\n", " \t\n"], 1):
    print(number, "blank?" if not line.strip() else "data")
print("empty count:", sum(1 for _ in []))`,
        observed: '1 data\n2 blank?\nempty count: 0',
        explanation: '"0\\n" strips to "0" (truthy, not blank), while " \\t\\n" strips to "" (blank) and empty [] runs zero iterations.' }
    ]
  },
  reflection: {
    question: 'Why does filtering blanks before calling enumerate(lines, 1) break diagnostic reports even though totals stay unchanged?',
    answer: 'Totals ignore blank lines, but error diagnostics must name the physical 1-based line position in the source so a reader can open the file and find the offending row immediately.'
  }
})

const parse = lesson(parseId, 'Turn one line into a typed record', [
  'Why does unpacking label, amount = line.split() work cleanly on "  Mesa   -2  " yet crash with ValueError on "Upper Mesa 4" or "Mesa"—while "Mesa 3.5" passes a two-field check yet still fails integer conversion? Raw text lines mix spacing, shape mistakes, and unparsed numbers that must be checked in strict stages.',
  'Think of a parser as the contract boundary between untrusted text and typed data. Calling line.split() with no separator strips outer whitespace and splits on arbitrary runs of spaces or tabs. Always verify len(fields) == 2 before unpacking into label, amount, then apply int(amount) to obtain a number ready for arithmetic.',
  'Be explicit about what this contract accepts and rejects: valid lines carry exactly one whitespace-free label and one integer string accepted by int() (including signs like "-2" and digit underscores like "+1_000"). Blank lines (len == 0), missing values, multiword labels, trailing extra tokens, and decimals like "3.5" must all be rejected rather than truncated by slicing fields[:2].'
], `line = "  Mesa   -2  "
fields = line.split()
if len(fields) == 2:
    label, amount = fields
    print(label, int(amount) + 5)
else:
    print("wrong field count")`, 'Mesa 3',
{ ...choice('cp-py-stream-parse', parseId, 'Which input has the right number of fields but fails integer conversion?', ['Mesa', 'Mesa 3.5', 'Mesa -3', 'Mesa 3 extra'], 1,
  'There are two fields, but int("3.5") raises ValueError. Missing and extra fields fail the shape check first.'),
mistakes: {
  0: '"Mesa" splits into only one field, failing len(fields) == 2 before int() runs.',
  2: '"Mesa -3" has two fields and int("-3") succeeds cleanly as -3.',
  3: '"Mesa 3 extra" has three fields, failing the shape check before integer conversion.'
} },
'Replace the line with "Upper Mesa 4". Predict which check fails before running it.',
{
  subgoals: [
    { lines: [1, 2], label: 'Tokenize raw line on whitespace runs via line.split()' },
    { lines: [3, 5], label: 'Check len(fields) == 2 before unpacking and converting int(amount)' },
    { lines: [6, 7], label: 'Reject wrong field counts before conversion runs' }
  ],
  columns: ['Input line', 'line.split()', 'len == 2?', 'int(field[1])', 'Outcome'],
  rows: [
    ['"  Mesa   -2  "', "['Mesa', '-2']", 'True', '-2', 'Valid -> Mesa 3'],
    ['"Upper Mesa 4"', "['Upper', 'Mesa', '4']", 'False', 'not run', 'wrong field count'],
    ['"Mesa 3.5"', "['Mesa', '3.5']", 'True', 'ValueError', 'fails integer conversion'],
    ['"   "', '[]', 'False', 'not run', 'wrong field count (blank)']
  ],
  experiment: {
    prompt: 'Compare slicing fields[:2] against checking len(fields) == 2, and separate shape errors from int() errors.',
    inputs: [
      { id: 'slice-hides-extra-token', label: 'Bug: slicing fields[:2] silently accepts trailing tokens',
        code: `for raw in ["Mesa 3 extra", "Upper Mesa 4", "Mesa"]:
    sliced = raw.split()[:2]
    exact = raw.split()
    print(repr(raw), "-> slice len2?:", len(sliced) == 2, "| exact len2?:", len(exact) == 2)`,
        observed: "'Mesa 3 extra' -> slice len2?: True | exact len2?: False\n'Upper Mesa 4' -> slice len2?: True | exact len2?: False\n'Mesa' -> slice len2?: False | exact len2?: False",
        explanation: 'Slicing [:2] throws away the third token instead of rejecting malformed lines; checking len(fields) == 2 enforces the exact two-field contract.' },
      { id: 'shape-vs-conversion', label: 'Distinguish field-count failure from integer ValueError',
        code: `def classify(line):
    fields = line.split()
    if len(fields) != 2:
        return "shape-error"
    try:
        return [fields[0], int(fields[1])]
    except ValueError:
        return "int-error"

for sample in ["Mesa", "Upper Mesa 4", "Mesa 3.5", "Mesa +1_000", "   "]:
    print(repr(sample), "->", classify(sample))`,
        observed: "'Mesa' -> shape-error\n'Upper Mesa 4' -> shape-error\n'Mesa 3.5' -> int-error\n'Mesa +1_000' -> ['Mesa', 1000]\n'   ' -> shape-error",
        explanation: 'Only "Mesa 3.5" reaches int(); single-field, three-field, and whitespace-only lines fail the shape guard first.' }
    ]
  },
  reflection: {
    question: 'Why does "Upper Mesa 4" fail the two-field contract even though it contains a single valid integer at the end?',
    answer: 'split() has no quoting or column separator to distinguish a multiword label from an extra data field, so the parser enforces exactly two whitespace-separated tokens to keep field boundaries unambiguous.'
  }
})

const parseBody = `fields = line.split()
if len(fields) != 2:
    return None
label, value = fields
try:
    amount = int(value)
except ValueError:
    return None
return [label, amount]`
const parserExample = 'def parse_reading(line):\n' + parseBody.split('\n').map(line => '    ' + line).join('\n')

const recover = lesson(recoverId, 'Recover at the operation whose failure you expect', [
  'Wrap an entire list comprehension in one try/except ValueError, and a single "oak ?" silently erases valid lines on both sides. Wrap the whole update loop in a bare except:, and a programming typo like a KeyError masquerades as bad input. Worse, writing if reading[1]: treats valid "oak 0" as missing.',
  'Isolate fault recovery strictly around the one operation expected to fail on bad text: int(value) inside parse_reading(line). When int(value) raises ValueError, Python skips the rest of the try suite and runs except ValueError: return None, leaving valid integers—including 0 and negatives—intact as [label, amount].',
  'Separating row parsing (returning None vs [label, amount]) from loop policy lets callers log, skip, or abort per row while checking reading is None rather than truthiness, and lets unexpected KeyError or decode failures surface immediately.'
], `${parserExample}

for line in ["oak 0", "oak ?", "oak -2"]:
    print(parse_reading(line))`, "['oak', 0]\nNone\n['oak', -2]",
coding('cp-py-stream-recover', recoverId,
  'Finish amount_or_none(field). The input is a string. Return int(field) when conversion succeeds, including zero. Return None if int raises ValueError.',
  'amount_or_none(field)', 'try:\n    return int(field)\nexcept ValueError:\n    return None',
  [one('?', null, 'Invalid integer'), one('0', 0, 'Valid zero'), one(' -6 ', -6, 'Signed amount with spaces'), one('3.5', null, 'Fractional text')],
  'A narrow try/except distinguishes the failed conversion from the valid integer zero.', 'return int(field)'),
'Mark which pass enters except. Why does a failed conversion not stop the last line from being processed?',
{
  subgoals: [
    { lines: [1, 5], label: 'Validate two fields and unpack label and raw value' },
    { lines: [6, 9], label: 'Guard only int(value) with ValueError -> None' },
    { lines: [10, 10], label: 'Return typed [label, amount] preserving zero and negatives' },
    { lines: [12, 13], label: 'Test zero, malformed ?, and negative value across calls' }
  ],
  columns: ['Input line', 'int(value)', 'except runs?', 'Returned result'],
  rows: [
    ['"oak 0"', '0', 'No', "['oak', 0] (valid zero kept)"],
    ['"oak ?"', 'raises ValueError', 'Yes', 'None (skip/report bad row)'],
    ['"oak -2"', '-2', 'No', "['oak', -2] (loop continues)"]
  ],
  walkthrough: {
    id: 'walk-py-stream-recover',
    title: 'Trace narrow try/except ValueError across zero, malformed, and negative rows',
    purpose: 'Follow control flow inside parse_reading when int(value) succeeds or jumps to except.',
    code: [
      'def parse_reading(line):',
      '    fields = line.split()',
      '    if len(fields) != 2:',
      '        return None',
      '    label, value = fields',
      '    try:',
      '        amount = int(value)',
      '    except ValueError:',
      '        return None',
      '    return [label, amount]'
    ],
    steps: [
      { title: 'Call 1 ("oak 0"): int("0") succeeds -> 0', line: 10,
        memory: [{ label: 'label', value: '"oak"' }, { label: 'amount', value: '0', tag: 'updated' }, { label: 'return', value: "['oak', 0]", tag: 'changed' }],
        note: 'Zero succeeds conversion; returning [label, 0] keeps it distinct from None.' },
      { title: 'Call 2 ("oak ?"): int("?") raises ValueError', line: 7,
        memory: [{ label: 'label', value: '"oak"' }, { label: 'value', value: '"?"' }, { label: 'exception', value: 'ValueError', tag: 'updated' }],
        note: 'Python aborts line 7 immediately and jumps to matching except ValueError on line 8.' },
      { title: 'Call 2 handles ValueError and returns None', line: 9,
        memory: [{ label: 'handler', value: 'except ValueError' }, { label: 'return', value: 'None', tag: 'changed' }],
        note: 'The function exits cleanly with None so the caller loop can continue to the next line.' },
      { title: 'Call 3 ("oak -2"): loop continues normally', line: 10,
        memory: [{ label: 'label', value: '"oak"' }, { label: 'amount', value: '-2', tag: 'updated' }, { label: 'return', value: "['oak', -2]", tag: 'changed' }],
        note: 'Recovery stayed local to Call 2, so "oak -2" parses cleanly without interference.' }
    ]
  },
  experiment: {
    prompt: 'Expose batch try/except loss, zero-truthiness drops, and overly broad exception handlers.',
    inputs: [
      { id: 'batch-try-drops-good-rows', label: 'Bug: wrapping whole batch in try/except drops valid rows',
        code: `raw = ["3", "?", "0", "-2"]
try:
    batch = [int(x) for x in raw]
except ValueError:
    batch = []

per_item = []
for x in raw:
    try:
        per_item.append(int(x))
    except ValueError:
        pass
print("batch try:", batch)
print("narrow try:", per_item)`,
        observed: 'batch try: []\nnarrow try: [3, 0, -2]',
        explanation: 'An outer try around the comprehension discards "3", "0", and "-2" on the first ValueError; per-item handling recovers cleanly.' },
      { id: 'zero-truthiness-trap', label: 'Bug: testing if amount: drops valid zero',
        code: `def parse_amount(text):
    try:
        return int(text)
    except ValueError:
        return None

for raw in ["0", "?", "-2"]:
    val = parse_amount(raw)
    print(raw, "-> truthy?:", bool(val), "| is not None?:", val is not None)`,
        observed: '0 -> truthy?: False | is not None?: True\n? -> truthy?: False | is not None?: False\n-2 -> truthy?: True | is not None?: True',
        explanation: 'Both 0 and None are falsy! Only checking val is not None separates valid integer 0 from failed parse None.' },
      { id: 'broad-except-hides-bug', label: 'Why broad except Exception masks a KeyError bug',
        code: `totals = {}
try:
    # Typo: reads missing key with [] instead of .get("oak", 0)
    totals["oak"] = totals["oak"] + 3
except Exception:
    print("broad handler hid KeyError as malformed input!")`,
        observed: 'broad handler hid KeyError as malformed input!',
        explanation: 'Catching Exception swallows a KeyError programming bug as if the data line were malformed; catching only ValueError around int() lets bugs surface.' }
    ]
  },
  reflection: {
    question: 'Explain why a KeyError during aggregation should not become a malformed-row diagnostic.',
    answer: 'The invalid integer is evidence about one row and can be logged locally. A KeyError in the update may be a program defect. Reporting it as bad input hides the cause and may produce incorrect partial totals.'
  }
})

const report = lesson(reportId, 'Update totals and diagnostics on the same pass', [
  'Try running one loop over a generator to sum valid rows and a second loop to collect malformed line numbers: the second loop silently returns bad = [] because the first pass already exhausted the cursor. Even in a single pass, filtering out blanks before enumerate shifts line 3’s error down to line 2.',
  'Maintain a single-pass prefix invariant on each visit: after reading physical lines 1 through k, totals holds exact signed balances for all valid records seen so far, and bad records every malformed nonblank line number in order. Number first with enumerate(lines, 1), skip blanks via continue, append number to bad when parse_reading returns None, and update totals[label] = totals.get(label, 0) + amount otherwise.',
  'Keep three edge contracts intact: labels remain case-sensitive ("bay" vs "BAY"), valid zero readings ("bay 0") and cancelling sums ("oak 3" + "oak -3") stay present in totals with value 0, and retaining only totals and bad avoids buffering every input line.'
], `${parserExample}

lines = (line for line in ["oak 3", "", "oak ?", "bay 0", "oak -3"])
totals = {}
bad = []
for number, line in enumerate(lines, 1):
    if not line.strip():
        continue
    reading = parse_reading(line)
    if reading is None:
        bad.append(number)
    else:
        label, amount = reading
        totals[label] = totals.get(label, 0) + amount
print(totals)
print(bad)`, "{'oak': 0, 'bay': 0}\n[3]",
short('cp-py-stream-report', reportId, 'Number these lines starting at 1: blank, "Bay 0", "Bay ?", "Bay -1". Which line number belongs in the diagnostics?', 3,
  'The blank line occupies position 1, and a valid zero contributes to the report. Only the failed conversion belongs in diagnostics.'),
'Before you run, predict which keys remain when two oak readings cancel and bay contributes zero.',
{
  subgoals: [
    { lines: [1, 10], label: 'Define narrow line parser returning None or [label, amount]' },
    { lines: [12, 14], label: 'Initialize one-shot stream, totals dict, and bad line list' },
    { lines: [15, 17], label: 'Attach 1-based physical line number before skipping blanks' },
    { lines: [18, 25], label: 'Route None to bad list or accumulate signed reading into totals' }
  ],
  columns: ['Line', 'Change to totals', 'Malformed lines so far'],
  rows: [
    ['1 · oak 3', 'oak = 3', 'None'],
    ['2 · blank', 'No change', 'None'],
    ['3 · oak ?', 'No change', '3'],
    ['4 · bay 0', 'bay = 0', '3'],
    ['5 · oak -3', 'oak = 0', '3']
  ],
  experiment: {
    prompt: 'Expose two-pass generator loss, premature blank filtering, and case-sensitive zero balances.',
    inputs: [
      { id: 'two-pass-exhausts-generator', label: 'Bug: two passes over a generator lose diagnostics',
        code: `${parserExample}

lines = (line for line in ["oak 3", "", "oak ?", "bay 0", "oak -3"])
totals = {}
for line in lines:
    r = parse_reading(line)
    if r is not None:
        totals[r[0]] = totals.get(r[0], 0) + r[1]

bad = [n for n, line in enumerate(lines, 1) if line.strip() and parse_reading(line) is None]
print("totals:", totals, "bad on pass 2:", bad)`,
        observed: "totals: {'oak': 0, 'bay': 0} bad on pass 2: []",
        explanation: 'The first loop exhausted the generator lines, so the second pass saw zero items and missed malformed line 3 completely.' },
      { id: 'filter-before-enumerate-report', label: 'Bug: filtering blanks before enumerate shifts line 3 to 2',
        code: `${parserExample}

raw = ["oak 3", "", "oak ?", "bay 0", "oak -3"]
bad = []
for number, line in enumerate((x for x in raw if x.strip()), 1):
    if parse_reading(line) is None:
        bad.append(number)
print("misnumbered bad lines:", bad)`,
        observed: 'misnumbered bad lines: [2]',
        explanation: 'Dropping the blank line before numbering shifted "oak ?" from physical line 3 to 2.' },
      { id: 'case-and-empty-edges', label: 'Case sensitivity and empty input stream',
        code: `${parserExample}

def run_report(rows):
    totals, bad = {}, []
    for num, line in enumerate(rows, 1):
        if not line.strip():
            continue
        r = parse_reading(line)
        if r is None:
            bad.append(num)
        else:
            totals[r[0]] = totals.get(r[0], 0) + r[1]
    return totals, bad

print("case:", run_report(["Bay 0", "bay 2", "bay -2"]))
print("empty:", run_report([]))`,
        observed: "case: ({'Bay': 0, 'bay': 0}, [])\nempty: ({}, [])",
        explanation: '"Bay" and "bay" stay distinct keys, both zero totals remain present, and empty input produces ({}, []).' }
    ]
  },
  reflection: {
    question: 'Why does {\'oak\': 0, \'bay\': 0} stay distinct from {} when no valid rows exist for \'elm\'?',
    answer: 'Zero is a legitimate station balance—whether from "bay 0" or cancelling readings +3 and -3—whereas absent keys like "elm" indicate that no valid reading for that station ever appeared.'
  }
})

const cursorBank = [
  worked(cursor, exhaustion, 'Why is the second traversal empty if rows is unchanged?',
    'The generator has its own progress. The list still holds all three rows, but that generator has yielded them already.'),
  activity(cursor, 'guided', 'Read past the first start marker', coding('py-stream-after-start', resumeId,
    'Complete after_start(rows). The list contains strings. Return a list of rows strictly after the first exact "START". Keep later markers as data. If the marker is absent, return an empty list.',
    'after_start(rows)', `scan = (row for row in rows)
for row in scan:
    if row == "START":
        break
return list(scan)`,
    [one(['log', 'START', 'START', 'ok'], ['START', 'ok'], 'Only the first marker stops the scan'), one(['ok'], [], 'No marker'),
      one(['START'], [], 'Marker at end'), one([], [], 'Empty log')],
    'The loop consumes the first marker before the caller collects the rest.',
    'scan = (row for row in rows)\nfor row in scan:\n    if row == "START":\n        pass  # Stop when the first marker has been consumed.\nreturn list(scan)')),
  activity(cursor, 'independent', 'Partition log rows at the first separator', coding('py-stream-partition', resumeId,
    'Write partition_log(rows). Return [prefix, remaining], both lists of strings. Split at the first exact "---" and exclude that separator. Keep any later separators in remaining. When the separator is absent, put every row in prefix. Leave the input list untouched.',
    'partition_log(rows)', `prefix = []
scan = (row for row in rows)
for row in scan:
    if row == "---":
        break
    prefix.append(row)
return [prefix, list(scan)]`,
    [one(['a', '---', '', '---', 'b'], [['a'], ['', '---', 'b']], 'First separator only'),
      one(['a', 'a'], [['a', 'a'], []], 'Absent separator and duplicates'), one(['---', 'b'], [[], ['b']], 'First row is separator'),
      one(['a', '---'], [['a'], []], 'Last row is separator'), one([], [[], []], 'No rows')],
    'Store the visited prefix until the separator is consumed, then collect the unread tail.')),
  activity(cursor, 'delayed', 'Find the next occupied seat after a vacancy', coding('py-stream-seat-after-gap', resumeId,
    'Write after_gap(seats). Seats are strings. The first exact empty string marks a gap. Return the first nonempty seat label strictly after that gap. Return None if the gap or the later occupied seat is missing.',
    'after_gap(seats)', `scan = (seat for seat in seats)
for seat in scan:
    if seat == "":
        break
for seat in scan:
    if seat != "":
        return seat
return None`, [one(['A', '', '', 'B', 'C'], 'B', 'Skip later gaps until occupied'), one(['A', 'B'], null, 'No gap'),
      one(['A', ''], null, 'Gap at end'), one(['', 'A'], 'A', 'Starts with gap'), one([], null, 'No seats')],
    'The gap and the first occupied seat after it are two search targets on the same traversal.')),
  activity(cursor, 'delayed', 'Count all physical lines even when a line is blank', coding('py-stream-layout-counts', boundaryId,
    'Write line_counts(lines). Return [line_count, blank_count]. A line is blank if strip() returns an empty string. Count every string once, including blank lines and a last line without a newline.',
    'line_counts(lines)', `total = blank = 0
for line in lines:
    total += 1
    if not line.strip():
        blank += 1
return [total, blank]`, [one(['heading\n', '\n', ' \t\n', 'last'], [4, 2], 'Physical lines and unterminated tail'),
      one([], [0, 0], 'Empty source'), one(['', '0'], [2, 1], 'Empty item and zero text')],
    'Increment total on every visit, then use a separate condition for blank lines.')),
  activity(cursor, 'delayed', 'Keep the first two checks and total the unread values', coding('py-stream-preview-total', exhaustId,
    'Write preview_and_total(readings). You receive a list of integers. Return [preview, remainder_sum], where preview contains the first two readings or all readings if fewer exist. Sum only the values after the preview. Repeated values are separate readings.',
    'preview_and_total(readings)', `scan = (value for value in readings)
preview = []
for value in scan:
    preview.append(value)
    if len(preview) == 2:
        break
return [preview, sum(scan)]`, [one([7, 7, 7, -2], [[7, 7], 5], 'Repeat across the boundary'),
      one([2, -3], [[2, -3], 0], 'Exactly two'), one([0], [[0], 0], 'Only one'), one([], [[], 0], 'Empty')],
    'The preview consumes its own values. The remaining sum starts at the third entry.')),
  activity(cursor, 'transfer', 'Count consecutive joins after the event starts', coding('py-stream-event-window', resumeId,
    'Write count_joins(events). Find the first exact "open". Then count consecutive "join" entries immediately after it. Stop at the first other entry. Return 0 if no open marker appears.',
    'count_joins(events)', `scan = (event for event in events)
for event in scan:
    if event == "open":
        break
count = 0
for event in scan:
    if event != "join":
        break
    count += 1
return count`, [one(['join', 'open', 'join', 'join', 'close', 'join'], 2, 'Count one contiguous window'),
      one(['open', 'open', 'join'], 0, 'A second open ends the window'), one(['join', 'close'], 0, 'Never opens'),
      one(['open', 'join'], 1, 'Window reaches the end'), one([], 0, 'No events')],
    'The second loop starts after the first open and ends as soon as the join run ends.'))
]

// Each case names the distinction it exposes, rather than the syntax used to solve it.
const reportCases = [
  one([' ', 'yard 0', 'yard ?', 'hall -2', 'hall -2', 'roof 8 extra', 'hall 4'],
    [{ yard: 0, hall: 0 }, [3, 6]], 'Physical positions, duplicate records, valid zero and cancellation'),
  one(['bay 5\n', '\n', '\tbay  -2', 'BAY 1'], [{ bay: 3, BAY: 1 }, []], 'Spacing, terminators and case-sensitive labels'),
  one(['solo', 'dock 2.5', '', 'dock'], [{}, [1, 2, 4]], 'Malformed without any valid rows'),
  one([], [{}, []], 'Empty input')
]
const reportBody = `totals = {}
bad = []
for number, line in enumerate(lines, 1):
    fields = line.split()
    if not fields:
        continue
    if len(fields) != 2:
        bad.append(number)
        continue
    label, value = fields
    try:
        amount = int(value)
    except ValueError:
        bad.append(number)
        continue
    totals[label] = totals.get(label, 0) + amount
return [totals, bad]`
const lineReport = 'Each input string is one physical line. Split using whitespace. Skip blank lines. Valid lines have exactly two fields: a case-sensitive label and a value accepted by int().'
const parseCases = [one('  east  -6\n', ['east', -6], 'Signed integer and whitespace'),
  one('east 0', ['east', 0], 'Valid zero'), one('east +1_000', ['east', 1000], 'Integer sign and digit separator'),
  one('east 4 extra', null, 'Extra field'), one('east ?', null, 'Invalid integer'),
  one('east', null, 'Missing value'), one(' ', null, 'Blank line')]
const processingBank = [
  worked(processing, report, 'Why do two zero-valued keys remain?', 'Bay has a valid zero reading. Oak has two valid readings that cancel. Neither key has missing data.'),
  activity(processing, 'guided', 'Complete the station parser', coding('py-stream-station-parser', parseId,
    'Complete station_pair(line). Return [label, amount] for a line with exactly two whitespace-separated fields when int() accepts the second field. Return None otherwise.',
    'station_pair(line)', parseBody, parseCases,
    'Check the number of fields, then try only the conversion. Return the label together with the resulting integer.',
    'fields = line.split()\nif len(fields) != 2:\n    return None\nlabel, value = fields\namount = int(value)\nreturn [label, amount]')),
  activity(processing, 'independent', 'Audit a station log', coding('py-stream-station-audit', reportId,
    'Write station_audit(lines). The checks supply a list of strings. ' + lineReport + ' Return [totals, bad_lines], where totals maps labels to signed sums and bad_lines lists the 1-based positions of malformed nonblank lines in order. Keep labels with a zero total and count repeated records.',
    'station_audit(lines)', reportBody, reportCases,
    'Number lines before handling blanks. On each nonblank visit, update one total or add one diagnostic.')),
  activity(processing, 'delayed', 'Count accepted label readings without losing zero', coding('py-stream-count-valid', recoverId,
    'Write count_valid(lines). ' + lineReport + ' Return the number of valid lines, counting repeat observations and valid zero.',
    'count_valid(lines)', `count = 0
for line in lines:
    fields = line.split()
    if len(fields) != 2:
        continue
    try:
        int(fields[1])
    except ValueError:
        continue
    count += 1
return count`, [one(['A 0', 'A -2', 'A -2', '', 'A 7 x', 'A ?'], 3, 'Zero and duplicates count'),
      one(['A', 'B 1.5'], 0, 'No valid readings'), one([], 0, 'Empty input')],
    'If conversion succeeds, the row counts regardless of the value.')),
  activity(processing, 'delayed', 'Keep malformed records with their original positions', coding('py-stream-diagnostic-rows', parseId,
    'Write diagnostic_rows(lines). ' + lineReport + ' Return [number, original_line] rows for malformed nonblank input. Use 1-based positions and preserve the strings exactly, including spaces and any newline.',
    'diagnostic_rows(lines)', `bad = []
for number, line in enumerate(lines, 1):
    fields = line.split()
    if not fields:
        continue
    if len(fields) == 2:
        try:
            int(fields[1])
        except ValueError:
            pass
        else:
            continue
    bad.append([number, line])
return bad`, [one([' ', ' A ? \n', 'B 0', 'B', 'B 1 extra'], [[2, ' A ? \n'], [4, 'B'], [5, 'B 1 extra']], 'Raw text and original positions'),
      one(['  B -3 ', ''], [], 'Only valid or blank lines'), one([], [], 'Empty input')],
    'Use split for deciding validity, and preserve the unchanged input string for the diagnostic.')),
  activity(processing, 'delayed', 'Give each station a count and its smallest value', coding('py-stream-station-minima', reportId,
    'Write station_minima(lines). ' + lineReport + ' Ignore malformed rows. Return a dictionary from label to [valid_count, minimum_value].',
    'station_minima(lines)', `result = {}
for line in lines:
    fields = line.split()
    if len(fields) != 2:
        continue
    label, text = fields
    try:
        value = int(text)
    except ValueError:
        continue
    count, smallest = result.get(label, [0, value])
    result[label] = [count + 1, min(smallest, value)]
return result`, [one(['A 5', 'A 6', 'B -2', 'B -8', 'B -8', 'C 0', 'B ?'],
      { A: [2, 5], B: [3, -8], C: [1, 0] }, 'Minimum uses real values and counts all valid rows'),
    one(['A ?', '  '], {}, 'No samples'), one([], {}, 'Empty input')],
    'Seed a new label’s minimum with its first valid value. A default of zero invents a reading.')),
  activity(processing, 'transfer', 'Classify delivery rows with two kinds of rejection', coding('py-stream-delivery-status', recoverId,
    'Write delivery_status(lines). Each string is one physical line. Skip blanks. A valid row has exactly two whitespace-separated fields: a case-sensitive item label and a nonnegative quantity accepted by int(). Return [totals, issues]. totals sums every valid delivery and keeps zero-quantity labels. issues contains [line_number, reason] rows in order, numbered from 1. Use "format" for wrong field count or failed conversion, and "negative" for an integer below zero.',
    'delivery_status(lines)', `totals = {}
issues = []
for number, line in enumerate(lines, 1):
    fields = line.split()
    if not fields:
        continue
    if len(fields) != 2:
        issues.append([number, "format"])
        continue
    item, raw = fields
    try:
        quantity = int(raw)
    except ValueError:
        issues.append([number, "format"])
        continue
    if quantity < 0:
        issues.append([number, "negative"])
    else:
        totals[item] = totals.get(item, 0) + quantity
return [totals, issues]`,
    [one(['bin 0', 'bin -2', '', 'bag ?', 'bag 2', 'bag 2', 'rack 1 extra'],
      [{ bin: 0, bag: 4 }, [[2, 'negative'], [4, 'format'], [7, 'format']]], 'Distinguish shape, conversion, domain and valid zero'),
    one(['P -0', 'p +2'], [{ P: 0, p: 2 }, []], 'Numeric sign and label case'), one([], [{}, []], 'Empty input')],
    'First parse the two fields. Only a successfully converted integer can fail the nonnegative rule.'))
]

// Test preservation where the public contract promises it.
const partition = cursorBank.find(task => task.id === 'py-stream-partition')
partition.tests = partition.tests.map(test => ({ ...test, preserveArgs: true }))

const extra = [
  ...drills(cursor.id, [
    [exhaustId, 'Modify', 'Count and sum a one-shot feed', 'count_and_sum_feed(readings)',
      'Return [number of readings, sum] for the signed integer values. Count each repeated or zero reading. The checks compare those two results. For the repair, keep the starter’s generator and trace how one loop updates both values.',
      'scan = (value for value in readings)\nreturn [len(list(scan)), sum(scan)]',
      'scan = (value for value in readings)\ncount = total = 0\nfor value in scan:\n    count += 1\n    total += value\nreturn [count, total]',
      [[[[5, 5, -2]], [3, 8], 'Repeated samples and a nonzero sum', 'Think about what remains for sum after list uses the generator.'],
        [[[0]], [1, 0], 'A valid zero', 'Every value adds one to the count.'],
        [[[]], [0, 0], 'No readings', 'Check both starting values.']],
      ['Where does the original code finish consuming scan?', 'Update both results before asking for the next value.'],
      'If you count with list(scan), the next consumer sees an exhausted iterator.'],
    [resumeId, 'Debug and test', 'Resume after a notice without replaying the header', 'announcements_after_header(rows)',
      'Return all strings after the first exact "DONE". When DONE is missing, return []. The starter previews the header correctly. Give a case that exposes what it does with the body.',
      'scan = (row for row in rows)\nfor row in scan:\n    if row == "DONE":\n        break\nreturn list(rows)',
      'scan = (row for row in rows)\nfor row in scan:\n    if row == "DONE":\n        break\nreturn list(scan)',
      [[[['header', 'DONE', 'body', 'DONE']], ['body', 'DONE'], 'Header must stay consumed', 'Which of rows and scan still has the header available?'],
        [[['header']], [], 'No separator', 'Without DONE the first loop exhausts scan.'],
        [[['DONE']], [], 'No body', 'The separator was already read.']],
      ['Which expression is a fresh traversal?', 'Return the remaining items of the iterator used by the preview.'],
      'Calling list on rows starts a fresh traversal. Calling it on scan asks for the unread tail.'],
    [boundaryId, 'Build', 'Index the blank lines in a log', 'blank_positions(lines)',
      'Return the 1-based positions of all whitespace-only or empty strings. Count the position of every item even if you do not return it.',
      'pass', 'return [number for number, line in enumerate(lines, 1) if not line.strip()]',
      [[[['name\n', '\n', '\t ', 'tail']], [2, 3], 'Whitespace counts as blank', 'Think about what strip returns for a newline.'],
        [[['', '0']], [1], 'Empty string and visible zero', 'Text containing the character 0 is not blank.'],
        [[[]], [], 'No lines', 'No position should be invented.']],
      ['Number before filtering.', 'Check the stripped line, then keep its original number.'],
      'Line positions come from the original source, including blank lines.']
  ]),
  ...drills(processing.id, [
    [parseId, 'Modify', 'Reject incomplete and overlong label rows', 'label_fields(line)',
      'Return the two raw whitespace-separated strings only when there are exactly two. Return None for any other field count. Do not convert the value in this exercise.',
      'return line.split()[:2]',
      'fields = line.split()\nreturn fields if len(fields) == 2 else None',
      [[[' Oak  -2 '], ['Oak', '-2'], 'Keep the raw value field', 'Return text and preserve the label case.'],
        [['Oak'], null, 'Too few fields', 'A single field fails the contract.'],
        [['Oak 1 extra'], null, 'Too many fields', 'Trimming away a field silently accepts a malformed row.'],
        [['\t'], null, 'No fields', 'Whitespace-only text splits to an empty list.']],
      ['Inspect the entire result of split before selecting fields.', 'Compare its length to exactly two.'],
      'A slice limits the output length but cannot enforce the input shape.'],
    [recoverId, 'Debug and test', 'Let a failed conversion leave the rest of the feed readable', 'keep_valid_amounts(fields)',
      'Given strings representing amounts, return a list of every successfully converted integer in order. Skip only failed conversions. Include signed values, repeated values, and zero. Construct an input that finds the starter’s bug before editing.',
      'try:\n    return [int(field) for field in fields]\nexcept ValueError:\n    return []',
      'values = []\nfor field in fields:\n    try:\n        value = int(field)\n    except ValueError:\n        continue\n    values.append(value)\nreturn values',
      [[[['3', '?', '0', '-1', '3']], [3, 0, -1, 3], 'Valid values on both sides', 'Recover within one visit so both neighboring values survive.'],
        [[['3.5', 'x']], [], 'No conversions succeed', 'Check that failures add no placeholder.'],
        [[[]], [], 'No input', 'There is nothing to convert.']],
      ['Which items are lost when the whole comprehension fails?', 'Try int for one item at a time.'],
      'Catching a conversion error outside a whole batch loses valid readings before and after it.'],
    [reportId, 'Build', 'Report occupied labels and rejected positions', 'occupancy_errors(lines)',
      lineReport + ' Return [labels, errors]. labels lists distinct valid labels in order of their first valid appearance, even for zero values. errors records the malformed nonblank physical positions in order, starting at 1.',
      'pass', `seen = {}
errors = []
for number, line in enumerate(lines, 1):
    fields = line.split()
    if not fields:
        continue
    if len(fields) == 2:
        try:
            int(fields[1])
        except ValueError:
            pass
        else:
            seen[fields[0]] = True
            continue
    errors.append(number)
return [list(seen), errors]`,
      [[[['A ?', '', 'B 0', 'A -1', 'B -2', 'C 1 extra']], [['B', 'A'], [1, 6]], 'Order starts at first valid row', 'The invalid A must not reserve a place before B.'],
        [[['\n', 'a 9', 'A 9']], [['a', 'A'], []], 'Keep case and skip a blank', 'Decide whether a and A are distinct under the contract.'],
        [[[]], [[], []], 'No rows', 'Start with no labels or errors.']],
      ['The 1-based index must survive filtering.', 'A dictionary records insertion order. Insert a label only after validation succeeds.'],
      'The output can keep one slot per accepted label. Record repeated bad positions individually and keep label order independent of invalid mentions.']
  ])
]

const chapters = [
  chapter(cursor, [exhaustion, resume, boundary], cursorBank, [
    short('q-py-stream-loop-again', exhaustId, 'A loop consumes all five items of a generator. How many items does a second loop over that same generator receive?', 0, 'The generator is exhausted.'),
    short('q-py-stream-physical-count', boundaryId, 'A file yields two blank lines, then a final nonblank line with no newline. How many lines does a for loop visit?', 3, 'A blank line and a final line without a newline are both items.'),
    choice('q-py-stream-when-read', resumeId, 'A generator yields red, blue, green. The first loop breaks at blue. A second loop starts on the same generator. What does it read?', ['blue and green', 'red, blue, and green', 'green only', 'nothing'], 2, 'The first loop already received blue before breaking.'),
    choice('q-py-stream-fresh', exhaustId, 'You need two complete visits over in-memory records. Which approach works?', ['Reuse the same exhausted generator', 'Loop twice over the original list', 'Assign the generator to a new name'], 1, 'The list supplies a fresh iterator to each loop. A new name can still refer to the same iterator.')
  ]),
  chapter(processing, [parse, recover, report], processingBank, [
    choice('q-py-stream-field-shape', parseId, 'Which line fails the field-count check before int even runs?', ['mid -4', 'mid 0', 'mid 2.5', 'mid 2 extra'], 3, 'There are three fields. mid 2.5 has two fields but fails integer conversion.'),
    choice('q-py-stream-keep-alert', recoverId, 'Where should the parser handle the expected ValueError from a bad integer string?', ['Around conversion to int', 'Around all reading, parsing, and reporting', 'Around every exception in the program'], 0, 'Handling the expected failure locally preserves the meaning of unrelated errors.'),
    short('q-py-stream-total-zero', reportId, 'Three valid lines say bay 4, bay -4, and bay 0. What total is stored under bay?', 0, 'The three records total zero. Bay still appears.'),
    short('q-py-stream-line-number', reportId, 'The source has a blank line, then Lab 3, then Lab unknown. What is the 1-based line number of Lab unknown?', 3, 'The blank line takes a position even though it does not affect totals.')
  ])
]

export const pythonStreams = {
  skills: [cursor, processing], chapters, bank: [...cursorBank, ...processingBank, ...extra],
  unit: assessedUnit('python-streams-unit', 'Text streams and reliable reports', chapters, [
    choice('qu-py-stream-source', exhaustId, 'You log the same generator under two variable names. One loop exhausts the first name. What does a loop over the second name see?', ['An exhausted iterator', 'A fresh iterator', 'The last item twice'], 0, 'The two names refer to the same generator.'),
    short('qu-py-stream-first-remaining', resumeId, 'A generator yields 5, 7, 9, 12. A loop breaks when the item is greater than 7. What is the first value read by a second loop over that generator?', 12, 'The first loop consumed 9 before testing the condition.'),
    choice('qu-py-stream-eof', boundaryId, 'What stops a text file loop at normal end of input?', ['A blank line', 'An item with no newline', 'No further item from the iterator'], 2, 'A blank line and an unterminated final line can both be yielded.'),
    choice('qu-py-stream-int', parseId, 'Which text represents a valid row in the two-field integer format?', ['north-west -3', 'north west 3', 'north-west -3.0', 'north-west'], 0, 'There are two fields and int accepts -3. The format does not allow a multiword label.'),
    choice('qu-py-stream-recovers', recoverId,
      'A row contains an invalid integer. Later an update raises KeyError. Which handling preserves the difference?',
      ['Log the invalid row using a conversion handler, and let the unexpected update error surface',
        'Count both as malformed rows and continue', 'Turn both errors into accepted zero readings'], 0,
      'The malformed field is a known row failure. The unexpected update failure has a different cause and may leave the report incomplete.'),
    coding('qu-py-stream-movement', reportId,
      'Write movement_summary(lines). ' + lineReport + ' Return [balance_by_shelf, rejected]. balance_by_shelf is a dictionary mapping each accepted label to the sum of its adjustments. Keep zero totals and count repeated rows. rejected is the number of malformed nonblank lines.',
      'movement_summary(lines)', reportBody.replace('return [totals, bad]', 'return [totals, len(bad)]'),
      [one(['A 3', 'A -3', '', 'B 0', 'A 1.5', 'B'], [{ A: 0, B: 0 }, 2], 'Keep zero totals and count only malformed rows'),
        one(['C +4', 'C +4', 'c 1'], [{ C: 8, c: 1 }, 0], 'Repeat observations and case-sensitive labels'),
        one(['C ?'], [{}, 1], 'Only malformed input'), one([], [{}, 0], 'Empty input')],
      'Keep one running balance per label and record one failure for each malformed nonblank line.')
  ])
}
