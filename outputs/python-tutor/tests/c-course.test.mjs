import test from 'node:test'
import assert from 'node:assert/strict'
import { executeC, executeCpp } from '../runtime/cpp/engine.mjs'
import { cBank, cChapter, cCourse, cSkill } from '../public/c-course.mjs'
import { tracks } from '../public/tracks.mjs'
import { lessonNotes } from '../public/lesson-notes.mjs'
import { atlasGraph, roadmapCourses } from '../public/roadmap-graph.mjs'
import { lessonAudit } from '../tools/lesson-audit.mjs'
import { liveCoverage } from '../tools/prerequisite-coverage.mjs'

const blocks = Object.fromEntries(cChapter.blocks.map(block => [block.id, block]))
const codeTasks = [...cBank.filter(task => task.tests), ...cCourse.quizzes.flatMap(quiz => quiz.items).filter(item => item.kind === 'code')]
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
  assert.deepEqual(tracks.c.skills.map(skill => skill.id), [cSkill.id])
  const descriptor = roadmapCourses().find(course => course.id === 'c')
  assert.equal(descriptor.path, '/c')
  assert.equal(descriptor.prefix, 'python-desk.c.v1.')
  const node = atlasGraph(roadmapCourses()).byId.get('c')
  assert.equal(node.kind, 'course')
  assert.doesNotMatch(node.description, /Explore the units/)
  for (const block of cChapter.blocks) assert.ok(lessonNotes[block.id]?.key && lessonNotes[block.id].pitfall, block.id)
  const rows = lessonAudit().lessons.filter(row => row.scope === 'c')
  assert.equal(rows.length, 4)
  for (const row of rows) assert.deepEqual(row.missing, [], row.id)
  const area = liveCoverage().areas.find(entry => entry.id === 'c')
  assert.ok(area.live && area.ready)
})

test('every lesson example compiles as C without warnings and prints its observed output', async () => {
  for (const block of cChapter.blocks) {
    const result = await executeC(block.example.code)
    assert.equal(result.error, '', block.id)
    assert.equal(result.output.trim(), block.example.observed, block.id)
    assert.doesNotMatch(result.output, /warning/, block.id)
  }
})

test('every C exercise accepts its solution and refuses its starter', async () => {
  assert.equal(codeTasks.length, 9)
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
  const quiz = Object.fromEntries(cChapter.quiz.items.map(item => [item.id, item]))
  assert.equal(quiz['q-c-int-division'].solution, String(Math.trunc(7 / 2) * 2))
  assert.equal(quiz['q-c-uint8-down'].solution, String(((3 - 5) % 256 + 256) % 256))
  assert.equal(quiz['q-c-array-bytes'].solution, String(6 * 8))
  // Every block is measured by the chapter quiz, and every checkpoint explains each wrong option.
  for (const block of cChapter.blocks) {
    assert.ok(cChapter.quiz.items.some(item => item.objective === block.id), block.id)
    const { options, correct, mistakes } = block.checkpoint
    for (let i = 0; i < options.length; i++) if (i !== correct) assert.ok(mistakes[i], block.id + ' option ' + i)
  }
})
