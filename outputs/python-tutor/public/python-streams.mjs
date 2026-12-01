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
  'Suppose a preview reads three entries from an incoming log. Can a later report visit those same entries? Two loops over a list each start a fresh traversal. Two loops over the same iterator share its progress. A loop obtains an iterator from its input and asks it for the next item until no item remains.',
  'The parenthesized expression (row for row in rows) creates a generator, one kind of iterator. For each request it yields the next row. After the first list(scan) has consumed every row, a later list(scan) is empty. The original list still holds all its rows.',
  'Think of a cursor between entries. This is a model of which item comes next. An iterator need not store a list or use a numeric position internally.'
], `rows = ["north", "east", "west"]
scan = (row for row in rows)
print("first", list(scan))
print("second", list(scan))
print("source", rows)`, "first ['north', 'east', 'west']\nsecond []\nsource ['north', 'east', 'west']",
short('cp-py-stream-exhaustion', exhaustId, 'Start with one new generator over four rows. After list(scan) finishes, how many items will a for loop over the same scan visit?', 0,
  'The first traversal exhausted that iterator. Another traversal of the original list would start fresh.'),
'Predict the second output. Then change the last print to list(row for row in rows) and predict again.')

const resume = lesson(resumeId, 'Find the first unread item after an early stop', [
  'A loop receives an item before its body runs. If the body breaks on a separator, that item has already been consumed. Another loop on the same iterator starts with the item after it.',
  'Two names can refer to the same iterator. Passing it into a helper can advance it for the caller, even if the helper returns only a count. Put who owns the traversal in the function contract. If a second complete pass is needed, use a source that can supply a fresh iterator or retain the items intentionally.'
], `rows = ["header", "BEGIN", "bay 2", "bay 4"]
scan = (row for row in rows)
for row in scan:
    if row == "BEGIN":
        print("stopped at", row)
        break
for row in scan:
    print("remaining", row)`, 'stopped at BEGIN\nremaining bay 2\nremaining bay 4',
choice('cp-py-stream-resume', resumeId, 'Pass a generator over ["L", "CUT", "R"] to a helper that reads through CUT and returns. What is the next item available to its caller?', ['L', 'CUT', 'R', 'No item'], 2,
  'The helper has already received CUT. R is still unread on the same iterator.'),
'Predict whether BEGIN appears under remaining. Try removing BEGIN from the input.',
{ columns: ['After this action', 'Consumed in order', 'Still unread'], rows: [
  ['Create the generator', 'None', 'header, BEGIN, bay 2, bay 4'],
  ['Visit header', 'header', 'BEGIN, bay 2, bay 4'],
  ['Receive BEGIN and break', 'header, BEGIN', 'bay 2, bay 4'],
  ['Finish the second loop', 'header, BEGIN, bay 2, bay 4', 'None']
] })

const boundary = lesson(boundaryId, 'Keep a blank line separate from end of input', [
  'Opening a file in text mode gives you a text stream. Looping over it yields strings one line at a time, typically with a newline at the end. A blank line can be a string containing only a newline. An unterminated final line still counts as a line. An exhausted file iterator provides no further item.',
  'Outside this editor, you can use with open("readings.txt", encoding="utf-8") as lines: and pass lines to a function that processes them inside the block. The with statement closes the file when the block ends, even if an exception leaves the block. With a file, the decoder turns bytes into strings. Counting lines is different from counting bytes.',
  'Here, a generator over fixture strings stands in for the line source. enumerate(lines, 1) gives the loop a number and the current line on each visit, starting with number 1. A function that accepts an iterable of lines can also accept a list of fixtures in its tests.'
], String.raw`lines = (line for line in ["bay 2\n", "\n", "bay 4"])
for number, line in enumerate(lines, 1):
    print(number, repr(line), "blank" if not line.strip() else "data")`,
String.raw`1 'bay 2\n' data
2 '\n' blank
3 'bay 4' data`,
short('cp-py-stream-file-boundary', boundaryId, 'A line source yields "a\\n", "\\n", then "b" and ends. How many times does the loop body run?', 3,
  'All three strings are items. End of iteration adds no fourth visit.'),
'The middle string has no visible letters. Predict whether enumerate counts it, and what number the last line gets.')

const parse = lesson(parseId, 'Turn one line into a typed record', [
  'The text "Mesa -2" contains a label and a signed integer written in characters. split() without an argument treats runs of whitespace as separators. Require exactly two fields before unpacking them. Then use int() to get a number the caller can add.',
  'A parser is the boundary between text and the rest of the program. Give it one job and a precise promise. This format accepts a single whitespace-free label and an integer field accepted by Python’s int(). It has no quoting, multiword labels, or decimal values.'
], `line = "  Mesa   -2  "
fields = line.split()
if len(fields) == 2:
    label, amount = fields
    print(label, int(amount) + 5)
else:
    print("wrong field count")`, 'Mesa 3',
choice('cp-py-stream-parse', parseId, 'Which input has the right number of fields but fails integer conversion?', ['Mesa', 'Mesa 3.5', 'Mesa -3', 'Mesa 3 extra'], 1,
  'There are two fields, but int("3.5") raises ValueError. Missing and extra fields fail the shape check first.'),
'Replace the line with "Upper Mesa 4". Predict which check fails before running it.')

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
  'A conversion failure and a valid zero are different outcomes. Let the parser return None for malformed input and [label, amount] for success. When int(value) raises ValueError, Python skips the rest of the try suite and runs the matching handler.',
  'Keep the try suite around conversion. Let the calling loop decide whether to log the bad row and continue or stop the job. A programming error or a failure while reading or decoding a file has a different cause. It should not silently turn into one malformed record.'
], `${parserExample}

for line in ["oak 0", "oak ?", "oak -2"]:
    print(parse_reading(line))`, "['oak', 0]\nNone\n['oak', -2]",
coding('cp-py-stream-recover', recoverId,
  'Finish amount_or_none(field). The input is a string. Return int(field) when conversion succeeds, including zero. Return None if int raises ValueError.',
  'amount_or_none(field)', 'try:\n    return int(field)\nexcept ValueError:\n    return None',
  [one('?', null, 'Invalid integer'), one('0', 0, 'Valid zero'), one(' -6 ', -6, 'Signed amount with spaces'), one('3.5', null, 'Fractional text')],
  'A narrow try/except distinguishes the failed conversion from the valid integer zero.', 'return int(field)'),
'Mark which pass enters except. Why does a failed conversion not stop the last line from being processed?',
{ reflection: {
  question: 'Explain why a KeyError during aggregation should not become a malformed-row diagnostic.',
  answer: 'The invalid integer is evidence about one row and can be logged locally. A KeyError in the update may be a program defect. Reporting it as bad input hides the cause and may produce incorrect partial totals.'
} })

const report = lesson(reportId, 'Update totals and diagnostics on the same pass', [
  'A volume log needs totals by station and the line numbers of malformed entries. On each visit, keep the physical position first. Ignore blank lines, record an invalid line once, or update the total for a valid station. The dictionary and the error list summarize exactly the prefix you have read. In the example, continue skips the rest of the current visit and lets the loop request its next line.',
  'Do both jobs while each line is available. One scan for totals and another for errors would lose the errors on a one-shot source. Materializing all rows also works for replayable or small inputs. This loop retains only running totals and diagnostics in addition to the current line. Memory still grows with distinct stations and recorded errors.'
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
{ columns: ['Line', 'Change to totals', 'Malformed lines so far'], rows: [
  ['1 · oak 3', 'oak = 3', 'None'], ['2 · blank', 'No change', 'None'], ['3 · oak ?', 'No change', '3'],
  ['4 · bay 0', 'bay = 0', '3'], ['5 · oak -3', 'oak = 0', '3']
] })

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
