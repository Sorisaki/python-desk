import test from 'node:test'
import assert from 'node:assert/strict'
import { executeC, executeCpp } from '../runtime/cpp/engine.mjs'
import { cChapter, cCourse, cPointerChapter, cPointerSkill, cSkill, cStringChapter, cStringSkill, cTrack } from '../public/c-course.mjs'
import { memoryTrace, memoryTypes, cFigures, stringCopyTrace, stringTexts } from '../public/c-figures.mjs'
import { lessonFigures } from '../public/study-figures.mjs'
import { tracks } from '../public/tracks.mjs'
import { lessonNotes } from '../public/lesson-notes.mjs'
import { atlasGraph, roadmapCourses } from '../public/roadmap-graph.mjs'
import { lessonAudit } from '../tools/lesson-audit.mjs'
import { liveCoverage } from '../tools/prerequisite-coverage.mjs'

const chapters = [cChapter, cPointerChapter, cStringChapter]
const allBlocks = chapters.flatMap(chapter => chapter.blocks)
const blocks = Object.fromEntries(allBlocks.map(block => [block.id, block]))
// Capstone milestones are graded in tests/capstones.test.mjs, so this file checks the course's own tasks.
const codeTasks = [...cTrack.bank.filter(task => task.tests && task.skill !== 'c-capstone-crc'), ...cCourse.quizzes.flatMap(quiz => quiz.items).filter(item => item.kind === 'code')]
const passes = result => result.results?.every(row => row.ok)

test('the engine compiles C as C17 and keeps C++ as the default', async () => {
  // Valid C, invalid C++: malloc returns void *, and new is an ordinary name.
  const cOnly = '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n    int *p = malloc(sizeof *p);\n    int new = 4;\n    printf("%d %ld\\n", new, __STDC_VERSION__);\n    free(p);\n    return 0;\n}'
  assert.equal((await executeC(cOnly)).output.trim(), '4 201710')
  assert.match((await executeCpp(cOnly)).error, /your_code\.cpp.*cannot initialize/)
  assert.match((await executeC('#include <iostream>\nint main() { std::cout << 1; }')).error, /your_code\.c:1:10: fatal error: 'iostream' file not found/)
  // A driver follows the learner's function under its own file name, as it does for C++.
  const driven = await executeC('int twice(int x) { return 2 * x; }', [{ input: '21', want: '42', label: 'driver' }],
    { driver: '#include <stdio.h>\nint main(void) { int x = 0; scanf("%d", &x); printf("%d", twice(x)); return 0; }' })
  assert.ok(passes(driven))
})

test('the C track is a live course on the roadmap, with notes and the C bar', () => {
  assert.equal(tracks.c.language, 'C')
  assert.equal(tracks.c.course, cCourse)
  // The CRC-32 capstone adds one optional skill; its tasks are checked in tests/capstones.test.mjs.
  assert.deepEqual(tracks.c.skills.map(skill => skill.id), [cSkill.id, cPointerSkill.id, cStringSkill.id, 'c-capstone-crc'])
  assert.deepEqual(cPointerSkill.requires, [cSkill.id])
  assert.deepEqual(cStringSkill.requires, [cPointerSkill.id])
  assert.deepEqual(cCourse.units[0].members, [cSkill.id, cPointerSkill.id, cStringSkill.id])
  const descriptor = roadmapCourses().find(course => course.id === 'c')
  assert.equal(descriptor.path, '/c')
  assert.equal(descriptor.prefix, 'python-desk.c.v1.')
  const node = atlasGraph(roadmapCourses()).byId.get('c')
  assert.equal(node.kind, 'course')
  assert.doesNotMatch(node.description, /Explore the units/)
  for (const block of allBlocks) assert.ok(lessonNotes[block.id]?.key && lessonNotes[block.id].pitfall, block.id)
  const rows = lessonAudit().lessons.filter(row => row.scope === 'c')
  assert.equal(rows.length, 12)
  for (const row of rows) assert.deepEqual(row.missing, [], row.id)
  const area = liveCoverage().areas.find(entry => entry.id === 'c')
  assert.ok(area.live && area.ready)
})

test('every lesson example compiles as C without warnings and prints its observed output', async () => {
  for (const block of allBlocks) {
    const result = await executeC(block.example.code)
    assert.equal(result.error, '', block.id)
    assert.equal(result.output.trim(), block.example.observed, block.id)
    assert.doesNotMatch(result.output, /warning/, block.id)
  }
})

test('every C exercise accepts its solution and refuses its starter', async () => {
  assert.equal(codeTasks.length, 24)
  for (const task of codeTasks) {
    assert.ok(passes(await executeC(task.solution, task.tests, task.execution)), task.id + ' solution')
    assert.ok(!passes(await executeC(task.starter, task.tests, task.execution)), task.id + ' starter')
  }
})

test('C exercises refuse the mistakes their hints warn about', async () => {
  const task = id => codeTasks.find(entry => entry.id === id)
  const swap = (id, body) => task(id).solution.replace(/\{\n[\s\S]*\n\}$/, '{\n' + body.split('\n').map(line => '    ' + line).join('\n') + '\n}')
  const mistakes = [
    ['c-printf-price', 'printf("%d.%d\\n", cents / 100, cents % 100);', 'cents without leading zero'],
    ['c-printf-price', 'printf("%.2f\\n", cents / 100);', 'integer division passed to %f'],
    ['c-arrays-above', 'size_t count = 0;\nfor (size_t i = 0; i < n; i++) {\n    if (values[i] >= limit) count++;\n}\nreturn count;', '>= instead of >'],
    ['c-bounds-value-at', 'if (i <= 0 || (size_t)i >= n) return fallback;\nreturn values[i];', 'index 0 refused'],
    ['c-bounds-value-at', 'if (i < 0 || (size_t)i > n) return fallback;\nreturn values[i];', 'one past the end allowed'],
    ['c-sizes-pack', 'return ((uint32_t)r << 8) | ((uint32_t)g << 16) | (uint32_t)b;', 'red and green swapped'],
    ['c-sizes-saturate', 'long long sum = (long long)a + b;\nreturn sum > INT_MAX ? INT_MAX : (int)sum;', 'only the top clamped'],
    ['q-c-first-index', 'for (size_t i = 1; i < n; i++) {\n    if (values[i] == target) return i;\n}\nreturn n;', 'search starts at 1'],
    ['c-printf-average', 'printf("%f\\n", (a + b) / 2.0);', '%f prints six decimals'],
    ['c-bounds-rotate', 'int first = values[0];\nfor (size_t i = 0; i < n - 1; i++) values[i] = values[i + 1];\nvalues[n - 1] = first;', 'n − 1 with n = 0'],
    ['c-pointer-clamp', 'if (*value < lo) value = &lo;\nelse if (*value > hi) value = &hi;', 'assigns the pointer, not through it'],
    ['c-pointer-min-max', '*lo = 0;\n*hi = 0;\nfor (size_t i = 0; i < n; i++) {\n    if (values[i] < *lo) *lo = values[i];\n    if (values[i] > *hi) *hi = values[i];\n}', 'results start at 0'],
    ['c-pointer-split-minutes', '*hours = total / 60;\n*minutes = total % 60;\nreturn total >= 0;', 'writes before refusing'],
    ['c-pointer-find', 'for (const int *p = begin; p < end; p++) {\n    if (*p == target) return p;\n}\nreturn NULL;', 'NULL instead of end'],
    ['c-pointer-reverse', 'while (begin < end) {\n    int t = *begin;\n    *begin = *(end - 1);\n    *(end - 1) = t;\n    begin++;\n}', 'end never moves'],
    ['c-lifetime-copy', 'return (int *)values;', 'returns the original, not a copy'],
    ['c-lifetime-totals', 'if (n == 0) return NULL;\nint *totals = malloc(n * sizeof *totals);\nif (totals == NULL) return NULL;\nfor (size_t i = 0; i < n; i++) totals[i] = values[i];\nreturn totals;', 'no running sum'],
    ['c-string-length', 'size_t n = 0;\nwhile (s[n] != \'\\0\' && s[n] != \' \') n++;\nreturn n;', 'stops at the first space'],
    ['c-string-count-char', 'size_t count = 0;\nfor (size_t i = 0; i < 4; i++) {\n    if (s[i] == c) count++;\n}\nreturn count;', 'a fixed length instead of the terminator'],
    ['c-string-copy-bounded', 'size_t n = 0;\nwhile (src[n] != \'\\0\') n++;\nsize_t keep = n < size ? n : size;\nfor (size_t i = 0; i < keep; i++) dst[i] = src[i];\nif (keep < size) dst[keep] = \'\\0\';\nreturn n;', 'no room kept for the terminator'],
    ['c-string-copy-bounded', 'size_t n = 0;\nwhile (src[n] != \'\\0\') n++;\nsize_t keep = n < size - 1 ? n : size - 1;\nfor (size_t i = 0; i < keep; i++) dst[i] = src[i];\ndst[keep] = \'\\0\';\nreturn keep;', 'returns what was written'],
    ['c-string-same', 'return strcmp(a, b) == 1;', 'strcmp read as true for equal'],
    ['c-parse-reading', 'char word[17];\nchar extra;\nif (sscanf(line, "%16s %ld %c", word, &out->amount, &extra) != 2 || strlen(word) > 15) return 0;\nsnprintf(out->label, sizeof out->label, "%s", word);\nreturn 1;', 'writes into the record before refusing'],
    ['c-parse-reading', 'struct reading r;\nchar word[17];\nif (sscanf(line, "%16s %ld", word, &r.amount) != 2 || strlen(word) > 15) return 0;\nsnprintf(r.label, sizeof r.label, "%s", word);\n*out = r;\nreturn 1;', 'no check for trailing text'],
    ['c-parse-reading', 'struct reading r;\nchar extra;\nif (sscanf(line, "%15s %ld %c", r.label, &r.amount, &extra) != 2) return 0;\n*out = r;\nreturn 1;', 'the field width cuts a long label'],
    ['c-stream-total', 'char line[128];\nlong total = 0;\nint bad[64];\nsize_t bad_count = 0;\nint number = 0;\nwhile (fgets(line, sizeof line, in) != NULL) {\n    char word[17];\n    long amount;\n    char extra;\n    char first;\n    if (sscanf(line, " %c", &first) != 1) continue;\n    number++;\n    if (sscanf(line, "%16s %ld %c", word, &amount, &extra) == 2 && strlen(word) <= 15) total += amount;\n    else bad[bad_count++] = number;\n}\nprintf("total %ld\\n", total);\nprintf("bad:");\nif (bad_count == 0) printf(" none");\nfor (size_t k = 0; k < bad_count; k++) printf(" %d", bad[k]);\nprintf("\\n");', 'blank lines not numbered'],
    ['q-c-count-words', 'size_t words = 0;\nfor (size_t i = 0; s[i] != \'\\0\'; i++) {\n    if (s[i] == \' \') words++;\n}\nreturn words + 1;', 'counts spaces plus one'],
    ['q-c-count-between', 'size_t count = 0;\nfor (const int *p = begin; p < end; p++) {\n    if (*p > lo && *p < hi) count++;\n}\nreturn count;', 'exclusive bounds'],
  ]
  for (const [id, body, name] of mistakes) {
    const answer = swap(id, body)
    assert.notEqual(answer, task(id).solution, name)
    assert.ok(!passes(await executeC(answer, task(id).tests, task(id).execution)), 'refuses: ' + name)
  }
  // Checking after a wrapping add is undefined behaviour, but the unoptimised WebAssembly build wraps,
  // so tests cannot refuse it; the lesson and the note teach it instead. Widening to long long first
  // is correct, and is accepted.
  assert.ok(passes(await executeC(swap('c-sizes-saturate', 'long long sum = (long long)a + b;\nif (sum > INT_MAX) return INT_MAX;\nif (sum < INT_MIN) return INT_MIN;\nreturn (int)sum;'),
    task('c-sizes-saturate').tests, task('c-sizes-saturate').execution)))
})

test('trace tables and answers agree with independent calculations', () => {
  // printf: integer division, then char codes.
  const printf = blocks['c-printf-types'].teaching.rows
  assert.equal(printf[0][2], String(Math.trunc(7 / 2)))
  assert.equal(printf[1][2], String(7 / 2))
  assert.equal(printf[2][2], String('A'.charCodeAt(0)))
  assert.equal(printf[3][4], String.fromCharCode('A'.charCodeAt(0) + 1))
  assert.equal(String.fromCharCode('C'.charCodeAt(0) + 2), 'E')
  // Sizes: 250 + 10 in 8 unsigned bits.
  assert.equal(blocks['c-sizes'].teaching.rows[2][3], '260 mod 256 = ' + (250 + 10) % 256)
  // Arrays: running total, best, and byte offsets for 4-byte ints.
  const scores = [12, 7, 9, 15]
  let total = 0, best = scores[0]
  blocks['c-arrays'].teaching.rows.forEach((row, i) => {
    total += scores[i]
    best = Math.max(best, scores[i])
    assert.deepEqual(row, [i, scores[i], total, best, 4 * i].map(String))
  })
  // Bounds: (size_t)-1 is 2³² − 1 on 32-bit WebAssembly, and only i < n reads.
  const readings = [4, 8, 15, 16, 23]
  for (const [asked, inside, result] of blocks['c-bounds'].teaching.rows) {
    const i = Number(asked)
    assert.equal(inside, i < readings.length ? 'yes' : 'no')
    assert.equal(result.replace('−', '-'), String(i < readings.length ? readings[i] : -1))
  }
  assert.equal(2 ** 32 - 1, 4294967295)
  // Quiz answers.
  const quiz = Object.fromEntries(chapters.flatMap(chapter => chapter.quiz.items).map(item => [item.id, item]))
  assert.equal(quiz['q-c-int-division'].solution, String(Math.trunc(7 / 2) * 2))
  assert.equal(quiz['q-c-uint8-down'].solution, String(((3 - 5) % 256 + 256) % 256))
  assert.equal(quiz['q-c-array-bytes'].solution, String(6 * 8))
  assert.equal(quiz['q-c-deref-after'].solution, String(4 * 3 + 1))
  assert.equal(quiz['q-c-pointer-distance'].solution, String(7 - 2))
  // Every block is measured by its chapter quiz, and every checkpoint explains each wrong option.
  for (const chapter of chapters) for (const block of chapter.blocks) {
    assert.ok(chapter.quiz.items.some(item => item.objective === block.id), block.id)
    const { options, correct, mistakes } = block.checkpoint
    for (let i = 0; i < options.length; i++) if (i !== correct) assert.ok(mistakes[i], block.id + ' option ' + i)
  }
})

test('chapter 2 trace tables agree with a model of the memory they describe', () => {
  // Pointer to count: every write through p or q lands in count, and both keep pointing to it.
  let count = 5
  const address = blocks['c-pointer-address'].teaching.rows
  assert.deepEqual(address[0], ['int *p = &count;', String(count), 'count', '—', String(count)])
  count = count + 1
  assert.deepEqual(address[1].slice(1, 3), [String(count), 'count'])
  assert.deepEqual(address[2].slice(1, 4), [String(count), 'count', 'count'])
  count = 10
  assert.deepEqual(address[3], ['*q = 10;', '10', 'count', 'count', '10'])
  // Copies versus addresses, and an out-parameter call that refuses without writing.
  const params = blocks['c-pointer-params'].teaching.rows
  assert.match(params[0][2], /^x = 1, y = 2$/)
  assert.match(params[1][2], /^x = 2, y = 1$/)
  assert.ok(params[2][1].includes('17 / 5 = ' + Math.trunc(17 / 5)) && params[2][1].includes('17 % 5 = ' + 17 % 5))
  assert.equal(params[3][2], 'returns 0; boxes = ' + Math.trunc(17 / 5) + ', left = ' + 17 % 5)
  // Walking data with a pointer: distance in elements, bytes for 4-byte ints, value and running total.
  const data = [3, 1, 4, 1, 5]
  let total = 0
  const walk = blocks['c-pointer-arithmetic'].teaching.rows
  data.forEach((value, i) => {
    total += value
    assert.deepEqual(walk[i], [String(i), String(4 * i), String(value), String(total)])
  })
  assert.deepEqual(walk[5].slice(0, 2), [data.length + ' (end)', String(4 * data.length)])
  assert.equal(blocks['c-pointer-arithmetic'].example.observed.split('\n')[0], String(total))
  // The checkpoint: double *p = v + 1, then p + 2, in 8-byte elements.
  const check = blocks['c-pointer-arithmetic'].checkpoint
  assert.equal(check.options[check.correct], String((1 + 2) * 8))
  // Squares made on the heap.
  assert.equal(blocks['c-lifetime'].teaching.rows[0][2], [0, 1, 2, 3].map(i => i * i).join(' ') + ', owned by main')
})

test('the memory figure places data + i at i × sizeof bytes and names the one-past-the-end slot', () => {
  for (let type = 0; type < memoryTypes.length; type++) {
    const { size } = memoryTypes[type]
    // Step a byte address one element at a time, independently of the trace's multiplication.
    let address = 0x1000 - size
    for (let i = -1; i <= 5; i++) {
      const t = memoryTrace(type, i)
      assert.equal(t.address, address, type + ' ' + i)
      assert.equal(t.status, i < 0 || i > 4 ? 'outside' : i === 4 ? 'end' : 'element')
      const { result } = cFigures.memory.draw({ type, i })
      assert.ok(result.includes('0x' + address.toString(16).padStart(4, '0')), result)
      if (t.status === 'element') assert.ok(result.endsWith('data[' + i + '] = ' + memoryTypes[type].values[i] + '.'), result)
      address += size
    }
  }
  assert.match(cFigures.memory.draw({ type: 2, i: 3 }).result, /^data \+ 3 is 3 × 8 = 24 bytes past data, at address 0x1018\. \*\(data \+ 3\) is data\[3\] = 3\.75\./)
  assert.match(cFigures.memory.draw({ type: 0, i: 4 }).result, /one past the end/)
  for (const id of ['c-arrays', 'c-bounds', 'c-pointer-arithmetic']) assert.match(lessonFigures(id), /data-study-figure="memory"/)
})

test('chapter 3 trace tables agree with C string and sscanf rules', () => {
  // Strings: codes of o, a, k and the terminator.
  const codes = blocks['c-strings'].teaching.rows.map(row => row[2])
  assert.deepEqual(codes, [...'oak'].map(c => String(c.charCodeAt(0))).concat('0'))
  assert.equal(blocks['c-strings'].example.observed.split('\n').at(-1), String('oak'.length + 1))
  // snprintf into 6 chars keeps 5 and returns the full length; strcmp orders by char code.
  const copy = blocks['c-string-copy'].teaching.rows
  assert.equal(copy[0][2], 'label = "' + 'station'.slice(0, 5) + '", returns ' + 'station'.length)
  assert.ok('b'.charCodeAt(0) < 'o'.charCodeAt(0) && 'O'.charCodeAt(0) < 'b'.charCodeAt(0))
  assert.equal(copy[4][1], "'O' (" + 'O'.charCodeAt(0) + ") with 'b' (" + 'b'.charCodeAt(0) + ')')
  const check = blocks['c-string-copy'].checkpoint
  assert.equal(check.options[check.correct], '"' + 'pine'.slice(0, 3) + '" and ' + 'pine'.length)
  // A model of "%16s %ld %c": a word of up to 16 chars, then an optional sign and digits, then any non-space char.
  const scan = line => {
    const word = line.match(/^\s*(\S{1,16})/)
    if (!word) return 0
    const rest = line.slice(word[0].length)
    if (/^\S/.test(rest)) return 1
    const number = rest.match(/^\s*[+-]?\d+/)
    if (!number) return 1
    return /\S/.test(rest.slice(number[0].length)) ? 3 : 2
  }
  // The parser also refuses a word of 16 chars, which only a label that is too long can fill.
  const accepts = line => scan(line) === 2 && line.trim().split(/\s+/)[0].length <= 15
  for (const row of blocks['c-parse-record'].teaching.rows) {
    const line = row[0].slice(1, -1)
    assert.equal(row[4], String(scan(line)), line)
    assert.equal(row[5].startsWith('yes'), accepts(line))
  }
  assert.equal(blocks['c-parse-record'].checkpoint.options[0], String(scan('bay 12 ')))
  assert.equal(scan('abcdefghijklmnopqrst 4'), 1)
  assert.equal(scan('abcdefghijklmno7'), 1)
  assert.equal(accepts('abcdefghijklmnop 4'), false)
  assert.equal(accepts('abcdefghijklmno 4'), true)
  const quiz = Object.fromEntries(cStringChapter.quiz.items.map(item => [item.id, item]))
  assert.equal(quiz['q-c-sscanf-count'].solution, String(scan('oak 4.5')))
  assert.equal(quiz['q-c-sizeof-literal'].solution, String('pine'.length + 1))
  // The report: one pass over the Python report's lines gives the same totals and diagnostics.
  const lines = ['oak 3', '', 'oak ?', 'bay 0', 'oak -3']
  const totals = new Map(), bad = []
  lines.forEach((line, i) => {
    if (!line.trim()) return
    if (!accepts(line)) return void bad.push(i + 1)
    const [label, amount] = line.trim().split(/\s+/)
    totals.set(label, (totals.get(label) ?? 0) + Number(amount))
  })
  assert.equal(blocks['c-stream-report'].example.observed, [...totals].map(([label, sum]) => label + ' ' + sum).join('\n') + '\nbad: ' + bad.join(' '))
  assert.deepEqual(blocks['c-stream-report'].teaching.rows.map(row => row[3]), ['none', 'none', '3', '3', '3'])
})

test('the string figure writes what snprintf and strcpy write, cell by cell', () => {
  for (const text of stringTexts) for (let size = 1; size <= 9; size++) {
    // snprintf: at most size − 1 chars of text, then the terminator, all inside the buffer.
    const kept = Math.min(text.length, size - 1)
    const bounded = stringCopyTrace(text, size, 0)
    assert.equal(bounded.written.join(''), text.slice(0, kept) + '\0')
    assert.deepEqual(bounded.outside, [])
    assert.equal(bounded.returned, text.length)
    assert.equal(bounded.fits, text.length < size)
    // strcpy: the whole text and its terminator, whatever the size.
    const unbounded = stringCopyTrace(text, size, 1)
    assert.equal(unbounded.written.join(''), text + '\0')
    assert.equal(unbounded.outside.length, Math.max(0, text.length + 1 - size))
  }
  assert.match(cFigures.string.draw({ text: 1, size: 4, mode: 0 }).result, /cut to "sta": 7 ≥ 4/)
  assert.match(cFigures.string.draw({ text: 1, size: 4, mode: 1 }).result, /4 chars land past the end of buf/)
  for (const id of ['c-strings', 'c-string-copy']) assert.match(lessonFigures(id), /data-study-figure="string"/)
})

