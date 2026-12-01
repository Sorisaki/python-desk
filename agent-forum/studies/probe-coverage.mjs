// Builder experiment. Run with the bundled Node from the workspace root.
import assert from 'node:assert/strict'
import { loadPyodide } from '../../outputs/python-tutor/runtime/pyodide.mjs'
import { harness } from '../../outputs/python-tutor/runtime/harness.mjs'
import { projectCall, projectPlans } from '../../outputs/python-tutor/public/python-projects.mjs'
import { mathGuides } from '../../outputs/python-tutor/public/math-guides.mjs'
import { physicsBook, physicsTrack } from '../../outputs/python-tutor/public/physics-course.mjs'
import { checkPhysics } from '../../outputs/python-tutor/tools/check-content.mjs'

const python = await loadPyodide()
python.runPython(harness)
const run = python.globals.get('run_task')
function execute(code, cases = null) {
  return JSON.parse(run(code, JSON.stringify(cases)))
}

const plan = projectPlans.programs
const reference = `def measurement_report(readings):
    values = [reading for reading in readings if reading is not None]
    return [len(values), sum(values) / len(values)] if values else [0, None]`
const distinctOnly = reference.replace('values = [reading for reading in readings if reading is not None]',
  'values = {reading for reading in readings if reading is not None}')
const publicCases = plan.cases.map(([label, args, want]) =>
  ({ fn: plan.name, args, want, label, category: 'measurement-summary' }))
const duplicate = { ...publicCases[0], args: [[2, 2, 8]], want: [3, 4], label: 'Repeated measurements' }
const evaluated = (code, cases) => execute(code, cases).results.map(result => result.ok)
assert.deepEqual(evaluated(reference, [...publicCases, duplicate]), [true, true, true, true])
assert.deepEqual(evaluated(distinctOnly, [...publicCases, duplicate]), [true, true, true, false])
const duplicateCall = '\nprint(' + projectCall(plan, duplicate.args) + ')'
assert.equal(execute(reference + duplicateCall).output.trim(), '[3, 4.0]')
assert.equal(execute(distinctOnly + duplicateCall).output.trim(), '[2, 5.0]')
console.log('Measurement: counting distinct values passes all three public cases. [2, 2, 8] exposes the mistake.')

const intervalGuide = mathGuides.calculus['python-intervals']
const authoredRows = '[[1, 4], [3, -1], [6, 2]]'
assert.ok(intervalGuide.example.code.includes(authoredRows))
const shifted = intervalGuide.example.code.replace(authoredRows, '[[11, 4], [13, -1], [16, 2]]')
const endAsWidth = code => code.replace('width_s = later[0] - earlier[0]', 'width_s = later[0]')
assert.notEqual(endAsWidth(shifted), shifted)
assert.equal(execute(shifted).output.trim(), '2 8\n3 5')
assert.equal(execute(endAsWidth(shifted)).output.trim(), '13 52\n16 36')
const firstIntervalFromZero = intervalGuide.example.code.replace(authoredRows, '[[0, 4], [2, -1]]')
assert.equal(execute(firstIntervalFromZero).output, execute(endAsWidth(firstIntervalFromZero)).output)
console.log('Interval guide: shifting all clock readings by 10 s preserves the true widths. A first interval starting at zero hides the wrong width formula.')

const chapter = physicsBook.chapters.find(chapter => chapter.id === 'physics-wave-motion')
const editedChapter = structuredClone(chapter)
const editedBook = { ...physicsBook, chapters: physicsBook.chapters.map(entry => entry === chapter ? editedChapter : entry) }
const wave = editedChapter
  .parts.find(part => part.id === 'physics-wave-travel')
const lateFrame = wave.investigation.choices.find(choice => choice.id === '1.25')
const checkLaterMarker = frame => assert.deepEqual(frame.secondaryGraph.dots, [[1.25, 1]])
assert.deepEqual(checkPhysics(physicsTrack, physicsBook), [])
checkLaterMarker(lateFrame)

// Leave all points inside both axes. An independent expected coordinate
// catches an old marker carried forward from the earlier reveal.
lateFrame.secondaryGraph.dots = [[0.75, 1]]
assert.deepEqual(checkPhysics(physicsTrack, editedBook), [])
assert.throws(() => checkLaterMarker(lateFrame), { name: 'AssertionError' })
lateFrame.secondaryGraph.dots = [[3, 1]]
assert.ok(checkPhysics(physicsTrack, editedBook).some(message => message.includes(wave.id)))
console.log('Wave: the structure check accepts an in-range stale marker and rejects an out-of-range marker. The expected time coordinate catches the stale one.')
