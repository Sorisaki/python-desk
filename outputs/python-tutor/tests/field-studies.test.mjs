import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { studies, fieldModel, studyReturn, lessonAddress, lessonOrigin } from '../public/field-studies.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { executeCpp } from '../runtime/cpp/engine.mjs'

test('linked blocks exist and return paths retain the originating lesson', () => {
  for (const study of studies) {
    for (const lesson of study.lessons) {
      const track = tracks[lesson[1].slice(1) || 'python']
      assert.ok(track.course.findChapter(lesson[2]).blocks.some(b => b.id === lesson[3]))
      const unit = track.course.unitFor(track.course.findChapter(lesson[2]))
      const unitRoute = lesson[1] + '#learn/' + unit.id + '@' + unit.version
      assert.equal(lessonOrigin(study, encodeURIComponent(unitRoute)), unitRoute)
      const source = lessonAddress(lesson) + '/physics:context:book'
      const packed = encodeURIComponent(source)
      assert.equal(lessonOrigin(study, packed), source)
      const address = lesson[1] + '#field-study/' + study.id + '/' + packed
      const token = 'field~' + encodeURIComponent(address)
      for (const dest of study.lessons) assert.equal(studyReturn(token, dest[3]), address)
      assert.equal(studyReturn(token, 'unrelated'), '')
    }
    assert.equal(lessonOrigin(study, encodeURIComponent('//elsewhere/#learn/x')), '')
    assert.equal(lessonOrigin(study, '%INVALID'), '')
  }
})

test('both models agree with their runnable Python at every selectable setting', async () => {
  const py = await loadPyodide()
  py.runPython(harness)
  const execute = py.globals.get('run_task')
  for (const study of studies) {
    for (let x = study.range[0]; x <= study.range[1]; x++) {
      for (const option of study.options) {
        const model = fieldModel(study.id, x, option)
        const actual = JSON.parse(execute(model.python, 'null'))
        assert.ok(!actual.error, actual.error)
        if (study.id === 'pulls') {
          const sum = [3 + x, option === 2 ? 4 : 0]
          assert.deepEqual([model.hx, model.vy], sum)
          assert.deepEqual(JSON.parse(actual.output), sum)
          assert.equal(model.result.startsWith('Balanced'), x === -3 && option === -2)
        } else {
          assert.equal(2 + option * model.velocity, x)
          assert.equal(Number(actual.output), model.velocity)
        }
      }
    }
  }
})

test('C++ timing examples truncate opposite fractional signs and agree at rest', async () => {
  for (const [x,t,want] of [[1,2,'0 -0.5'], [5,2,'1 1.5'], [2,4,'0 0']]) {
    const result = await executeCpp(fieldModel('gates', x, t).cpp)
    assert.ok(!result.error, result.error)
    assert.equal(result.output.trim().split(/\s+/).join(' '), want)
  }
})

