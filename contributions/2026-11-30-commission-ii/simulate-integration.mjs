// Apply the candidate intervention to a disposable copy and run the app's own
// content checker. Writes only under work/commission-ii-sim/.
//
//   .\outputs\python-tutor\windows\node.exe contributions/2026-11-30-commission-ii/simulate-integration.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  listsNamesBlock, listsNamesQuizItems, listsNamesPracticeDrill, listsNamesComparison
} from './candidate.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const app = join(root, 'outputs', 'python-tutor')
const sim = join(root, 'work', 'commission-ii-sim')

rmSync(sim, { recursive: true, force: true })
mkdirSync(sim, { recursive: true })
for (const part of ['public', 'tools']) cpSync(join(app, part), join(sim, part), { recursive: true })

const read = file => readFileSync(join(sim, 'public', file), 'utf8')
const write = (file, text) => writeFileSync(join(sim, 'public', file), text)
const replaceOnce = (text, find, replace, label) => {
  const index = text.indexOf(find)
  if (index < 0) throw new Error('patch target missing: ' + label)
  if (text.indexOf(find, index + 1) >= 0) throw new Error('patch target is not unique: ' + label)
  return text.slice(0, index) + replace + text.slice(index + find.length)
}
const insertBefore = (text, anchor, addition, label) => {
  const index = text.indexOf(anchor)
  if (index < 0) throw new Error('insertion anchor missing: ' + label)
  return text.slice(0, index) + addition + text.slice(index)
}
const json = value => JSON.stringify(value, null, 2)

// 1. curriculum.mjs
let curriculum = read('curriculum.mjs')
curriculum = replaceOnce(curriculum,
  "'The replacement copies the first value, 6, into the last position. Position 1 still holds 4.'",
  "'The assignment stores the value 6 in the last position. Position 1 still holds 4.'",
  'cp-lists-index wording')
curriculum = replaceOnce(curriculum,
  "'The assignment copies the old last item, 8, into the first position. After append, the new last item is 1.'",
  "'The assignment stores the old last item, 8, in the first position. After append, the new last item is 1.'",
  'u2-position wording')
curriculum = insertBefore(curriculum, "    block('lists-build', 'Build a result list in original order using a loop', [",
  '    ' + json(listsNamesBlock).replaceAll('\n', '\n    ') + ',\n', 'lists-names block')
const quizAnchor = "'A length check works even for an empty list. Either index access would already require an item.')\n  ]),"
curriculum = replaceOnce(curriculum, quizAnchor,
  "'A length check works even for an empty list. Either index access would already require an item.'),\n" +
  listsNamesQuizItems.map(item => '    ' + json(item).replaceAll('\n', '\n    ')).join(',\n') + '\n  ]),',
  'lists quiz items')
write('curriculum.mjs', curriculum)

// 2. python-textbook-programs.mjs
let textbook = read('python-textbook-programs.mjs')
textbook = replaceOnce(textbook,
  "id: 'positions-and-aliases', chapter: 'lists', blocks: ['lists-index'],",
  "id: 'positions-and-aliases', chapter: 'lists', blocks: ['lists-index', 'lists-names'],",
  'textbook section blocks')
write('python-textbook-programs.mjs', textbook)

// 3. python-course-book.mjs
let book = read('python-course-book.mjs')
const comparisonLine = book.split('\n').find(line => line.trimStart().startsWith("'lists-index': ["))
if (!comparisonLine) throw new Error('lists-index comparison line not found')
book = book.replace(comparisonLine, comparisonLine + '\n  ' + "'lists-names': " + json(listsNamesComparison) + ',')
write('python-course-book.mjs', book)

// 4. python-practice-foundations.mjs
let practice = read('python-practice-foundations.mjs')
practice = insertBefore(practice, "\n  ]),\n  ...drills('debugging', [",
  ',\n    ' + json(listsNamesPracticeDrill).replaceAll('\n', '\n    ') + ',', 'lists practice drill')
write('python-practice-foundations.mjs', practice)

// 5. extensions.mjs
let extensions = read('extensions.mjs')
extensions = replaceOnce(extensions,
  "'Assigning one list name to another copies the reference to the list. Appending through the new name still changes the shared list.'",
  "'Assigning one list name to another binds a second name to the same list object. No new list is created, so appending through the new name still changes the shared list.'",
  'extensions wording')
write('extensions.mjs', extensions)

// 6. run the app's checker against the copy
const result = spawnSync(process.execPath, [join(sim, 'tools', 'check-content.mjs')], {
  cwd: sim, encoding: 'utf8'
})
process.stdout.write(result.stdout || '')
process.stderr.write(result.stderr || '')
if (result.status !== 0) {
  console.error('SIMULATION FAILED')
  process.exit(result.status ?? 1)
}

// 7. confirm the new data is reachable through the assembled course
const course = await import('file://' + join(sim, 'public', 'curriculum.mjs').replaceAll('\\', '/'))
const lists = course.chapters.find(chapter => chapter.id === 'lists')
if (!lists.blocks.some(block => block.id === 'lists-names')) throw new Error('new block not assembled')
if (!lists.quiz.items.some(item => item.id === 'q-lists-names')) throw new Error('new quiz item not assembled')
console.log('OK: patched copy passes check-content; lists-names block and q-lists-names item are present')
