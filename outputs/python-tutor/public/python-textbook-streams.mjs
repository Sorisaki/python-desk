export const streamSections = [
  {
    id: 'shared-iterator-progress', chapter: 'python-stream-cursor',
    blocks: ['py-stream-exhaustion', 'py-stream-resume'], terms: ['iterator', 'exhaustion'],
    title: 'Track progress across two callers',
    reading: [
      'A handoff can change what remains to be read. If preview and report share an iterator, preview is allowed to consume an item only if the report knows how to account for it.',
      'An iterable is a source you can ask for an iterator. An iterator is itself iterable and keeps advancing through its current traversal. A list can supply separate iterators. An iterable is not necessarily replayable.'
    ],
    example: { code: `def read_first(source):
    for item in source:
        return item
    return None

samples = [5, 8, 13]
reader = (item for item in samples)
mirror = reader
print("preview", read_first(reader))
print("remaining", list(mirror))
print("original", samples)`, output: 'preview 5\nremaining [8, 13]\noriginal [5, 8, 13]',
      trace: ['read_first receives 5. Both names still refer to the same generator with 8 and 13 unread.',
        'list(mirror) consumes 8 and 13. No item remains for reader or mirror.', 'samples still contains 5, 8, and 13.'] },
    boundary: 'The cursor diagram describes observable order. An iterator can generate values on demand without storing the unread suffix.',
    use: 'If a preview must leave all entries available, retain and pass its consumed items together with the unread iterator, or ask a replayable source for a fresh pass.',
    prediction: { question: 'If you set mirror to a new generator over samples instead, what does list(mirror) return?',
      answer: 'All three original items. Only reader has consumed 5.' },
    takeaways: ['Name which traversal a helper consumes.', 'Make the previewed item available explicitly if a later consumer requires it.'],
    topics: [{ id: 'fresh-traversal-or-shared-progress', title: 'Choose fresh traversal or shared progress',
      paragraphs: ['A new name does not create independent iteration state. Creating a new generator over a list does. For a file or live input, opening a fresh source or storing the consumed prefix is a separate operation with its own costs and assumptions.'],
      sources: ['python-iterator-types'] }],
    practice: ['py-stream-partition', 'py-stream-preview-total'],
    related: ['positions-and-aliases', 'keep-physical-line-positions'], sources: ['python-iterator-types']
  },
  {
    id: 'keep-physical-line-positions', chapter: 'python-stream-cursor',
    blocks: ['py-stream-file-boundary'], terms: ['text-stream'],
    title: 'Keep physical line positions at the input boundary',
    reading: [
      'A file iterator supplies text lines after decoding. The ending characters describe what was read. A blank line with a newline has a value. The final line may contain characters without an ending newline.',
      'A line number describes the original source. Attach it before dropping lines. Filtering first creates a different numbering system, so a later diagnostic can point to the wrong place.'
    ],
    example: { code: String.raw`lines = ["\n", "east 5\n", " \n", "bad"]
for number, text in enumerate(lines, 1):
    if text.strip():
        print(number, text.strip())`, output: '2 east 5\n4 bad',
      trace: ['Line 1 is blank, so it produces no output.', 'Line 2 prints east 5 with position 2.',
        'Line 3 is blank, so it produces no output.', 'The unterminated line 4 prints bad with position 4.'] },
    boundary: 'The test feeds strings that already represent physical lines. The browser editor does not open host files. Outside the editor, a text file supplies those strings and can also fail to open, read, or decode.',
    use: 'In desktop Python, use a with block around open(path, encoding="utf-8") and process the file inside that block. Pass the file itself when the processing function accepts iterable lines.',
    prediction: { question: 'If you filter the two blanks out before enumerate starts, what number does bad get?',
      answer: '2. Its source position is 4. Attach the number before filtering to preserve 4.' },
    takeaways: ['Identify the source positions before transforming its rows.', 'Blank text, an unterminated final line, and exhaustion behave differently.'],
    topics: [{ id: 'text-from-bytes', title: 'Separate the byte source from its text interface',
      paragraphs: [
        'Byte counts and text lengths are different units. For example, the UTF-8 representation of é uses two bytes, whereas "é" has length one as a Python string. A text read can also translate newline conventions, depending on the stream settings.',
        'At the text interface, a function can accept a list of fixture strings in a test and a file iterator in a program. Those sources agree on yielding strings. Only the file needs resource ownership and an encoding.'
      ], sources: ['python-text-io', 'python-reading-files'] }],
    practice: ['py-stream-layout-counts'], related: ['shared-iterator-progress', 'parse-a-record-contract'],
    sources: ['python-text-io', 'python-reading-files']
  },
  {
    id: 'parse-a-record-contract', chapter: 'python-stream-processing',
    blocks: ['py-stream-parse', 'py-stream-recover'], terms: ['exception', 'text-stream'],
    title: 'Classify shape, conversion, and domain failures',
    reading: [
      'A field-count check establishes whether the row can be unpacked. Integer conversion establishes whether the numeric field has a valid representation. A domain check applies the program’s rule to the resulting value.',
      'A signed adjustment can be negative. A crate quantity cannot. Both programs may accept the same text at the conversion step and disagree at validation. Give each error the reason that matches its failed promise.'
    ],
    example: { code: `def check_capacity(line):
    fields = line.split()
    if len(fields) != 2:
        return "fields"
    name, field = fields
    try:
        capacity = int(field)
    except ValueError:
        return "integer"
    if capacity < 0:
        return "negative"
    return [name, capacity]

for label in ["shelf 0", "shelf -1", "shelf 1.2", "upper shelf 1"]:
    print(check_capacity(label))`, output: "['shelf', 0]\nnegative\ninteger\nfields",
      trace: ['shelf 0 passes shape, conversion, and the capacity rule.', 'shelf -1 converts, then fails the capacity rule.',
        'shelf 1.2 has two fields but fails conversion.', 'upper shelf 1 fails the shape check before conversion.'] },
    boundary: 'This format intentionally has no quoted labels. If spaces must be allowed inside labels, choose and document a richer format before changing the parser.',
    use: 'Give each intended field count, numeric conversion, and domain rule a test that can reach it independently.',
    prediction: { question: 'Which step rejects "upper shelf -1" and why?',
      answer: 'The field-count check rejects it. The input has three fields, so the parser never converts -1.' },
    takeaways: ['Check shape before unpacking.', 'Place a handler around the conversion you expect to fail.', 'Apply business rules after conversion.'],
    topics: [{ id: 'decide-who-recovers', title: 'Decide which caller can recover',
      paragraphs: ['The parser knows whether its conversion succeeded. The caller knows whether a rejected row should stop a batch or appear in a report. If a file cannot be decoded, the caller may be unable to complete the report and should preserve that failure rather than inventing a row error.'],
      sources: ['python-errors', 'python-int'] }],
    practice: ['py-stream-station-parser', 'py-stream-delivery-status'],
    related: ['keep-physical-line-positions', 'maintain-a-report-prefix'], sources: ['python-errors', 'python-int']
  },
  {
    id: 'maintain-a-report-prefix', chapter: 'python-stream-processing',
    blocks: ['py-stream-report'], terms: ['invariant', 'iterator'],
    title: 'Summarize the part of the stream you have seen',
    reading: [
      'At line k, a correct report accounts for every accepted reading and every reportable problem among the first k lines. That claim also holds before the first line, when both results are empty. For each new line decide which part, if any, needs updating.',
      'The output contract governs the amount of retained state. One total per label and a count of failures can be small. Keeping the actual line numbers costs an entry per failure. Streaming avoids retaining all input rows when the task does not require them.'
    ],
    example: { code: `lines = (row for row in ["", "hall 2", "unknown", "hall -2"])
valid_count = 0
bad = []
for number, row in enumerate(lines, 1):
    fields = row.split()
    if len(fields) == 2:
        valid_count += 1
    elif fields:
        bad.append(number)
print(valid_count, bad)`, output: '2 [3]',
      trace: ['The empty prefix has zero accepted lines and no errors. The first blank leaves both unchanged.',
        'hall 2 counts as the first accepted line.', 'unknown adds position 3 to the errors.',
        'hall -2 raises the accepted count to 2 and leaves the errors at [3].'] },
    boundary: 'This example checks shape only. A two-field row with an invalid integer still counts here. The unit’s report has an additional conversion requirement.',
    use: 'Choose one compact fixture that separates accidental deduplication, renumbering after filtering, and dropping zeros. Compute the expected output independently of your implementation.',
    prediction: { question: 'If the last line were "hall ?", would this shape-only example change its result? Would the unit report change?',
      answer: 'The example stays at 2 [3] because the replacement still has two fields. The unit report rejects line 4 because integer conversion fails.' },
    takeaways: ['State what each accumulator means after a prefix.', 'Check diagnostics and totals separately, even if the final sum looks right.'],
    topics: [{ id: 'measure-what-the-report-keeps', title: 'Separate input length from retained state',
      paragraphs: ['For n input lines, a single pass makes n visits. Parsing work also depends on the lengths of those lines. With g distinct accepted labels and b saved diagnostic positions, the report has g totals and b positions, plus the working data for the current line. It is therefore wrong to call all one-pass programs constant-memory.'] }],
    practice: ['py-stream-station-audit', 'py-stream-station-minima'],
    related: ['parse-a-record-contract', 'running-state'], sources: ['python-for', 'python-iterator-types']
  }
]

export const streamChapters = [
  { id: 'python-stream-cursor', summary: 'Reuse the loop and list skills you already have. Track which item a traversal will produce next.',
    synthesis: 'Predict a full retry on a list, a retry on the same iterator, and a resume after a loop breaks. Then attach line positions while reading text.',
    transfer: { question: 'A preview consumes the first item of an input iterator. How can the main report include it without a replay?',
      answer: 'Keep the preview item and explicitly pass it to the report before the remaining iterator. If no item was produced, there is nothing to prepend.' },
    related: ['shared-iterator-progress', 'keep-physical-line-positions'] },
  { id: 'python-stream-processing', summary: 'Bring your small-function tests and grouping skills to input that may contain malformed rows.',
    synthesis: 'Parse each row once and recover at the expected failure. For a prefix of the stream, account for its accepted values and diagnostic positions.',
    transfer: { question: 'A report renumbers errors after removing empty rows. Choose a two-line counterexample and state the expected diagnostic.',
      answer: 'Use a blank line followed by "shelf ?". It should report line 2. Removing blanks before numbering makes it report line 1.' },
    related: ['parse-a-record-contract', 'maintain-a-report-prefix'] }
]

export const streamDeepening = [
  { section: 'shared-iterator-progress', lesson: 'py-stream-resume',
    id: 'resume-an-iterator-or-restart-a-list', title: 'Compare a resumed traversal with a restarted traversal',
    paragraphs: [
      'Both previews see the same initial letters. In the list case, the second for loop goes back to the beginning. In the generator case, the second for loop continues after the letter used by the first.',
      'A preview that breaks leaves unread items. If it instead runs until exhaustion, a shared iterator has no further items. Test both branches of a preview that searches for a marker.'
    ],
    comparison: { code: `def preview_then_rest(source):
    for item in source:
        if item == "M":
            break
    return list(source)

tape = ["L", "M", "R"]
print(preview_then_rest(tape))
print(preview_then_rest((item for item in tape)))`, output: "['L', 'M', 'R']\n['R']" },
    prediction: { question: 'Change the marker to Z. What differs between the two results?',
      answer: 'The list still supplies L, M, R on a new traversal. The generator has been exhausted by the search and returns an empty remainder.' },
    sources: ['python-iterator-types'] },
  { section: 'maintain-a-report-prefix', lesson: 'py-stream-report',
    id: 'test-a-report-on-one-shot-input', title: 'Choose a test that reveals an accidental second pass',
    paragraphs: [
      'The example uses two passes: one for the positive total and one for the negative count. With a list both passes succeed. With a generator the first pass exhausts the source, so the second count is silently zero.',
      'The input must include at least one negative value to expose the second-pass error. After testing both kinds of input, combine updates in one loop and compare the results again.'
    ],
    comparison: { code: `def two_passes(values):
    positive = sum(value for value in values if value > 0)
    negatives = sum(1 for value in values if value < 0)
    return [positive, negatives]

samples = [4, -2, 0]
print(two_passes(samples))
print(two_passes((value for value in samples)))`, output: '[4, 1]\n[4, 0]' },
    prediction: { question: 'Why would [4, 0] as the input data fail to distinguish the two implementations?',
      answer: 'There are no negative values, so the second pass would correctly count zero even if it could still visit all the values.' },
    sources: ['python-iterator-types'] }
]
