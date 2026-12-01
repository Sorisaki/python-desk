// Run from any folder using the bundled Node. This reads the cards learners open.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadPyodide } from '../../outputs/python-tutor/runtime/pyodide.mjs'
import { harness } from '../../outputs/python-tutor/runtime/harness.mjs'
import { projectCall, projectPlans } from '../../outputs/python-tutor/public/python-projects.mjs'
import { mathGuides } from '../../outputs/python-tutor/public/math-guides.mjs'
import { pulseState } from '../../outputs/python-tutor/public/physics-visuals.mjs'
import { waveMotionUnit } from '../../outputs/python-tutor/public/physics-wave-motion.mjs'

const card = name => readFileSync(new URL(name + '.html', import.meta.url), 'utf8')
function codeIn(name, id) {
  const html = card(name)
  const open = '<code id="' + id + '">'
  assert.ok(html.includes(open), id + ' is missing')
  return html.split(open)[1].split('</code>')[0]
}
const py = await loadPyodide()
py.runPython(harness)
const run = py.globals.get('run_task')
function printed(code) {
  const result = JSON.parse(run(code, 'null'))
  assert.ok(!result.error, JSON.stringify(result))
  return result.output.trim()
}

test('learner-visible project code agrees on ordinary readings and separates on a valid zero', () => {
  const plan = projectPlans.programs
  const a = codeIn('test-design', 'report-code')
  const b = a.replace('if reading:', 'if reading is not None:')
  for (const [readings, first, second] of [
    [[4, null], '[1, 4.0]', '[1, 4.0]'],
    [[], '[0, None]', '[0, None]'],
    [[0], '[0, None]', '[1, 0.0]'],
    [[0, 6], '[1, 6.0]', '[2, 3.0]']
  ]) {
    const call = '\nprint(' + projectCall(plan, [readings]) + ')'
    assert.equal(printed(a + call), first)
    assert.equal(printed(b + call), second)
  }
})

test('the cart card, the linked Maths guide and the changed pump case use the stated units', () => {
  const code = codeIn('rates-and-amounts', 'cart-code')
  assert.equal(printed(code), '6 2\n3 -1')
  const guide = mathGuides.calculus['python-intervals']
  assert.equal(guide.lesson, 'loops-total')
  assert.equal(printed(guide.example.code), guide.example.observed)
  const pump = code.replace('[(5, 8, 2), (8, 9, -3)]', '[(0, 2, -2), (2, 3, 3)]')
  assert.equal(printed(pump), '-4 -2\n-1 1')
})

test('both drawn profiles and their future readings agree with the live pulse', () => {
  const html = card('wave-marker')
  const part = waveMotionUnit.parts.find(part => part.id === 'physics-wave-travel')
  for (const [label, time, crest, nextHeight] of [['early', .75, 5.5, 1.5], ['late', 1.25, 6.5, .5]]) {
    const state = pulseState(time)
    assert.equal(state.crest, crest)
    assert.deepEqual([state.sensor, state.displacement], [6, 1])
    assert.equal(pulseState(time + .125).displacement, nextHeight)
    const frame = part.investigation.choices.find(choice => choice.id === String(time))
    assert.deepEqual(frame.graph.dots, [[6, 1]])
    assert.deepEqual(frame.secondaryGraph.dots, [[time, 1]])
    // Card displays the central 4..8 m region. One metre is 50 drawing units
    // horizontally and one centimetre is 28 units vertically.
    const region = [[4, 0], ...state.snapshot.slice(1, -1), [8, 0]]
    const points = region.map(([x, y]) => (28 + (x - 4) * 50) + ',' + (90 - y * 28)).join(' ')
    assert.ok(html.includes('id="' + label + '-profile" class="pulse" points="' + points + '"'))
  }
  assert.equal(html.match(/<circle cx="128" cy="62"/g)?.length, 2)
})

test('observer probes distinguish the intended rules on changed problems', () => {
  assert.equal(printed('for temp in [27, 28, 29]:\n    print(temp >= 28, temp > 28)'),
    'False False\nTrue False\nTrue True')
  assert.equal(printed('waits = [4, 4]\nbest = min(waits)\nhits = [i for i in range(len(waits)) if waits[i] == best]\nprint(hits[0], hits[-1])'), '0 1')
  assert.equal(printed('hours, power = 2, 3\nenergy = hours * power\nprint(energy, power, hours * energy)'), '6 3 12')

  // The observer changes propagation direction or polarity. Compute the fixed
  // marker height at two nearby instants on the triangular pulse's flank.
  function nextChange(marker, center, shift, peak) {
    const height = x => peak * Math.max(0, 1 - Math.abs(marker - x))
    return Math.sign(height(center + shift) - height(center))
  }
  assert.deepEqual([2.5, 1.5].map(center => nextChange(2, center, -.25, 2)), [1, -1])
  assert.deepEqual([2.5, 3.5].map(center => nextChange(3, center, .25, -2)), [-1, 1])
})
