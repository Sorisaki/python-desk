// Dry-run checks for the Commission II candidate. Reads only; writes nothing.
//
//   .\outputs\python-tutor\windows\node.exe contributions/2026-11-30-commission-ii/check-candidate.mjs
//
// Checks:
//  1. candidate object shapes match the live helpers' required fields
//  2. the wording corrections still match the live files (drift detection)
//  3. the Python examples print what the documents claim
//  4. the practice starter fails input preservation and the solution passes
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadPyodide } from '../../outputs/python-tutor/runtime/pyodide.mjs'
import {
  listsNamesBlock, listsNamesQuizItems, listsNamesPracticeDrill,
  listsNamesComparison, listsNamesStudy, listsNamesTextbookBlocks,
  wordingCorrections, pythonExamples
} from './candidate.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const app = join(here, '..', '..', 'outputs', 'python-tutor')
const errors = []
const fail = message => errors.push(message)
const slug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? '')

// 1. shapes
if (!slug(listsNamesBlock.id)) fail('block id is not a slug')
if (listsNamesBlock.prose.length < 2) fail('block needs at least two prose paragraphs')
if (!listsNamesBlock.example?.code || !listsNamesBlock.example?.output) fail('block example is incomplete')
const cp = listsNamesBlock.checkpoint
if (cp.id !== 'cp-lists-names' || cp.objective !== listsNamesBlock.id) fail('checkpoint id or objective is wrong')
if (cp.kind !== 'choice' || cp.options.length < 2 || !Number.isInteger(cp.correct) || !cp.options[cp.correct]) fail('checkpoint choice is malformed')
for (const key of Object.keys(cp.mistakes ?? {})) if (!cp.options[Number(key)]) fail('checkpoint mistake key has no option: ' + key)
if (!cp.snippet) fail('checkpoint needs a snippet')
for (const item of listsNamesQuizItems) {
  if (!slug(item.id) || item.objective !== listsNamesBlock.id) fail('quiz item id or objective is wrong: ' + item.id)
  if (item.kind === 'choice') {
    if (!Number.isInteger(item.correct) || !item.options[item.correct]) fail('quiz choice is malformed: ' + item.id)
    for (const key of Object.keys(item.mistakes ?? {})) if (!item.options[Number(key)]) fail('quiz mistake key has no option: ' + key)
  } else if (item.kind === 'explain') {
    if (!item.prompt || !item.explanation) fail('explain item is incomplete: ' + item.id)
  } else fail('unexpected quiz kind: ' + item.kind)
}
const drill = listsNamesPracticeDrill
if (drill.length !== 11) fail('practice drill tuple should have 11 entries')
if (drill[0] !== listsNamesBlock.id) fail('practice objective does not match the block')
if (!['Modify', 'Debug and test', 'Build'].includes(drill[1])) fail('practice mode is not one of the three modes')
if (!drill[7].length || !drill[7].every(row => row.length === 4)) fail('practice cases need [args, want, label, next]')
if (drill[10] !== true) fail('practice must pass preserveArgs')
if (listsNamesComparison.length !== 7) fail('comparison tuple should have 7 entries')
if (!listsNamesStudy.rows.length || !listsNamesStudy.columns.length) fail('study table is incomplete')
if (!listsNamesTextbookBlocks.includes('lists-names')) fail('textbook block list does not include the new block')

// 2. wording drift
// fecf4ec shipped these two corrections with wording different from the proposal.
const shippedWording = {
  'public/extensions.mjs:76': 'Assignment binds the second name to the same list. Appending through either name changes the shared list.',
  'public/curriculum.mjs:215': 'The assignment stores the first item, 6, in the last position. Position 1 still holds 4.'
}
for (const correction of wordingCorrections) {
  const text = readFileSync(join(app, correction.file), 'utf8')
  if (text.includes(correction.find)) continue
  const target = correction.file + ':' + correction.line
  const shipped = shippedWording[target]
  if (text.includes(correction.replace) || (shipped && text.includes(shipped))) {
    console.log(target + ' wording already applied')
  } else {
    fail('wording target not found in ' + correction.file + ': ' + correction.find.slice(0, 40))
  }
}

// 3 and 4. Python
try {
  const script = [
    'import copy, json',
    'data = json.loads(candidate_payload)',
    'failures = []',
    'for case in data["examples"]:',
    '    if case["output"] is None:',
    '        continue',
    '    import io, contextlib',
    '    buffer = io.StringIO()',
    '    with contextlib.redirect_stdout(buffer):',
    '        exec(case["code"], {})',
    '    actual = buffer.getvalue().rstrip("\\n")',
    '    if actual != case["output"]:',
    '        failures.append(case["label"] + ": expected " + repr(case["output"]) + " got " + repr(actual))',
    'for kind in ("starter", "solution"):',
    '    namespace = {}',
    '    exec(data[kind], namespace)',
    '    fn = namespace["add_if_missing"]',
    '    for args, want, label, _ in data["practice"]:',
    '        before = copy.deepcopy(args)',
    '        actual = fn(*args)',
    '        if actual != want:',
    '            failures.append(kind + " " + label + ": wrong return " + repr(actual))',
    '        if args != before:',
    '            failures.append(kind + " " + label + ": changed its input")',
    'json.dumps(failures)'
  ].join('\n')
  const payload = JSON.stringify({
    examples: pythonExamples,
    starter: 'def add_if_missing(values, item):\n' + drill[5].split('\n').map(line => '    ' + line).join('\n'),
    solution: 'def add_if_missing(values, item):\n' + drill[6].split('\n').map(line => '    ' + line).join('\n'),
    practice: drill[7]
  })
  const python = await loadPyodide()
  python.globals.set('candidate_payload', payload)
  const failures = JSON.parse(python.runPython(script))
  for (const message of failures) {
    if (message.startsWith('starter')) continue
    fail(message)
  }
  // The starter must return the right values but mutate the caller's list.
  if (!failures.some(message => message.startsWith('starter') && message.includes('changed its input'))) {
    fail('starter did not demonstrate the input-mutation failure')
  }
  if (failures.some(message => message.startsWith('starter') && message.includes('wrong return'))) {
    fail('starter should fail only by changing its input, not by returning the wrong value')
  }
} catch (error) {
  fail('Python check failed to run: ' + error.message)
}

if (errors.length) {
  console.error('FAIL')
  for (const error of errors) console.error('- ' + error)
  process.exit(1)
}
console.log('OK: shapes, wording targets, Python examples, and practice behaviour')
